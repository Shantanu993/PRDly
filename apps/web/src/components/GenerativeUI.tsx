"use client";

/**
 * Generative UI Component
 * Main orchestrator for AI-driven PRD generation using Tambo
 *
 * This component drives the entire workflow:
 * 1. Initialize generation session
 * 2. Show clarifying questions phase
 * 3. Show sections generation phase
 * 4. Allow editing and refinement
 * 5. Complete generation and save PRD
 */

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useGenerationStore } from "@/store/generation.store";
import ClarifyingQuestionComponent from "./ClarifyingQuestion";
import PRDSectionComponent from "./PRDSection";
import GenerationProgress from "./GenerationProgress";

interface GenerativeUIProps {
  projectId: string;
  projectTitle: string;
  onComplete?: () => void;
}

type UIState =
  | "initializing"
  | "asking_questions"
  | "generating"
  | "reviewing"
  | "completed"
  | "error";

export const GenerativeUI: React.FC<GenerativeUIProps> = ({
  projectId,
  projectTitle,
  onComplete,
}) => {
  const router = useRouter();
  const [uiState, setUiState] = useState<UIState>("initializing");
  const [autoGenerateNext, setAutoGenerateNext] = useState(true);

  // Store selectors
  const state = useGenerationStore((s) => s.state);
  const currentQuestion = useGenerationStore((s) => s.currentQuestion);
  const sections = useGenerationStore((s) => s.sections);
  const isLoading = useGenerationStore((s) => s.isLoading);
  const error = useGenerationStore((s) => s.error);

  // Store actions
  const initializeSession = useGenerationStore((s) => s.initializeSession);
  const fetchNextQuestion = useGenerationStore((s) => s.fetchNextQuestion);
  const generateSection = useGenerationStore((s) => s.generateSection);
  const completeGeneration = useGenerationStore((s) => s.completeGeneration);

  // Initialize session on mount
  useEffect(() => {
    const initialize = async () => {
      try {
        await initializeSession(projectId);
        setUiState("asking_questions");
        // Fetch first question
        await fetchNextQuestion(projectId);
      } catch (err) {
        console.error("Initialization failed:", err);
        setUiState("error");
      }
    };

    initialize();
  }, [projectId, initializeSession, fetchNextQuestion]);

  // Auto-generate sections when clarifying phase completes
  useEffect(() => {
    if (!state || !autoGenerateNext || isLoading || uiState !== "generating") {
      return;
    }

    const generateNextSection = async () => {
      // Find next section type to generate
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

      const generatedSectionTypes = sections.map((s) => s.sectionType);
      const nextType = sectionTypes.find((t) => !generatedSectionTypes.includes(t));

      if (nextType) {
        try {
          await generateSection(projectId, nextType);
        } catch (err) {
          console.error("Generation failed:", err);
          setUiState("error");
        }
      } else {
        // All sections generated
        setUiState("reviewing");
      }
    };

    // Small delay for better UX
    const timer = setTimeout(generateNextSection, 1000);
    return () => clearTimeout(timer);
  }, [state, sections, autoGenerateNext, isLoading, uiState, projectId, generateSection]);

  // Determine UI state based on generation state
  useEffect(() => {
    if (!state) return;

    if (state.currentPhase === "clarifying") {
      setUiState("asking_questions");
    } else if (state.currentPhase === "generating") {
      setUiState("generating");
    } else if (state.status === "COMPLETED") {
      setUiState("completed");
    }
  }, [state?.currentPhase, state?.status]);

  const handleQuestionAnswered = async () => {
    // Check if more questions needed
    if (state && state.questionsAnswered < state.totalQuestions) {
      await fetchNextQuestion(projectId);
    } else {
      // Ready to generate
      setUiState("generating");
    }
  };

  const handleCompleteGeneration = async () => {
    try {
      await completeGeneration(projectId);
      setUiState("completed");
      onComplete?.();
    } catch (err) {
      console.error("Completion failed:", err);
      setUiState("error");
    }
  };

  const handleGoBack = () => {
    router.back();
  };

  // Render: Initializing
  if (uiState === "initializing" || !state) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4 animate-pulse">
            <span className="text-2xl">🚀</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Initializing PRD Generation</h2>
          <p className="text-slate-600 mb-6">
            Setting up your AI-powered product requirements document...
          </p>
          <div className="space-y-2">
            <div className="flex items-center justify-center gap-2">
              <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" />
              <p className="text-sm text-slate-600">Loading AI agent</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render: Asking Questions
  if (uiState === "asking_questions") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="max-w-4xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <button
              onClick={handleGoBack}
              className="mb-4 text-sm text-slate-600 hover:text-slate-900 font-medium flex items-center gap-1"
            >
              ← Back
            </button>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">{projectTitle}</h1>
            <p className="text-slate-600">
              Let's refine your product idea with some clarifying questions.
            </p>
          </div>

          {/* Progress */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="lg:col-span-2">
              {/* Main Question */}
              {currentQuestion && (
                <ClarifyingQuestionComponent
                  question={currentQuestion}
                  onAnswered={handleQuestionAnswered}
                />
              )}

              {!currentQuestion && isLoading && (
                <div className="bg-white rounded-lg border border-slate-200 p-8 text-center">
                  <div className="inline-flex items-center justify-center w-10 h-10 bg-blue-100 rounded-full mb-4 animate-spin">
                    <span className="text-xl">⚙️</span>
                  </div>
                  <p className="text-slate-600">Loading next question...</p>
                </div>
              )}

              {!currentQuestion && !isLoading && state.questionsAnswered > 0 && (
                <button
                  onClick={() => setUiState("generating")}
                  className="w-full px-6 py-4 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-lg font-semibold transition-all"
                >
                  Ready to Generate PRD →
                </button>
              )}
            </div>

            {/* Sidebar: Progress */}
            <div>
              <GenerationProgress state={state} />
            </div>
          </div>

          {/* Tips */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h3 className="font-semibold text-blue-900 mb-2">💡 Pro Tips</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Be specific and detailed in your answers</li>
              <li>• Consider your target users and their needs</li>
              <li>• Think about what makes your product unique</li>
              <li>• The more context, the better the AI understands</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // Render: Generating Sections
  if (uiState === "generating") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="max-w-5xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <button
              onClick={handleGoBack}
              className="mb-4 text-sm text-slate-600 hover:text-slate-900 font-medium flex items-center gap-1"
            >
              ← Back
            </button>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">{projectTitle}</h1>
            <p className="text-slate-600">
              Your PRD is being generated by our AI. This usually takes 30-60 seconds.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Main content */}
            <div className="lg:col-span-3 space-y-6">
              {sections.length === 0 && (
                <div className="bg-white rounded-lg border border-slate-200 p-12 text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mb-4 animate-bounce">
                    <span className="text-2xl">✨</span>
                  </div>
                  <p className="text-slate-600 font-medium">
                    AI is generating your PRD sections...
                  </p>
                  <p className="text-sm text-slate-500 mt-2">
                    First section coming in a few seconds
                  </p>
                </div>
              )}

              {sections.map((section) => (
                <PRDSectionComponent key={section.id} section={section} />
              ))}

              {sections.length > 0 && sections.length < 10 && (
                <div className="bg-white rounded-lg border border-slate-200 p-8 text-center">
                  <div className="inline-flex items-center justify-center w-10 h-10 bg-slate-100 rounded-full mb-4 animate-pulse">
                    <span>⚒️</span>
                  </div>
                  <p className="text-slate-600">
                    Generating section {sections.length + 1} of 10...
                  </p>
                </div>
              )}
            </div>

            {/* Sidebar: Progress */}
            <div>
              <GenerationProgress state={state} />

              {/* Toggle auto-generate */}
              <div className="mt-6 bg-white rounded-lg border border-slate-200 p-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoGenerateNext}
                    onChange={(e) => setAutoGenerateNext(e.target.checked)}
                    className="w-4 h-4"
                  />
                  <span className="text-sm font-medium text-slate-900">
                    Auto-generate next sections
                  </span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render: Reviewing / Completed
  if (uiState === "reviewing" || uiState === "completed") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="max-w-5xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">{projectTitle}</h1>
            <p className="text-slate-600">
              {uiState === "reviewing"
                ? "Review and refine your PRD before saving."
                : "Your PRD has been generated and saved successfully!"}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Sections */}
            <div className="lg:col-span-3 space-y-6">
              {sections.map((section) => (
                <PRDSectionComponent key={section.id} section={section} />
              ))}
            </div>

            {/* Sidebar */}
            <div>
              <GenerationProgress state={state} />

              {uiState === "reviewing" && (
                <div className="mt-6 space-y-3">
                  <button
                    onClick={handleCompleteGeneration}
                    disabled={isLoading}
                    className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 disabled:bg-slate-300 text-white rounded-lg font-semibold transition-colors"
                  >
                    {isLoading ? "Saving..." : "Save PRD"}
                  </button>
                  <button
                    onClick={handleGoBack}
                    className="w-full px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-900 rounded-lg font-medium transition-colors"
                  >
                    Continue Editing
                  </button>
                </div>
              )}

              {uiState === "completed" && (
                <div className="mt-6 space-y-3">
                  <button
                    onClick={() => router.push(`/projects/${projectId}`)}
                    className="w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
                  >
                    View PRD
                  </button>
                  <button
                    onClick={() => router.push("/dashboard")}
                    className="w-full px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-900 rounded-lg font-medium transition-colors"
                  >
                    Back to Dashboard
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render: Error
  if (uiState === "error") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
            <span className="text-2xl">❌</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Generation Failed</h2>
          <p className="text-slate-600 mb-6">
            {error || "An error occurred during PRD generation. Please try again."}
          </p>
          <button
            onClick={handleGoBack}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return null;
};

export default GenerativeUI;
