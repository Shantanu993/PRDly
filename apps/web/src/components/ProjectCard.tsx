"use client";

import Link from "next/link";
import type { ProjectStatus } from "@ai-pm/shared";

interface ProjectCardProps {
  id: string;
  title: string;
  rawIdea: string;
  status: ProjectStatus;
  createdAt: string;
  hasPRD: boolean;
  onDelete?: (id: string) => void;
}

const STATUS_COLORS: Record<ProjectStatus, string> = {
  DRAFT: "bg-gray-100 text-gray-800",
  CLARIFYING: "bg-blue-100 text-blue-800",
  GENERATING: "bg-yellow-100 text-yellow-800",
  COMPLETED: "bg-green-100 text-green-800",
  ARCHIVED: "bg-gray-100 text-gray-600",
};

const STATUS_LABELS: Record<ProjectStatus, string> = {
  DRAFT: "Draft",
  CLARIFYING: "Clarifying",
  GENERATING: "Generating",
  COMPLETED: "Completed",
  ARCHIVED: "Archived",
};

export function ProjectCard({
  id,
  title,
  rawIdea,
  status,
  createdAt,
  hasPRD,
  onDelete,
}: ProjectCardProps) {
  const formattedDate = new Date(createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const truncatedIdea = rawIdea.length > 150 ? rawIdea.substring(0, 150) + "..." : rawIdea;

  return (
    <div className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow border border-gray-200">
      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <Link href={`/projects/${id}`} className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 hover:text-purple-600 transition">
              {title}
            </h3>
          </Link>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[status]}`}>
            {STATUS_LABELS[status]}
          </span>
        </div>

        <p className="text-sm text-gray-600 mb-4 line-clamp-3">{truncatedIdea}</p>

        <div className="flex items-center justify-between text-sm text-gray-500">
          <div className="flex items-center gap-4">
            <span>📅 {formattedDate}</span>
            {hasPRD && (
              <span className="flex items-center gap-1 text-green-600">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                PRD Generated
              </span>
            )}
          </div>

          {onDelete && (
            <button
              onClick={(e) => {
                e.preventDefault();
                if (confirm("Are you sure you want to delete this project?")) {
                  onDelete(id);
                }
              }}
              className="text-red-600 hover:text-red-700 transition"
              title="Delete project"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
