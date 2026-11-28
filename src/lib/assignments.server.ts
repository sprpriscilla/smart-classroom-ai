import { generateResponse, GatewayError } from "@lovable.dev/ai-gateway";
import type { AssignmentDraft, GenerateInput } from "./assignment-schema";

type StudentRow = {
  id: string;
  class: string;
  subject: string;
  previous_marks: number;
  topic_scores: unknown;
  difficulty_areas: string;
  teacher_observations: string;
  learning_preference: string;
};

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["title", "learning_gap", "objective", "explanation", "questions", "practical_questions", "difficulty", "expected_minutes"],
  properties: {
    title: { type: "string" },
    learning_gap: { type: "string" },
    objective: { type: "string" },
    explanation: { type: "string" },
    questions: { type: "array", items: { type: "string" } },
    practical_questions: { type: "array", items: { type: "string" } },
    difficulty: { type: "string" },
    expected_minutes: { type: "integer" },
  },
} as const;

export async function generateAssignmentDraft(
  student: StudentRow,
  input: GenerateInput,
): Promise<{ draft: AssignmentDraft } | { error: string }> {
  const profile = [
    `Student ID: ${student.id}`,
    `Grade: ${student.class}`,
    `Subject: ${student.subject}`,
    `Average of recent assessments: ${student.previous_marks}%`,
    `Assessment results: ${JSON.stringify(student.topic_scores)}`,
    `Difficult topics: ${student.difficulty_areas}`,
    `Previous teacher feedback: ${student.teacher_observations}`,
    `Learning preferences: ${student.learning_preference}`,
  ].join("\n");

  try {
    const res = await generateResponse({
      model: "openai/gpt-6-astra",
      instructions:
        "You are an experienced teacher's assistant. Create one personalised practice assignment for a single student, " +
        "targeting their weak topics at their grade level and support level. Use only the academic information given. " +
        "Never use or infer sensitive personal details (religion, caste, health, family income) and make no assumptions about background. " +
        "Write a short, clear concept explanation suited to the learning preference. " +
        `Provide exactly ${input.questionCount} practice questions graded to the support level, plus 1-2 practical real-life application questions. ` +
        "BEGINNER SUPPORT: foundational, step-by-step. INTERMEDIATE SUPPORT: application and word problems. ADVANCED LEARNING: challenging multi-step problem solving. " +
        "expected_minutes is a realistic completion time in minutes.",
      input: [
        {
          role: "user",
          content: `STUDENT PROFILE\n${profile}\n\nTEACHER'S LEARNING-GAP ANALYSIS\n${input.gapAnalysis}\n\nASSIGNMENT GOALS\n${input.goals}\n\nSUPPORT LEVEL: ${input.level}`,
        },
      ],
      text: { format: { type: "json_schema", name: "assignment", schema, strict: true } },
    });

    let text = "";
    for (const item of res.output ?? []) {
      if (item.type === "message") {
        for (const c of item.content) if (c.type === "output_text") text += c.text;
      }
    }
    if (!text) return { error: "The AI returned no assignment. Please try again." };
    const draft = JSON.parse(text) as AssignmentDraft;
    return { draft };
  } catch (err) {
    if (err instanceof GatewayError) {
      console.error("AI gateway error", err.code, err.httpStatus);
      if (err.httpStatus === 429) return { error: "The AI service is busy. Please wait a moment and try again." };
      if (err.httpStatus === 402) return { error: "AI credits have run out for this workspace." };
    } else {
      console.error("Assignment generation failed", err);
    }
    return { error: "The assignment could not be generated. Please try again." };
  }
}
