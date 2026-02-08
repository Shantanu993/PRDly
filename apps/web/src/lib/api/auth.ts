import type { UserTier } from "@ai-pm/shared";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const API_BASE = `${API_URL}/api/v1`;

interface User {
  id: string;
  email: string;
  name: string | null;
  tier: UserTier;
  projectCount: number;
  createdAt: string;
}

interface AuthResponse {
  status: "success" | "error";
  data?: {
    user: User;
    accessToken: string;
  };
  message?: string;
}

interface RefreshResponse {
  status: "success" | "error";
  data?: {
    accessToken: string;
  };
  message?: string;
}

interface UserResponse {
  status: "success" | "error";
  data?: {
    user: User;
  };
  message?: string;
}

class AuthAPI {
  private getHeaders(token?: string): HeadersInit {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    return headers;
  }

  async register(email: string, password: string, name?: string): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: this.getHeaders(),
      credentials: "include",
      body: JSON.stringify({ email, password, name }),
    });

    return response.json();
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: this.getHeaders(),
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });

    return response.json();
  }

  async logout(token: string): Promise<{ status: string; message: string }> {
    const response = await fetch(`${API_BASE}/auth/logout`, {
      method: "POST",
      headers: this.getHeaders(token),
      credentials: "include",
    });

    return response.json();
  }

  async refreshToken(): Promise<RefreshResponse> {
    const response = await fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      headers: this.getHeaders(),
      credentials: "include",
    });

    return response.json();
  }

  async getCurrentUser(token: string): Promise<UserResponse> {
    const response = await fetch(`${API_BASE}/auth/me`, {
      method: "GET",
      headers: this.getHeaders(token),
      credentials: "include",
    });

    return response.json();
  }

  async updateProfile(token: string, data: { name: string }): Promise<UserResponse> {
    const response = await fetch(`${API_BASE}/auth/profile`, {
      method: "PATCH",
      headers: this.getHeaders(token),
      credentials: "include",
      body: JSON.stringify(data),
    });

    return response.json();
  }
}

export const authAPI = new AuthAPI();
export type { User, AuthResponse, RefreshResponse, UserResponse };
