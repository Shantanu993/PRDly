"use client";

/**
 * Save Prompt Component
 * Modal warning for unsaved changes before navigation/page close
 */

import React, { useEffect, useState } from "react";
import { usePRDEditStore } from "@/store/prd-edit.store";

interface SavePromptProps {
  prdId: string;
  onClose?: () => void;
}

export const SavePrompt: React.FC<SavePromptProps> = ({ prdId, onClose }) => {
  const [showPrompt, setShowPrompt] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(null);

  const { changesSinceVersion, hasUnsavedChanges, createVersion } = usePRDEditStore();

  // Handle beforeunload for browser close/refresh
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = "";
        return "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [hasUnsavedChanges]);

  // This would integrate with router for client-side navigation
  // For now, we'll provide the mechanism
  const handleSave = async () => {
    try {
      await createVersion(prdId, "Auto-save before navigation");
      setShowPrompt(false);

      if (pendingNavigation) {
        // Navigate after save
        window.location.href = pendingNavigation;
      }

      onClose?.();
    } catch (error) {
      console.error("Failed to save version:", error);
    }
  };

  const handleDiscard = () => {
    setShowPrompt(false);

    if (pendingNavigation) {
      window.location.href = pendingNavigation;
    }

    onClose?.();
  };

  if (!showPrompt) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-2xl max-w-md w-full mx-4">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-gradient-to-r from-amber-50 to-amber-100">
          <h2 className="text-lg font-semibold text-amber-900">⚠️ Unsaved Changes</h2>
        </div>

        {/* Content */}
        <div className="px-6 py-4">
          <p className="text-slate-600 mb-4">
            You have {changesSinceVersion.size} unsaved change
            {changesSinceVersion.size !== 1 ? "s" : ""} to your PRD.
          </p>

          {changesSinceVersion.size > 0 && (
            <div className="mb-4 p-3 bg-slate-50 rounded-lg border border-slate-200">
              <p className="text-xs font-semibold text-slate-600 mb-2">Changed sections:</p>
              <div className="flex flex-wrap gap-2">
                {Array.from(changesSinceVersion).map((sectionId) => (
                  <span
                    key={sectionId}
                    className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded font-medium"
                  >
                    {sectionId.slice(0, 8)}...
                  </span>
                ))}
              </div>
            </div>
          )}

          <p className="text-sm text-slate-600">
            Would you like to save your changes before leaving?
          </p>
        </div>

        {/* Actions */}
        <div className="px-6 py-4 border-t border-slate-200 flex gap-3 justify-end">
          <button
            onClick={() => setShowPrompt(false)}
            className="px-4 py-2 text-slate-700 font-medium bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Keep Editing
          </button>

          <button
            onClick={handleDiscard}
            className="px-4 py-2 text-slate-600 font-medium bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors"
          >
            Discard
          </button>

          <button
            onClick={handleSave}
            className="px-4 py-2 text-white font-medium bg-green-600 hover:bg-green-700 rounded-lg transition-colors"
          >
            Save & Leave
          </button>
        </div>
      </div>
    </div>
  );
};

export default SavePrompt;
