"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useAuth } from "@/contexts/AuthContext";
import { projectsAPI } from "@/lib/api/projects";
import type { Project } from "@/lib/api/projects";

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { accessToken } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProject = async () => {
      if (!accessToken || !params.id) return;

      try {
        const response = await projectsAPI.getProject(accessToken, params.id as string);

        if (response.status === "success" && response.data) {
          setProject(response.data.project);
        } else {
          setError(response.message || "Failed to load project");
        }
      } catch (err: any) {
        setError(err.message || "Failed to load project");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProject();
  }, [accessToken, params.id]);

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        {/* Navigation */}
        <nav className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center h-16">
              <button
                onClick={() => router.push("/dashboard")}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
                Back to Dashboard
              </button>
            </div>
          </div>
        </nav>

        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading project...</p>
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
              <p className="text-red-600">{error}</p>
              <button
                onClick={() => router.push("/dashboard")}
                className="mt-4 text-purple-600 hover:text-purple-700 font-medium"
              >
                Return to Dashboard
              </button>
            </div>
          ) : project ? (
            <div className="bg-white rounded-lg shadow-lg p-8">
              <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{project.title}</h1>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span>
                    Status:{" "}
                    <span className="capitalize font-medium">{project.status.toLowerCase()}</span>
                  </span>
                  <span>•</span>
                  <span>Created: {new Date(project.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Product Idea</h2>
                <div className="bg-gray-50 rounded-lg p-6">
                  <p className="text-gray-700 whitespace-pre-wrap">{project.rawIdea}</p>
                </div>
              </div>

              {!project.prd && (
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-8 text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mb-4">
                    <span className="text-xl">✨</span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Generate Your PRD with AI
                  </h3>
                  <p className="text-gray-600 mb-6 max-w-md mx-auto">
                    Our AI will ask clarifying questions about your product and generate a
                    comprehensive PRD document tailored to your needs.
                  </p>
                  <button
                    onClick={() => router.push(`/projects/${project.id}/generate`)}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg font-semibold transition-all transform hover:scale-105"
                  >
                    <span>🚀</span>
                    Start Generation
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </main>
      </div>
    </ProtectedRoute>
  );
}
