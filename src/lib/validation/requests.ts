import { z } from "zod";

export const createRequestSchema = z.object({
  receiverId: z.string().min(1, "Receiver ID is required"),
  skillId: z.string().min(1, "Skill ID is required"),
  message: z
    .string()
    .min(5, "Guidance request message must be at least 5 characters long")
    .max(500, "Message cannot exceed 500 characters"),
});

export const updateRequestStatusSchema = z.object({
  status: z.enum(["ACCEPTED", "REJECTED", "COMPLETED"]),
});

export type CreateRequestInput = z.infer<typeof createRequestSchema>;
export type UpdateRequestStatusInput = z.infer<typeof updateRequestStatusSchema>;
