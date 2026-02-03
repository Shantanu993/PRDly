import { Response, NextFunction } from "express";
import { ProjectService } from "../services/project.service";
import { AuthRequest } from "../middleware/auth.middleware";
import { ProjectStatus } from "@prisma/client";

export class ProjectController {
  /**
   * Create a new project
   * POST /api/projects
   */
  static async createProject(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: "error",
          message: "Authentication required",
        });
      }

      const { title, rawIdea } = req.body;

      const project = await ProjectService.createProject({
        userId: req.user.id,
        title,
        rawIdea,
      });

      res.status(201).json({
        status: "success",
        data: { project },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all projects for current user
   * GET /api/projects
   */
  static async getProjects(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: "error",
          message: "Authentication required",
        });
      }

      const { status, limit, offset } = req.query;

      const result = await ProjectService.getUserProjects(req.user.id, {
        status: status as ProjectStatus | undefined,
        limit: limit ? parseInt(limit as string) : undefined,
        offset: offset ? parseInt(offset as string) : undefined,
      });

      res.status(200).json({
        status: "success",
        data: {
          projects: result.projects,
          total: result.total,
          limit: limit ? parseInt(limit as string) : 50,
          offset: offset ? parseInt(offset as string) : 0,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get a single project
   * GET /api/projects/:id
   */
  static async getProject(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: "error",
          message: "Authentication required",
        });
      }

      const { id } = req.params;

      const project = await ProjectService.getProjectById(id, req.user.id);

      res.status(200).json({
        status: "success",
        data: { project },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update a project
   * PATCH /api/projects/:id
   */
  static async updateProject(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: "error",
          message: "Authentication required",
        });
      }

      const { id } = req.params;
      const { title, rawIdea, status } = req.body;

      const project = await ProjectService.updateProject(id, req.user.id, {
        title,
        rawIdea,
        status,
      });

      res.status(200).json({
        status: "success",
        data: { project },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete a project
   * DELETE /api/projects/:id
   */
  static async deleteProject(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: "error",
          message: "Authentication required",
        });
      }

      const { id } = req.params;

      await ProjectService.deleteProject(id, req.user.id);

      res.status(200).json({
        status: "success",
        message: "Project deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user's quota information
   * GET /api/projects/quota
   */
  static async getQuota(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: "error",
          message: "Authentication required",
        });
      }

      const quota = await ProjectService.getUserQuota(req.user.id);

      res.status(200).json({
        status: "success",
        data: { quota },
      });
    } catch (error) {
      next(error);
    }
  }
}
