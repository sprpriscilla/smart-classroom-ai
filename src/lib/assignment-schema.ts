import { z } from "zod";

export const LEVELS = ["BEGINNER SUPPORT", "INTERMEDIATE SUPPORT", "ADVANCED LEARNING"] as const;

export const generateInputSchema = z.object({
  studentId: z.string().regex(/^STU\d{3}$/, "Choose a student"),
  gapAnalysis: z.string().trim().min(10, "Describe the learning gap (at least 10 characters)").max(3000),
  goals: z.string().trim().min(5, "Describe the assignment goals (at least 5 characters)").max(2000),
  level: z.enum(LEVELS),
  questionCount: z.number().int().min(3).max(5),
});
export type GenerateInput = z.infer<typeof generateInputSchema>;

export type AssignmentDraft = {
  title: string;
  learning_gap: string;
  objective: string;
  explanation: string;
  questions: string[];
  practical_questions: string[];
  difficulty: string;
  expected_minutes: number;
};
