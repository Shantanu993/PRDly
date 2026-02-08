import { z } from "zod";

/**
 * PRD validation schemas
 */
export const featureSchema = z.object({
  title: z.string().min(3, "Feature title must be at least 3 characters"),
  description: z.string().min(10, "Feature description must be at least 10 characters"),
  priority: z.enum(["CRITICAL", "HIGH", "MEDIUM", "LOW"]),
  effort: z.enum(["SMALL", "MEDIUM", "LARGE", "XLARGE"]),
  status: z.enum(["PROPOSED", "APPROVED", "IN_PROGRESS", "COMPLETED"]).default("PROPOSED"),
});

export const personaSchema = z.object({
  name: z.string().min(2, "Persona name must be at least 2 characters"),
  role: z.string().min(2, "Role must be at least 2 characters"),
  goals: z.array(z.string()).min(1, "At least one goal is required"),
  painPoints: z.array(z.string()).min(1, "At least one pain point is required"),
  behaviors: z.array(z.string()).default([]),
});

export const userStorySchema = z.object({
  asA: z.string().min(2, "User role is required"),
  iWant: z.string().min(5, "Action description is required"),
  soThat: z.string().min(5, "Goal description is required"),
  acceptanceCriteria: z.array(z.string()).min(1, "At least one acceptance criterion is required"),
  priority: z.enum(["CRITICAL", "HIGH", "MEDIUM", "LOW"]),
});

export const techStackSchema = z.object({
  category: z.enum(["FRONTEND", "BACKEND", "DATABASE", "INFRASTRUCTURE", "DEVOPS", "TESTING"]),
  technology: z.string().min(2, "Technology name is required"),
  reasoning: z.string().min(10, "Reasoning is required"),
  alternatives: z.array(z.string()).default([]),
});

export const riskSchema = z.object({
  title: z.string().min(3, "Risk title is required"),
  description: z.string().min(10, "Risk description is required"),
  likelihood: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]),
  impact: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]),
  mitigation: z.string().min(10, "Mitigation strategy is required"),
});

export const updatePRDSectionSchema = z.object({
  content: z.record(z.any()),
});

export type FeatureInput = z.infer<typeof featureSchema>;
export type PersonaInput = z.infer<typeof personaSchema>;
export type UserStoryInput = z.infer<typeof userStorySchema>;
export type TechStackInput = z.infer<typeof techStackSchema>;
export type RiskInput = z.infer<typeof riskSchema>;
export type UpdatePRDSectionInput = z.infer<typeof updatePRDSectionSchema>;
