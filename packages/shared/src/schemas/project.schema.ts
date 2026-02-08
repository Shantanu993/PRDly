import { z } from "zod";

/**
 * Project validation schemas
 */
export const createProjectSchema = z.object({
  name: z.string().min(3, "Project name must be at least 3 characters"),
  description: z.string().optional(),
  rawIdea: z.string().min(10, "Product idea must be at least 10 characters"),
});

export const updateProjectSchema = z.object({
  name: z.string().min(3, "Project name must be at least 3 characters").optional(),
  description: z.string().optional(),
  status: z.enum(["DRAFT", "CLARIFYING", "GENERATING", "COMPLETED", "ARCHIVED"]).optional(),
});

export const clarifyingQuestionSchema = z.object({
  question: z.string().min(5, "Question must be at least 5 characters"),
  answer: z.string().optional(),
  order: z.number().int().min(0),
});

export const answerQuestionSchema = z.object({
  answer: z.string().min(1, "Answer is required"),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type ClarifyingQuestionInput = z.infer<typeof clarifyingQuestionSchema>;
export type AnswerQuestionInput = z.infer<typeof answerQuestionSchema>;
