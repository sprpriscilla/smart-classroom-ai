import { createFileRoute, Link } from "@tanstack/react-router";
import { Sparkles, Target, ShieldCheck, ClipboardCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Smart Classroom AI – Personalised Learning Platform" },
      { name: "description", content: "Every student learns differently. Every assignment should too." },
      { property: "og:title", content: "Smart Classroom AI" },
      { property: "og:description", content: "Every student learns differently. Every assignment should too." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const features = [
  { icon: Target, title: "Learning-gap focus", text: "Teachers describe each student's gaps and goals." },
  { icon: Sparkles, title: "AI-tailored practice", text: "AI writes assignments for weak topics at the right grade and level." },
  { icon: ShieldCheck, title: "Teacher stays in control", text: "Every assignment is edited and approved by the teacher before release." },
  { icon: ClipboardCheck, title: "Ready for review", text: "Saved assignments wait in the approval queue as Pending Approval." },
];

function Index() {
  return (
    <div>
      <section className="bg-hero text-primary-foreground">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <p className="text-sm font-semibold uppercase tracking-widest opacity-80">AI-Powered Personalised Learning Platform</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight md:text-6xl">SMART CLASSROOM AI</h1>
          <p className="mt-4 max-w-2xl text-lg opacity-90 md:text-xl">
            Transforming Traditional Classrooms into Personalised Learning Environments.
          </p>
          <p className="mt-2 text-base font-semibold opacity-90">Every Student Learns Differently. Every Assignment Should Too.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" variant="secondary">
              <Link to="/generator">Open Assignment Generator</Link>
            </Button>
          </div>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((f) => (
          <div key={f.title} className="rounded-xl border border-border bg-card p-5 shadow-card">
            <f.icon className="size-6 text-accent" />
            <h2 className="mt-3 font-bold text-foreground">{f.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{f.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
