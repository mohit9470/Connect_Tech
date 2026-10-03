import { z } from "zod";

export const updateUserAccountStatusSchema = z.object({
  accountStatus: z.enum(["ACTIVE", "SUSPENDED", "PENDING_VERIFICATION"], {
    message: "Status must be ACTIVE, SUSPENDED, or PENDING_VERIFICATION",
  }),
});

export const adminCreateSkillSchema = z.object({
  name: z.string().min(2, "Skill name must be at least 2 characters long"),
  category: z.string().min(2, "Category must be at least 2 characters long"),
  description: z.string().min(5, "Description must be at least 5 characters long"),
});

export const adminUpdateSkillSchema = z.object({
  name: z.string().min(2, "Skill name must be at least 2 characters long").optional(),
  category: z.string().min(2, "Category must be at least 2 characters long").optional(),
  description: z.string().min(5, "Description must be at least 5 characters long").optional(),
});

export type UpdateUserAccountStatusInput = z.infer<typeof updateUserAccountStatusSchema>;
export type AdminCreateSkillInput = z.infer<typeof adminCreateSkillSchema>;
export type AdminUpdateSkillInput = z.infer<typeof adminUpdateSkillSchema>;
