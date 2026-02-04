/**
 * Generation Service
 * Orchestrates PRD generation workflow using Tambo AI
 */

import { PrismaClient } from "@prisma/client";
import { GenerationState } from "@ai-pm/shared";
import { QUESTION_TEMPLATES, PRD_SECTIONS, WORKFLOW_RULES } from "../config/tambo.config";
import { tamboAIService } from "./tambo.service";

// Type definitions for API layer
interface ClarifyingQuestion {
  id: string;
  question: string;
  category: string;
  priority: number;
  isRequired: boolean;
  answer: string | null;
  answeredAt: Date | null;
}

interface PRDSection {
  id: string;
  sectionType: string;
  content: string;
  isGenerated: boolean;
  isEdited: boolean;
  regenerationCount: number;
  generatedAt: Date;
  updatedAt: Date;
}

const prisma = new PrismaClient();

/**
 * Initializes a new generation session for a project
 */
export async function initializeGenerationSession(projectId: string): Promise<GenerationState> {
  // Check if session already exists
  let session = await prisma.generationSession.findUnique({
    where: { projectId },
  });

  if (!session) {
    // Create new session
    session = await prisma.generationSession.create({
      data: {
        projectId,
        status: "ASKING_QUESTIONS",
        currentPhase: "clarifying",
        questionsAnswered: 0,
        totalQuestions: 0,
        generatedSections: [],
      },
    });
  }

  return mapToGenerationState(session);
}

/**
 * Generate the next clarifying question using Tambo AI
 */
export async function generateNextQuestion(sessionId: string): Promise<ClarifyingQuestion | null> {
  const session = await prisma.generationSession.findUnique({
    where: { id: sessionId },
    include: {
      clarifyingQuestions: true,
      project: true,
    },
  });

  if (!session) {
    throw new Error("Session not found");
  }

  // Check if we've asked enough questions
  const totalAsked = session.clarifyingQuestions.length;
  if (totalAsked >= WORKFLOW_RULES.MAX_CLARIFYING_QUESTIONS) {
    return null;
  }

  // Get categories already covered
  const coveredCategories = new Set(session.clarifyingQuestions.map((q) => q.category));

  // Find next category to ask about
  const possibleCategories = Object.keys(QUESTION_TEMPLATES);
  let nextCategory: string | null = null;

  for (const category of possibleCategories) {
    if (!coveredCategories.has(category)) {
      nextCategory = category;
      break;
    }
  }

  if (!nextCategory) {
    // All categories covered, cycle back with follow-ups
    nextCategory = possibleCategories[totalAsked % possibleCategories.length];
  }

  // Generate question using Tambo AI
  try {
    const previousQuestions = session.clarifyingQuestions.map((q) => q.question);
    const previousAnswers = session.clarifyingQuestions.map((q) => q.answer || "");
    const productIdea = (session.project as any)?.rawIdea || "";

    const questionText = await tamboAIService.generateClarifyingQuestion(
      productIdea,
      previousQuestions,
      previousAnswers,
      nextCategory,
    );

    // Create question in database
    const question = await prisma.clarifyingQuestion.create({
      data: {
        sessionId,
        question: questionText,
        category: nextCategory,
        priority: totalAsked,
        isRequired: totalAsked < WORKFLOW_RULES.MIN_CLARIFYING_QUESTIONS,
      },
    });

    await prisma.generationSession.update({
      where: { id: sessionId },
      data: { totalQuestions: totalAsked + 1 },
    });

    return {
      id: question.id,
      question: question.question,
      category: question.category,
      priority: question.priority,
      isRequired: question.isRequired,
      answer: question.answer || null,
      answeredAt: question.answeredAt || null,
    };
  } catch (error) {
    console.error("Error generating question with Tambo:", error);
    // Fallback to template if Tambo fails
    const templates = QUESTION_TEMPLATES[nextCategory as keyof typeof QUESTION_TEMPLATES] || {
      examples: ["Tell me more about your product idea."],
    };
    const questionText = templates.examples[totalAsked % templates.examples.length];

    const question = await prisma.clarifyingQuestion.create({
      data: {
        sessionId,
        question: questionText,
        category: nextCategory,
        priority: totalAsked,
        isRequired: totalAsked < WORKFLOW_RULES.MIN_CLARIFYING_QUESTIONS,
      },
    });

    await prisma.generationSession.update({
      where: { id: sessionId },
      data: { totalQuestions: totalAsked + 1 },
    });

    return {
      id: question.id,
      question: question.question,
      category: question.category,
      priority: question.priority,
      isRequired: question.isRequired,
      answer: question.answer || null,
      answeredAt: question.answeredAt || null,
    };
  }
}

