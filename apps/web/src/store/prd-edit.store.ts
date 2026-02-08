/**
 * PRD Editing Store
 * Zustand store for managing PRD editing with optimistic updates
 */

import { create } from "zustand";
import {
  EditablePRDSection,
  PRDVersion,
  DependencyGraph,
  RegenerationResponse,
} from "@ai-pm/shared";

interface PRDEditStore {
  // State
  prdId: string | null;
  sections: Map<string, EditablePRDSection>;
  versions: PRDVersion[];
  currentVersion: number;
  dependencyGraph: DependencyGraph | null;
  changesSinceVersion: Set<string>; // section IDs that changed
  isLoading: boolean;
  error: string | null;

  // Optimistic update state
  optimisticUpdates: Map<
    string,
    {
      originalContent: string;
      newContent: string;
      timestamp: Date;
    }
  >;

  // Actions
  initializeEditing: (prdId: string) => Promise<void>;
  fetchDependencies: (prdId: string) => Promise<void>;
  fetchVersions: (prdId: string) => Promise<void>;

  // Edit operations (with optimistic updates)
  editSection: (sectionId: string, content: string, reason?: string) => Promise<void>;
  regenerateSection: (prdId: string, sectionType: string, reason?: string) => Promise<void>;
  revertVersion: (prdId: string, versionNumber: number) => Promise<void>;
  createVersion: (prdId: string, description?: string) => Promise<void>;

  // State management
  setError: (error: string | null) => void;
  clearChanges: () => void;
  reset: () => void;

  // Cache management
  getSection: (sectionId: string) => EditablePRDSection | undefined;
  getChangedSections: () => EditablePRDSection[];
  hasUnsavedChanges: () => boolean;
}

export const usePRDEditStore = create<PRDEditStore>((set, get) => ({
  prdId: null,
  sections: new Map(),
  versions: [],
  currentVersion: 1,
  dependencyGraph: null,
  changesSinceVersion: new Set(),
  isLoading: false,
  error: null,
  optimisticUpdates: new Map(),

  initializeEditing: async (prdId: string) => {
    try {
      set({ isLoading: true, error: null, prdId });

      const response = await fetch(`/api/prd/${prdId}/initialize-editing`, {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to initialize editing");
      }

      const data = await response.json();
      const sections = new Map(data.data.sections.map((s: EditablePRDSection) => [s.id, s]));

      set({ sections, isLoading: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  fetchDependencies: async (prdId: string) => {
    try {
      set({ isLoading: true });

      const response = await fetch(`/api/prd/${prdId}/dependencies`, {
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch dependencies");
      }

      const data = await response.json();
      set({ dependencyGraph: data.data.graph, isLoading: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      set({ error: message, isLoading: false });
    }
  },

  fetchVersions: async (prdId: string) => {
    try {
      set({ isLoading: true });

      const response = await fetch(`/api/prd/${prdId}/versions`, {
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch versions");
      }

      const data = await response.json();
      set({ versions: data.data.versions, isLoading: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      set({ error: message, isLoading: false });
    }
  },

  editSection: async (sectionId: string, content: string, reason?: string) => {
    const section = get().getSection(sectionId);
    if (!section) {
      throw new Error("Section not found");
    }

    // Apply optimistic update
    const originalContent = section.content;
    set((state) => {
      const newSections = new Map(state.sections);
      newSections.set(sectionId, { ...section, content });
      const newChanges = new Set(state.changesSinceVersion);
      newChanges.add(sectionId);
      return {
        sections: newSections,
        changesSinceVersion: newChanges,
        optimisticUpdates: new Map(state.optimisticUpdates).set(sectionId, {
          originalContent,
          newContent: content,
          timestamp: new Date(),
        }),
      };
    });

    try {
      const response = await fetch(`/api/prd/sections/${sectionId}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, reason }),
      });

      if (!response.ok) {
        // Revert on error
        set((state) => {
          const newSections = new Map(state.sections);
          newSections.set(sectionId, { ...section, content: originalContent });
          return { sections: newSections };
        });
        throw new Error("Failed to save changes");
      }

      const data = await response.json();

      // Confirm the update
      set((state) => {
        const newSections = new Map(state.sections);
        newSections.set(sectionId, data.data.section);
        const newOptimistic = new Map(state.optimisticUpdates);
        newOptimistic.delete(sectionId);
        return { sections: newSections, optimisticUpdates: newOptimistic };
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      set({ error: message });
      throw error;
    }
  },

  regenerateSection: async (prdId: string, sectionType: string, reason?: string) => {
    try {
      set({ isLoading: true, error: null });

      const response = await fetch(`/api/prd/${prdId}/sections/${sectionType}/regenerate`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
      });

      if (!response.ok) {
        throw new Error("Failed to regenerate section");
      }

      const data = await response.json();
      const result: RegenerationResponse = data.data.result;

      // Update the section
      set((state) => {
        const newSections = new Map(state.sections);
        const section = Array.from(state.sections.values()).find(
          (s) => s.sectionType === sectionType,
        );

        if (section) {
          newSections.set(section.id, {
            ...section,
            content: result.newContent,
          });
          const newChanges = new Set(state.changesSinceVersion);
          newChanges.add(section.id);
          return { sections: newSections, changesSinceVersion: newChanges };
        }

        return { sections: newSections };
      });

      set({ isLoading: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  revertVersion: async (prdId: string, versionNumber: number) => {
    try {
      set({ isLoading: true, error: null });

      const response = await fetch(`/api/prd/${prdId}/versions/${versionNumber}/revert`, {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to revert version");
      }

      // Refresh sections and versions
      await get().initializeEditing(prdId);
      await get().fetchVersions(prdId);

      set({ isLoading: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  createVersion: async (prdId: string, description?: string) => {
    try {
      set({ isLoading: true, error: null });

      const response = await fetch(`/api/prd/${prdId}/versions`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ changeDescription: description }),
      });

      if (!response.ok) {
        throw new Error("Failed to create version");
      }

      const data = await response.json();

      set((state) => ({
        versions: [data.data.version, ...state.versions],
        changesSinceVersion: new Set(),
        isLoading: false,
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  setError: (error: string | null) => {
    set({ error });
  },

  clearChanges: () => {
    set({ changesSinceVersion: new Set() });
  },

  reset: () => {
    set({
      prdId: null,
      sections: new Map(),
      versions: [],
      currentVersion: 1,
      dependencyGraph: null,
      changesSinceVersion: new Set(),
      isLoading: false,
      error: null,
      optimisticUpdates: new Map(),
    });
  },

  getSection: (sectionId: string) => {
    return get().sections.get(sectionId);
  },

  getChangedSections: () => {
    const changed = get().changesSinceVersion;
    return Array.from(get().sections.values()).filter((s) => changed.has(s.id));
  },

  hasUnsavedChanges: () => {
    return get().changesSinceVersion.size > 0;
  },
}));
