import { prisma } from "@/lib/db/prisma";
import { buildPagination, normalizePagination } from "@/lib/pagination";
import { AccountStatus, Prisma, ReportStatus, RequestStatus, Role } from "@prisma/client";

export class AdminServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number = 400) {
    super(message);
    this.name = "AdminServiceError";
    this.statusCode = statusCode;
  }
}

export const adminService = {
  /**
   * Admin: Computes efficient platform metrics for dashboard overview.
   */
  async getDashboardMetrics(userRole: string) {
    if (userRole !== Role.ADMIN) {
      throw new AdminServiceError("Forbidden: Admin privileges required.", 403);
    }

    const [
      totalUsers,
      activeUsers,
      suspendedUsers,
      totalSkills,
      totalRequests,
      pendingRequests,
      totalAssessments,
      completedAttempts,
      totalReports,
      pendingReports,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { accountStatus: AccountStatus.ACTIVE } }),
      prisma.user.count({ where: { accountStatus: AccountStatus.SUSPENDED } }),
      prisma.skill.count(),
      prisma.guidanceRequest.count(),
      prisma.guidanceRequest.count({ where: { status: RequestStatus.PENDING } }),
      prisma.assessment.count(),
      prisma.assessmentAttempt.count({ where: { passed: true } }),
      prisma.report.count(),
      prisma.report.count({ where: { status: ReportStatus.PENDING } }),
    ]);

    return {
      totalUsers,
      activeUsers,
      suspendedUsers,
      totalSkills,
      totalRequests,
      pendingRequests,
      totalAssessments,
      completedAttempts,
      totalReports,
      pendingReports,
    };
  },

  /**
   * Admin: Retrieves manageable list of users with search and filters.
   * Excludes sensitive fields (e.g. passwordHash).
   */
  async getAdminUsers(
    userRole: string,
    query?: string,
    roleFilter?: string,
    statusFilter?: string,
    page?: number,
    pageSize?: number
  ) {
    if (userRole !== Role.ADMIN) {
      throw new AdminServiceError("Forbidden: Admin privileges required.", 403);
    }

    const { page: safePage, pageSize: safePageSize } = normalizePagination(page, pageSize);
    const whereClause: Prisma.UserWhereInput = {};

    if (query) {
      whereClause.OR = [
        { name: { contains: query } },
        { email: { contains: query } },
        { branch: { contains: query } },
      ];
    }

    if (roleFilter && roleFilter !== "ALL") {
      whereClause.role = roleFilter as Role;
    }

    if (statusFilter && statusFilter !== "ALL") {
      whereClause.accountStatus = statusFilter as AccountStatus;
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where: whereClause,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          accountStatus: true,
          verificationStatus: true,
          branch: true,
          year: true,
          createdAt: true,
          _count: {
            select: {
              skills: true,
              sentRequests: true,
              receivedRequests: true,
              receivedRatings: true,
              receivedReports: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (safePage - 1) * safePageSize,
        take: safePageSize,
      }),
      prisma.user.count({ where: whereClause }),
    ]);

    return { users, pagination: buildPagination(safePage, safePageSize, total) };
  },

  /**
   * Admin: Retrieves detailed administrative user profile.
   */
  async getAdminUserById(userRole: string, userId: string) {
    if (userRole !== Role.ADMIN) {
      throw new AdminServiceError("Forbidden: Admin privileges required.", 403);
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        accountStatus: true,
        verificationStatus: true,
        branch: true,
        year: true,
        bio: true,
        profileImage: true,
        createdAt: true,
        updatedAt: true,
        skills: {
          include: {
            skill: true,
          },
        },
        receivedRatings: {
          include: {
            reviewer: { select: { name: true, email: true } },
          },
        },
        submittedReports: {
          include: {
            reportedUser: { select: { name: true, email: true } },
          },
        },
        receivedReports: {
          include: {
            reporter: { select: { name: true, email: true } },
          },
        },
        _count: {
          select: {
            sentRequests: true,
            receivedRequests: true,
            assessmentAttempts: true,
          },
        },
      },
    });

    if (!user) {
      throw new AdminServiceError("User not found.", 404);
    }

    return user;
  },

  /**
   * Admin: Updates target user's accountStatus (ACTIVE / SUSPENDED).
   * Prevents admin self-lockout.
   */
  async updateUserAccountStatus(
    adminId: string,
    userRole: string,
    targetUserId: string,
    newStatus: AccountStatus
  ) {
    if (userRole !== Role.ADMIN) {
      throw new AdminServiceError("Forbidden: Admin privileges required.", 403);
    }

    // PREVENT SELF SUSPENSION LOCKOUT
    if (adminId === targetUserId && newStatus === AccountStatus.SUSPENDED) {
      throw new AdminServiceError("Security Rule: You cannot suspend your own admin account.", 400);
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
    });

    if (!targetUser) {
      throw new AdminServiceError("Target user not found.", 404);
    }

    const updatedUser = await prisma.user.update({
      where: { id: targetUserId },
      data: { accountStatus: newStatus },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        accountStatus: true,
      },
    });

    return updatedUser;
  },

  /**
   * Admin: Retrieves all skills in catalog for management.
   */
  async getAdminSkills(userRole: string) {
    if (userRole !== Role.ADMIN) {
      throw new AdminServiceError("Forbidden: Admin privileges required.", 403);
    }

    const skills = await prisma.skill.findMany({
      include: {
        _count: {
          select: {
            userSkills: true,
            guidanceRequests: true,
            assessments: true,
          },
        },
      },
      orderBy: { name: "asc" },
    });

    return skills;
  },

  /**
   * Admin: Creates a new skill in catalog.
   */
  async createSkill(
    userRole: string,
    data: { name: string; category: string; description: string }
  ) {
    if (userRole !== Role.ADMIN) {
      throw new AdminServiceError("Forbidden: Admin privileges required.", 403);
    }

    const existing = await prisma.skill.findFirst({
      where: { name: { equals: data.name } },
    });

    if (existing) {
      throw new AdminServiceError(`Skill '${data.name}' already exists in catalog.`, 409);
    }

    const skill = await prisma.skill.create({
      data: {
        name: data.name,
        category: data.category,
        description: data.description,
      },
    });

    return skill;
  },

  /**
   * Admin: Updates an existing skill.
   */
  async updateSkill(
    userRole: string,
    skillId: string,
    data: { name?: string; category?: string; description?: string }
  ) {
    if (userRole !== Role.ADMIN) {
      throw new AdminServiceError("Forbidden: Admin privileges required.", 403);
    }

    const existing = await prisma.skill.findUnique({ where: { id: skillId } });
    if (!existing) {
      throw new AdminServiceError("Skill not found.", 404);
    }

    const updatedSkill = await prisma.skill.update({
      where: { id: skillId },
      data: {
        name: data.name ?? existing.name,
        category: data.category ?? existing.category,
        description: data.description ?? existing.description,
      },
    });

    return updatedSkill;
  },

  /**
   * Admin: Safely deletes a skill if not referenced by active records.
   */
  async deleteSkill(userRole: string, skillId: string) {
    if (userRole !== Role.ADMIN) {
      throw new AdminServiceError("Forbidden: Admin privileges required.", 403);
    }

    const skill = await prisma.skill.findUnique({
      where: { id: skillId },
      include: {
        _count: {
          select: {
            userSkills: true,
            guidanceRequests: true,
            assessments: true,
          },
        },
      },
    });

    if (!skill) {
      throw new AdminServiceError("Skill not found.", 404);
    }

    const totalUsage =
      skill._count.userSkills +
      skill._count.guidanceRequests +
      skill._count.assessments;

    if (totalUsage > 0) {
      throw new AdminServiceError(
        `Cannot delete skill '${skill.name}' because it is associated with ${skill._count.userSkills} user profile(s), ${skill._count.guidanceRequests} request(s), and ${skill._count.assessments} assessment(s).`,
        400
      );
    }

    await prisma.skill.delete({ where: { id: skillId } });
    return { message: `Skill '${skill.name}' deleted successfully.` };
  },
};
