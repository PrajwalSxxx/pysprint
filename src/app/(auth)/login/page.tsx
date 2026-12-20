"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Terminal, ArrowRight } from "lucide-react";
import { Button, Input } from "@/components/ui/primitives";
import { useAuth } from "@/components/providers/AuthProvider";

export default function LoginPage() {
  const router = useRouter();
  const { setUser, startGuest } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed.");
        return;
      }
      setUser(data.user);
      router.push(data.user.onboardingCompleted ? "/dashboard" : "/onboarding");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="subtle-grid flex min-h-screen items-center justify-center px-4 py-12">
      <div className="surface-card w-full max-w-md p-8 shadow-lg">
        <Link href="/" className="mb-6 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1120]">
            <Terminal className="h-4.5 w-4.5" />
          </div>
          <span className="text-base font-bold">PySprint</span>
        </Link>

        <h1 className="font-editorial text-2xl font-semibold">Welcome back</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Sign in to continue your 5-day Python sprint.
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-xl border border-[var(--error)]/40 bg-[var(--error-soft)] px-3.5 py-2.5 text-xs text-[var(--error)]">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text)]">Email</label>
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@college.edu"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-medium text-[var(--text)]">Password</label>
              <Link href="/forgot-password" className="text-xs text-[var(--primary)] hover:underline">
                Forgot password?
              </Link>
            </div>
            <Input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <Button type="submit" className="w-full" size="lg" loading={loading}>
            Sign In <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <div className="mt-4">
          <Button
            variant="outline"
            className="w-full"
            onClick={async () => {
              await startGuest();
              router.push("/dashboard");
            }}
          >
            Continue in Guest Learning Mode
          </Button>
        </div>

        <p className="mt-6 text-center text-xs text-[var(--text-secondary)]">
          New to PySprint?{" "}
          <Link href="/register" className="font-semibold text-[var(--primary)] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
