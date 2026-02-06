"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const handleGetStarted = () => {
    if (isAuthenticated) {
      router.push("/dashboard");
    } else {
      router.push("/register");
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-purple-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="container flex flex-col items-center justify-center gap-12 px-4 py-16">
        <h1 className="text-5xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-[5rem]">
          AI Product <span className="text-purple-600">Manager</span>
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300 text-center max-w-2xl">
          Transform your raw product ideas into structured, professional PRDs using AI
        </p>
        <div className="flex gap-4">
          {!isLoading && (
            <>
              {isAuthenticated ? (
                <button
                  onClick={handleGetStarted}
                  className="rounded-lg bg-purple-600 px-10 py-3 font-semibold text-white transition hover:bg-purple-700"
                >
                  Go to Dashboard
                </button>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="rounded-lg bg-purple-600 px-10 py-3 font-semibold text-white transition hover:bg-purple-700"
                  >
                    Get Started Free
                  </Link>
                  <Link
                    href="/login"
                    className="rounded-lg border-2 border-purple-600 px-10 py-3 font-semibold text-purple-600 transition hover:bg-purple-50 dark:hover:bg-gray-800"
                  >
                    Sign In
                  </Link>
                </>
              )}
            </>
          )}
        </div>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">AI-Powered Analysis</h3>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              AI asks clarifying questions to understand your vision
            </p>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Structured PRDs</h3>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Get comprehensive PRDs with features, personas, and risks
            </p>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Editable Sections</h3>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Refine any section with AI assistance
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
