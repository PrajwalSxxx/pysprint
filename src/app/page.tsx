"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Terminal,
  Eye,
  Code2,
  Users,
  CheckCircle2,
  ChevronDown,
  Sun,
  Moon,
  Sparkles,
  BookOpen,
  ShieldCheck,
} from "lucide-react";
import { Button, Badge } from "@/components/ui/primitives";
import { BlueprintStoryboard, type StoryboardKey } from "@/components/visualiser/BlueprintStoryboard";
import { DAY_METADATA, CURRICULUM_STATS } from "@/lib/curriculum";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useAuth } from "@/components/providers/AuthProvider";

const STORY_TABS: Array<{ key: StoryboardKey; label: string }> = [
  { key: "lifecycle", label: "1. Python Lifecycle" },
  { key: "conditions", label: "2. If / Elif Flow" },
  { key: "for-loop", label: "3. Loop Engine" },
  { key: "recursion", label: "4. Call Stack" },
  { key: "class", label: "5. OOP Blueprint" },
  { key: "exception", label: "6. Try / Except" },
  { key: "search", label: "7. Binary Search" },
];

const FAQS = [
  {
    q: "Do I need to install Python on my laptop?",
    a: "No! PySprint runs real Python inside your browser using Pyodide in an isolated Web Worker. You can write, run, test, and trace Python code right away.",
  },
  {
    q: "Is 5 days enough to really learn Python?",
    a: "With 4–5 focused hours per day, the structured 5-day roadmap takes you from variables and loops through data structures, OOP, exceptions, searching, sorting, and a complete Student Management System capstone.",
  },
  {
    q: "How do the interactive diagrams work?",
    a: "Every major concept has a step-by-step animated blueprint diagram you can click through or navigate with arrow keys, plus a real Pyodide sys.settrace visualiser that traces any code you edit yourself.",
  },
  {
    q: "Can I learn with my college friends?",
    a: "Yes. Create a private Study Group, share the invite code (PY-XXXXXX), post friend coding challenges, chat, and compare real progress on your private group leaderboard.",
  },
  {
    q: "Can I try it without registering?",
    a: "Yes! Click 'Try Python Playground' or continue in Guest Learning Mode right away. Your progress persists automatically.",
  },
];

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme();
  const { user, startGuest } = useAuth();
  const router = useRouter();
  const [activeStory, setActiveStory] = useState<StoryboardKey>("lifecycle");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [guestLoading, setGuestLoading] = useState(false);

  const handleStart = async () => {
    if (user) {
      router.push("/dashboard");
      return;
    }
    router.push("/register");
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
    <div className="min-h-screen text-[var(--text)]">
      {/* Tactile Blueprint Navbar */}
      <header className="sticky top-0 z-40 border-b-2 border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[var(--border-strong)] bg-[var(--primary)] text-white shadow-[2px_2px_0px_var(--border-strong)] dark:text-[#081326]">
              <Terminal className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="text-base font-bold leading-none tracking-tight">PySprint</div>
              <div className="text-[10px] font-medium text-[var(--text-secondary)]">Interactive Python Course</div>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-[var(--text-secondary)] md:flex">
            <a href="#interactive-course" className="hover:text-[var(--primary)]">Interactive Lab</a>
            <a href="#roadmap" className="hover:text-[var(--primary)]">5-Day Roadmap</a>
            <a href="#groups" className="hover:text-[var(--primary)]">Study Groups</a>
            <a href="#faq" className="hover:text-[var(--primary)]">FAQ</a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[var(--border)] bg-[var(--card)] text-[var(--text)] hover:border-[var(--border-strong)] cursor-pointer"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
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
                  <Button size="sm">Start Free</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Header */}
      <section className="mx-auto max-w-6xl px-4 pt-12 pb-8 sm:px-6 lg:pt-16">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mx-auto max-w-3xl text-center"
        >
          <Badge variant="blue" className="mb-4 border-2 border-[var(--border-strong)] px-3 py-1 font-semibold">
            <Sparkles className="h-3 w-3" /> Interactive Visual Course · Real In-Browser Python
          </Badge>
          <h1 className="font-editorial text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-[56px]">
            Learn Python. Visualise Logic. Solve Independently.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            Every concept is an animated blueprint you step through — from how Python executes code, to loops, recursion stacks, OOP objects, and algorithms.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" onClick={handleStart}>
              Start Your 5-Day Journey <ArrowRight className="h-4 w-4" />
            </Button>
            <Link href="/playground">
              <Button size="lg" variant="outline">
                <Code2 className="h-4 w-4" /> Try Python Playground
              </Button>
            </Link>
          </div>

          {!user && (
            <button
              onClick={handleGuest}
              disabled={guestLoading}
              className="mt-3.5 text-xs font-semibold text-[var(--primary)] hover:underline cursor-pointer"
            >
              {guestLoading ? "Starting guest workspace..." : "Or jump straight into Guest Learning Mode →"}
            </button>
          )}
        </motion.div>
      </section>

      {/* SIGNATURE INTERACTIVE STORYBOARD SHOWCASE */}
      <section id="interactive-course" className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        {/* Concept switcher tabs */}
        <div className="mb-4 flex gap-2 overflow-x-auto pb-1.5">
          {STORY_TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveStory(t.key)}
              className={`shrink-0 rounded-xl border-2 px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                activeStory === t.key
                  ? "border-[var(--border-strong)] bg-[var(--primary)] text-white shadow-[2.5px_2.5px_0px_var(--border-strong)] dark:text-[#081326]"
                  : "border-[var(--border)] bg-[var(--card)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <BlueprintStoryboard diagramKey={activeStory} />
      </section>

      {/* Verified Curriculum Counts Ribbon */}
      <section className="border-y-2 border-[var(--border)] bg-[var(--card)]">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 sm:grid-cols-4 sm:px-6">
          {[
            { value: CURRICULUM_STATS.lessons, label: "Interactive Lessons" },
            { value: CURRICULUM_STATS.problems, label: "Tested Coding Problems" },
            { value: CURRICULUM_STATS.mcqs + CURRICULUM_STATS.outputQuestions, label: "MCQs & Output Drills" },
            { value: CURRICULUM_STATS.visualModules, label: "Live Visual Lab Modules" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-3xl font-bold text-[var(--primary)]">{stat.value}</div>
              <div className="mt-1 text-xs font-semibold text-[var(--text-secondary)]">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 5-Day Blueprint Roadmap */}
      <section id="roadmap" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <Badge variant="blue">5-Day Structured Path</Badge>
          <h2 className="font-editorial mt-3 text-3xl font-semibold">From zero syntax to confident problem solver</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Each day packs 12 visual lessons, 30 graded problems, a guided mini project, and a timed assessment.
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-5">
          {DAY_METADATA.map((d) => (
            <Link key={d.day} href={`/roadmap?day=${d.day}`} className="surface-card-hover flex flex-col p-5">
              <span className="inline-block w-fit rounded-lg border-2 border-[var(--border-strong)] bg-[var(--soft-bg)] px-2 py-0.5 text-[11px] font-bold text-[var(--primary)]">
                DAY {d.day}
              </span>
              <h3 className="mt-3 text-sm font-bold leading-snug text-[var(--text)]">
                {d.shortTitle}
              </h3>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {d.goal}
              </p>
              <div className="mt-4 border-t border-[var(--border)] pt-3 text-[11px] font-semibold text-[var(--text-secondary)]">
                12 lessons · 30 problems
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Feature Trio */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="grid gap-5 md:grid-cols-3">
          <div className="surface-tactile p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[var(--border-strong)] bg-[var(--sky-pastel)] text-[#0F2447]">
              <Eye className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold">Animated Concept Blueprints</h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Step through illustrated diagrams AND live Pyodide <code className="font-code text-xs">sys.settrace</code> execution on your own code.
            </p>
            <Link href="/visual-lab" className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)] hover:underline">
              Open Visual Lab <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="surface-tactile p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[var(--border-strong)] bg-[var(--indigo-pastel)] text-[#0F2447]">
              <BookOpen className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold">Independent Thinking Mode</h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Guided 7-question breakdown, scratchpad, and 4 progressive hints teach you how to think instead of copying code.
            </p>
            <Link href="/practice" className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)] hover:underline">
              Explore Practice Arena <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div id="groups" className="surface-tactile p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[var(--border-strong)] bg-[var(--mint-pastel)] text-[#0F2447]">
              <Users className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold">Private Study Groups</h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Create a squad with college friends, share invite codes, send daily coding challenges, and chat live.
            </p>
            <Link href="/groups" className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)] hover:underline">
              Create a Study Group <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3 rounded-2xl border-2 border-[var(--border)] bg-[var(--card)] p-4 text-xs text-[var(--text-secondary)]">
          <ShieldCheck className="h-5 w-5 shrink-0 text-[var(--success)]" />
          <span>
            <strong className="text-[var(--text)]">Safe &amp; honest engineering:</strong> All Python code runs inside isolated Pyodide Web Workers with timeout protection. All 494 problem test cases and 30 debugging fixes are verified automatically. Zero fake reviews or fabricated metrics.
          </span>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-4 pb-20 sm:px-6">
        <h2 className="font-editorial text-center text-3xl font-semibold">Frequently Asked Questions</h2>
        <div className="mt-8 space-y-3">
          {FAQS.map((item, idx) => (
            <div key={idx} className="surface-card overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="flex w-full items-center justify-between p-4 text-left text-sm font-bold text-[var(--text)] cursor-pointer"
              >
                {item.q}
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[var(--primary)] transition-transform ${
                    openFaq === idx ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="border-t border-[var(--border)] px-4 py-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t-2 border-[var(--border)] bg-[var(--card)]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-[var(--text-secondary)] sm:flex-row sm:px-6">
          <div className="flex items-center gap-2 font-bold text-[var(--text)]">
            <Terminal className="h-4 w-4 text-[var(--primary)]" /> PySprint — Master Python in 5 Days
          </div>
          <div className="flex flex-wrap gap-4 font-medium">
            <Link href="/playground" className="hover:text-[var(--primary)]">Playground</Link>
            <Link href="/visual-lab" className="hover:text-[var(--primary)]">Visual Lab</Link>
            <Link href="/practice" className="hover:text-[var(--primary)]">Practice</Link>
            <Link href="/roadmap" className="hover:text-[var(--primary)]">Roadmap</Link>
            <Link href="/login" className="hover:text-[var(--primary)]">Log in</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
