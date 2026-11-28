import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { generateInputSchema } from "./assignment-schema";
import { generateAssignmentDraft } from "./assignments.server";

export const generateAssignment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => generateInputSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { data: isTeacher } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "teacher",
    });
    if (!isTeacher) return { error: "Only teachers can generate assignments." } as const;

    const { data: student, error } = await context.supabase
      .from("students")
      .select("id,class,subject,previous_marks,topic_scores,difficulty_areas,teacher_observations,learning_preference")
      .eq("id", data.studentId)
      .maybeSingle();
    if (error || !student) return { error: "Student not found." } as const;

    return generateAssignmentDraft(student, data);
  });
