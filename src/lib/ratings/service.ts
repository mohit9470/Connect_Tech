import { prisma } from "@/lib/db/prisma";
import { RequestStatus } from "@prisma/client";

export class RatingServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number = 400) {
    super(message);
    this.name = "RatingServiceError";
    this.statusCode = statusCode;
  }
}

export const ratingService = {
  /**
   * Creates a peer rating for a COMPLETED GuidanceRequest.
   * Strictly verifies authentication, completion status, participant ownership,
   * self-rating prevention, and duplicate rating prevention.
   */
  async createRating(
    reviewerId: string,
    data: {
      guidanceRequestId: string;
      communicationScore: number;
      knowledgeScore: number;
      helpfulnessScore: number;
      comment?: string | null;
    }
  ) {
    const { guidanceRequestId, communicationScore, knowledgeScore, helpfulnessScore, comment } = data;

    // RULE 1: Authentication Check
    if (!reviewerId) {
      throw new RatingServiceError("Authentication required.", 401);
    }

    // RULE 2: Score Range Validation
    if (
      communicationScore < 1 || communicationScore > 5 ||
      knowledgeScore < 1 || knowledgeScore > 5 ||
      helpfulnessScore < 1 || helpfulnessScore > 5
    ) {
      throw new RatingServiceError("Scores must be between 1 and 5.", 400);
    }

    // RULE 3: GuidanceRequest Existence Check
    const request = await prisma.guidanceRequest.findUnique({
      where: { id: guidanceRequestId },
      include: {
        sender: { select: { id: true, name: true } },
        receiver: { select: { id: true, name: true } },
      },
    });

    if (!request) {
      throw new RatingServiceError("Guidance request not found.", 404);
    }

    // RULE 4: GuidanceRequest Completion Check
    if (request.status !== RequestStatus.COMPLETED) {
      throw new RatingServiceError(
        "Feedback can only be submitted after the guidance interaction is completed.",
        400
      );
    }

    // RULE 5: Participant Check
    const isSender = reviewerId === request.senderId;
    const isReceiver = reviewerId === request.receiverId;

    if (!isSender && !isReceiver) {
      throw new RatingServiceError(
        "Forbidden: Only participants in this guidance request can submit feedback.",
        403
      );
    }

    // Determine the receiver of the rating (the other participant)
    const receiverId = isSender ? request.receiverId : request.senderId;

    // RULE 6: Self-Rating Prevention
    if (reviewerId === receiverId) {
      throw new RatingServiceError("You cannot submit a peer rating for yourself.", 400);
    }

    // RULE 7: Duplicate Rating Check
    const existingRating = await prisma.rating.findUnique({
      where: {
        guidanceRequestId_reviewerId: {
          guidanceRequestId,
          reviewerId,
        },
      },
    });

    if (existingRating) {
      throw new RatingServiceError(
        "You have already submitted feedback for this guidance interaction.",
        409
      );
    }

    // Create Rating in Database
    const rating = await prisma.rating.create({
      data: {
        guidanceRequestId,
        reviewerId,
        receiverId,
        communicationScore,
        knowledgeScore,
        helpfulnessScore,
        comment: comment?.trim() || null,
      },
      include: {
        reviewer: { select: { id: true, name: true } },
        receiver: { select: { id: true, name: true } },
        guidanceRequest: { select: { id: true, skillId: true } },
      },
    });

    return rating;
  },

  /**
   * Retrieves aggregate ratings summary for a given student profile.
   */
  async getUserRatingSummary(userId: string) {
    if (!userId) {
      throw new RatingServiceError("User ID is required.", 400);
    }

    const ratings = await prisma.rating.findMany({
      where: { receiverId: userId },
      select: {
        communicationScore: true,
        knowledgeScore: true,
        helpfulnessScore: true,
        comment: true,
        createdAt: true,
        reviewer: {
          select: {
            id: true,
            name: true,
            profileImage: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    if (ratings.length === 0) {
      return {
        totalRatings: 0,
        overallAverage: null,
        communicationAverage: null,
        knowledgeAverage: null,
        helpfulnessAverage: null,
        reviews: [],
      };
    }

    const totalCount = ratings.length;
    const commSum = ratings.reduce((sum, r) => sum + r.communicationScore, 0);
    const knowSum = ratings.reduce((sum, r) => sum + r.knowledgeScore, 0);
    const helpSum = ratings.reduce((sum, r) => sum + r.helpfulnessScore, 0);

    const communicationAverage = Number((commSum / totalCount).toFixed(1));
    const knowledgeAverage = Number((knowSum / totalCount).toFixed(1));
    const helpfulnessAverage = Number((helpSum / totalCount).toFixed(1));
    const overallAverage = Number(
      ((communicationAverage + knowledgeAverage + helpfulnessAverage) / 3).toFixed(1)
    );

    return {
      totalRatings: totalCount,
      overallAverage,
      communicationAverage,
      knowledgeAverage,
      helpfulnessAverage,
      reviews: ratings,
    };
  },

  /**
   * Checks whether a specific user has submitted a rating for a guidance request.
   */
  async hasUserRatedRequest(guidanceRequestId: string, userId: string): Promise<boolean> {
    if (!userId || !guidanceRequestId) return false;
    const rating = await prisma.rating.findUnique({
      where: {
        guidanceRequestId_reviewerId: {
          guidanceRequestId,
          reviewerId: userId,
        },
      },
      select: { id: true },
    });
    return !!rating;
  },
};
