import { z } from "zod";

export const createReportSchema = z.object({
  reportedUserId: z.string().min(1, "Reported user ID is required"),
  reason: z.enum(
    [
      "Harassment",
      "Spam",
      "Inappropriate content",
      "Fake/misleading profile",
      "Abuse of platform",
      "Other",
    ],
    { message: "Please select a valid report reason" }
  ),
  description: z.string().max(1000, "Description cannot exceed 1000 characters").optional().nullable(),
});

export const updateReportStatusSchema = z.object({
  status: z.enum(["PENDING", "REVIEWED", "RESOLVED", "DISMISSED"], {
    message: "Status must be PENDING, REVIEWED, RESOLVED, or DISMISSED",
  }),
});

export type CreateReportInput = z.infer<typeof createReportSchema>;
export type UpdateReportStatusInput = z.infer<typeof updateReportStatusSchema>;
