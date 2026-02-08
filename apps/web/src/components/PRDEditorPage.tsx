"use client";

/**
 * PRD Editor Page
 * Main interface for PRD editing with sections, dependencies, and version history
 * Route: /projects/[id]/prd/edit
 */

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { PRDVersion, DependencyGraph } from "@ai-pm/shared";
import { EditablePRDSection } from "@/components/EditablePRDSection";
import { DependencyViewer } from "@/components/DependencyViewer";
import { VersionHistory } from "@/components/VersionHistory";
import { SavePrompt } from "@/components/SavePrompt";
import { usePRDEditStore } from "@/store/prd-edit.store";

interface PRDEditorPageProps {
  prd?: {
    id: string;
    projectId: string;
    sections: any[];
    currentVersion: number;
  };
}

export const PRDEditorPage: React.FC<PRDEditorPageProps> = ({ prd }) => {
  const params = useParams();
  const projectId = params?.id as string;
  const prdId = prd?.id || (params?.prdId as string);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showVersionHistory, setShowVersionHistory] = useState(false);
  const [showDependencies, setShowDependencies] = useState(true);
  const [autoSaveTimer, setAutoSaveTimer] = useState<NodeJS.Timeout | null>(null);

  const {
    sections,
    versions,
    dependencyGraph,
    changesSinceVersion,
    hasUnsavedChanges,
    initializeEditing,
    createVersion,
    fetchDependencies,
    fetchVersions,
    error,
    loading,
  } = usePRDEditStore();

  // Initialize editing session
  useEffect(() => {
    const initialize = async () => {
      try {
        setIsLoading(true);
        await initializeEditing(prdId);
        await fetchDependencies(prdId);
        await fetchVersions(prdId);
      } catch (err) {
        console.error("Failed to initialize PRD editor:", err);
      } finally {
        setIsLoading(false);
      }
    };

    if (prdId) {
      initialize();
    }
  }, [prdId, initializeEditing, fetchDependencies, fetchVersions]);

  // Auto-save every 30 seconds if there are unsaved changes
  useEffect(() => {
    if (hasUnsavedChanges && !isSaving) {
      const timer = setTimeout(async () => {
        try {
          setIsSaving(true);
          await createVersion(prdId, "Auto-saved");
        } catch (err) {
          console.error("Auto-save failed:", err);
        } finally {
          setIsSaving(false);
        }
      }, 30000);

      setAutoSaveTimer(timer);

      return () => clearTimeout(timer);
    }
  }, [hasUnsavedChanges, isSaving, prdId, createVersion]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="inline-block animate-spin">
            <div className="h-12 w-12 border-4 border-slate-300 border-t-blue-600 rounded-full"></div>
          </div>
          <p className="mt-4 text-slate-600 font-medium">Loading PRD editor...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md text-center">
          <p className="text-red-600 font-semibold mb-2">❌ Error</p>
          <p className="text-slate-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const handleManualSave = async () => {
    try {
      setIsSaving(true);
      await createVersion(prdId, "Manual save");
    } catch (err) {
      console.error("Failed to save:", err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Edit PRD</h1>
              <p className="text-sm text-slate-500 mt-1">Project: {projectId}</p>
            </div>

            <div className="flex items-center gap-3">
              {/* Unsaved changes indicator */}
              {hasUnsavedChanges && (
                <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg">
                  <span className="inline-block h-2 w-2 bg-amber-600 rounded-full animate-pulse"></span>
                  <span className="text-xs font-medium text-amber-900">
                    {changesSinceVersion.size} unsaved change
                    {changesSinceVersion.size !== 1 ? "s" : ""}
                  </span>
                </div>
              )}

              {/* Save button */}
              <button
                onClick={handleManualSave}
                disabled={!hasUnsavedChanges || isSaving || loading}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  hasUnsavedChanges && !loading
                    ? "bg-green-600 hover:bg-green-700 text-white"
                    : "bg-slate-200 text-slate-600 cursor-not-allowed"
                }`}
              >
                {isSaving ? "Saving..." : "Save Version"}
              </button>

              {/* Toggle buttons */}
              <button
                onClick={() => setShowDependencies(!showDependencies)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  showDependencies ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-700"
                }`}
              >
                📊 Dependencies
              </button>

              <button
                onClick={() => setShowVersionHistory(!showVersionHistory)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  showVersionHistory ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-700"
                }`}
              >
                📜 History ({versions.length})
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main editing area */}
          <div className="lg:col-span-2 space-y-6">
            {sections.size === 0 ? (
              <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-12 text-center">
                <p className="text-slate-600 text-lg mb-2">No sections yet</p>
                <p className="text-slate-500 text-sm">
                  Generate a PRD first using the Generative UI workflow
                </p>
              </div>
            ) : (
              Array.from(sections.entries()).map(([sectionId, section]) => (
                <EditablePRDSection
                  key={sectionId}
                  sectionId={sectionId}
                  section={section}
                  prdId={prdId}
                  isLoading={loading}
                />
              ))
            )}
          </div>

          {/* Sidebar: Dependencies & Version History */}
          <div className="space-y-6">
            {/* Dependencies */}
            {showDependencies && dependencyGraph && (
              <div>
                <DependencyViewer
                  sections={Array.from(sections.values())}
                  dependencyGraph={dependencyGraph}
                />
              </div>
            )}

            {/* Version History */}
            {showVersionHistory && versions.length > 0 && (
              <div>
                <VersionHistory
                  prdId={prdId}
                  versions={versions}
                  currentVersion={1} // Would come from store
                />
              </div>
            )}

            {/* Info panel */}
            {!showDependencies && !showVersionHistory && (
              <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6">
                <h3 className="text-sm font-semibold text-slate-900 mb-3">📌 Quick Tips</h3>
                <ul className="space-y-2 text-sm text-slate-600">
                  <li>
                    ✏️ <strong>Edit sections</strong> inline to refine your PRD
                  </li>
                  <li>
                    🔄 <strong>Regenerate sections</strong> using AI with context
                  </li>
                  <li>
                    📊 <strong>View dependencies</strong> to understand impacts
                  </li>
                  <li>
                    📜 <strong>Track versions</strong> and revert anytime
                  </li>
                  <li>
                    💾 <strong>Auto-save</strong> every 30 seconds
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Save prompt for navigation */}
      <SavePrompt prdId={prdId} />
    </div>
  );
};

export default PRDEditorPage;
