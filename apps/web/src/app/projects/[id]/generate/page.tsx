"use client";

/**
 * Generate PRD Page
 * Orchestrates the AI-driven PRD generation workflow using the GenerativeUI component
 */

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import GenerativeUI from "@/components/GenerativeUI";
import { useAuth } from "@/contexts/AuthContext";
import { projectsAPI } from "@/lib/api/projects";
import { ProtectedRoute } from "@/components/ProtectedRoute";

interface Project {
  id: string;
  title: string;
  rawIdea: string;
}

export default function GeneratePRDPage() {
  const params = useParams();
  const projectId = params.id as string;
  const { accessToken } = useAuth();

  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load project on mount
  useEffect(() => {
    const loadProject = async () => {
      if (!accessToken) return;

      try {
        setIsLoading(true);
        const response = await projectsAPI.getProject(accessToken, projectId);
        if (response.status === "success" && response.data) {
          setProject(response.data.project);
        } else {
          setError(response.message || "Failed to load project");
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to load project";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    loadProject();
  }, [projectId, accessToken]);

  return (
    <ProtectedRoute>
      {isLoading ? (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mb-4">
              <span className="text-2xl">⚙️</span>
            </div>
            <p className="text-slate-600">Loading your project...</p>
          </div>
        </div>
      ) : error || !project ? (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
          <div className="text-center max-w-md">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Error</h2>
            <p className="text-slate-600 mb-6">{error || "Project not found"}</p>
            <a
              href="/dashboard"
              className="inline-block px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
            >
              Back to Dashboard
            </a>
          </div>
        </div>
      ) : (
        <GenerativeUI
          projectId={projectId}
          projectTitle={project.title}
          onComplete={() => {
            // Navigation handled within GenerativeUI component
          }}
        />
      )}
    </ProtectedRoute>
  );
}
