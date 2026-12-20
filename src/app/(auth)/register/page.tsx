"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Terminal, ArrowRight } from "lucide-react";
import { Button, Input } from "@/components/ui/primitives";
import { useAuth } from "@/components/providers/AuthProvider";
import { AVATAR_COLORS } from "@/lib/utils";

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [avatarColor, setAvatarColor] = useState(AVATAR_COLORS[0]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName, email, password, avatarColor }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        return;
      }
      setUser(data.user);
      router.push("/onboarding");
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

        <h1 className="font-editorial text-2xl font-semibold">Start your 5-day journey</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Create a learner profile to save progress, join study groups, and earn certificates.
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-xl border border-[var(--error)]/40 bg-[var(--error-soft)] px-3.5 py-2.5 text-xs text-[var(--error)]">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium">Display Name</label>
            <Input
              required
              minLength={2}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Aarav Sharma"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium">Avatar Colour</label>
            <div className="flex gap-2">
              {AVATAR_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setAvatarColor(c)}
                  className={`h-7 w-7 rounded-full cursor-pointer transition-transform ${
                    avatarColor === c ? "scale-110 ring-2 ring-[var(--text)] ring-offset-2" : ""
                  }`}
                  style={{ backgroundColor: c }}
                  aria-label={`Select color ${c}`}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium">Email</label>
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@college.edu"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium">Password</label>
            <Input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
            />
          </div>

          <Button type="submit" className="w-full" size="lg" loading={loading}>
            Create Account <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-[var(--text-secondary)]">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[var(--primary)] hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