/**
 * Record an answer to a clarifying question
 */
export async function answerQuestion(questionId: string, answer: string): Promise<GenerationState> {
  const question = await prisma.clarifyingQuestion.update({
    where: { id: questionId },
    data: {
      answer,
      answeredAt: new Date(),
    },
    include: {
      session: true,
    },
  });

  // Update session answer count
  const session = await prisma.generationSession.findUnique({
    where: { id: question.sessionId },
    include: { clarifyingQuestions: true },
  });

  if (!session) {
    throw new Error("Session not found");
  }

  const answeredCount = session.clarifyingQuestions.filter((q) => q.answer).length;

  // If minimum questions answered, move to generation phase
  if (answeredCount >= WORKFLOW_RULES.MIN_CLARIFYING_QUESTIONS) {
    await prisma.generationSession.update({
      where: { id: question.sessionId },
      data: {
        status: "GENERATING",
        currentPhase: "generating",
        questionsAnswered: answeredCount,
      },
    });
  } else {
    await prisma.generationSession.update({
      where: { id: question.sessionId },
      data: { questionsAnswered: answeredCount },
    });
  }

  return mapToGenerationState(question.session);
}

/**
 * Generate a PRD section using Tambo AI
 */
export async function generatePRDSection(
  sessionId: string,
  sectionType: string,
): Promise<PRDSection> {
  const session = await prisma.generationSession.findUnique({
    where: { id: sessionId },
    include: {
      clarifyingQuestions: true,
      project: true,
    },
  });

  if (!session) {
    throw new Error("Session not found");
  }

  try {
    // Get product idea and Q&A
    const productIdea = (session.project as any)?.rawIdea || "";
    const questionsAndAnswers = session.clarifyingQuestions
      .filter((q) => q.answer)
      .map((q) => ({
        question: q.question,
        answer: q.answer!,
      }));

    // Generate content using Tambo AI
    const content = await tamboAIService.generatePRDSection(
      sectionType,
      productIdea,
      questionsAndAnswers,
    );

    const section = await prisma.pRDSection.create({
      data: {
        sessionId,
        sectionType,
        content,
        isGenerated: true,
        generatedAt: new Date(),
      },
    });

    // Update session
    const generatedSections = [...session.generatedSections, sectionType];
    await prisma.generationSession.update({
      where: { id: sessionId },
      data: { generatedSections },
    });

    return mapToSection(section);
  } catch (error) {
    console.error("Error generating PRD section with Tambo:", error);

    // Fallback if Tambo fails
    const fallbackContent = `# ${sectionType.replace(/_/g, " ").toUpperCase()}

This section could not be auto-generated. Please edit to add your content.

**Note:** Tambo AI generation encountered an error. Please check your Tambo API configuration at https://tambo.co/dashboard`;

    const section = await prisma.pRDSection.create({
      data: {
        sessionId,
        sectionType,
        content: fallbackContent,
        isGenerated: false,
        generatedAt: new Date(),
      },
    });

    // Still update session with attempted section
    const generatedSections = [...session.generatedSections, sectionType];
    await prisma.generationSession.update({
      where: { id: sessionId },
      data: { generatedSections },
    });

    return mapToSection(section);
  }
}

/**
 * Regenerate a PRD section with Tambo refinement
 */
export async function regenerateSection(sectionId: string, feedback?: string): Promise<PRDSection> {
  const section = await prisma.pRDSection.findUnique({
    where: { id: sectionId },
    include: { session: true },
  });

  if (!section) {
    throw new Error("Section not found");
  }

  if (section.regenerationCount >= WORKFLOW_RULES.MAX_REGENERATIONS) {
    throw new Error(`Maximum regenerations (${WORKFLOW_RULES.MAX_REGENERATIONS}) reached`);
  }

  try {
    // Use Tambo to refine the section
    const feedbackText = feedback || "Please improve the quality and clarity of this section.";
    const newContent = await tamboAIService.refinePRDSection(
      section.sectionType,
      section.content,
      feedbackText,
    );

    const updated = await prisma.pRDSection.update({
      where: { id: sectionId },
      data: {
        content: newContent,
        regenerationCount: section.regenerationCount + 1,
        updatedAt: new Date(),
      },
    });

    return mapToSection(updated);
  } catch (error) {
    console.error("Error regenerating section with Tambo:", error);
    // If Tambo fails, at least increment the counter
    const updated = await prisma.pRDSection.update({
      where: { id: sectionId },
      data: {
        regenerationCount: section.regenerationCount + 1,
        updatedAt: new Date(),
      },
    });
    return mapToSection(updated);
  }
}

