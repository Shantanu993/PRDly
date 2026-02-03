/**
 * Tambo Agent Configuration for AI-Driven PRD Generation
 * 
 * Defines system prompts, tools, and orchestration logic for the Tambo AI agent
 */

import {
  TamboAgentConfig,
  ClarifyingQuestion,
  PRDSection,
  AIDecision,
} from "@ai-pm/shared";

/**
 * System prompt for the clarifying phase
 * Guides AI to ask clarifying questions based on the product idea
 */
const CLARIFYING_SYSTEM_PROMPT = `You are an expert product manager and requirements analyst. Your role is to gather detailed information about a product idea to create a comprehensive PRD.

You have been given a product idea and your job is to ask clarifying questions to understand:
1. Target audience and user personas
2. Problem statement and market opportunity
3. Core features and functionality
4. Technical requirements and constraints
5. Success metrics and business goals
6. Timeline and budget considerations

Guidelines:
- Ask ONE clear, specific question at a time
- Prioritize questions that help understand the core product
- Build on previous answers to ask more specific follow-ups
- Be conversational and encouraging
- Ask between 5-10 total questions, depending on complexity
- Focus on high-impact information

Output format: Respond with a JSON object containing the next question.`;

/**
 * System prompt for the generating phase
 * Guides AI to generate PRD sections based on gathered information
 */
const GENERATING_SYSTEM_PROMPT = `You are an expert product manager creating a comprehensive Product Requirements Document (PRD).

Based on the product idea and answers to clarifying questions, generate detailed PRD sections. Each section should:

1. **Overview**: Executive summary of the product, 150-250 words
2. **Problem Statement**: The problem the product solves, 100-150 words
3. **Target Audience**: Detailed description of target users, 100-150 words
4. **Goals**: 3-5 SMART goals for the product
5. **Features**: List of 5-10 core features with descriptions
6. **Personas**: 2-3 detailed user personas
7. **User Stories**: 5-8 user stories in the format "As a [persona], I want [feature] so that [benefit]"
8. **Tech Stack**: Recommended technologies and architecture
9. **Risks**: 3-5 potential risks and mitigation strategies
10. **Success Metrics**: Key metrics to measure product success

Guidelines:
- Be specific and detailed
- Use industry best practices
- Consider scalability and maintainability
- Focus on user value and business impact
- Ensure coherence across all sections

Generate sections one at a time in JSON format, with section type and detailed content.`;

/**
 * System prompt for decision making
 * Guides AI to decide what to do next
 */
const DECISION_SYSTEM_PROMPT = `You are an orchestrator managing the PRD generation workflow.

Based on the current state of the project, decide what to do next:
- Ask another clarifying question (if more information is needed)
- Start generating a specific PRD section
- Complete the generation (when enough information is gathered)

Criteria for each action:
- Ask question: When critical information gaps exist
- Generate section: When enough context is available for that section
- Complete: When all major sections have been generated

Respond with a JSON object containing:
{
  "action": "ask_question" | "generate_section" | "complete",
  "reasoning": "why this action",
  "confidence": 0.0 to 1.0,
  "nextQuestion": {...} // only if action is ask_question
}`;

/**
 * Question templates for common categories
 */
export const QUESTION_TEMPLATES = {
  target_audience: {
    priority: 1,
    examples: [
      "Who are the primary users of this product?",
      "What industries or sectors will this product serve?",
      "Are there secondary or niche audiences to consider?",
    ],
  },
  problem: {
    priority: 2,
    examples: [
      "What specific problem does this product solve?",
      "Why is this problem important to solve now?",
      "What are the current solutions and their limitations?",
    ],
  },
  features: {
    priority: 3,
    examples: [
      "What should be the MVP (Minimum Viable Product) features?",
      "Are there any must-have features vs nice-to-have?",
      "What differentiates your product from competitors?",
    ],
  },
  tech_stack: {
    priority: 4,
    examples: [
      "Do you have any technical constraints or preferences?",
      "What scale do you anticipate (users, data, performance)?",
      "Are there any integration requirements with existing systems?",
    ],
  },
  success_metrics: {
    priority: 5,
    examples: [
      "How will you measure the success of this product?",
      "What are your key performance indicators (KPIs)?",
      "What does success look like in 6 months, 1 year?",
    ],
  },
  timeline: {
    priority: 6,
    examples: [
      "What is your timeline for launch?",
      "Are there any critical deadlines or milestones?",
      "Is this a phased rollout or a big bang launch?",
    ],
  },
  budget: {
    priority: 7,
    examples: [
      "What is your budget for development?",
      "Are there cost constraints or optimization goals?",
    ],
  },
  competitive_advantage: {
    priority: 8,
    examples: [
      "What's your competitive advantage or unique value proposition?",
      "How do you plan to position against existing solutions?",
    ],
  },
};

/**
 * PRD section definitions with generation criteria
 */
