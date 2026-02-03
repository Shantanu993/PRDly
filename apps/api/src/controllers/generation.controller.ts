/**
 * Generation Controller
 * Handles HTTP requests for PRD generation workflow
 */

import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import {
  initializeGenerationSession,
  generateNextQuestion,
  answerQuestion,
  generatePRDSection,
  regenerateSection,
  editSection,
  completeGeneration,
  getGenerationState,
} from "../services/generation.service";
import AppError from "../utils/app-error.util";

// Validation schemas
const answerQuestionSchema = z.object({
  answer: z.string().min(10, "Answer must be at least 10 characters"),
});

const generateSectionSchema = z.object({
  sectionType: z.string(),
});

const editSectionSchema = z.object({
  content: z.string().min(50, "Content must be at least 50 characters"),
});

/**
 * Initialize generation session for a project
 * POST /api/generation/:projectId/initialize
 */
export const initializeGeneration = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { projectId } = req.params;

    // Initialize session
    const state = await initializeGenerationSession(projectId);

    res.json({
      status: "success",
      data: { state },
      message: "Generation session initialized",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get next clarifying question
 * GET /api/generation/:projectId/next-question
 */
export const getNextQuestion = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { projectId } = req.params;

    // Get session
    const state = await getGenerationState(projectId);
    const question = await generateNextQuestion(state.sessionId);

    if (!question) {
      return res.json({
        status: "success",
        data: { question: null },
        message: "No more questions to ask, ready to generate PRD",
      });
    }

    res.json({
      status: "success",
      data: { question },
      message: "Next clarifying question",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Answer a clarifying question
 * POST /api/generation/question/:questionId/answer
 */
export const submitAnswer = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { questionId } = req.params;
    const { answer } = answerQuestionSchema.parse(req.body);

    const state = await answerQuestion(questionId, answer);

    res.json({
      status: "success",
      data: { state },
      message: "Answer submitted successfully",
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError("Validation failed", 400, error.errors[0].message));
    }
    next(error);
  }
};

/**
 * Generate a PRD section
 * POST /api/generation/:projectId/sections
 */
export const generateSection = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { projectId } = req.params;
    const { sectionType } = generateSectionSchema.parse(req.body);

    // Get session
    const state = await getGenerationState(projectId);
    const section = await generatePRDSection(state.sessionId, sectionType);

    res.json({
      status: "success",
      data: { section },
      message: `${sectionType} section generated`,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError("Validation failed", 400, error.errors[0].message));
    }
    next(error);
  }
};

/**
 * Regenerate a PRD section
 * POST /api/generation/sections/:sectionId/regenerate
 */
export const regenerateSectionHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { sectionId } = req.params;
    const section = await regenerateSection(sectionId);

    res.json({
      status: "success",
      data: { section },
      message: "Section regenerated successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Edit a PRD section
 * PATCH /api/generation/sections/:sectionId
 */
export const editSectionHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { sectionId } = req.params;
    const { content } = editSectionSchema.parse(req.body);

    const section = await editSection(sectionId, content);

    res.json({
      status: "success",
      data: { section },
      message: "Section updated successfully",
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError("Validation failed", 400, error.errors[0].message));
    }
    next(error);
  }
};

/**
 * Get current generation state
 * GET /api/generation/:projectId/state
 */
export const getState = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { projectId } = req.params;
    const state = await getGenerationState(projectId);

    res.json({
      status: "success",
      data: { state },
      message: "Current generation state",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Complete generation and create PRD
 * POST /api/generation/:projectId/complete
 */
export const completeGenerationHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { projectId } = req.params;
    const state = await getGenerationState(projectId);

    await completeGeneration(state.sessionId, projectId);

    res.json({
      status: "success",
      data: {},
      message: "PRD generation completed successfully",
    });
  } catch (error) {
    next(error);
  }
};

export default {
  initializeGeneration,
  getNextQuestion,
  submitAnswer,
  generateSection,
  regenerateSectionHandler,
  editSectionHandler,
  getState,
  completeGenerationHandler,
};
