/**
 * PRD (Product Requirements Document) domain types
 */
export interface PRD {
  id: string;
  projectId: string;
  version: number;
  status: PRDStatus;
  createdAt: Date;
  updatedAt: Date;
}

export enum PRDStatus {
  DRAFT = "DRAFT",
  COMPLETE = "COMPLETE",
  PUBLISHED = "PUBLISHED",
}

export interface PRDSection {
  id: string;
  prdId: string;
  type: PRDSectionType;
  title: string;
  content: Record<string, any>;
  order: number;
  status: SectionStatus;
  createdAt: Date;
  updatedAt: Date;
}

export enum PRDSectionType {
  OVERVIEW = "OVERVIEW",
  GOALS = "GOALS",
  PERSONAS = "PERSONAS",
  FEATURES = "FEATURES",
  USER_STORIES = "USER_STORIES",
  TECH_STACK = "TECH_STACK",
  RISKS = "RISKS",
  SUCCESS_METRICS = "SUCCESS_METRICS",
}

export enum SectionStatus {
  PENDING = "PENDING",
  GENERATING = "GENERATING",
  COMPLETE = "COMPLETE",
  NEEDS_REVIEW = "NEEDS_REVIEW",
}

export interface Feature {
  id: string;
  prdId: string;
  title: string;
  description: string;
  priority: FeaturePriority;
  effort: FeatureEffort;
  status: FeatureStatus;
  order: number;
  createdAt: Date;
}

export enum FeaturePriority {
  CRITICAL = "CRITICAL",
  HIGH = "HIGH",
  MEDIUM = "MEDIUM",
  LOW = "LOW",
}

export enum FeatureEffort {
  SMALL = "SMALL",
  MEDIUM = "MEDIUM",
  LARGE = "LARGE",
  XLARGE = "XLARGE",
}

export enum FeatureStatus {
  PROPOSED = "PROPOSED",
  APPROVED = "APPROVED",
  IN_PROGRESS = "IN_PROGRESS",
  COMPLETED = "COMPLETED",
}

export interface Persona {
  id: string;
  prdId: string;
  name: string;
  role: string;
  goals: string[];
  painPoints: string[];
  behaviors: string[];
  order: number;
  createdAt: Date;
}

export interface UserStory {
  id: string;
  prdId: string;
  featureId: string | null;
  personaId: string | null;
  asA: string;
  iWant: string;
  soThat: string;
  acceptanceCriteria: string[];
  priority: FeaturePriority;
  createdAt: Date;
}

export interface TechStackRecommendation {
  id: string;
  prdId: string;
  category: TechCategory;
  technology: string;
  reasoning: string;
  alternatives: string[];
  order: number;
  createdAt: Date;
}

export enum TechCategory {
  FRONTEND = "FRONTEND",
  BACKEND = "BACKEND",
  DATABASE = "DATABASE",
  INFRASTRUCTURE = "INFRASTRUCTURE",
  DEVOPS = "DEVOPS",
  TESTING = "TESTING",
}

export interface Risk {
  id: string;
  prdId: string;
  title: string;
  description: string;
  likelihood: RiskLevel;
  impact: RiskLevel;
  mitigation: string;
  order: number;
  createdAt: Date;
}

export enum RiskLevel {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
  CRITICAL = "CRITICAL",
}
