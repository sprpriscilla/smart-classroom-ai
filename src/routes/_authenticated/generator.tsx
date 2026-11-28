import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Loader2, RefreshCw, Save, Sparkles, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { generateAssignment } from "@/lib/assignments.functions";
import { generateInputSchema, LEVELS, type AssignmentDraft } from "@/lib/assignment-schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_authenticated/generator")({
  head: () => ({
    meta: [
      { title: "Assignment Generator – Smart Classroom AI" },
      { name: "description", content: "Generate personalised practice assignments with AI." },
      { property: "og:title", content: "Assignment Generator – Smart Classroom AI" },
      { property: "og:description", content: "Generate personalised practice assignments with AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: GeneratorPage,
});

type Level = (typeof LEVELS)[number];

function suggestLevel(marks: number): Level {
  if (marks < 65) return "BEGINNER SUPPORT";
  if (marks < 85) return "INTERMEDIATE SUPPORT";
  return "ADVANCED LEARNING";
}

function GeneratorPage() {
  const qc = useQueryClient();
  const generate = useServerFn(generateAssignment);

  const roleQ = useQuery({
    queryKey: ["is-teacher"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return false;
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", u.user.id).eq("role", "teacher");
      return (data ?? []).length > 0;
    },
  });

  const studentsQ = useQuery({
    queryKey: ["students"],
    enabled: roleQ.data === true,
    queryFn: async () => {
      const { data, error } = await supabase.from("students").select("*").order("id");
      if (error) throw error;
      return data;
    },
  });

  const [studentId, setStudentId] = useState("");
  const [gapAnalysis, setGapAnalysis] = useState("");
  const [goals, setGoals] = useState("");
  const [level, setLevel] = useState<Level>("INTERMEDIATE SUPPORT");
  const [questionCount, setQuestionCount] = useState(4);
  const [draft, setDraft] = useState<AssignmentDraft | null>(null);

  const student = studentsQ.data?.find((s) => s.id === studentId);

  useEffect(() => {
    if (!student) return;
    setGapAnalysis(`Struggles with: ${student.difficulty_areas}. Teacher feedback: ${student.teacher_observations}`);
    setGoals(`Build confidence and accuracy in ${student.difficulty_areas.split(",")[0]?.trim() ?? student.subject}.`);
    setLevel(suggestLevel(student.previous_marks));
    setDraft(null);
  }, [student]);

  const savedQ = useQuery({
    queryKey: ["assignments", studentId],
    enabled: !!studentId && roleQ.data === true,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("assignments")
        .select("id,title,status,difficulty,created_at")
        .eq("student_id", studentId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const genM = useMutation({
    mutationFn: async () => {
      const input = generateInputSchema.safeParse({ studentId, gapAnalysis, goals, level, questionCount });
      if (!input.success) throw new Error(input.error.issues[0]?.message ?? "Check the form");
      const res = await generate({ data: input.data });
      if ("error" in res) throw new Error(res.error);
      return res.draft;
    },
    onSuccess: (d) => setDraft(d),
    onError: (e) => toast.error(e.message),
  });

  const saveM = useMutation({
    mutationFn: async () => {
      if (!draft || !student) throw new Error("Nothing to save");
      const questions = draft.questions.map((q) => q.trim()).filter(Boolean);
      const practical = draft.practical_questions.map((q) => q.trim()).filter(Boolean);
      if (!draft.title.trim() || questions.length < 3 || questions.length > 5)
        throw new Error("An assignment needs a title and 3 to 5 questions.");
      const { data, error } = await supabase
        .from("assignments")
        .insert({
          student_id: student.id,
          subject: student.subject,
          title: draft.title.trim(),
          learning_gap: draft.learning_gap,
          objective: draft.objective,
          explanation: draft.explanation,
          questions,
          practical_questions: practical,
          difficulty: draft.difficulty,
          expected_minutes: Math.max(5, Math.min(240, Math.round(draft.expected_minutes))),
          status: "PENDING APPROVAL",
        })
        .select("id")
        .single();
      if (error) throw error;
      await supabase.from("approvals").insert({ assignment_id: data.id, action: "SUBMITTED FOR APPROVAL", note: "Generated with AI and reviewed in the generator" });
    },
    onSuccess: () => {
      toast.success("Saved — waiting for teacher approval.");
      setDraft(null);
      qc.invalidateQueries({ queryKey: ["assignments", studentId] });
    },
    onError: (e) => toast.error(e.message),
  });

  if (roleQ.isPending) return <Centered><Loader2 className="size-6 animate-spin text-primary" /></Centered>;
  if (!roleQ.data)
    return (
      <Centered>
        <p className="max-w-md text-center text-muted-foreground">
          Your account doesn't have teacher access yet. Ask the class teacher to grant it.
        </p>
      </Centered>
    );

  const updateList = (key: "questions" | "practical_questions", i: number, v: string) =>
    setDraft((d) => (d ? { ...d, [key]: d[key].map((q, j) => (j === i ? v : q)) } : d));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent">AI Personalised Assignment Generator</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-foreground">Create a tailored practice assignment</h1>
        <p className="mt-2 text-muted-foreground">Pick a student, describe their learning gap and goals, and let AI draft practice for their weak topics. You review and edit before saving.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Card className="h-fit shadow-card">
          <CardHeader><CardTitle>1. Student & learning needs</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Student</Label>
              <Select value={studentId} onValueChange={setStudentId}>
                <SelectTrigger aria-label="Student"><SelectValue placeholder={studentsQ.isPending ? "Loading…" : "Select a student"} /></SelectTrigger>
                <SelectContent>
                  {studentsQ.data?.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.id} · {s.class} · {s.subject}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {student && (
              <div className="rounded-lg bg-secondary p-3 text-sm text-secondary-foreground">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold">{student.name}</span>
                  <Badge variant="outline">Avg {student.previous_marks}%</Badge>
                </div>
                <p className="mt-1">{student.class} · {student.subject}</p>
                <p className="mt-1"><span className="font-semibold">Weak topics:</span> {student.difficulty_areas}</p>
                <p className="mt-1"><span className="font-semibold">Learns best with:</span> {student.learning_preference}</p>
                <p className="mt-2 text-xs opacity-75">Source: sample data from the uploaded spreadsheet</p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="gap">Learning-gap analysis</Label>
              <Textarea id="gap" rows={4} value={gapAnalysis} onChange={(e) => setGapAnalysis(e.target.value)} placeholder="What is the student struggling with, and why?" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="goals">Assignment goals</Label>
              <Textarea id="goals" rows={3} value={goals} onChange={(e) => setGoals(e.target.value)} placeholder="What should this assignment achieve?" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Support level</Label>
                <Select value={level} onValueChange={(v) => setLevel(v as Level)}>
                  <SelectTrigger aria-label="Support level"><SelectValue /></SelectTrigger>
                  <SelectContent>{LEVELS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Questions</Label>
                <Select value={String(questionCount)} onValueChange={(v) => setQuestionCount(Number(v))}>
                  <SelectTrigger aria-label="Number of questions"><SelectValue /></SelectTrigger>
                  <SelectContent>{[3, 4, 5].map((n) => <SelectItem key={n} value={String(n)}>{n}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <Button className="w-full" size="lg" disabled={!studentId || genM.isPending} onClick={() => genM.mutate()}>
              {genM.isPending ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
              GENERATE PERSONALIZED ASSIGNMENT
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="shadow-card">
            <CardHeader className="flex-row items-center justify-between gap-2 space-y-0">
              <CardTitle>2. Review & edit</CardTitle>
              {draft && (
                <Button variant="outline" size="sm" disabled={genM.isPending} onClick={() => genM.mutate()}>
                  <RefreshCw className="size-4" /> Regenerate
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {genM.isPending && !draft && (
                <div className="flex items-center gap-2 py-12 text-muted-foreground"><Loader2 className="size-5 animate-spin" /> AI is analysing the profile and writing the assignment…</div>
              )}
              {!draft && !genM.isPending && (
                <p className="py-12 text-center text-muted-foreground">The AI-drafted assignment will appear here for you to edit.</p>
              )}
              {draft && student && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2 text-xs">
                    <Badge>{student.id}</Badge><Badge variant="secondary">{student.subject}</Badge><Badge variant="outline">{level}</Badge>
                  </div>
                  <Field label="Title"><Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></Field>
                  <Field label="Identified learning gap"><Textarea rows={2} value={draft.learning_gap} onChange={(e) => setDraft({ ...draft, learning_gap: e.target.value })} /></Field>
                  <Field label="Learning objective"><Textarea rows={2} value={draft.objective} onChange={(e) => setDraft({ ...draft, objective: e.target.value })} /></Field>
                  <Field label="Concept explanation"><Textarea rows={4} value={draft.explanation} onChange={(e) => setDraft({ ...draft, explanation: e.target.value })} /></Field>
                  <QuestionList label="Practice questions" items={draft.questions} max={5}
                    onChange={(i, v) => updateList("questions", i, v)}
                    onAdd={() => setDraft({ ...draft, questions: [...draft.questions, ""] })}
                    onRemove={(i) => setDraft({ ...draft, questions: draft.questions.filter((_, j) => j !== i) })} />
                  <QuestionList label="Practical application questions" items={draft.practical_questions} max={3}
                    onChange={(i, v) => updateList("practical_questions", i, v)}
                    onAdd={() => setDraft({ ...draft, practical_questions: [...draft.practical_questions, ""] })}
                    onRemove={(i) => setDraft({ ...draft, practical_questions: draft.practical_questions.filter((_, j) => j !== i) })} />
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Difficulty"><Input value={draft.difficulty} onChange={(e) => setDraft({ ...draft, difficulty: e.target.value })} /></Field>
                    <Field label="Expected time (minutes)"><Input type="number" min={5} max={240} value={draft.expected_minutes} onChange={(e) => setDraft({ ...draft, expected_minutes: Number(e.target.value) })} /></Field>
                  </div>
                  <Button className="w-full" size="lg" disabled={saveM.isPending} onClick={() => saveM.mutate()}>
                    {saveM.isPending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                    Save & send for teacher approval
                  </Button>
                  <p className="text-xs text-muted-foreground">Saved assignments are marked PENDING APPROVAL and are never sent to the student automatically.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {studentId && (
            <Card>
              <CardHeader><CardTitle className="text-base">Saved assignments for {studentId}</CardTitle></CardHeader>
              <CardContent>
                {savedQ.data?.length ? (
                  <ul className="divide-y divide-border">
                    {savedQ.data.map((a) => (
                      <li key={a.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2 text-sm">
                        <span className="truncate font-medium">{a.title}</span>
                        <Badge variant="outline">{a.status}</Badge>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">No assignments saved yet.</p>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function Centered({ children }: { children: ReactNode }) {
  return <div className="flex min-h-[50vh] items-center justify-center px-4">{children}</div>;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <div className="space-y-1.5"><Label>{label}</Label>{children}</div>;
}

function QuestionList(props: { label: string; items: string[]; max: number; onChange: (i: number, v: string) => void; onAdd: () => void; onRemove: (i: number) => void }) {
  return (
    <div className="space-y-2">
      <Label>{props.label}</Label>
      {props.items.map((q, i) => (
        <div key={i} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-2">
          <span className="pt-2 text-sm font-semibold text-primary">{i + 1}.</span>
          <Textarea rows={2} value={q} onChange={(e) => props.onChange(i, e.target.value)} />
          <Button variant="ghost" size="icon" aria-label={`Remove ${props.label} ${i + 1}`} onClick={() => props.onRemove(i)}><Trash2 className="size-4" /></Button>
        </div>
      ))}
      {props.items.length < props.max && (
        <Button variant="outline" size="sm" onClick={props.onAdd}><Plus className="size-4" /> Add question</Button>
      )}
    </div>
  );
}
