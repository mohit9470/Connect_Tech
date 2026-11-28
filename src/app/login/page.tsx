"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Notice } from "@/components/ui/Notice";
import { LogIn, Lock, Mail, ArrowRight, ShieldCheck, UserCheck } from "lucide-react";

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
}) {
  const resolvedParams = use(searchParams);
  const rawCallback = typeof resolvedParams.callbackUrl === "string" ? resolvedParams.callbackUrl : "";
  const safeCallback =
    rawCallback.startsWith("/") && !rawCallback.startsWith("//") ? rawCallback : "/dashboard";
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(e?: React.FormEvent, customEmail?: string, customPass?: string) {
    if (e) e.preventDefault();
    setError(null);
    setLoading(true);

    const targetEmail = customEmail || email;
    const targetPassword = customPass || password;

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, password: targetPassword }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login failed. Please check your credentials.");
        setLoading(false);
        return;
      }

      router.push(safeCallback);
      router.refresh();
    } catch {
      setError("An unexpected network error occurred.");
      setLoading(false);
    }
  }

  return (
    <div className="site-shell flex flex-col">
      <Navbar />

      <main id="main-content" className="flex flex-1 items-center justify-center p-4 py-12">
        <div className="w-full max-w-md space-y-6 rounded-2xl border border-slate-200 bg-white p-8">
          <div className="space-y-2 text-center">
            <div className="mb-2 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
              <LogIn className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Welcome back</h1>
            <p className="text-sm text-slate-600">Sign in to pick up where your learning left off.</p>
          </div>

          {error && <Notice tone="error" message={error} />}

          <form onSubmit={(e) => handleLogin(e)} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-sm font-semibold text-slate-700">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" aria-hidden="true" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="student@college.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="mb-1.5 block text-sm font-semibold text-slate-700">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" aria-hidden="true" />
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
            >
              {loading ? (
                <span>Signing in…</span>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          {/* Quick demo accounts */}
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <p className="text-center text-xs font-semibold text-slate-600">Try a demo account</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleLogin(undefined, "rahul@college.edu", "password123")}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-left font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 disabled:opacity-60"
              >
                <UserCheck className="h-3.5 w-3.5 shrink-0 text-blue-700" aria-hidden="true" />
                <div>
                  <div className="font-bold text-slate-900">Rahul Sharma</div>
                  <div className="text-xs text-slate-600">Mentor (CS)</div>
                </div>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleLogin(undefined, "ananya@college.edu", "password123")}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-left font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 disabled:opacity-60"
              >
                <UserCheck className="h-3.5 w-3.5 shrink-0 text-blue-700" aria-hidden="true" />
                <div>
                  <div className="font-bold text-slate-900">Ananya Gupta</div>
                  <div className="text-xs text-slate-600">ML mentor</div>
                </div>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleLogin(undefined, "priya@college.edu", "password123")}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-left font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 disabled:opacity-60"
              >
                <UserCheck className="h-3.5 w-3.5 shrink-0 text-blue-700" aria-hidden="true" />
                <div>
                  <div className="font-bold text-slate-900">Priya Patel</div>
                  <div className="text-xs text-slate-600">Learner</div>
                </div>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleLogin(undefined, "admin@connecttech.edu", "password123")}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-left font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 disabled:opacity-60"
              >
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-blue-700" aria-hidden="true" />
                <div>
                  <div className="font-bold text-slate-900">Admin account</div>
                  <div className="text-xs text-slate-600">Full access</div>
                </div>
              </button>
            </div>
          </div>

          <div className="text-center text-sm text-slate-600">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="font-semibold text-blue-600 hover:underline">
              Register here
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
