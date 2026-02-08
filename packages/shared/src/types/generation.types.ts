/**
 * Stage 3 - Tambo Generative UI Workflow Types
 * 
 * Defines schemas for AI-driven PRD generation using Tambo SDK
 */

/**
 * Product Idea - Input to the generation workflow
 */
export interface ProductIdea {
  title: string;
  rawIdea: string;
  targetAudience?: string;
  problemStatementDraft?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Clarifying Question - Asked by AI to gather more context
 */
export interface ClarifyingQuestion {
  id: string;
  question: string;
  category:
    | "target_audience"
    | "problem"
    | "features"
    | "tech_stack"
    | "success_metrics"
    | "timeline"
    | "budget"
    | "competitive_advantage"
    | "other";
  priority: number;
  answer?: string;
  answeredAt?: Date;
  isRequired: boolean;
  metadata?: Record<string, unknown>;
}

/**
 * PRD Section - Individual section of generated PRD
 */
export interface PRDSection {
  id: string;
  sectionType:
    | "overview"
    | "problem_statement"
    | "target_audience"
    | "goals"
    | "features"
    | "personas"
    | "user_stories"
    | "tech_stack"
    | "risks"
    | "success_metrics";
  content: string;
  isGenerated: boolean;
  isEdited: boolean;
  regenerationCount: number;
  generatedAt: Date;
  updatedAt: Date;
}

/**
 * Generation State - Current state of the AI workflow
 */
export interface GenerationState {
  sessionId: string;
  projectId: string;
  status: "idle" | "asking_questions" | "generating" | "completing" | "completed" | "error";
  currentPhase: "clarifying" | "generating" | null;
  questionsAnswered: number;
  totalQuestions: number;
  generatedSections: string[];
  lastActivityAt: Date;
  errorMessage?: string;
  progress: {
    clarifyingProgress: number; // 0-100
    generatingProgress: number; // 0-100
    totalProgress: number; // 0-100
  };
}

/**
 * AI Decision - What the AI has decided to do next
 */
export interface AIDecision {
  action: "ask_question" | "generate_section" | "refine_answer" | "complete";
  reasoning: string;
  nextQuestion?: ClarifyingQuestion;
  nextSection?: {
    sectionType: string;
    context: string;
    criteria?: string[];
  };
  confidence: number; // 0-1
  metadata?: Record<string, unknown>;
}

/**
 * Generation Request - Frontend requests generation
 */
export interface GenerationRequest {
  projectId: string;
  productIdea: ProductIdea;
  answers?: Record<string, string>; // question_id -> answer
  requestedSections?: string[];
}

/**
 * Generation Response - Result from generation endpoint
 */
export interface GenerationResponse {
  sessionId: string;
  state: GenerationState;
  decision: AIDecision;
  sections?: PRDSection[];
  questions?: ClarifyingQuestion[];
  message: string;
}

/**
 * Tambo Agent Configuration
 */
export interface TamboAgentConfig {
  systemPrompt: string;
  temperature: number;
  maxTokens: number;
  tools: string[];
  model: string;
  instructions?: {
    clarifyingPhase: string;
    generatingPhase: string;
    completingPhase: string;
  };
}

/**
 * Complete PRD Output
 */
export interface CompletePRD {
  overview: string;
  problemStatement: string;
  targetAudience: string;
  goals: Record<string, string>;
  features: Features[];
  personas: Persona[];
  userStories: UserStory[];
  techStack: TechStack;
  risks: Risk[];
  successMetrics: SuccessMetric[];
  generatedAt: Date;
}

export interface Features {
  id: string;
  name: string;
  description: string;
  priority: "critical" | "high" | "medium" | "low";
  acceptance_criteria: string[];
}

export interface Persona {
  id: string;
  name: string;
  role: string;
  description: string;
  goals: string[];
  painPoints: string[];
  motivations: string[];
}

export interface UserStory {
  id: string;
  persona: string;
  action: string;
  benefit: string;
  acceptance_criteria: string[];
}

export interface TechStack {
  backend?: string[];
  frontend?: string[];
  database?: string[];
  infrastructure?: string[];
  thirdParty?: string[];
}

export interface Risk {
  id: string;
  description: string;
  impact: "critical" | "high" | "medium" | "low";
  probability: "high" | "medium" | "low";
  mitigation: string;
}

export interface SuccessMetric {
  id: string;
  name: string;
  description: string;
  target: string;
  measurementMethod: string;
}

/**
 * Error Response for generation failures
 */
export interface GenerationError {
  code: "GENERATION_FAILED" | "INVALID_REQUEST" | "RATE_LIMITED" | "UNAUTHORIZED";
  message: string;
  details?: Record<string, unknown>;
}
