/**
 * PRD Refinement Service
 * Handles editing, regeneration, versioning, and dependency management
 */

import { PrismaClient } from "@prisma/client";
import {
  EditablePRDSection,
  SectionChange,
  SectionDependency,
  PRDVersion,
  RegenerationRequest,
  RegenerationResponse,
  SECTION_DEPENDENCIES,
  DependencyGraph,
} from "@ai-pm/shared";

const prisma = new PrismaClient();

/**
 * Initialize editable sections from existing PRD
 */
export async function initializeEditableSections(prdId: string): Promise<EditablePRDSection[]> {
  // Check if already initialized
  const existing = await prisma.pRDEditableSection.findMany({
    where: { prdId },
  });

  if (existing.length > 0) {
    return existing.map(mapToEditablePRDSection);
  }

  const prd = await prisma.pRD.findUnique({
    where: { id: prdId },
  });

  if (!prd) {
    throw new Error("PRD not found");
  }

  // Create editable sections from PRD data
  const sectionTypes = [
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
  ];

  const sections = await Promise.all(
    sectionTypes.map((type) => {
      const contentKey = mapSectionTypeToField(type);
      const content = (prd as any)[contentKey] || "";

      return prisma.pRDEditableSection.create({
        data: {
          prdId,
          sectionType: type,
          content: JSON.stringify(content),
          originalContent: JSON.stringify(content),
          isEdited: false,
        },
      });
    }),
  );

  // Create dependencies
  await initializeDependencies(prdId);

  return sections.map(mapToEditablePRDSection);
}

/**
 * Initialize section dependencies
 */
async function initializeDependencies(prdId: string): Promise<void> {
  const sections = await prisma.pRDEditableSection.findMany({
    where: { prdId },
  });

  const sectionMap = new Map(sections.map((s) => [s.sectionType, s.id]));

  for (const [sectionType, deps] of Object.entries(SECTION_DEPENDENCIES)) {
    const fromId = sectionMap.get(sectionType);
    if (!fromId) continue;

    for (const toType of deps.dependsOn) {
      const toId = sectionMap.get(toType);
      if (!toId) continue;

      try {
        await prisma.sectionDependency.create({
          data: {
            fromSectionId: fromId,
            toSectionId: toId,
            dependencyType: "requires_insight",
            description: deps.description,
            isBreakable: false,
          },
        });
      } catch (e) {
        // Dependency might already exist
      }
    }
  }
}

/**
 * Edit a section
 */
export async function editSection(
  sectionId: string,
  newContent: string,
  userId: string,
  reason?: string,
): Promise<EditablePRDSection> {
  const section = await prisma.pRDEditableSection.findUnique({
    where: { id: sectionId },
  });

  if (!section) {
    throw new Error("Section not found");
  }

  // Create change record
  await prisma.sectionChange.create({
    data: {
      sectionId,
      changeType: "edit",
      oldContent: section.content,
      newContent,
      reason,
      createdBy: userId,
    },
  });

  // Update section
  const updated = await prisma.pRDEditableSection.update({
    where: { id: sectionId },
    data: {
      content: newContent,
      isEdited: true,
      editedAt: new Date(),
      editedBy: userId,
    },
  });

  return mapToEditablePRDSection(updated);
}

/**
 * Regenerate a single section with context from dependencies
 */
export async function regenerateSection(
  request: RegenerationRequest,
  userId: string,
): Promise<RegenerationResponse> {
  const prd = await prisma.pRD.findUnique({
    where: { id: request.prdId },
    include: {
      sections: true,
      versions: {
        orderBy: { versionNumber: "desc" },
        take: 1,
      },
    },
  });

  if (!prd || !prd.sections) {
    throw new Error("PRD not found");
  }

  const targetSection = prd.sections.find((s) => s.sectionType === request.sectionType);

  if (!targetSection) {
    throw new Error("Section not found");
  }

  // Get related context from dependent sections
  const deps = await getInboundDependencies(targetSection.id);
  const relatedSections: Record<string, string> = {};

  for (const dep of deps) {
    const relatedSection = await prisma.pRDEditableSection.findUnique({
      where: { id: dep.toSectionId },
    });
    if (relatedSection) {
      relatedSections[relatedSection.sectionType] = relatedSection.content;
    }
  }

  // In real implementation, call Tambo API with context
  // For now, generate mock regenerated content
  const mockRegenerated = await generateRegeneratedContent(
    request.sectionType,
    targetSection.content,
    relatedSections,
  );

  // Create change record
  await prisma.sectionChange.create({
    data: {
      sectionId: targetSection.id,
      changeType: "regenerate",
      oldContent: targetSection.content,
      newContent: mockRegenerated,
      reason: request.reason,
      createdBy: userId,
    },
  });

  // Update section
  await prisma.pRDEditableSection.update({
    where: { id: targetSection.id },
    data: {
      content: mockRegenerated,
      isEdited: false,
      updatedAt: new Date(),
    },
  });

  // Get affected dependents (sections that depend on this one)
  const dependents = await getOutboundDependencies(targetSection.id);

  return {
    sectionId: targetSection.id,
    oldContent: targetSection.content,
    newContent: mockRegenerated,
    affectedSections: dependents.map((d) => d.fromSectionId),
    confidence: 0.85,
    message: `${request.sectionType} has been regenerated. ${dependents.length} dependent sections may need review.`,
  };
}