export const PRD_SECTIONS = [
  {
    type: "overview",
    title: "Product Overview",
    description: "Executive summary of the product",
    minQuestionsRequired: 2,
    dependencies: ["target_audience", "problem"],
  },
  {
    type: "problem_statement",
    title: "Problem Statement",
    description: "The problem the product solves",
    minQuestionsRequired: 2,
    dependencies: ["problem"],
  },
  {
    type: "target_audience",
    title: "Target Audience",
    description: "Who will use this product",
    minQuestionsRequired: 1,
    dependencies: ["target_audience"],
  },
  {
    type: "goals",
    title: "Product Goals",
    description: "Strategic and tactical goals",
    minQuestionsRequired: 3,
    dependencies: ["target_audience", "problem", "success_metrics"],
  },
  {
    type: "features",
    title: "Features",
    description: "Core features and functionality",
    minQuestionsRequired: 2,
    dependencies: ["features"],
  },
  {
    type: "personas",
    title: "User Personas",
    description: "Detailed user profiles",
    minQuestionsRequired: 2,
    dependencies: ["target_audience"],
  },
  {
    type: "user_stories",
    title: "User Stories",
    description: "User-centric feature descriptions",
    minQuestionsRequired: 3,
    dependencies: ["target_audience", "features"],
  },
  {
    type: "tech_stack",
    title: "Technical Stack",
    description: "Recommended technologies and architecture",
    minQuestionsRequired: 1,
    dependencies: ["tech_stack"],
  },
  {
    type: "risks",
    title: "Risks & Mitigation",
    description: "Potential challenges and solutions",
    minQuestionsRequired: 2,
    dependencies: ["target_audience", "features"],
  },
  {
    type: "success_metrics",
    title: "Success Metrics",
    description: "KPIs and measurement methods",
    minQuestionsRequired: 1,
    dependencies: ["success_metrics"],
  },
];

/**
 * Tambo Agent Configuration
 */
export const TAMBO_CONFIG: TamboAgentConfig = {
  model: "gpt-4-turbo",
  systemPrompt: CLARIFYING_SYSTEM_PROMPT,
  temperature: 0.7,
  maxTokens: 2000,
  tools: [
    "web_search", // For researching competitors and market
    "document_analysis", // For analyzing provided documents
    "structured_output", // For JSON formatting
  ],
  instructions: {
    clarifyingPhase: CLARIFYING_SYSTEM_PROMPT,
    generatingPhase: GENERATING_SYSTEM_PROMPT,
    completingPhase: DECISION_SYSTEM_PROMPT,
  },
};

/**
 * Helper function to determine if enough information has been gathered
 */
export function shouldProgressToGeneration(answeredQuestions: string[]): boolean {
  // Require answers to at least problem, target_audience, and features questions
  const requiredCategories = ["problem", "target_audience", "features"];
  const answeredCategories = new Set<string>();

  QUESTION_TEMPLATES;
  answeredQuestions.forEach((q) => {
    // Determine category from question text
    if (
      q.toLowerCase().includes("problem") ||
      q.toLowerCase().includes("solve")
    ) {
      answeredCategories.add("problem");
    }
    if (
      q.toLowerCase().includes("user") ||
      q.toLowerCase().includes("audience") ||
      q.toLowerCase().includes("industry")
    ) {
      answeredCategories.add("target_audience");
    }
    if (
      q.toLowerCase().includes("feature") ||
      q.toLowerCase().includes("capability")
    ) {
      answeredCategories.add("features");
    }
  });

  return requiredCategories.every((cat) => answeredCategories.has(cat));
}

/**
 * Helper function to get next section to generate
 */
export function getNextSection(
  generatedSections: string[],
  answeredQuestionCategories: string[]
): string | null {
  for (const section of PRD_SECTIONS) {
    // Skip if already generated
    if (generatedSections.includes(section.type)) {
      continue;
    }

    // Check if dependencies are met
    const dependenciesMet = section.dependencies.every((dep) =>
      answeredQuestionCategories.includes(dep)
    );

    if (dependenciesMet) {
      return section.type;
    }
  }

  return null;
}

/**
 * Production rules for the AI workflow
 */
export const WORKFLOW_RULES = {
  // Maximum questions to ask before moving to generation
  MAX_CLARIFYING_QUESTIONS: 10,
  // Minimum questions required before generation can start
  MIN_CLARIFYING_QUESTIONS: 3,
  // Sections to generate in order
  GENERATION_ORDER: [
    "overview",
    "problem_statement",
    "target_audience",
    "goals",
    "features",
    "personas",
    "user_stories",
    "tech_stack",
    "risks",
    "success_metrics",
  ],
  // Confidence threshold for proceeding to next phase
  CONFIDENCE_THRESHOLD: 0.6,
  // Maximum regeneration attempts per section
  MAX_REGENERATIONS: 3,
  // Session timeout in milliseconds
  SESSION_TIMEOUT: 1000 * 60 * 60 * 2, // 2 hours
};

export default TAMBO_CONFIG;
