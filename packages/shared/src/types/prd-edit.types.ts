/**
 * Stage 4 - PRD Editing & Refinement Types
 *
 * Types for section-level editing, regeneration, dependencies, and versioning
 */

/**
 * Editable PRD section with change tracking
 */
export interface EditablePRDSection {
  id: string;
  prdId: string;
  sectionType: string;
  content: string;
  originalContent: string;
  isEdited: boolean;
  editedAt?: Date;
  editedBy?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Change made to a section
 */
export interface SectionChange {
  id: string;
  sectionId: string;
  changeType: "edit" | "regenerate" | "revert";
  oldContent: string;
  newContent: string;
  reason?: string;
  createdAt: Date;
  createdBy?: string;
}

/**
 * Dependency between sections
 */
export interface SectionDependency {
  id: string;
  fromSectionId: string;
  toSectionId: string;
  dependencyType: "requires_insight" | "requires_approval" | "contextual";
  description?: string;
  isBreakable: boolean;
  createdAt: Date;
}

/**
 * PRD Version for history tracking
 */
export interface PRDVersion {
  id: string;
  prdId: string;
  versionNumber: number;
  snapshot: Record<string, unknown>;
  changeDescription?: string;
  editedSections: string[];
  createdAt: Date;
  createdBy: string;
}

/**
 * Dependency graph for visualization
 */
export interface DependencyGraph {
  sections: Map<
    string,
    {
      type: string;
      dependencies: string[]; // IDs of sections this depends on
      dependents: string[]; // IDs of sections that depend on this
    }
  >;
  hasCircularDeps: boolean;
  affectedSections: Set<string>; // Sections affected by an edit
}

/**
 * Regeneration strategy
 */
export interface RegenerationStrategy {
  targetSectionId: string;
  sectionType: string;
  context: {
    previousContent: string;
    relatedSections: Record<string, string>; // sectionType -> content
    userEdits: string[]; // sections that were edited by user
    affectedDependents: string[]; // sections that depend on target
  };
  preserveEdits: boolean;
  regenerateDependents: boolean;
}

/**
 * Edit operation with optimistic update
 */
export interface EditOperation {
  id: string;
  type: "section_edit" | "section_regenerate" | "version_revert";
  targetId: string;
  payload: {
    content?: string;
    reason?: string;
    targetVersion?: number;
  };
  optimisticUpdate: {
    expectedContent: string;
    expectedEditedAt: Date;
  };
  status: "pending" | "optimistic" | "confirmed" | "failed";
  error?: string;
  createdAt: Date;
}

/**
 * PRD state for editing interface
 */
export interface PRDEditState {
  prdId: string;
  currentVersion: number;
  sections: Map<string, EditablePRDSection>;
  dependencies: SectionDependency[];
  changesSinceVersion: SectionChange[];
  editingState: Map<
    string,
    {
      isDirty: boolean;
      isSaving: boolean;
      lastSavedAt: Date;
    }
  >;
  lastModifiedAt: Date;
  lastModifiedBy: string;
}

/**
 * Regeneration request
 */
export interface RegenerationRequest {
  prdId: string;
  sectionType: string;
  reason?: string;
  preserveDependentEdits?: boolean;
}

/**
 * Regeneration response
 */
export interface RegenerationResponse {
  sectionId: string;
  oldContent: string;
  newContent: string;
  affectedSections: string[] | []; // sections that might need review
  confidence: number; // 0-1 confidence in regeneration
  message: string;
}

/**
 * Section dependency metadata
 */
export const SECTION_DEPENDENCIES: Record<
  string,
  {
    dependsOn: string[];
    description: string;
  }
> = {
  overview: {
    dependsOn: [],
    description: "Foundational section, no dependencies",
  },
  problem_statement: {
    dependsOn: ["target_audience"],
    description: "Depends on understanding target audience",
  },
  target_audience: {
    dependsOn: [],
    description: "Foundational, independent section",
  },
  goals: {
    dependsOn: ["problem_statement", "target_audience"],
    description: "Goals stem from problem and audience",
  },
  features: {
    dependsOn: ["goals", "problem_statement"],
    description: "Features implement goals and solve problems",
  },
  personas: {
    dependsOn: ["target_audience"],
    description: "Personas are instances of target audience",
  },
  user_stories: {
    dependsOn: ["personas", "features"],
    description: "User stories connect personas to features",
  },
  tech_stack: {
    dependsOn: ["features"],
    description: "Tech stack chosen to support features",
  },
  risks: {
    dependsOn: ["goals", "features", "tech_stack"],
    description: "Risks arise from goals, features, and tech choices",
  },
  success_metrics: {
    dependsOn: ["goals"],
    description: "Metrics measure success toward goals",
  },
};

/**
 * Diff between versions
 */
export interface VersionDiff {
  sectionType: string;
  status: "added" | "modified" | "removed";
  oldContent: string | null;
  newContent: string | null;
  changePercent: number; // % of content that changed
}

/**
 * PRD export format
 */
export interface PRDExport {
  projectId: string;
  versionNumber: number;
  sections: Record<string, string>;
  metadata: {
    generatedAt: Date;
    lastEditedAt: Date;
    editCount: number;
    regenerationCount: number;
  };
  history: PRDVersion[];
}
