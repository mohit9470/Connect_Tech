import { z } from "zod";

export const createRatingSchema = z.object({
  guidanceRequestId: z.string().min(1, "Guidance request ID is required"),
  communicationScore: z
    .number()
    .int("Communication score must be an integer")
    .min(1, "Score must be at least 1")
    .max(5, "Score cannot exceed 5"),
  knowledgeScore: z
    .number()
    .int("Knowledge score must be an integer")
    .min(1, "Score must be at least 1")
    .max(5, "Score cannot exceed 5"),
  helpfulnessScore: z
    .number()
    .int("Helpfulness score must be an integer")
    .min(1, "Score must be at least 1")
    .max(5, "Score cannot exceed 5"),
  comment: z
    .string()
    .max(500, "Comment cannot exceed 500 characters")
    .optional()
    .nullable(),
});

export type CreateRatingInput = z.infer<typeof createRatingSchema>;
