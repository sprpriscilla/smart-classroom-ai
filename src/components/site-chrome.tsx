import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { GraduationCap, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";

export function SiteHeader() {
  const { session, ready } = useSession();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="flex min-w-0 items-center gap-2">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-hero text-primary-foreground">
            <GraduationCap className="size-5" />
          </span>
          <span className="truncate text-base font-extrabold tracking-tight text-foreground">
            SMART CLASSROOM <span className="text-primary">AI</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <Link to="/" className="rounded-md px-3 py-2 font-medium text-muted-foreground hover:text-foreground" activeOptions={{ exact: true }} activeProps={{ className: "text-primary" }}>
            Home
          </Link>
          <Link to="/generator" className="rounded-md px-3 py-2 font-medium text-muted-foreground hover:text-foreground" activeProps={{ className: "text-primary" }}>
            Assignment Generator
          </Link>
          {ready && (session ? (
            <Button variant="ghost" size="sm" onClick={signOut}>
              <LogOut className="size-4" /> Sign out
            </Button>
          ) : (
            <Button asChild size="sm">
              <Link to="/auth">Teacher sign in</Link>
            </Button>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-card">
      <div className="mx-auto max-w-6xl space-y-2 px-4 py-8 text-sm text-muted-foreground">
        <p className="font-bold text-foreground">SMART CLASSROOM AI</p>
        <p>AI-Driven Adaptive Learning and Teacher Support System.</p>
        <p>Developed as an AI for Education prototype under the AICW LinkedIn Fellowship. Aligned with United Nations Sustainable Development Goal 4 – Quality Education.</p>
        <p className="pt-2 italic text-foreground">"Technology does not replace teachers. It empowers teachers to understand and support every learner."</p>
      </div>
    </footer>
  );
}
