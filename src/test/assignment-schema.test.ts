import { describe, expect, it } from "vitest";
import { generateInputSchema } from "@/lib/assignment-schema";

const base = { studentId: "STU001", gapAnalysis: "Struggles with quadratic equations", goals: "Solve quadratics", level: "BEGINNER SUPPORT", questionCount: 4 };

describe("generate input", () => {
  it("accepts 3 to 5 questions", () => {
    expect(generateInputSchema.safeParse({ ...base, questionCount: 3 }).success).toBe(true);
    expect(generateInputSchema.safeParse({ ...base, questionCount: 5 }).success).toBe(true);
  });
  it("rejects fewer than 3 or more than 5 questions", () => {
    expect(generateInputSchema.safeParse({ ...base, questionCount: 2 }).success).toBe(false);
    expect(generateInputSchema.safeParse({ ...base, questionCount: 6 }).success).toBe(false);
  });
  it("only allows the three support levels", () => {
    expect(generateInputSchema.safeParse({ ...base, level: "EXPERT" }).success).toBe(false);
  });
});