/**
 * Update a PRD section with user edits
 */
export async function editSection(sectionId: string, newContent: string): Promise<PRDSection> {
  const section = await prisma.pRDSection.update({
    where: { id: sectionId },
    data: {
      content: newContent,
      isEdited: true,
      editHistory: {
        lastEditedAt: new Date().toISOString(),
      },
    },
  });

  return mapToSection(section);
}

/**
 * Complete generation and create final PRD
 */
export async function completeGeneration(sessionId: string, projectId: string): Promise<void> {
  const session = await prisma.generationSession.findUnique({
    where: { id: sessionId },
    include: { sections: true },
  });

  if (!session) {
    throw new Error("Session not found");
  }

  // Get all generated sections
  const sections = session.sections;

  // Compile sections into PRD
  const prdData: any = {
    projectId,
    overview: sections.find((s) => s.sectionType === "overview")?.content || "",
    problemStatement: sections.find((s) => s.sectionType === "problem_statement")?.content || "",
    targetAudience: sections.find((s) => s.sectionType === "target_audience")?.content || "",
    goals: asJson(sections.find((s) => s.sectionType === "goals")?.content),
    features: asJson(sections.find((s) => s.sectionType === "features")?.content),
    personas: asJson(sections.find((s) => s.sectionType === "personas")?.content),
    userStories: asJson(sections.find((s) => s.sectionType === "user_stories")?.content),
    techStack: asJson(sections.find((s) => s.sectionType === "tech_stack")?.content),
    risks: asJson(sections.find((s) => s.sectionType === "risks")?.content),
    successMetrics: asJson(sections.find((s) => s.sectionType === "success_metrics")?.content),
  };

  // Create or update PRD
  await prisma.pRD.upsert({
    where: { projectId },
    create: prdData,
    update: prdData,
  });

  // Update session and project status
  await Promise.all([
    prisma.generationSession.update({
      where: { id: sessionId },
      data: { status: "COMPLETED" },
    }),
    prisma.project.update({
      where: { id: projectId },
      data: { status: "COMPLETED" },
    }),
  ]);
}

/**
 * Get the current generation state
 */
export async function getGenerationState(sessionId: string): Promise<GenerationState> {
  const session = await prisma.generationSession.findUnique({
    where: { id: sessionId },
    include: {
      clarifyingQuestions: true,
      sections: true,
    },
  });

  if (!session) {
    throw new Error("Session not found");
  }

  return mapToGenerationState(session);
}

/**
 * Helper: Map database session to GenerationState
 */
function mapToGenerationState(session: any): GenerationState {
  const clarifyingProgress = Math.min(
    (session.questionsAnswered / Math.max(session.totalQuestions, 1)) * 100,
    100,
  );
  const generatingProgress = (session.generatedSections.length / PRD_SECTIONS.length) * 100;
  const totalProgress =
    session.currentPhase === "clarifying"
      ? clarifyingProgress / 2 // Clarifying is first half
      : 50 + generatingProgress / 2; // Generating is second half

  return {
    sessionId: session.id,
    projectId: session.projectId,
    status: session.status as any,
    currentPhase: session.currentPhase as any,
    questionsAnswered: session.questionsAnswered,
    totalQuestions: session.totalQuestions,
    generatedSections: session.generatedSections,
    lastActivityAt: session.lastActivityAt,
    errorMessage: session.errorMessage || undefined,
    progress: {
      clarifyingProgress: Math.round(clarifyingProgress),
      generatingProgress: Math.round(generatingProgress),
      totalProgress: Math.round(totalProgress),
    },
  };
}

/**
 * Helper: Map database section to PRDSection
 */
function mapToSection(section: any): PRDSection {
  return {
    id: section.id,
    sectionType: section.sectionType,
    content: section.content,
    isGenerated: section.isGenerated,
    isEdited: section.isEdited,
    regenerationCount: section.regenerationCount,
    generatedAt: section.generatedAt,
    updatedAt: section.updatedAt,
  };
}

/**
 * Helper: Parse JSON or return empty array
 */
function asJson(content: string | undefined) {
  if (!content) return [];
  try {
    return JSON.parse(content);
  } catch {
    return [];
  }
}

export default {
  initializeGenerationSession,
  generateNextQuestion,
  answerQuestion,
  generatePRDSection,
  regenerateSection,
  editSection,
  completeGeneration,
  getGenerationState,
};
