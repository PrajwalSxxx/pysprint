"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Terminal,
  Code2,
  ChevronDown,
  Sun,
  Moon,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/primitives";
import { BlueprintStoryboard, type StoryboardKey } from "@/components/visualiser/BlueprintStoryboard";
import { DAY_METADATA, CURRICULUM_STATS } from "@/lib/curriculum";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useAuth } from "@/components/providers/AuthProvider";

const STORY_TABS: Array<{ key: StoryboardKey; label: string }> = [
  { key: "lifecycle", label: "Python Lifecycle" },
  { key: "conditions", label: "If / Elif Flow" },
  { key: "for-loop", label: "Loops" },
  { key: "recursion", label: "Call Stack" },
  { key: "class", label: "OOP Blueprint" },
];

const FAQS = [
  {
    q: "Do I need to install Python on my laptop?",
    a: "No! PySprint runs real Python directly in your browser using Pyodide inside an isolated Web Worker.",
  },
  {
    q: "How do the interactive diagrams work?",
    a: "Click any box on the blueprint diagram or step with ← / → keys to see how Python runs step by step. In the Visual Lab, you can also trace your own code live.",
  },
  {
    q: "Can I study with my college friends?",
    a: "Yes. Create a private Study Group, share the invite code (PY-XXXXXX), post friend challenges, and chat together.",
  },
  {
    q: "Can I try it without creating an account?",
    a: "Yes — click 'Continue as Guest' or open the Playground right away.",
  },
];

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme();
  const { user, startGuest } = useAuth();
  const router = useRouter();
  const [activeStory, setActiveStory] = useState<StoryboardKey>("lifecycle");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [guestLoading, setGuestLoading] = useState(false);

  const handleStart = () => {
    router.push(user ? "/dashboard" : "/register");
  };

  const handleGuest = async () => {
    setGuestLoading(true);
    try {
      await startGuest();
      router.push("/dashboard");
    } finally {
      setGuestLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* Minimal Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md">
        <div className="mx-auto flex h-15 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--primary)] text-white dark:text-[#081224]">
              <Terminal className="h-4 w-4" />
            </div>
            <span className="text-base font-bold tracking-tight">PySprint</span>
          </Link>

          <nav className="hidden items-center gap-6 text-xs font-medium text-[var(--text-secondary)] md:flex">
            <a href="#interactive-course" className="hover:text-[var(--text)]">Interactive Preview</a>
            <a href="#roadmap" className="hover:text-[var(--text)]">5-Day Path</a>
            <a href="#faq" className="hover:text-[var(--text)]">FAQ</a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--card)] text-[var(--text-secondary)] hover:text-[var(--text)] cursor-pointer"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
            {user ? (
              <Button size="sm" onClick={() => router.push("/dashboard")}>
                Open Workspace <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm">Log in</Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Calm, Focused Hero */}
      <section className="mx-auto max-w-5xl px-4 pt-12 pb-8 text-center sm:px-6 lg:pt-16">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mx-auto max-w-2xl"
        >
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--soft-bg)] px-3 py-1 text-xs font-semibold text-[var(--primary)]">
            <Sparkles className="h-3 w-3" /> Interactive Visual Python Course
          </div>
          <h1 className="font-editorial text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl">
            Learn Python. Visualise Logic. Solve Independently.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-[var(--text-secondary)]">
            Five structured days of interactive diagrams, browser-based Python execution, coding practice, and private friend study groups.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" onClick={handleStart}>
              Start Your 5-Day Journey <ArrowRight className="h-4 w-4" />
            </Button>
            <Link href="/playground">
              <Button size="lg" variant="outline">
                <Code2 className="h-4 w-4" /> Try Playground
              </Button>
            </Link>
          </div>

          {!user && (
            <button
              onClick={handleGuest}
              disabled={guestLoading}
              className="mt-3 text-xs font-medium text-[var(--primary)] hover:underline cursor-pointer"
            >
              {guestLoading ? "Starting guest workspace..." : "Or continue as Guest →"}
            </button>
          )}
        </motion.div>
      </section>

      {/* Interactive Diagram Stage */}
      <section id="interactive-course" className="mx-auto max-w-5xl px-4 pb-14 sm:px-6">
        <div className="mb-3 flex flex-wrap items-center justify-center gap-1.5">
          {STORY_TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveStory(t.key)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                activeStory === t.key
                  ? "bg-[var(--primary)] text-white dark:text-[#081224] shadow-sm"
                  : "bg-[var(--card)] text-[var(--text-secondary)] border border-[var(--border)] hover:text-[var(--text)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <BlueprintStoryboard diagramKey={activeStory} />
      </section>

      {/* Simple 5-Day Roadmap Strip */}
      <section id="roadmap" className="border-t border-[var(--border)] bg-[var(--card)]/70">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-editorial text-2xl font-semibold sm:text-3xl">Your 5-Day Learning Path</h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {CURRICULUM_STATS.lessons} lessons · {CURRICULUM_STATS.problems} tested problems · 5 guided projects
              </p>
            </div>
            <Link href="/roadmap" className="text-xs font-semibold text-[var(--primary)] hover:underline">
              Explore full curriculum →
            </Link>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {DAY_METADATA.map((d) => (
              <Link key={d.day} href={`/roadmap?day=${d.day}`} className="surface-card-hover flex flex-col p-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--primary)]">
                  Day {d.day}
                </span>
                <h3 className="mt-1.5 text-sm font-semibold text-[var(--text)]">{d.shortTitle}</h3>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[var(--text-secondary)]">{d.goal}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Clean Compact FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <h2 className="font-editorial text-center text-2xl font-semibold sm:text-3xl">Quick Answers</h2>
        <div className="mt-6 space-y-2.5">
          {FAQS.map((item, idx) => (
            <div key={idx} className="surface-card overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="flex w-full items-center justify-between p-4 text-left text-sm font-semibold text-[var(--text)] cursor-pointer"
              >
                {item.q}
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform ${
                    openFaq === idx ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="border-t border-[var(--border)] px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-[var(--border)] py-6 text-center text-xs text-[var(--text-secondary)]">
        PySprint — Interactive Python Learning Platform
      </footer>
    </div>
  );
}
