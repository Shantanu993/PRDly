/**
 * Generation Routes
 * API endpoints for PRD generation workflow
 */

import express, { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import * as generationController from "../controllers/generation.controller";

const router: Router = express.Router();

/**
 * Initialization and state endpoints
 */

// Initialize generation session
router.post("/:projectId/initialize", authenticate, generationController.initializeGeneration);

// Get current generation state
router.get("/:projectId/state", authenticate, generationController.getState);

/**
 * Clarifying phase endpoints
 */

// Get next clarifying question
router.get("/:projectId/next-question", authenticate, generationController.getNextQuestion);

// Submit answer to a clarifying question
router.post("/question/:questionId/answer", authenticate, generationController.submitAnswer);

/**
 * Generation phase endpoints
 */

// Generate a specific PRD section
router.post("/:projectId/sections", authenticate, generationController.generateSection);

// Regenerate a PRD section
router.post(
  "/sections/:sectionId/regenerate",
  authenticate,
  generationController.regenerateSectionHandler,
);

// Edit a PRD section
router.patch("/sections/:sectionId", authenticate, generationController.editSectionHandler);

/**
 * Completion endpoint
 */

// Complete generation and create final PRD
router.post("/:projectId/complete", authenticate, generationController.completeGenerationHandler);

export default router;
