"use client";

/**
 * Generation Progress Component
 * Shows the current phase and progress of PRD generation
 */

import React from "react";
import { GenerationState } from "@ai-pm/shared";

interface GenerationProgressProps {
  state: GenerationState;
}

export const GenerationProgress: React.FC<GenerationProgressProps> = ({ state }) => {
  const phases = [
    {
      name: "Clarifying",
      status: state.currentPhase === "clarifying" ? "active" : "complete",
      complete: state.questionsAnswered >= Math.max(state.totalQuestions - 1, 0),
      icon: "❓",
    },
    {
      name: "Generating",
      status: state.currentPhase === "generating" ? "active" : "pending",
      complete: state.status === "COMPLETED",
      icon: "⚙️",
    },
    {
      name: "Complete",
      status: state.status === "COMPLETED" ? "active" : "pending",
      complete: state.status === "COMPLETED",
      icon: "✅",
    },
  ];

  return (
    <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-900">Generation Progress</h3>
          <span className="text-sm font-medium text-slate-600">
            {state.progress.totalProgress}% Complete
          </span>
        </div>

        {/* Main Progress Bar */}
        <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
          <div
            className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full transition-all duration-500"
            style={{ width: `${state.progress.totalProgress}%` }}
          />
        </div>
      </div>

      {/* Phases */}
      <div className="px-6 py-4">
        <div className="space-y-3">
          {phases.map((phase, index) => (
            <div key={phase.name}>
              <div className="flex items-center gap-3">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                    phase.status === "complete"
                      ? "bg-green-100 text-green-700"
                      : phase.status === "active"
                        ? "bg-blue-100 text-blue-700 animate-pulse"
                        : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {phase.complete ? "✓" : phase.icon}
                </div>
                <div className="flex-1">
                  <p
                    className={`text-sm font-medium ${
                      phase.status === "complete"
                        ? "text-slate-900"
                        : phase.status === "active"
                          ? "text-blue-900"
                          : "text-slate-500"
                    }`}
                  >
                    {phase.name}
                  </p>
                </div>
                {phase.name === "Clarifying" && (
                  <div className="text-xs text-slate-600">
                    {state.questionsAnswered} / {state.totalQuestions} answered
                  </div>
                )}
                {phase.name === "Generating" && (
                  <div className="text-xs text-slate-600">
                    {state.generatedSections.length} / 10 sections
                  </div>
                )}
              </div>

              {/* Phase-specific progress bar */}
              {phase.status !== "pending" && (
                <div className="mt-2 ml-11 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      phase.status === "active" ? "bg-blue-500" : "bg-green-500"
                    }`}
                    style={{
                      width:
                        phase.name === "Clarifying"
                          ? `${state.progress.clarifyingProgress}%`
                          : phase.name === "Generating"
                            ? `${state.progress.generatingProgress}%`
                            : "100%",
                    }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Status Message */}
      <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 text-sm text-slate-600">
        {state.currentPhase === "clarifying" && (
          <span>
            🤖 AI is learning about your product. {state.totalQuestions - state.questionsAnswered}{" "}
            more question{state.totalQuestions - state.questionsAnswered !== 1 ? "s" : ""}...
          </span>
        )}
        {state.currentPhase === "generating" && (
          <span>
            ✨ AI is generating your PRD sections. {10 - state.generatedSections.length}{" "}
            remaining...
          </span>
        )}
        {state.status === "COMPLETED" && (
          <span className="text-green-700 font-medium">
            ✅ PRD generation complete! Your document is ready.
          </span>
        )}
        {state.status === "ERROR" && (
          <span className="text-red-700 font-medium">
            ❌ An error occurred: {state.errorMessage}
          </span>
        )}
      </div>
    </div>
  );
};

export default GenerationProgress;
