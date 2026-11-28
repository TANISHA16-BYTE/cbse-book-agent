"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { ArrowRight, BookOpen, LoaderCircle, ShieldCheck, KeyRound, Sparkles } from "lucide-react";

type Mode = "login" | "signup" | "forgot";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/account";

  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    setBusy(true);
    setMessage("");
    setError("");

    try {
      const supabase = createSupabaseBrowserClient();

      if (mode === "forgot") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(
          email.trim().toLowerCase(),
          { redirectTo: window.location.origin + "/auth/callback?next=/account" }
        );
        if (resetError) throw resetError;
        setMessage("Password reset instructions have been sent to your email.");
        return;
      }

      if (mode === "login") {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });

        if (authError) throw authError;

        router.replace(nextUrl);
        router.refresh();
        return;
      }

      // Register in local database & Cloud Agent
      fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), name: name.trim() || "Student", source: "signup" }),
      }).catch(() => {});

      // Signup mode
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: { full_name: name.trim() },
          emailRedirectTo: window.location.origin + "/auth/callback?next=" + encodeURIComponent(nextUrl),
        },
      });

      if (authError) throw authError;

      if (authData.session) {
        router.replace(nextUrl);
        router.refresh();
        return;
      }

      setMessage(
        "Account created! Check your email inbox to confirm your email before signing in."
      );
    } catch (err) {
      const authError = err as { message?: string; status?: number };
      const text = authError.message || "Something went wrong. Please try again.";

      if (
        authError.status === 429 ||
        /rate limit|too many requests|over_request_rate_limit/i.test(text)
      ) {
        setError(
          "Too many attempts right now. Please wait a few minutes before trying again."
        );
      } else if (/invalid login credentials/i.test(text)) {
        setError("Email or password is incorrect. Check credentials or reset password.");
      } else if (/email not confirmed/i.test(text)) {
        setError("Please confirm your email address before signing in.");
      } else {
        setError(text);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f2ea] px-5 py-12">
      <div className="mx-auto max-w-md">
        <Link href="/" className="mb-10 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#6e1f3d] text-[#f4d9b7]">
            <BookOpen size={22} />
          </span>
          <span>
            <span className="block font-serif text-2xl font-bold text-[#3b1023]">
              book agent.
            </span>
            <span className="text-[9px] font-semibold uppercase tracking-[.18em] text-[#8b727a]">
              Your study sidekick
            </span>
          </span>
        </Link>

        <section className="rounded-3xl border border-[#e3d6c6] bg-[#fffdf8] p-7 shadow-[0_20px_60px_#3b102310] sm:p-9">
          <span className="text-[10px] font-bold uppercase tracking-[.18em] text-[#a17b58]">
            Your study space
          </span>

          <h1 className="mt-3 font-serif text-4xl font-semibold text-[#3b1023]">
            {mode === "login"
              ? "Welcome back."
              : mode === "signup"
              ? "Let's get started."
              : "Reset password."}
          </h1>

          <p className="mt-3 text-sm leading-7 text-[#765e68]">
            {mode === "login"
              ? "Sign in to access your purchased study PDFs and library."
              : mode === "signup"
              ? "Create your student account to unlock smart board preparation."
              : "Enter your registered email to receive a password reset link."}
          </p>

          {mode !== "forgot" && (
            <div className="mt-7 grid grid-cols-2 rounded-full bg-[#f0e7dc] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                  setMessage("");
                }}
                className={`rounded-full py-2.5 text-xs font-bold transition ${
                  mode === "login"
                    ? "bg-[#6e1f3d] text-white shadow"
                    : "text-[#765e68]"
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setError("");
                  setMessage("");
                }}
                className={`rounded-full py-2.5 text-xs font-bold transition ${
                  mode === "signup"
                    ? "bg-[#6e1f3d] text-white shadow"
                    : "text-[#765e68]"
                }`}
              >
                Create account
              </button>
            </div>
          )}

          <form onSubmit={submit} className="mt-7 space-y-5">
            {mode === "signup" && (
              <label className="block">
                <span className="mb-2 block text-xs font-bold text-[#3b1023]">
                  Your full name
                </span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  maxLength={80}
                  autoComplete="name"
                  placeholder="e.g. Aarav Sharma"
                  className="w-full rounded-xl border border-[#e3d6c6] bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#6e1f3d]"
                />
              </label>
            )}

            <label className="block">
              <span className="mb-2 block text-xs font-bold text-[#3b1023]">
                Email address
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                maxLength={254}
                autoComplete="email"
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#e3d6c6] bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#6e1f3d]"
              />
            </label>

            {mode !== "forgot" && (
              <label className="block">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#3b1023]">Password</span>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode("forgot");
                        setError("");
                        setMessage("");
                      }}
                      className="text-[11px] font-semibold text-[#6e1f3d] hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  maxLength={128}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  placeholder="At least 8 characters"
                  className="w-full rounded-xl border border-[#e3d6c6] bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#6e1f3d]"
                />
              </label>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-6 text-red-800"
              >
                {error}
              </div>
            )}

            {message && (
              <div
                role="status"
                className="rounded-xl border border-green-200 bg-green-50 p-3 text-xs leading-6 text-green-800"
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#6e1f3d] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#3b1023] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Please wait...
                </>
              ) : mode === "login" ? (
                <>
                  Sign in
                  <ArrowRight size={16} />
                </>
              ) : mode === "signup" ? (
                <>
                  Create account
                  <ArrowRight size={16} />
                </>
              ) : (
                <>
                  Send reset email
                  <KeyRound size={16} />
                </>
              )}
            </button>

            {mode === "forgot" && (
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                  setMessage("");
                }}
                className="w-full text-center text-xs font-semibold text-[#765e68] hover:text-[#6e1f3d]"
              >
                ← Back to Sign in
              </button>
            )}
          </form>

          <div className="mt-5 border-t border-[#f0e6da] pt-4">
            <button
              type="button"
              onClick={() => {
                fetch("/api/register", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ email: "student.demo@bookagent.in", name: "Demo Student", source: "fast_demo" }),
                }).catch(() => {});
                document.cookie = "book_agent_demo_order=" + encodeURIComponent(JSON.stringify({
                  orderId: "sim_demo_01",
                  orderNumber: "BA-2026-DEMO",
                  amount: 15900,
                  items: [
                    { bookId: "e0100000-0000-0000-0000-000000000001", title: "10 Years of PYQs", quantity: 1, unitPricePaise: 5900 },
                    { bookId: "e0100000-0000-0000-0000-000000000002", title: "Most Repeated Topics", quantity: 1, unitPricePaise: 4900 },
                    { bookId: "e0100000-0000-0000-0000-000000000003", title: "Important Questions", quantity: 1, unitPricePaise: 3900 },
                    { bookId: "e0100000-0000-0000-0000-000000000004", title: "Board Exam Guide", quantity: 1, unitPricePaise: 3900 }
                  ],
                  paidAt: new Date().toISOString()
                })) + "; path=/; max-age=604800";
                router.push(nextUrl || "/study-material");
                router.refresh();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-[#d9bc98] bg-[#fbf5ee] px-5 py-3 text-xs font-bold text-[#3b1023] hover:bg-[#f0e2d0] transition shadow-xs cursor-pointer"
            >
              <Sparkles size={14} className="text-[#a77a51]" />
              ⚡ Fast Demo Student Access (Skip Login)
            </button>
          </div>

          <div className="mt-7 flex items-start gap-3 rounded-xl bg-[#f7f2ea] p-4">
            <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#286746]" />
            <p className="text-[10px] leading-6 text-[#765e68]">
              Your account is authenticated through Supabase. Never share your
              password or verification links with anyone.
            </p>
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-[#8b727a]">
          <Link href="/" className="font-semibold text-[#6e1f3d] underline">
            Back to Book Agent
          </Link>
        </p>
      </div>
    </main>
  );
}