/**
 * Get sections that this section depends on
 */
async function getInboundDependencies(sectionId: string): Promise<SectionDependency[]> {
  return prisma.sectionDependency.findMany({
    where: { fromSectionId: sectionId },
  });
}

/**
 * Get sections that depend on this section
 */
async function getOutboundDependencies(sectionId: string): Promise<SectionDependency[]> {
  return prisma.sectionDependency.findMany({
    where: { toSectionId: sectionId },
  });
}

/**
 * Get dependency graph
 */
export async function getDependencyGraph(prdId: string): Promise<DependencyGraph> {
  const sections = await prisma.pRDEditableSection.findMany({
    where: { prdId },
  });

  const dependencies = await prisma.sectionDependency.findMany({
    where: {
      OR: [{ fromSection: { prdId } }, { toSection: { prdId } }],
    },
  });

  const sectionMap = new Map(sections.map((s) => [s.id, s.sectionType]));
  const graph: DependencyGraph["sections"] = new Map();

  for (const section of sections) {
    graph.set(section.id, {
      type: section.sectionType,
      dependencies: [],
      dependents: [],
    });
  }

  // Build dependency graph
  for (const dep of dependencies) {
    const fromNode = graph.get(dep.fromSectionId);
    const toNode = graph.get(dep.toSectionId);

    if (fromNode && toNode) {
      fromNode.dependencies.push(dep.toSectionId);
      toNode.dependents.push(dep.fromSectionId);
    }
  }

  // Check for circular dependencies
  const hasCircular = detectCycles(graph);

  return {
    sections: graph,
    hasCircularDeps: hasCircular,
    affectedSections: new Set(),
  };
}

/**
 * Detect circular dependencies
 */
function detectCycles(
  graph: Map<string, { type: string; dependencies: string[]; dependents: string[] }>,
): boolean {
  const visited = new Set<string>();
  const recursionStack = new Set<string>();

  for (const node of graph.keys()) {
    if (hasCycle(node, graph, visited, recursionStack)) {
      return true;
    }
  }

  return false;
}

function hasCycle(
  node: string,
  graph: Map<string, { type: string; dependencies: string[]; dependents: string[] }>,
  visited: Set<string>,
  recursionStack: Set<string>,
): boolean {
  visited.add(node);
  recursionStack.add(node);

  const neighbors = graph.get(node)?.dependencies || [];
  for (const neighbor of neighbors) {
    if (!visited.has(neighbor)) {
      if (hasCycle(neighbor, graph, visited, recursionStack)) {
        return true;
      }
    } else if (recursionStack.has(neighbor)) {
      return true;
    }
  }

  recursionStack.delete(node);
  return false;
}

/**
 * Create a version snapshot
 */
