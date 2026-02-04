import { Router } from "express";
import { ProjectController } from "../controllers/project.controller";
import { authenticate } from "../middleware/auth.middleware";
import { checkProjectQuota } from "../middleware/quota.middleware";
import { validate } from "../middleware/validation.middleware";
import { apiLimiter } from "../middleware/rate-limit.middleware";
import { createProjectSchema } from "@ai-pm/shared";

const router = Router();

// All project routes require authentication
router.use(authenticate);

// Apply rate limiting to all project routes
router.use(apiLimiter);

// Get user's quota information
router.get("/quota", ProjectController.getQuota);

// Get all projects
router.get("/", ProjectController.getProjects);

// Create new project (with quota check)
router.post("/", checkProjectQuota, validate(createProjectSchema), ProjectController.createProject);

// Get single project
router.get("/:id", ProjectController.getProject);

// Update project
router.patch("/:id", ProjectController.updateProject);

// Delete project
router.delete("/:id", ProjectController.deleteProject);

export default router;
