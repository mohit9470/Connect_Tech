import { prisma } from "@/lib/db/prisma";
import { Prisma, RequestStatus } from "@prisma/client";

export class RequestServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number = 400) {
    super(message);
    this.name = "RequestServiceError";
    this.statusCode = statusCode;
  }
}

export const requestsService = {
  /**
   * Creates a new GuidanceRequest after validating all business rules.
   */
  async createRequest(
    senderId: string,
    data: { receiverId: string; skillId: string; message: string }
  ) {
    const { receiverId, skillId, message } = data;

    // RULE 1 — Authentication Check
    if (!senderId) {
      throw new RequestServiceError("Authentication required.", 401);
    }

    // RULE 2 — No Self Requests
    if (senderId === receiverId) {
      throw new RequestServiceError("You cannot send a guidance request to yourself.", 400);
    }

    // RULE 3 — Valid Receiver Check
    const receiver = await prisma.user.findUnique({
      where: { id: receiverId },
      select: { id: true, name: true, accountStatus: true },
    });

    if (!receiver || receiver.accountStatus === "SUSPENDED") {
      throw new RequestServiceError("The requested student mentor is not available or does not exist.", 404);
    }

    // RULE 4 — Valid Skill & canTeach Respect
    const skill = await prisma.skill.findUnique({
      where: { id: skillId },
      select: { id: true, name: true },
    });

    if (!skill) {
      throw new RequestServiceError("The selected skill does not exist.", 404);
    }

    const mentorSkill = await prisma.userSkill.findUnique({
      where: {
        userId_skillId: {
          userId: receiverId,
          skillId: skillId,
        },
      },
    });

    if (!mentorSkill || !mentorSkill.canTeach) {
      throw new RequestServiceError(
        `Student ${receiver.name} is not currently offering guidance for ${skill.name}.`,
        400
      );
    }

    // RULE 5 — Duplicate Pending Request Check
    const existingPending = await prisma.guidanceRequest.findFirst({
      where: {
        senderId,
        receiverId,
        skillId,
        status: RequestStatus.PENDING,
      },
    });

    if (existingPending) {
      throw new RequestServiceError(
        "You already have a pending guidance request for this student and skill.",
        409
      );
    }

    // Create Request
    const request = await prisma.guidanceRequest.create({
      data: {
        senderId,
        receiverId,
        skillId,
        message,
        status: RequestStatus.PENDING,
      },
      include: {
        sender: { select: { id: true, name: true, branch: true, year: true } },
        receiver: { select: { id: true, name: true, branch: true, year: true } },
        skill: { select: { id: true, name: true, category: true } },
      },
    });

    return request;
  },

  /**
   * Updates GuidanceRequest status enforcing the State Machine & Authorization rules.
   */
  async updateStatus(
    userId: string,
    requestId: string,
    newStatus: RequestStatus
  ) {
    if (!userId) {
      throw new RequestServiceError("Authentication required.", 401);
    }

    const existingRequest = await prisma.guidanceRequest.findUnique({
      where: { id: requestId },
      include: {
        sender: { select: { id: true, name: true } },
        receiver: { select: { id: true, name: true } },
        skill: { select: { id: true, name: true } },
      },
    });

    if (!existingRequest) {
      throw new RequestServiceError("Guidance request not found.", 404);
    }

    const { status: currentStatus, senderId, receiverId } = existingRequest;

    // Check Participant Ownership
    const isSender = userId === senderId;
    const isReceiver = userId === receiverId;

    if (!isSender && !isReceiver) {
      throw new RequestServiceError("Forbidden: You are not authorized to modify this request.", 403);
    }

    // STATE MACHINE VALIDATION & AUTHORIZATION RULES
    if (currentStatus === RequestStatus.PENDING) {
      if (newStatus === RequestStatus.ACCEPTED || newStatus === RequestStatus.REJECTED) {
        // RULE 7: Only receiver can ACCEPT or REJECT a PENDING request
        if (!isReceiver) {
          throw new RequestServiceError(
            "Forbidden: Only the receiving student mentor can accept or reject a guidance request.",
            403
          );
        }
      } else {
        throw new RequestServiceError(
          `Invalid transition: Cannot transition request from PENDING to ${newStatus}.`,
          400
        );
      }
    } else if (currentStatus === RequestStatus.ACCEPTED) {
      if (newStatus === RequestStatus.COMPLETED) {
        // RULE 8: Only participants (receiver or sender) can mark ACCEPTED request as COMPLETED
        if (!isReceiver && !isSender) {
          throw new RequestServiceError(
            "Forbidden: Only request participants can complete this session.",
            403
          );
        }
      } else {
        throw new RequestServiceError(
          `Invalid transition: Cannot transition request from ACCEPTED to ${newStatus}.`,
          400
        );
      }
    } else if (currentStatus === RequestStatus.REJECTED) {
      throw new RequestServiceError(
        "This guidance request has already been rejected and cannot be modified.",
        400
      );
    } else if (currentStatus === RequestStatus.COMPLETED) {
      throw new RequestServiceError(
        "This guidance request has already been completed and cannot be modified.",
        400
      );
    } else {
      throw new RequestServiceError("Invalid request status transition.", 400);
    }

    // Update Request in Database
    const updatedRequest = await prisma.guidanceRequest.update({
      where: { id: requestId },
      data: { status: newStatus },
      include: {
        sender: { select: { id: true, name: true, branch: true, year: true } },
        receiver: { select: { id: true, name: true, branch: true, year: true } },
        skill: { select: { id: true, name: true, category: true } },
      },
    });

    return updatedRequest;
  },

  /**
   * Retrieves user's requests (Sent or Received or Both)
   */
  async getUserRequests(userId: string, filterType?: "sent" | "received" | "all") {
    if (!userId) {
      throw new RequestServiceError("Authentication required.", 401);
    }

    let whereClause: Prisma.GuidanceRequestWhereInput = {};
    if (filterType === "sent") {
      whereClause = { senderId: userId };
    } else if (filterType === "received") {
      whereClause = { receiverId: userId };
    } else {
      whereClause = {
        OR: [{ senderId: userId }, { receiverId: userId }],
      };
    }

    const requests = await prisma.guidanceRequest.findMany({
      where: whereClause,
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            branch: true,
            year: true,
            profileImage: true,
          },
        },
        receiver: {
          select: {
            id: true,
            name: true,
            branch: true,
            year: true,
            profileImage: true,
          },
        },
        skill: {
          select: {
            id: true,
            name: true,
            category: true,
            description: true,
          },
        },
        ratings: {
          select: {
            reviewerId: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return requests.map((r) => ({
      id: r.id,
      senderId: r.senderId,
      receiverId: r.receiverId,
      skillId: r.skillId,
      message: r.message,
      status: r.status,
      createdAt: r.createdAt,
      sender: r.sender,
      receiver: r.receiver,
      skill: r.skill,
      hasRated: r.ratings.some((rating) => rating.reviewerId === userId),
    }));
  },

  /**
   * Gets details for a single request
   */
  async getRequestById(userId: string, requestId: string) {
    if (!userId) {
      throw new RequestServiceError("Authentication required.", 401);
    }

    const request = await prisma.guidanceRequest.findUnique({
      where: { id: requestId },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            branch: true,
            year: true,
            bio: true,
            profileImage: true,
          },
        },
        receiver: {
          select: {
            id: true,
            name: true,
            branch: true,
            year: true,
            bio: true,
            profileImage: true,
          },
        },
        skill: {
          select: {
            id: true,
            name: true,
            category: true,
            description: true,
          },
        },
      },
    });

    if (!request) {
      throw new RequestServiceError("Guidance request not found.", 404);
    }

    if (request.senderId !== userId && request.receiverId !== userId) {
      throw new RequestServiceError("Forbidden: You do not have access to this guidance request.", 403);
    }

    return request;
  },
};
