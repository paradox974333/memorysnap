"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const path = mode === "login" ? "/api/auth/login" : "/api/auth/register";
    const body =
      mode === "login" ? { email, password } : { email, name, password };
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const j = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(j.error || "Failed");
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md relative">
        <div className="scrapbook-tape -top-3 -left-4 z-20"></div>
        <div className="scrapbook-tape tape-alt -bottom-3 -right-4 z-20"></div>
        <div className="bg-surface rounded-lg border-4 border-primary shadow-[10px_10px_0px_0px_rgba(0,105,107,1)] p-8">
          <h1 className="font-headline-lg-mobile text-headline-lg-mobile font-bold text-primary italic tracking-tighter text-center mb-2">
            MemorySnap
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant text-center mb-8">
            {mode === "login" ? "Sign in to your scrapbook" : "Start your scrapbook"}
          </p>

          <form onSubmit={submit} className="space-y-3">
            {mode === "register" && (
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                required
                className="w-full px-3 py-3 bg-surface border-2 border-on-background rounded-lg font-body-md text-body-md focus:outline-none focus:border-primary"
              />
            )}
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              required
              className="w-full px-3 py-3 bg-surface border-2 border-on-background rounded-lg font-body-md text-body-md focus:outline-none focus:border-primary"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (6+ chars)"
              required
              minLength={6}
              className="w-full px-3 py-3 bg-surface border-2 border-on-background rounded-lg font-body-md text-body-md focus:outline-none focus:border-primary"
            />
            {error && (
              <p className="px-3 py-2 bg-error-container text-on-error-container border-2 border-error rounded text-sm">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy}
              className="w-full bg-primary text-on-primary font-label-sm text-label-sm uppercase px-4 py-3 rounded-full border-2 border-on-background shadow-[4px_4px_0px_0px_rgba(29,27,32,1)] active:shadow-none active:translate-y-1 transition-all disabled:opacity-60"
            >
              {busy ? "…" : mode === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>

          <p className="text-center mt-6 font-body-md text-body-md">
            {mode === "login" ? "New here? " : "Have an account? "}
            <button
              type="button"
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setError("");
              }}
              className="text-primary font-bold underline"
            >
              {mode === "login" ? "Create account" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    </main>
  );
}
