import { z } from "zod";

export const createAssessmentSchema = z.object({
  skillId: z.string().min(1, "Skill is required"),
  title: z.string().min(3, "Title must be at least 3 characters long"),
  description: z.string().min(5, "Description must be at least 5 characters long"),
  passScore: z.number().min(1).max(100).default(70),
});

export const updateAssessmentSchema = z.object({
  skillId: z.string().min(1, "Skill is required"),
  title: z.string().min(3, "Title must be at least 3 characters long"),
  description: z.string().min(5, "Description must be at least 5 characters long"),
  passScore: z.number().min(1).max(100).default(70),
});

export const createQuestionSchema = z.object({
  assessmentId: z.string().min(1, "Assessment ID is required"),
  question: z.string().min(3, "Question text must be at least 3 characters long"),
  optionA: z.string().min(1, "Option A is required"),
  optionB: z.string().min(1, "Option B is required"),
  optionC: z.string().min(1, "Option C is required"),
  optionD: z.string().min(1, "Option D is required"),
  correctAnswer: z.enum(["A", "B", "C", "D"], {
    message: "Correct answer must be A, B, C, or D",
  }),
});

export const updateQuestionSchema = z.object({
  question: z.string().min(3, "Question text must be at least 3 characters long"),
  optionA: z.string().min(1, "Option A is required"),
  optionB: z.string().min(1, "Option B is required"),
  optionC: z.string().min(1, "Option C is required"),
  optionD: z.string().min(1, "Option D is required"),
  correctAnswer: z.enum(["A", "B", "C", "D"]),
});

export const submitAttemptSchema = z.object({
  answers: z.array(
    z.object({
      questionId: z.string().min(1, "Question ID is required"),
      selectedAnswer: z.string().min(1, "Selected answer is required"),
    })
  ).min(1, "At least one answer must be submitted"),
});

export type CreateAssessmentInput = z.infer<typeof createAssessmentSchema>;
export type UpdateAssessmentInput = z.infer<typeof updateAssessmentSchema>;
export type CreateQuestionInput = z.infer<typeof createQuestionSchema>;
export type UpdateQuestionInput = z.infer<typeof updateQuestionSchema>;
export type SubmitAttemptInput = z.infer<typeof submitAttemptSchema>;
