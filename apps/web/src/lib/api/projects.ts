import type { ProjectStatus } from "@ai-pm/shared";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const API_BASE = `${API_URL}/api/v1`;

interface Project {
  id: string;
  userId: string;
  title: string;
  rawIdea: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
  prd?: {
    id: string;
    overview: string;
  } | null;
}

interface ProjectsResponse {
  status: "success" | "error";
  data?: {
    projects: Project[];
    total: number;
    limit: number;
    offset: number;
  };
  message?: string;
}

interface ProjectResponse {
  status: "success" | "error";
  data?: {
    project: Project;
  };
  message?: string;
}

interface QuotaResponse {
  status: "success" | "error";
  data?: {
    quota: {
      tier: string;
      projectsUsed: number;
      projectsLimit: number;
      projectsRemaining: number | "unlimited";
      canCreateMore: boolean;
      isUnlimited: boolean;
    };
  };
  message?: string;
}

class ProjectsAPI {
  private getHeaders(token: string): HeadersInit {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  }

  async createProject(
    token: string,
    data: { title: string; rawIdea: string },
  ): Promise<ProjectResponse> {
    const response = await fetch(`${API_BASE}/projects`, {
      method: "POST",
      headers: this.getHeaders(token),
      credentials: "include",
      body: JSON.stringify(data),
    });

    return response.json();
  }

  async getProjects(
    token: string,
    filters?: {
      status?: ProjectStatus;
      limit?: number;
      offset?: number;
    },
  ): Promise<ProjectsResponse> {
    const params = new URLSearchParams();
    if (filters?.status) params.append("status", filters.status);
    if (filters?.limit) params.append("limit", filters.limit.toString());
    if (filters?.offset) params.append("offset", filters.offset.toString());

    const url = `${API_BASE}/projects${params.toString() ? `?${params}` : ""}`;

    const response = await fetch(url, {
      method: "GET",
      headers: this.getHeaders(token),
      credentials: "include",
    });

    return response.json();
  }

  async getProject(token: string, projectId: string): Promise<ProjectResponse> {
    const response = await fetch(`${API_BASE}ojects/${projectId}`, {
      method: "GET",
      headers: this.getHeaders(token),
      credentials: "include",
    });

    return response.json();
  }

  async updateProject(
    token: string,
    projectId: string,
    data: { title?: string; rawIdea?: string; status?: ProjectStatus },
  ): Promise<ProjectResponse> {
    const response = await fetch(`${API_URL}/api/projects/${projectId}`, {
      method: "PATCH",
      headers: this.getHeaders(token),
      credentials: "include",
      body: JSON.stringify(data),
    });

    return response.json();
  }

  async deleteProject(
    token: string,
    projectId: string,
  ): Promise<{ status: string; message: string }> {
    const response = await fetch(`${API_URL}/api/projects/${projectId}`, {
      method: "DELETE",
      headers: this.getHeaders(token),
      credentials: "include",
    });

    return response.json();
  }

  async getQuota(token: string): Promise<QuotaResponse> {
    const response = await fetch(`${API_URL}/api/projects/quota`, {
      method: "GET",
      headers: this.getHeaders(token),
      credentials: "include",
    });

    return response.json();
  }
}

export const projectsAPI = new ProjectsAPI();
export type { Project, ProjectsResponse, ProjectResponse, QuotaResponse };
