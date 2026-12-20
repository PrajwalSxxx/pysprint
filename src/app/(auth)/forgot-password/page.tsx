"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Terminal } from "lucide-react";
import { Button, Input } from "@/components/ui/primitives";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [devToken, setDevToken] = useState("");
  const [loading, setLoading] = useState(false);

  const requestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not process request.");
        return;
      }
      setMessage(data.message);
      if (data.devResetToken) {
        setDevToken(data.devResetToken);
        setToken(data.devResetToken);
      }
    } finally {
      setLoading(false);
    }
  };

  const confirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, resetToken: token, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid reset token.");
        return;
      }
      setMessage(data.message);
      setDevToken("");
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

        <h1 className="font-editorial text-2xl font-semibold">Reset your password</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Enter your registered email to generate a recovery token.
        </p>

        {error && (
          <div className="mt-4 rounded-xl bg-[var(--error-soft)] px-3.5 py-2.5 text-xs text-[var(--error)]">
            {error}
          </div>
        )}
        {message && (
          <div className="mt-4 rounded-xl bg-[var(--soft-bg)] px-3.5 py-2.5 text-xs text-[var(--primary)]">
            {message}
          </div>
        )}

        {!devToken ? (
          <form onSubmit={requestReset} className="mt-6 space-y-4">
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@college.edu"
            />
            <Button type="submit" className="w-full" loading={loading}>
              Request Recovery Token
            </Button>
          </form>
        ) : (
          <form onSubmit={confirmReset} className="mt-6 space-y-4">
            <div className="font-code break-all rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs">
              Token: {devToken}
            </div>
            <Input
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Recovery token"
            />
            <Input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (min 6 chars)"
            />
            <Button type="submit" className="w-full" loading={loading}>
              Update Password
            </Button>
          </form>
        )}

        <p className="mt-6 text-center text-xs text-[var(--text-secondary)]">
          <Link href="/login" className="font-semibold text-[var(--primary)] hover:underline">
            Back to login
          </Link>
        </p>
      </div>
    </div>
  );
}
