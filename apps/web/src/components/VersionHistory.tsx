"use client";

/**
 * Version History Component
 * Shows PRD version history with rollback capability
 */

import React, { useState } from "react";
import { PRDVersion } from "@ai-pm/shared";
import { usePRDEditStore } from "@/store/prd-edit.store";

interface VersionHistoryProps {
  prdId: string;
  versions: PRDVersion[];
  currentVersion: number;
}

export const VersionHistory: React.FC<VersionHistoryProps> = ({
  prdId,
  versions,
  currentVersion,
}) => {
  const [expandedVersion, setExpandedVersion] = useState<number | null>(null);
  const [isReverting, setIsReverting] = useState(false);

  const revertVersion = usePRDEditStore((s) => s.revertVersion);

  const handleRevert = async (versionNumber: number) => {
    if (
      !confirm("Are you sure you want to revert to this version? Current changes will be lost.")
    ) {
      return;
    }

    try {
      setIsReverting(true);
      await revertVersion(prdId, versionNumber);
    } finally {
      setIsReverting(false);
    }
  };

  if (versions.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6 text-center">
        <p className="text-slate-600">No versions yet. Create your first version to see history.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-6 py-4 border-b border-slate-200">
        <h3 className="text-lg font-semibold text-slate-900">Version History</h3>
        <p className="text-xs text-slate-500 mt-1">
          {versions.length} version{versions.length !== 1 ? "s" : ""} saved
        </p>
      </div>

      {/* Version list */}
      <div className="divide-y divide-slate-200">
        {versions.map((version, index) => {
          const isCurrentVersion = version.versionNumber === currentVersion;
          const isExpanded = expandedVersion === version.versionNumber;

          return (
            <div
              key={version.id}
              className={`p-6 transition-colors ${isCurrentVersion ? "bg-blue-50" : ""}`}
            >
              {/* Version header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-slate-900">
                      v{version.versionNumber}
                    </span>
                    {isCurrentVersion && (
                      <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded">
                        Current
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 mt-1">
                    Created {new Date(version.createdAt).toLocaleDateString()} at{" "}
                    {new Date(version.createdAt).toLocaleTimeString()} by{" "}
                    <span className="font-medium">{version.createdBy}</span>
                  </p>

                  {version.changeDescription && (
                    <p className="text-sm text-slate-700 mt-2 italic">
                      "{version.changeDescription}"
                    </p>
                  )}
                </div>

                <div className="flex gap-2">
                  {!isCurrentVersion && (
                    <button
                      onClick={() => handleRevert(version.versionNumber)}
                      disabled={isReverting}
                      className="px-3 py-2 text-sm bg-amber-100 hover:bg-amber-200 disabled:bg-slate-200 text-amber-900 rounded-lg font-medium transition-colors"
                    >
                      ↩️ Revert
                    </button>
                  )}

                  <button
                    onClick={() => setExpandedVersion(isExpanded ? null : version.versionNumber)}
                    className="px-3 py-2 text-sm bg-slate-200 hover:bg-slate-300 text-slate-900 rounded-lg font-medium transition-colors"
                  >
                    {isExpanded ? "Hide" : "View"} Details
                  </button>
                </div>
              </div>

              {/* Expanded details */}
              {isExpanded && (
                <div className="mt-4 pt-4 border-t border-slate-200 space-y-3">
                  {version.editedSections.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-slate-600 mb-2">Changed sections:</p>
                      <div className="flex flex-wrap gap-2">
                        {version.editedSections.map((sectionId) => (
                          <span
                            key={sectionId}
                            className="px-2 py-1 bg-slate-100 text-slate-700 text-xs rounded"
                          >
                            {sectionId.slice(0, 8)}...
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {version.snapshot && typeof version.snapshot === "object" && (
                    <div>
                      <p className="text-xs font-semibold text-slate-600 mb-2">Snapshot info:</p>
                      <p className="text-xs text-slate-600">
                        • Total sections: 10
                        <br />• Changes tracked: {version.editedSections.length}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-600">
        💡 <strong>Pro tip:</strong> Create a version before making major edits. You can always
        revert if needed.
      </div>
    </div>
  );
};

export default VersionHistory;
