"use client";

/**
 * Dependency Viewer Component
 * Visualizes section dependencies and impact analysis
 */

import React, { useMemo } from "react";
import { DependencyGraph } from "@ai-pm/shared";

interface DependencyViewerProps {
  graph: DependencyGraph;
}

export const DependencyViewer: React.FC<DependencyViewerProps> = ({ graph }) => {
  const displaySections = useMemo(() => {
    const items: Array<{
      id: string;
      type: string;
      dependencies: number;
      dependents: number;
    }> = [];

    for (const [id, node] of graph.sections) {
      items.push({
        id,
        type: node.type,
        dependencies: node.dependencies.length,
        dependents: node.dependents.length,
      });
    }

    return items.sort((a, b) => a.type.localeCompare(b.type));
  }, [graph]);

  const sectionLabels: Record<string, string> = {
    overview: "📋 Overview",
    problem_statement: "🔍 Problem",
    target_audience: "👥 Audience",
    goals: "🎯 Goals",
    features: "⚡ Features",
    personas: "🧑 Personas",
    user_stories: "📖 Stories",
    tech_stack: "💻 Tech",
    risks: "⚠️ Risks",
    success_metrics: "📊 Metrics",
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-6 py-4 border-b border-slate-200">
        <h3 className="text-lg font-semibold text-slate-900">Section Dependencies</h3>
        <p className="text-xs text-slate-500 mt-1">
          Understand how sections relate to and depend on each other
        </p>
      </div>

      {/* Alert for circular dependencies */}
      {graph.hasCircularDeps && (
        <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          ⚠️ <strong>Circular dependency detected:</strong> Some sections have circular
          dependencies. Be careful when editing.
        </div>
      )}

      {/* Section dependency list */}
      <div className="p-6 space-y-3">
        {displaySections.map((item) => {
          const label =
            sectionLabels[item.type] ||
            item.type
              .split("_")
              .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
              .join(" ");

          return (
            <div key={item.id} className="bg-slate-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="font-medium text-slate-900">{label}</span>
                <div className="flex gap-4 text-xs">
                  {item.dependencies > 0 && (
                    <span className="text-blue-600 bg-blue-50 px-2 py-1 rounded">
                      Depends on {item.dependencies}
                    </span>
                  )}
                  {item.dependents > 0 && (
                    <span className="text-green-600 bg-green-50 px-2 py-1 rounded">
                      Required by {item.dependents}
                    </span>
                  )}
                  {item.dependencies === 0 && item.dependents === 0 && (
                    <span className="text-slate-500 bg-slate-100 px-2 py-1 rounded">
                      Independent
                    </span>
                  )}
                </div>
              </div>

              {/* Dependency details */}
              <div>
                {item.dependencies > 0 && (
                  <div className="text-xs text-slate-600 mb-2">
                    📌 Foundation: This section relies on clarity about other sections before it can
                    be most useful.
                  </div>
                )}
                {item.dependents > 0 && (
                  <div className="text-xs text-slate-600">
                    🔗 Impact: Changes here may affect <strong>{item.dependents}</strong> other
                    section
                    {item.dependents > 1 ? "s" : ""}.
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 text-xs text-slate-600">
        <p className="font-medium mb-2">How to use this:</p>
        <ul className="space-y-1 list-disc list-inside">
          <li>Sections marked as "Depends on" should be read after their dependencies</li>
          <li>"Required by" indicates downstream impact of changes</li>
          <li>Edit foundational sections (few dependencies) before derived ones</li>
        </ul>
      </div>
    </div>
  );
};

export default DependencyViewer;