export async function createVersionSnapshot(
  prdId: string,
  userId: string,
  changeDescription?: string,
): Promise<PRDVersion> {
  const prd = await prisma.pRD.findUnique({
    where: { id: prdId },
    include: { sections: true, versions: { select: { versionNumber: true } } },
  });

  if (!prd || !prd.sections) {
    throw new Error("PRD not found");
  }

  const nextVersion = Math.max(...(prd.versions?.map((v) => v.versionNumber) || [0])) + 1;

  // Create snapshot object
  const snapshot = {
    overview: prd.overview,
    problemStatement: prd.problemStatement,
    targetAudience: prd.targetAudience,
    goals: prd.goals,
    features: prd.features,
    personas: prd.personas,
    userStories: prd.userStories,
    techStack: prd.techStack,
    risks: prd.risks,
    successMetrics: prd.successMetrics,
    sections: Object.fromEntries(prd.sections.map((s) => [s.sectionType, s.content])),
  };

  // Get edited sections since last version
  const changes = await prisma.sectionChange.findMany({
    where: { section: { prdId } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const editedSections = Array.from(new Set(changes.map((c) => c.sectionId)));

  const version = await prisma.pRDVersion.create({
    data: {
      prdId,
      versionNumber: nextVersion,
      snapshot,
      changeDescription,
      editedSections,
      createdBy: userId,
    },
  });

  // Update PRD to reference current version
  await prisma.pRD.update({
    where: { id: prdId },
    data: { currentVersionId: version.id },
  });

  return mapToVersion(version);
}

/**
 * Revert to a previous version
 */
export async function revertToVersion(
  prdId: string,
  versionNumber: number,
  userId: string,
): Promise<void> {
  const version = await prisma.pRDVersion.findFirst({
    where: { prdId, versionNumber },
  });

  if (!version) {
    throw new Error("Version not found");
  }

  const snapshot = version.snapshot as any;

  // Update all sections
  const sections = await prisma.pRDEditableSection.findMany({
    where: { prdId },
  });

  for (const section of sections) {
    const originalContent = snapshot.sections?.[section.sectionType];
    if (originalContent) {
      await prisma.sectionChange.create({
        data: {
          sectionId: section.id,
          changeType: "revert",
          oldContent: section.content,
          newContent: originalContent,
          reason: `Reverted to version ${versionNumber}`,
          createdBy: userId,
        },
      });

      await prisma.pRDEditableSection.update({
        where: { id: section.id },
        data: { content: originalContent },
      });
    }
  }

  // Update PRD main content
  await prisma.pRD.update({
    where: { id: prdId },
    data: {
      overview: snapshot.overview,
      problemStatement: snapshot.problemStatement,
      targetAudience: snapshot.targetAudience,
      goals: snapshot.goals,
      features: snapshot.features,
      personas: snapshot.personas,
      userStories: snapshot.userStories,
      techStack: snapshot.techStack,
      risks: snapshot.risks,
      successMetrics: snapshot.successMetrics,
    },
  });

  // Create new version for revert
  await createVersionSnapshot(prdId, userId, `Reverted to version ${versionNumber}`);
}

/**
 * Get PRD version history
 */
export async function getVersionHistory(prdId: string): Promise<PRDVersion[]> {
  const versions = await prisma.pRDVersion.findMany({
    where: { prdId },
    orderBy: { versionNumber: "desc" },
  });

  return versions.map(mapToVersion);
}

/**
 * Helper: Map database section to EditablePRDSection
 */
function mapToEditablePRDSection(section: any): EditablePRDSection {
  return {
    id: section.id,
    prdId: section.prdId,
    sectionType: section.sectionType,
    content: section.content,
    originalContent: section.originalContent,
    isEdited: section.isEdited,
    editedAt: section.editedAt,
    editedBy: section.editedBy,
    metadata: section.metadata,
    createdAt: section.createdAt,
    updatedAt: section.updatedAt,
  };
}

/**
 * Helper: Map database version to PRDVersion
 */
function mapToVersion(version: any): PRDVersion {
  return {
    id: version.id,
    prdId: version.prdId,
    versionNumber: version.versionNumber,
    snapshot: version.snapshot,
    changeDescription: version.changeDescription,
    editedSections: version.editedSections,
    createdAt: version.createdAt,
    createdBy: version.createdBy,
  };
}

/**
 * Helper: Map section type to PRD field name
 */
function mapSectionTypeToField(type: string): string {
  const mapping: Record<string, string> = {
    overview: "overview",
    problem_statement: "problemStatement",
    target_audience: "targetAudience",
    goals: "goals",
    features: "features",
    personas: "personas",
    user_stories: "userStories",
    tech_stack: "techStack",
    risks: "risks",
    success_metrics: "successMetrics",
  };
  return mapping[type] || type;
}

/**
 * Helper: Generate regenerated content (mock)
 */
async function generateRegeneratedContent(
  sectionType: string,
  originalContent: string,
  relatedSections: Record<string, string>,
): Promise<string> {
  // In real implementation, call Tambo API
  // For now, return enriched content
  const timestamp = new Date().toISOString();
  return `[Regenerated: ${timestamp}]

${originalContent}

---
Context from related sections:
${Object.entries(relatedSections)
  .map(([type, content]) => `- ${type}: ${content.substring(0, 100)}...`)
  .join("\n")}`;
}

export default {
  initializeEditableSections,
  editSection,
  regenerateSection,
  getDependencyGraph,
  createVersionSnapshot,
  revertToVersion,
  getVersionHistory,
};
