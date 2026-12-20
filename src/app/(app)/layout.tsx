"use client";

import React, { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { useAuth } from "@/components/providers/AuthProvider";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, startGuest } = useAuth();
  const router = useRouter();
  const guestStarted = useRef(false);

  // Seamless guest fallback ONLY if user explicitly hits app workspace without session
  useEffect(() => {
    if (!loading && !user && !guestStarted.current) {
      guestStarted.current = true;
      startGuest().catch(() => {
        router.push("/login");
      });
    }
  }, [loading, user, startGuest, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--primary)] border-t-transparent" />
          <p className="text-xs text-[var(--text-secondary)]">Loading PySprint workspace...</p>
        </div>
      </div>
    );
  }

  return <AppShell>{children}</AppShell>;
}
