import { prisma } from "@/lib/db/prisma";
import { buildPagination, normalizePagination } from "@/lib/pagination";
import { Prisma, ReportStatus, Role } from "@prisma/client";

export class ReportServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number = 400) {
    super(message);
    this.name = "ReportServiceError";
    this.statusCode = statusCode;
  }
}

export const reportService = {
  /**
   * Student: Creates a report against another student.
   * Enforces self-reporting protection, target user existence, and duplicate pending report checks.
   */
  async createReport(
    reporterId: string,
    data: {
      reportedUserId: string;
      reason: string;
      description?: string | null;
    }
  ) {
    const { reportedUserId, reason, description } = data;

    // RULE 1: Authentication Check
    if (!reporterId) {
      throw new ReportServiceError("Authentication required.", 401);
    }

    // RULE 2: No Self Reporting
    if (reporterId === reportedUserId) {
      throw new ReportServiceError("You cannot submit a report against yourself.", 400);
    }

    // RULE 3: Reported User Existence Check
    const reportedUser = await prisma.user.findUnique({
      where: { id: reportedUserId },
      select: { id: true, name: true },
    });

    if (!reportedUser) {
      throw new ReportServiceError("The reported student user does not exist.", 404);
    }

    // RULE 4: Application-level duplicate active report prevention
    const existingPendingReport = await prisma.report.findFirst({
      where: {
        reporterId,
        reportedUserId,
        reason,
        status: { in: [ReportStatus.PENDING, ReportStatus.REVIEWED] },
      },
    });

    if (existingPendingReport) {
      throw new ReportServiceError(
        "You already have an active report under review for this user and reason.",
        409
      );
    }

    // Create Report
    const report = await prisma.report.create({
      data: {
        reporterId,
        reportedUserId,
        reason,
        description: description?.trim() || null,
        status: ReportStatus.PENDING,
      },
      include: {
        reporter: { select: { id: true, name: true, email: true } },
        reportedUser: { select: { id: true, name: true, email: true } },
      },
    });

    return report;
  },

  /**
   * Admin: Retrieves all reports with status filtering.
   */
  async getAdminReports(
    userRole: string,
    statusFilter?: string,
    page?: number,
    pageSize?: number
  ) {
    if (userRole !== Role.ADMIN) {
      throw new ReportServiceError("Forbidden: Admin privileges required.", 403);
    }

    const { page: safePage, pageSize: safePageSize } = normalizePagination(page, pageSize);
    const whereClause: Prisma.ReportWhereInput = {};
    if (statusFilter && statusFilter !== "ALL") {
      whereClause.status = statusFilter as ReportStatus;
    }

    const [reports, total] = await Promise.all([
      prisma.report.findMany({
        where: whereClause,
        include: {
          reporter: {
            select: {
              id: true,
              name: true,
              email: true,
              branch: true,
              year: true,
            },
          },
          reportedUser: {
            select: {
              id: true,
              name: true,
              email: true,
              accountStatus: true,
              branch: true,
              year: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (safePage - 1) * safePageSize,
        take: safePageSize,
      }),
      prisma.report.count({ where: whereClause }),
    ]);

    return { reports, pagination: buildPagination(safePage, safePageSize, total) };
  },

  /**
   * Admin: Retrieves detailed report information by ID.
   */
  async getAdminReportById(userRole: string, reportId: string) {
    if (userRole !== Role.ADMIN) {
      throw new ReportServiceError("Forbidden: Admin privileges required.", 403);
    }

    const report = await prisma.report.findUnique({
      where: { id: reportId },
      include: {
        reporter: {
          select: {
            id: true,
            name: true,
            email: true,
            branch: true,
            year: true,
            profileImage: true,
          },
        },
        reportedUser: {
          select: {
            id: true,
            name: true,
            email: true,
            branch: true,
            year: true,
            accountStatus: true,
            profileImage: true,
          },
        },
      },
    });

    if (!report) {
      throw new ReportServiceError("Report not found.", 404);
    }

    return report;
  },

  /**
   * Admin: Updates report status enforcing state machine rules:
   * PENDING -> REVIEWED | DISMISSED | RESOLVED
   * REVIEWED -> RESOLVED | DISMISSED
   */
  async updateReportStatus(userRole: string, reportId: string, newStatus: ReportStatus) {
    if (userRole !== Role.ADMIN) {
      throw new ReportServiceError("Forbidden: Admin privileges required.", 403);
    }

    const existingReport = await prisma.report.findUnique({
      where: { id: reportId },
    });

    if (!existingReport) {
      throw new ReportServiceError("Report not found.", 404);
    }

    const currentStatus = existingReport.status;

    // STATE MACHINE TRANSITION INTEGRITY
    if (currentStatus === ReportStatus.RESOLVED || currentStatus === ReportStatus.DISMISSED) {
      throw new ReportServiceError(
        `This report has already been ${currentStatus.toLowerCase()} and cannot be modified further.`,
        400
      );
    }

    const isResolving = newStatus === ReportStatus.RESOLVED || newStatus === ReportStatus.DISMISSED;

    const updatedReport = await prisma.report.update({
      where: { id: reportId },
      data: {
        status: newStatus,
        resolvedAt: isResolving ? new Date() : existingReport.resolvedAt,
      },
      include: {
        reporter: { select: { id: true, name: true, email: true } },
        reportedUser: { select: { id: true, name: true, email: true } },
      },
    });

    return updatedReport;
  },

  /**
   * Admin: Updates multiple open reports in one transaction.
   * Rejects if any report is missing or already closed.
   */
  async updateReportStatuses(
    userRole: string,
    reportIds: string[],
    newStatus: ReportStatus
  ) {
    if (userRole !== Role.ADMIN) {
      throw new ReportServiceError("Forbidden: Admin privileges required.", 403);
    }

    if (newStatus !== ReportStatus.RESOLVED && newStatus !== ReportStatus.DISMISSED) {
      throw new ReportServiceError("Bulk actions can only resolve or dismiss reports.", 400);
    }

    const uniqueIds = Array.from(new Set(reportIds));
    if (uniqueIds.length === 0) {
      throw new ReportServiceError("Select at least one report.", 400);
    }

    const reports = await prisma.report.findMany({
      where: { id: { in: uniqueIds } },
      select: { id: true, status: true },
    });

    if (reports.length !== uniqueIds.length) {
      throw new ReportServiceError("One or more selected reports were not found.", 404);
    }

    const alreadyClosed = reports.find(
      (report) =>
        report.status === ReportStatus.RESOLVED || report.status === ReportStatus.DISMISSED
    );

    if (alreadyClosed) {
      throw new ReportServiceError(
        "One or more selected reports have already been closed.",
        400
      );
    }

    const resolvedAt = new Date();
    await prisma.$transaction(
      uniqueIds.map((id) =>
        prisma.report.update({
          where: { id },
          data: { status: newStatus, resolvedAt },
        })
      )
    );

    return { count: uniqueIds.length };
  },
};
