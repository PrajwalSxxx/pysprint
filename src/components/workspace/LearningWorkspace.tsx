"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TopNavBar } from "./TopNavBar";
import { CourseSidebar } from "./CourseSidebar";
import { VisualCanvas } from "./VisualCanvas";
import { LessonTimeline } from "./LessonTimeline";
import { ExplanationPanel } from "./ExplanationPanel";
import {
  getVisualLessonConfig,
  buildVariablesSteps,
  buildConditionsSteps,
  buildForLoopSteps,
  type VisualStep,
} from "@/lib/visual-lessons";
import { useAuth } from "@/components/providers/AuthProvider";

interface LearningWorkspaceProps {
  slugOrTopic: string;
  initialStepOneBased?: number;
  urlMode?: "learn" | "lessons";
  presenterGroupId?: string | null;
}

export function LearningWorkspace({
  slugOrTopic,
  initialStepOneBased = 1,
  urlMode = "learn",
  presenterGroupId = null,
}: LearningWorkspaceProps) {
  const router = useRouter();
  const { user } = useAuth();
  const config = getVisualLessonConfig(slugOrTopic);

  const [dynamicSteps, setDynamicSteps] = useState<VisualStep[] | null>(null);
  const steps = dynamicSteps || config?.steps || [];
  const totalSteps = steps.length;

  const clampStep = useCallback(
    (idx: number) => Math.max(0, Math.min(Math.max(0, totalSteps - 1), idx)),
    [totalSteps]
  );

  const [activeStepIdx, setActiveStepIdx] = useState(() =>
    clampStep(initialStepOneBased - 1)
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [language, setLanguage] = useState<"en" | "kn-en">("en");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [completedSlugs, setCompletedSlugs] = useState<string[]>([]);
  const [bookmarkedSlugs, setBookmarkedSlugs] = useState<string[]>([]);

  // Collaborative Follow Presenter state
  const [followPresenter, setFollowPresenter] = useState(Boolean(presenterGroupId));
  const [isPresenterHost, setIsPresenterHost] = useState(false);

  // Reset dynamic scenario steps whenever config changes
  useEffect(() => {
    setDynamicSteps(null);
    setIsPlaying(false);
    setActiveStepIdx(
      Math.max(0, Math.min((config?.steps.length || 1) - 1, initialStepOneBased - 1))
    );
  }, [config?.slug, config?.steps.length, initialStepOneBased]);

  // Fetch user's completed lessons + bookmarks cleanly
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [dashRes, bmRes] = await Promise.all([
          fetch("/api/dashboard", { cache: "no-store" }),
          fetch("/api/bookmarks", { cache: "no-store" }),
        ]);
        if (dashRes.ok && active) {
          const d = await dashRes.json();
          if (Array.isArray(d.completedLessonSlugs)) setCompletedSlugs(d.completedLessonSlugs);
        }
        if (bmRes.ok && active) {
          const b = await bmRes.json();
          if (Array.isArray(b.bookmarks)) {
            setBookmarkedSlugs(
              b.bookmarks
                .filter((x: { item_type?: string }) => x.item_type === "lesson")
                .map((x: { item_slug: string }) => x.item_slug)
            );
          }
        }
      } catch {
        // offline or guest uninitialized
      }
    })();
    return () => {
      active = false;
    };
  }, [user?.id]);

  // URL synchronization on step change so refresh preserves exact step
  useEffect(() => {
    if (!config || typeof window === "undefined") return;
    const stepOne = activeStepIdx + 1;
    if (urlMode === "learn") {
      const target = `/learn/${config.topicAlias}/${stepOne}${presenterGroupId ? `?group=${encodeURIComponent(presenterGroupId)}` : ""}`;
      if (window.location.pathname + window.location.search !== target) {
        window.history.replaceState(null, "", target);
      }
    } else {
      const url = new URL(window.location.href);
      url.searchParams.set("step", String(stepOne));
      window.history.replaceState(null, "", url.toString());
    }
  }, [activeStepIdx, config, urlMode, presenterGroupId]);

  // Playback timer with clean cancellation on rapid step jump or unmount
  useEffect(() => {
    if (!isPlaying || totalSteps <= 1) return;
    const delayMs = Math.max(450, Math.round(1450 / speed));
    const timer = window.setTimeout(() => {
      setActiveStepIdx((curr) => {
        if (curr >= totalSteps - 1) {
          setIsPlaying(false);
          return curr;
        }
        return curr + 1;
      });
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, activeStepIdx, speed, totalSteps]);

  // Optional Collaborative Presenter Sync (Study Room)
  useEffect(() => {
    if (!presenterGroupId || !config) return;
    if (isPresenterHost) {
      // Broadcast current lesson & step
      fetch(`/api/groups/${encodeURIComponent(presenterGroupId)}/presenter`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonSlug: config.slug,
          stepIndex: activeStepIdx + 1,
          isPlaying,
        }),
      }).catch(() => {});
      return;
    }

    if (!followPresenter) return;
    const poller = window.setInterval(async () => {
      try {
        const res = await fetch(`/api/groups/${encodeURIComponent(presenterGroupId)}/presenter`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = await res.json();
        const st = data.presenterState;
        if (!st) return;
        if (st.lesson_slug && st.lesson_slug !== config.slug) {
          router.push(`/learn/${st.lesson_slug}/${st.step_index || 1}?group=${encodeURIComponent(presenterGroupId)}`);
          return;
        }
        if (typeof st.step_index === "number") {
          setActiveStepIdx(clampStep(st.step_index - 1));
        }
      } catch {
        // ignore transient poll error
      }
    }, 2500);
    return () => window.clearInterval(poller);
  }, [presenterGroupId, isPresenterHost, followPresenter, config, activeStepIdx, isPlaying, router, clampStep]);

  // Keyboard shortcuts (safely disabled while editing inputs/Monaco)
  useEffect(() => {
    const isEditableTarget = (el: EventTarget | null): boolean => {
      if (!el || !(el instanceof HTMLElement)) return false;
      const tag = el.tagName.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return true;
      if (el.isContentEditable) return true;
      if (el.closest(".monaco-editor")) return true;
      return false;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (isEditableTarget(e.target)) return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        setIsPlaying(false);
        setActiveStepIdx((i) => Math.min(totalSteps - 1, i + 1));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setIsPlaying(false);
        setActiveStepIdx((i) => Math.max(0, i - 1));
      } else if (e.code === "Space") {
        e.preventDefault();
        setIsPlaying((p) => {
          if (!p && activeStepIdx >= totalSteps - 1) setActiveStepIdx(0);
          return !p;
        });
      } else if (e.key.toLowerCase() === "r") {
        e.preventDefault();
        setActiveStepIdx(0);
        setIsPlaying(true);
      } else if (e.key.toLowerCase() === "f") {
        e.preventDefault();
        setIsFullscreen((fs) => !fs);
      } else if (e.key === "Escape" && isFullscreen) {
        e.preventDefault();
        setIsFullscreen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [totalSteps, activeStepIdx, isFullscreen]);

  if (!config) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] p-6 text-center">
        <h1 className="text-xl font-bold text-[var(--text-primary)]">Lesson not found</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          We could not match &quot;{slugOrTopic}&quot; to a PySprint lesson.
        </p>
        <button
          type="button"
          onClick={() => router.push("/learn/variables/1")}
          className="mt-4 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white"
        >
          Open First Visual Lesson
        </button>
      </div>
    );
  }

  const currentStep = steps[Math.max(0, Math.min(steps.length - 1, activeStepIdx))] || steps[0];
  const isCompleted = completedSlugs.includes(config.slug);
  const isBookmarked = bookmarkedSlugs.includes(config.slug);

  const toggleComplete = async () => {
    try {
      const res = await fetch(`/api/lessons/${config.slug}/complete`, { method: "POST" });
      if (res.ok) {
        setCompletedSlugs((prev) => (prev.includes(config.slug) ? prev : [...prev, config.slug]));
      }
    } catch {
      setCompletedSlugs((prev) => (prev.includes(config.slug) ? prev : [...prev, config.slug]));
    }
  };

  const toggleBookmark = async () => {
    try {
      const res = await fetch("/api/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemType: "lesson",
          itemSlug: config.slug,
          title: config.title,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setBookmarkedSlugs((prev) =>
          data.bookmarked ? [...prev, config.slug] : prev.filter((s) => s !== config.slug)
        );
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-[var(--bg)] text-[var(--text-primary)] lg:h-screen lg:overflow-hidden">
      <TopNavBar
        language={language}
        onToggleLanguage={() => setLanguage((l) => (l === "en" ? "kn-en" : "en"))}
        showSidebarTrigger
        onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
      />

      {presenterGroupId && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3B82F6]/30 bg-[#DBEAFE]/70 px-4 py-1.5 text-xs dark:bg-[#1E3A8A]/35">
          <span className="font-mono font-semibold text-[#1D4ED8] dark:text-[#93C5FD]">
            Study Room Live Mode ({presenterGroupId})
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setIsPresenterHost((h) => !h);
                setFollowPresenter(false);
              }}
              className={`rounded px-2.5 py-0.5 text-[11px] font-semibold ${
                isPresenterHost ? "bg-[#2563EB] text-white" : "border border-[var(--border)] bg-[var(--panel)]"
              }`}
            >
              {isPresenterHost ? "Presenting Live" : "Become Presenter"}
            </button>
            <button
              type="button"
              onClick={() => {
                setFollowPresenter((f) => !f);
                setIsPresenterHost(false);
              }}
              className={`rounded px-2.5 py-0.5 text-[11px] font-semibold ${
                followPresenter ? "bg-[#16A34A] text-white" : "border border-[var(--border)] bg-[var(--panel)]"
              }`}
            >
              {followPresenter ? "Following Presenter (On)" : "Follow Presenter (Paused)"}
            </button>
          </div>
        </div>
      )}

      {/* Three-Column Desktop Workspace (+ responsive Tablet/Mobile stacking) */}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
        <CourseSidebar
          activeSlug={config.slug}
          completedSlugs={completedSlugs}
          bookmarkedSlugs={bookmarkedSlugs}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          useLearnUrls={urlMode === "learn"}
        />

        {/* Centre Panel + Bottom Timeline */}
        <main className="flex min-w-0 flex-col lg:min-h-0 lg:flex-1 lg:overflow-hidden">
          <VisualCanvas
            config={config}
            step={currentStep}
            totalSteps={totalSteps}
            isPlaying={isPlaying}
            speed={speed}
            isCompleted={isCompleted}
            isBookmarked={isBookmarked}
            reducedMotion={Boolean(user?.reducedMotion)}
            isFullscreen={isFullscreen}
            onTogglePlay={() => {
              if (!isPlaying && activeStepIdx >= totalSteps - 1) setActiveStepIdx(0);
              setIsPlaying((p) => !p);
            }}
            onReplay={() => {
              setActiveStepIdx(0);
              setIsPlaying(true);
            }}
            onChangeSpeed={setSpeed}
            onResetAll={() => {
              setIsPlaying(false);
              setDynamicSteps(null);
              setActiveStepIdx(0);
            }}
            onToggleFullscreen={() => setIsFullscreen((f) => !f)}
            onToggleComplete={toggleComplete}
            onToggleBookmark={toggleBookmark}
            onUpdateVariablesSteps={(x, y) => {
              setDynamicSteps(buildVariablesSteps(x, y));
              setActiveStepIdx(1);
            }}
            onUpdateConditionsMarks={(m) => {
              setDynamicSteps(buildConditionsSteps(m));
              setActiveStepIdx(3);
            }}
            onUpdateForRange={(start, stop, stepNum) => {
              const next = buildForLoopSteps(start, stop, stepNum);
              setDynamicSteps(next);
              setActiveStepIdx(Math.min(next.length - 1, 1));
            }}
          />

          <LessonTimeline
            steps={steps}
            activeStep={activeStepIdx}
            onSelectStep={(idx) => {
              setIsPlaying(false);
              setActiveStepIdx(clampStep(idx));
            }}
          />
        </main>

        {/* Right Explanation Rail */}
        <ExplanationPanel
          config={config}
          step={currentStep}
          totalSteps={totalSteps}
          language={language}
          onPrev={() => {
            setIsPlaying(false);
            setActiveStepIdx((i) => Math.max(0, i - 1));
          }}
          onNext={() => {
            setIsPlaying(false);
            setActiveStepIdx((i) => Math.min(totalSteps - 1, i + 1));
          }}
          nextStepTitle={steps[activeStepIdx + 1]?.title}
        />
      </div>
    </div>
  );
}
