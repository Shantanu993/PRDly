/**
 * PRD Refinement Controller
 * Handles HTTP requests for PRD editing, regeneration, and versioning
 */

import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import {
  initializeEditableSections,
  editSection,
  regenerateSection,
  getDependencyGraph,
  createVersionSnapshot,
  revertToVersion,
  getVersionHistory,
} from "../services/prd-edit.service";
import AppError from "../utils/app-error.util";

// Validation schemas
const editSectionSchema = z.object({
  content: z.string().min(20, "Content must be at least 20 characters"),
  reason: z.string().optional(),
});

const regenerateSchema = z.object({
  sectionType: z.string(),
  reason: z.string().optional(),
  preserveDependentEdits: z.boolean().optional().default(true),
});

const createVersionSchema = z.object({
  changeDescription: z.string().optional(),
});

const revertVersionSchema = z.object({
  versionNumber: z.number().min(1),
});

/**
 * Initialize editable sections for a PRD
 * POST /api/prd/:prdId/initialize-editing
 */
export const initializeEditing = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { prdId } = req.params;

    const sections = await initializeEditableSections(prdId);

    res.json({
      status: "success",
      data: { sections },
      message: "PRD editing initialized",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Edit a PRD section
 * PATCH /api/prd/sections/:sectionId
 */
export const editSectionHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { sectionId } = req.params;
    const userId = (req as any).userId;
    const { content, reason } = editSectionSchema.parse(req.body);

    const section = await editSection(sectionId, content, userId, reason);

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
 *Regenerate a PRD section
 * POST /api/prd/:prdId/sections/:sectionType/regenerate
 */
export const regenerateSectionHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { prdId, sectionType } = req.params;
    const userId = (req as any).userId;
    const { reason, preserveDependentEdits } = regenerateSchema.parse(req.body);

    const result = await regenerateSection(
      {
        prdId,
        sectionType,
        reason,
        preserveDependentEdits,
      },
      userId,
    );

    res.json({
      status: "success",
      data: { result },
      message: "Section regenerated",
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError("Validation failed", 400, error.errors[0].message));
    }
    next(error);
  }
};

/**
 * Get dependency graph for a PRD
 * GET /api/prd/:prdId/dependencies
 */
export const getDependencies = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { prdId } = req.params;

    const graph = await getDependencyGraph(prdId);

    res.json({
      status: "success",
      data: { graph },
      message: "Dependency graph retrieved",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create version snapshot
 * POST /api/prd/:prdId/versions
 */
export const createVersion = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { prdId } = req.params;
    const userId = (req as any).userId;
    const { changeDescription } = createVersionSchema.parse(req.body);

    const version = await createVersionSnapshot(prdId, userId, changeDescription);

    res.json({
      status: "success",
      data: { version },
      message: "Version snapshot created",
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError("Validation failed", 400, error.errors[0].message));
    }
    next(error);
  }
};

/**
 * Get PRD version history
 * GET /api/prd/:prdId/versions
 */
export const getVersions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { prdId } = req.params;

    const versions = await getVersionHistory(prdId);

    res.json({
      status: "success",
      data: { versions },
      message: "Version history retrieved",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Revert to a previous version
 * POST /api/prd/:prdId/versions/:versionNumber/revert
 */
export const revertVersion = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { prdId, versionNumber } = req.params;
    const userId = (req as any).userId;

    await revertToVersion(prdId, parseInt(versionNumber), userId);

    res.json({
      status: "success",
      data: {},
      message: "Reverted to selected version",
    });
  } catch (error) {
    next(error);
  }
};

export default {
  initializeEditing,
  editSectionHandler,
  regenerateSectionHandler,
  getDependencies,
  createVersion,
  getVersions,
  revertVersion,
};
