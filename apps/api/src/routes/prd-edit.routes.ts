/**
 * PRD Refinement Routes
 * API endpoints for PRD editing, regeneration, and versioning
 */

import express, { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { requireFeature } from "../middleware/feature-gate.middleware";
import * as prdEditController from "../controllers/prd-edit.controller";

const router: Router = express.Router();

/**
 * Editing endpoints
 */

// Initialize editing for a PRD
router.post("/:prdId/initialize-editing", authenticate, prdEditController.initializeEditing);

// Edit a section
router.patch("/sections/:sectionId", authenticate, prdEditController.editSectionHandler);

// Regenerate a section
router.post(
  "/:prdId/sections/:sectionType/regenerate",
  authenticate,
  prdEditController.regenerateSectionHandler,
);

/**
 * Dependency endpoints
 */

// Get dependency graph
router.get("/:prdId/dependencies", authenticate, prdEditController.getDependencies);

/**
 * Versioning endpoints
 */

// Create version snapshot
router.post(
  "/:prdId/versions",
  authenticate,
  requireFeature("versionHistory"),
  prdEditController.createVersion,
);

// Get version history
router.get(
  "/:prdId/versions",
  authenticate,
  requireFeature("versionHistory"),
  prdEditController.getVersions,
);

// Revert to version
router.post(
  "/:prdId/versions/:versionNumber/revert",
  authenticate,
  requireFeature("versionHistory"),
  prdEditController.revertVersion,
);

export default router;
