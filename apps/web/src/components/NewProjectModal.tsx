"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { projectsAPI } from "@/lib/api/projects";
import { createProjectSchema } from "@ai-pm/shared";
import UpgradePrompt from "@/components/UpgradePrompt";

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function NewProjectModal({ isOpen, onClose, onSuccess }: NewProjectModalProps) {
  const router = useRouter();
  const { accessToken, user } = useAuth();
  const [formData, setFormData] = useState({
    title: "",
    rawIdea: "",
  });
  const [errors, setErrors] = useState<{ title?: string; rawIdea?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [showUpgradePrompt, setShowUpgradePrompt] = useState(false);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setServerError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrors({});
    setServerError(null);

    // Validate with Zod
    const result = createProjectSchema.safeParse(formData);

    if (!result.success) {
      const fieldErrors: any = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0]] = err.message;
        }
      });
      setErrors(fieldErrors);
      setIsSubmitting(false);
      return;
    }

    try {
      if (!accessToken) {
        throw new Error("Not authenticated");
      }

      const response = await projectsAPI.createProject(accessToken, formData);

      if (response.status === "error") {
        const message = response.message || "Failed to create project";
        if (message.toLowerCase().includes("project limit")) {
          setShowUpgradePrompt(true);
        }
        throw new Error(message);
      }

      // Success! Reset form and close modal
      setFormData({ title: "", rawIdea: "" });
      onClose();
      onSuccess();
    } catch (error: any) {
      const message = error.message || "Failed to create project";
      setServerError(message);
      if (message.toLowerCase().includes("project limit")) {
        setShowUpgradePrompt(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setFormData({ title: "", rawIdea: "" });
      setErrors({});
      setServerError(null);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">Create New Project</h2>
            <button
              onClick={handleClose}
              disabled={isSubmitting}
              className="text-gray-400 hover:text-gray-600 transition disabled:opacity-50"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {showUpgradePrompt && (
            <UpgradePrompt
              data={{
                reason: "project_limit",
                currentTier: user?.tier || "FREE",
              }}
              onUpgradeClick={() => router.push("/pricing")}
              onDismiss={() => setShowUpgradePrompt(false)}
            />
          )}
          {serverError && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{serverError}</p>
            </div>
          )}

          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
              Project Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition ${
                errors.title ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="e.g., AI-Powered Task Manager"
            />
            {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
          </div>

          <div>
            <label htmlFor="rawIdea" className="block text-sm font-medium text-gray-700 mb-2">
              Product Idea <span className="text-red-500">*</span>
            </label>
            <textarea
              id="rawIdea"
              name="rawIdea"
              value={formData.rawIdea}
              onChange={handleChange}
              rows={6}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition resize-none ${
                errors.rawIdea ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Describe your product idea in detail. What problem does it solve? Who is it for? What are the key features?"
            />
            {errors.rawIdea && <p className="mt-1 text-sm text-red-600">{errors.rawIdea}</p>}
            <p className="mt-2 text-sm text-gray-500">
              The more detail you provide, the better the AI can generate your PRD.
            </p>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Creating..." : "Create Project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
