"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { authAPI, type User } from "@/lib/api/auth";

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Refresh access token
  const refreshAuth = useCallback(async () => {
    try {
      const response = await authAPI.refreshToken();

      if (response.status === "success" && response.data) {
        setAccessToken(response.data.accessToken);

        // Fetch user data with new token
        const userResponse = await authAPI.getCurrentUser(response.data.accessToken);
        if (userResponse.status === "success" && userResponse.data) {
          setUser(userResponse.data.user);
        }
      } else {
        // Refresh failed, clear auth state
        setUser(null);
        setAccessToken(null);
      }
    } catch (error) {
      console.error("Token refresh failed:", error);
      setUser(null);
      setAccessToken(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initialize auth state on mount
  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  // Set up token refresh interval (every 14 minutes, tokens expire in 15)
  useEffect(() => {
    if (!accessToken) return;

    const interval = setInterval(
      () => {
        refreshAuth();
      },
      14 * 60 * 1000,
    );

    return () => clearInterval(interval);
  }, [accessToken, refreshAuth]);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await authAPI.login(email, password);

      if (response.status === "error") {
        throw new Error(response.message || "Login failed");
      }

      if (response.data) {
        setUser(response.data.user);
        setAccessToken(response.data.accessToken);
        router.push("/dashboard");
      }
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (email: string, password: string, name?: string) => {
    setIsLoading(true);
    try {
      const response = await authAPI.register(email, password, name);

      if (response.status === "error") {
        throw new Error(response.message || "Registration failed");
      }

      if (response.data) {
        setUser(response.data.user);
        setAccessToken(response.data.accessToken);
        router.push("/dashboard");
      }
    } catch (error) {
      console.error("Registration error:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      if (accessToken) {
        await authAPI.logout(accessToken);
      }
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setUser(null);
      setAccessToken(null);
      router.push("/");
    }
  };

  const value: AuthContextType = {
    user,
    accessToken,
    isLoading,
    isAuthenticated: !!user && !!accessToken,
    login,
    register,
    logout,
    refreshAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
