import { PrismaClient, ProjectStatus } from "@prisma/client";
import { AppError } from "../middleware/error.middleware";
import { TierLimitsUtil } from "../utils/tier-limits.util";

const prisma = new PrismaClient();

interface CreateProjectInput {
  userId: string;
  title: string;
  rawIdea: string;
}

interface UpdateProjectInput {
  title?: string;
  rawIdea?: string;
  status?: ProjectStatus;
}

export class ProjectService {
  /**
   * Create a new project with quota enforcement
   */
  static async createProject(input: CreateProjectInput) {
    const { userId, title, rawIdea } = input;

    // Get user to check quota
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        tier: true,
        projectCount: true,
        customProjectLimit: true,
      },
    });

    if (!user) {
      throw new AppError("User not found", 404);
    }

    // Check quota
    const canCreate = TierLimitsUtil.canCreateProject(
      user.tier,
      user.projectCount,
      user.customProjectLimit,
    );

    if (!canCreate) {
      const limit = TierLimitsUtil.getProjectLimit(user.tier, user.customProjectLimit);
      throw new AppError(
        `Project limit reached. You have ${user.projectCount} of ${limit} projects. Please upgrade your plan to create more.`,
        403,
      );
    }

    // Create project and increment user's project count
    const project = await prisma.$transaction(async (tx) => {
      // Create project
      const newProject = await tx.project.create({
        data: {
          userId,
          title,
          rawIdea,
          status: ProjectStatus.DRAFT,
        },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              name: true,
              tier: true,
            },
          },
        },
      });

      // Increment user's project count
      await tx.user.update({
        where: { id: userId },
        data: {
          projectCount: {
            increment: 1,
          },
        },
      });

      // Update or create usage quota
      await tx.usageQuota.upsert({
        where: { userId },
        create: {
          userId,
          projectsUsed: 1,
          projectsLimit: TierLimitsUtil.getProjectLimit(user.tier, user.customProjectLimit),
        },
        update: {
          projectsUsed: {
            increment: 1,
          },
        },
      });

      return newProject;
    });

    return project;
  }

  /**
   * Get all projects for a user
   */
  static async getUserProjects(
    userId: string,
    filters?: {
      status?: ProjectStatus;
      limit?: number;
      offset?: number;
    },
  ) {
    const where: any = { userId };

    if (filters?.status) {
      where.status = filters.status;
    }

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: filters?.limit || 50,
        skip: filters?.offset || 0,
        include: {
          prd: {
            select: {
              id: true,
              overview: true,
            },
          },
        },
      }),
      prisma.project.count({ where }),
    ]);

    return { projects, total };
  }

  /**
   * Get a single project by ID
   */
  static async getProjectById(projectId: string, userId: string) {
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        userId, // Ensure user owns the project
      },
      include: {
        prd: true,
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            tier: true,
          },
        },
      },
    });

    if (!project) {
      throw new AppError("Project not found", 404);
    }

    return project;
  }

  /**
   * Update a project
   */
  static async updateProject(projectId: string, userId: string, data: UpdateProjectInput) {
    // Verify ownership
    const existingProject = await prisma.project.findFirst({
      where: { id: projectId, userId },
    });

    if (!existingProject) {
      throw new AppError("Project not found", 404);
    }

    const project = await prisma.project.update({
      where: { id: projectId },
      data,
      include: {
        prd: {
          select: {
            id: true,
            overview: true,
          },
        },
      },
    });

    return project;
  }

  /**
   * Delete a project
   */
  static async deleteProject(projectId: string, userId: string) {
    // Verify ownership
    const existingProject = await prisma.project.findFirst({
      where: { id: projectId, userId },
    });

    if (!existingProject) {
      throw new AppError("Project not found", 404);
    }

    // Delete project and decrement count
    await prisma.$transaction(async (tx) => {
      await tx.project.delete({
        where: { id: projectId },
      });

      await tx.user.update({
        where: { id: userId },
        data: {
          projectCount: {
            decrement: 1,
          },
        },
      });

      // Update usage quota
      await tx.usageQuota.update({
        where: { userId },
        data: {
          projectsUsed: {
            decrement: 1,
          },
        },
      });
    });
  }

  /**
   * Get user's quota information
   */
  static async getUserQuota(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        tier: true,
        projectCount: true,
        customProjectLimit: true,
      },
    });

    if (!user) {
      throw new AppError("User not found", 404);
    }

    const limit = TierLimitsUtil.getProjectLimit(user.tier, user.customProjectLimit);
    const remaining = TierLimitsUtil.getRemainingProjects(
      user.tier,
      user.projectCount,
      user.customProjectLimit,
    );
    const canCreate = TierLimitsUtil.canCreateProject(
      user.tier,
      user.projectCount,
      user.customProjectLimit,
    );

    return {
      tier: user.tier,
      projectsUsed: user.projectCount,
      projectsLimit: limit,
      projectsRemaining: remaining,
      canCreateMore: canCreate,
      isUnlimited: TierLimitsUtil.isUnlimited(user.tier),
    };
  }
}
