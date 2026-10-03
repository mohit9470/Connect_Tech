import { z } from "zod";

export const updateProfileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters long"),
  branch: z.string().min(1, "Branch is required"),
  year: z.string().min(1, "Year is required"),
  bio: z.string().max(500, "Bio cannot exceed 500 characters").optional(),
  profileImage: z.string().optional(),
});

export const addUserSkillSchema = z.object({
  skillId: z.string().min(1, "Please select a skill"),
  proficiencyLevel: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"]),
  canTeach: z.boolean(),
});

export const updateUserSkillSchema = z.object({
  proficiencyLevel: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"]),
  canTeach: z.boolean(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type AddUserSkillInput = z.infer<typeof addUserSkillSchema>;
export type UpdateUserSkillInput = z.infer<typeof updateUserSkillSchema>;
