"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button, Badge } from "@/components/ui/primitives";
import { useAuth } from "@/components/providers/AuthProvider";

export default function OnboardingPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [step, setStep] = useState(0);
  const [level, setLevel] = useState("beginner");
  const [goal, setGoal] = useState("placement");
  const [hours, setHours] = useState(4);
  const [mode, setMode] = useState("solo");
  const [saving, setSaving] = useState(false);

  const finish = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/auth/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pythonLevel: level,
          learningGoal: goal,
          dailyStudyHours: hours,
          studyMode: mode,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      }
      router.push(mode === "friends" ? "/groups" : "/dashboard");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="subtle-grid flex min-h-screen items-center justify-center px-4 py-12">
      <div className="surface-card w-full max-w-xl p-8 shadow-lg">
        <div className="mb-6 flex items-center justify-between">
          <Badge variant="blue">Step {step + 1} of 4</Badge>
          <button
            onClick={() => router.push("/dashboard")}
            className="text-xs text-[var(--text-secondary)] hover:text-[var(--text)] cursor-pointer"
          >
            Skip for now
          </button>
        </div>

        {step === 0 && (
          <div>
            <h1 className="font-editorial text-2xl font-semibold">What is your current Python level?</h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              The full 5-day curriculum remains unlocked regardless of your choice.
            </p>
            <div className="mt-6 space-y-3">
              {[
                { id: "beginner", title: "Complete beginner", desc: "Never written Python before — start gently from Day 1." },
                { id: "basic", title: "Know basic syntax", desc: "Know print/if/loops — build strong logic & data structures." },
                { id: "intermediate", title: "Intermediate", desc: "Focus on OOP, algorithms, debugging, and placement prep." },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setLevel(opt.id)}
                  className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                    level === opt.id ? "border-[var(--primary)] bg-[var(--soft-bg)]" : "border-[var(--border)] hover:bg-[var(--card-hover)]"
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold">{opt.title}</div>
                    <div className="text-xs text-[var(--text-secondary)]">{opt.desc}</div>
                  </div>
                  {level === opt.id && <CheckCircle2 className="h-5 w-5 text-[var(--primary)]" />}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <div>
            <h1 className="font-editorial text-2xl font-semibold">What is your learning goal?</h1>
            <div className="mt-6 space-y-2.5">
              {[
                { id: "exam", title: "College examination" },
                { id: "placement", title: "Placement preparation" },
                { id: "interview", title: "Interview preparation" },
                { id: "logic", title: "Improve programming logic" },
                { id: "general", title: "General Python learning" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setGoal(opt.id)}
                  className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-left text-sm font-medium cursor-pointer ${
                    goal === opt.id ? "border-[var(--primary)] bg-[var(--soft-bg)]" : "border-[var(--border)] hover:bg-[var(--card-hover)]"
                  }`}
                >
                  {opt.title}
                  {goal === opt.id && <CheckCircle2 className="h-4 w-4 text-[var(--primary)]" />}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h1 className="font-editorial text-2xl font-semibold">How much time can you study daily?</h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              We recommend 4–5 focused hours/day for the complete curriculum. Shorter schedules highlight Essential items first.
            </p>
            <div className="mt-6 grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((h) => (
                <button
                  key={h}
                  onClick={() => setHours(h)}
                  className={`rounded-2xl border py-4 text-center text-sm font-bold cursor-pointer ${
                    hours === h ? "border-[var(--primary)] bg-[var(--soft-bg)] text-[var(--primary)]" : "border-[var(--border)]"
                  }`}
                >
                  {h === 5 ? "5+" : h}h
                </button>
              ))}
            </div>
            {hours < 4 && (
              <p className="mt-4 rounded-xl bg-[var(--warning-soft)]/50 p-3 text-xs text-[var(--text)]">
                We&apos;ll prioritise the <strong>Essential</strong> lessons and problems each day and clearly label additional optional practice.
              </p>
            )}
          </div>
        )}

        {step === 3 && (
          <div>
            <h1 className="font-editorial text-2xl font-semibold">How do you want to learn?</h1>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                { id: "solo", title: "Individually", desc: "Focus on your personal pace and daily targets." },
                { id: "friends", title: "With friends", desc: "Create or join a private study group with invite codes." },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setMode(opt.id)}
                  className={`rounded-2xl border p-5 text-left cursor-pointer ${
                    mode === opt.id ? "border-[var(--primary)] bg-[var(--soft-bg)]" : "border-[var(--border)]"
                  }`}
                >
                  <div className="text-sm font-semibold">{opt.title}</div>
                  <div className="mt-1 text-xs text-[var(--text-secondary)]">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 flex justify-between">
          <Button variant="ghost" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
            Back
          </Button>
          {step < 3 ? (
            <Button onClick={() => setStep((s) => s + 1)}>
              Next <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={finish} loading={saving}>
              Enter Workspace <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
