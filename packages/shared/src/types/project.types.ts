/**
 * Project domain types
 */
export interface Project {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  rawIdea: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum ProjectStatus {
  DRAFT = "DRAFT",
  CLARIFYING = "CLARIFYING",
  GENERATING = "GENERATING",
  COMPLETED = "COMPLETED",
  ARCHIVED = "ARCHIVED",
}

export interface ProductIdea {
  id: string;
  projectId: string;
  rawText: string;
  parsedGoal: string | null;
  parsedAudience: string | null;
  isAmbiguous: boolean;
  createdAt: Date;
}

export interface ClarifyingQuestion {
  id: string;
  projectId: string;
  question: string;
  answer: string | null;
  order: number;
  createdAt: Date;
  answeredAt: Date | null;
}
