"use client";
import { useState } from "react";
import { browserClient } from "@/lib/supabase/browser";
import { Button } from "@/components/ui";

export function LoginForm({ next }: { next: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [msg, setMsg] = useState("");
  // built on click: window does not exist while the server renders this component
  const callback = () => `${window.location.origin}/auth/callback?ke=${encodeURIComponent(next)}`;

  return (
    <div className="grid gap-4">
      <Button variant="secondary" size="lg" onClick={async () => {
        const { error } = await browserClient().auth.signInWithOAuth({ provider: "google", options: { redirectTo: callback() } });
        if (error) { setState("error"); setMsg("Log masuk Google gagal. Cuba lagi."); }
      }}>Teruskan dengan Google</Button>
      <div className="flex items-center gap-3 text-xs text-text-subtle"><span className="h-px flex-1 bg-border" />atau<span className="h-px flex-1 bg-border" /></div>
      <form className="grid gap-3" onSubmit={async (e) => {
        e.preventDefault();
        setState("sending");
        const { error } = await browserClient().auth.signInWithOtp({ email, options: { emailRedirectTo: callback() } });
        if (error) { setState("error"); setMsg("E-mel tidak dapat dihantar. Semak alamat dan cuba sebentar lagi."); }
        else setState("sent");
      }}>
        <label htmlFor="email" className="text-xs font-medium text-text-muted">E-mel</label>
        <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
          className="h-10 rounded-md border border-border-input bg-bg px-3" />
        <Button type="submit" loading={state === "sending"}>Hantar pautan log masuk</Button>
      </form>
      <p aria-live="polite" className={state === "error" ? "text-danger" : "text-text-muted"}>
        {state === "sent" ? `Pautan log masuk dihantar ke ${email}. Semak peti masuk anda.` : state === "error" ? msg : ""}
      </p>
    </div>
  );
}
