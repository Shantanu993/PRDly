/**
 * Generation State Store
 * Zustand store for managing PRD generation workflow state
 */

import { create } from "zustand";
import { GenerationState, ClarifyingQuestion, PRDSection, GenerationResponse } from "@ai-pm/shared";

interface GenerationStore {
  // State
  state: GenerationState | null;
  currentQuestion: ClarifyingQuestion | null;
  sections: PRDSection[];
  isLoading: boolean;
  error: string | null;

  // Actions
  initializeSession: (projectId: string) => Promise<void>;
  fetchNextQuestion: (projectId: string) => Promise<void>;
  submitAnswer: (questionId: string, answer: string) => Promise<void>;
  generateSection: (projectId: string, sectionType: string) => Promise<void>;
  editSection: (sectionId: string, content: string) => Promise<void>;
  regenerateSection: (sectionId: string) => Promise<void>;
  completeGeneration: (projectId: string) => Promise<void>;
  setState: (state: GenerationState) => void;
  setSections: (sections: PRDSection[]) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useGenerationStore = create<GenerationStore>((set, get) => ({
  state: null,
  currentQuestion: null,
  sections: [],
  isLoading: false,
  error: null,

  initializeSession: async (projectId: string) => {
    try {
      set({ isLoading: true, error: null });
      const response = await fetch(`/api/generation/${projectId}/initialize`, {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to initialize generation session");
      }

      const data = await response.json();
      set({ state: data.data.state, isLoading: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  fetchNextQuestion: async (projectId: string) => {
    try {
      set({ isLoading: true, error: null });
      const response = await fetch(`/api/generation/${projectId}/next-question`, {
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch next question");
      }

      const data = await response.json();
      set({
        currentQuestion: data.data.question,
        isLoading: false,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  submitAnswer: async (questionId: string, answer: string) => {
    try {
      set({ isLoading: true, error: null });
      const response = await fetch(`/api/generation/question/${questionId}/answer`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answer }),
      });

      if (!response.ok) {
        throw new Error("Failed to submit answer");
      }

      const data = await response.json();
      set({
        state: data.data.state,
        currentQuestion: null,
        isLoading: false,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  generateSection: async (projectId: string, sectionType: string) => {
    try {
      set({ isLoading: true, error: null });
      const response = await fetch(`/api/generation/${projectId}/sections`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sectionType }),
      });

      if (!response.ok) {
        throw new Error(`Failed to generate ${sectionType} section`);
      }

      const data = await response.json();
      const section = data.data.section;

      set((curState) => ({
        sections: [...curState.sections, section],
        isLoading: false,
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  editSection: async (sectionId: string, content: string) => {
    try {
      set({ isLoading: true, error: null });
      const response = await fetch(`/api/generation/sections/${sectionId}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      if (!response.ok) {
        throw new Error("Failed to edit section");
      }

      const data = await response.json();
      const updatedSection = data.data.section;

      set((curState) => ({
        sections: curState.sections.map((s) => (s.id === sectionId ? updatedSection : s)),
        isLoading: false,
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  regenerateSection: async (sectionId: string) => {
    try {
      set({ isLoading: true, error: null });
      const response = await fetch(`/api/generation/sections/${sectionId}/regenerate`, {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to regenerate section");
      }

      const data = await response.json();
      const regeneratedSection = data.data.section;

      set((curState) => ({
        sections: curState.sections.map((s) => (s.id === sectionId ? regeneratedSection : s)),
        isLoading: false,
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  completeGeneration: async (projectId: string) => {
    try {
      set({ isLoading: true, error: null });
      const response = await fetch(`/api/generation/${projectId}/complete`, {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to complete generation");
      }

      set({ isLoading: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  setState: (state: GenerationState) => {
    set({ state });
  },

  setSections: (sections: PRDSection[]) => {
    set({ sections });
  },

  setError: (error: string | null) => {
    set({ error });
  },

  reset: () => {
    set({
      state: null,
      currentQuestion: null,
      sections: [],
      isLoading: false,
      error: null,
    });
  },
}));
