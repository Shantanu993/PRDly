/**
 * Tambo AI Service - Integration with Tambo.co for AI-driven PRD Generation
 * This is the primary AI service for the hackathon project
 */

interface TamboMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface TamboResponse {
  content: string;
  finishReason: string;
  tokens?: {
    prompt: number;
    completion: number;
  };
}

/**
 * Tambo AI Service for PRD generation
 */
export class TamboAIService {
  private apiKey: string;
  private baseUrl = "https://api.tambo.co/v1";
  private model = "tambo-gpt-4";

  constructor() {
    this.apiKey = process.env.TAMBO_API_KEY || "";
    if (!this.apiKey) {
      console.warn("TAMBO_API_KEY not configured. Get it from https://tambo.co/dashboard");
    }
  }

  /**
   * Generate completion using Tambo API
   */
  async generateCompletion(
    messages: TamboMessage[],
    options?: {
      temperature?: number;
      maxTokens?: number;
    },
  ): Promise<TamboResponse> {
    const temperature = options?.temperature ?? 0.7;
    const maxTokens = options?.maxTokens ?? 2000;

    try {
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: this.model,
          messages,
          temperature,
          max_tokens: maxTokens,
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Tambo API error: ${response.status} - ${error}`);
      }

      const data = (await response.json()) as {
        choices: Array<{ message: { content: string } }>;
        usage?: { prompt_tokens: number; completion_tokens: number };
      };

      return {
        content: data.choices[0]?.message?.content || "",
        finishReason: "stop",
        tokens: data.usage
          ? {
              prompt: data.usage.prompt_tokens,
              completion: data.usage.completion_tokens,
            }
          : undefined,
      };
    } catch (error) {
      console.error("Tambo API error:", error);
      throw error;
    }
  }

  /**
   * Generate a clarifying question for product idea
   */
  async generateClarifyingQuestion(
    productIdea: string,
    previousQuestions: string[],
    previousAnswers: string[],
    category: string,
  ): Promise<string> {
    const context = previousQuestions
      .map((q, i) => `Q: ${q}\nA: ${previousAnswers[i] || "Not answered yet"}`)
      .join("\n\n");

    const messages: TamboMessage[] = [
      {
        role: "system",
        content: `You are an expert product manager and requirements analyst. Your task is to ask ONE specific, clarifying question about the ${category} aspect of a product idea. 

Guidelines:
- Ask ONE clear, specific question at a time
- Build on previous answers to ask more insightful follow-ups
- Be conversational and encouraging
- Focus on gathering actionable insights
- Keep the question concise but informative

Respond with ONLY the question text, nothing else.`,
      },
      {
        role: "user",
        content: `Product Idea: ${productIdea}

Previous Q&A:
${context || "None yet"}

Please ask a clarifying question about: ${category}`,
      },
    ];

    const response = await this.generateCompletion(messages, {
      temperature: 0.8,
      maxTokens: 200,
    });
    return response.content.trim();
  }

  /**
   * Generate a PRD section using Tambo
   */
  async generatePRDSection(
    sectionType: string,
    productIdea: string,
    questionsAndAnswers: { question: string; answer: string }[],
  ): Promise<string> {
    const qaContent = questionsAndAnswers
      .map((qa) => `Q: ${qa.question}\nA: ${qa.answer}`)
      .join("\n\n");

    const sectionInstructions: Record<string, string> = {
      overview:
        "Write a comprehensive product overview (150-250 words) that summarizes the product, its purpose, and key value propositions.",
      problem_statement:
        "Write a detailed problem statement (100-150 words) explaining what problem this product solves and its market significance.",
      target_audience:
        "Describe the target audience (100-150 words) including demographics, pain points, and specific needs.",
      goals:
        'List 3-5 SMART goals. Format as JSON: [{"goal": "description", "metric": "how to measure", "timeline": "expected timeframe"}]',
      features:
        'List 5-10 core features. Format as JSON: [{"feature": "name", "description": "what it does", "priority": "high/medium/low", "userBenefits": ["benefit1"]}]',
      personas:
        'Create 2-3 detailed user personas. Format as JSON: [{"name": "persona name", "role": "their role", "goals": ["goal1"], "painPoints": ["pain1"], "techSavviness": "level"}]',
      user_stories:
        'Create 5-8 user stories. Format as JSON: [{"as": "role", "iWant": "feature", "soThat": "benefit", "priority": "high/medium/low", "acceptanceCriteria": ["criteria1"]}]',
      tech_stack:
        'Suggest an appropriate technology stack. Format as JSON: {"frontend": ["tech1"], "backend": ["tech1"], "database": ["tech1"], "infrastructure": ["cloud1"], "additionalServices": ["service1"]}',
      risks:
        'Identify 3-5 key risks and mitigation strategies. Format as JSON: [{"risk": "description", "impact": "high/medium/low", "probability": "high/medium/low", "mitigation": "strategy"}]',
      success_metrics:
        'Define key success metrics. Format as JSON: [{"metric": "name", "target": "goal", "measurement": "how to track", "timeframe": "when to measure"}]',
    };

    const instruction =
      sectionInstructions[sectionType] || "Generate a comprehensive section for the PRD.";

    const messages: TamboMessage[] = [
      {
        role: "system",
        content: `You are an expert product manager creating a professional Product Requirements Document (PRD). 
        
Your task is to generate detailed, actionable content for a specific PRD section. The content should be:
- Specific and actionable
- Based on the product idea and gathered insights
- Following industry best practices
- Well-structured and professional
- Clear and concise

${instruction}

For JSON-formatted sections, ensure valid JSON syntax. Provide ONLY the requested content with no additional commentary.`,
      },
      {
        role: "user",
        content: `Product Idea: ${productIdea}

Gathered Insights (from product manager Q&A):
${qaContent}

Task: Generate the "${sectionType}" section of the PRD following the above instructions.`,
      },
    ];

    const response = await this.generateCompletion(messages, {
      temperature: 0.7,
      maxTokens: 1500,
    });
    return response.content.trim();
  }

  /**
   * Refine or regenerate a PRD section
   */
  async refinePRDSection(
    sectionType: string,
    currentContent: string,
    feedbackOrChanges: string,
  ): Promise<string> {
    const messages: TamboMessage[] = [
      {
        role: "system",
        content: `You are an expert product manager refining PRD sections. Your task is to improve or modify an existing section based on feedback or requested changes.
        
Ensure the refined version:
- Maintains professional quality
- Addresses the feedback/changes
- Keeps consistent formatting
- Improves clarity if needed

Provide ONLY the refined content with no additional commentary.`,
      },
      {
        role: "user",
        content: `Section Type: ${sectionType}

Current Content:
${currentContent}

Feedback/Changes Requested:
${feedbackOrChanges}

Please refine this section based on the feedback above.`,
      },
    ];

    const response = await this.generateCompletion(messages, {
      temperature: 0.6,
      maxTokens: 1500,
    });
    return response.content.trim();
  }

  /**
   * Check if Tambo API is properly configured
   */
  isConfigured(): boolean {
    return !!this.apiKey;
  }

  /**
   * Get API key status (for debugging)
   */
  getStatus(): { configured: boolean; keyLength: number } {
    return {
      configured: this.isConfigured(),
      keyLength: this.apiKey.length,
    };
  }
}

// Export singleton instance
export const tamboAIService = new TamboAIService();
