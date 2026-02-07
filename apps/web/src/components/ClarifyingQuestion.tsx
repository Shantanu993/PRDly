"use client";

/**
 * Clarifying Question Component
 * Displays AI's clarifying question and handles user responses
 */

import React, { useState } from "react";
import { ClarifyingQuestion } from "@ai-pm/shared";
import { useGenerationStore } from "@/store/generation.store";

interface ClarifyingQuestionProps {
  question: ClarifyingQuestion;
  onAnswered?: () => void;
}

const categories = {
  target_audience: "👥 Target Audience",
  problem: "🔍 Problem Definition",
  features: "⚡ Features",
  tech_stack: "💻 Technology",
  success_metrics: "📊 Success Metrics",
  timeline: "⏰ Timeline",
  budget: "💰 Budget",
  competitive_advantage: "🏆 Competitive Edge",
  other: "❓ Additional Info",
};

export const ClarifyingQuestionComponent: React.FC<ClarifyingQuestionProps> = ({
  question,
  onAnswered,
}) => {
  const [answer, setAnswer] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitAnswer = useGenerationStore((s) => s.submitAnswer);
  const error = useGenerationStore((s) => s.error);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim()) return;

    try {
      setIsSubmitting(true);
      await submitAnswer(question.id, answer);
      setAnswer("");
      onAnswered?.();
    } finally {
      setIsSubmitting(false);
    }
  };

  const categoryLabel =
    categories[question.category as keyof typeof categories] || question.category;

  return (
    <div className="w-full max-w-2xl mx-auto mb-6">
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-slate-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-blue-600">{categoryLabel}</span>
            <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">
              Question {question.priority + 1}
            </span>
          </div>
          <h3 className="text-lg font-semibold text-slate-900">{question.question}</h3>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              {error}
            </div>
          )}

          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Share your thoughts and insights..."
            className="w-full h-32 px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            disabled={isSubmitting}
          />

          <div className="mt-4 flex items-center justify-between">
            <p className="text-xs text-slate-500">
              {answer.length} characters
              {!question.isRequired && <span className="ml-2 text-slate-400">(Optional)</span>}
            </p>

            <button
              type="submit"
              disabled={!answer.trim() || isSubmitting}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white rounded-lg font-medium transition-colors"
            >
              {isSubmitting ? "Submitting..." : "Continue →"}
            </button>
          </div>
        </form>
      </div>

      {/* Motivational message */}
      <div className="mt-4 text-center text-sm text-slate-600">
        <p>The more detailed your answer, the better the AI understands your product vision.</p>
      </div>
    </div>
  );
};

export default ClarifyingQuestionComponent;
