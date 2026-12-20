"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TopNavBar } from "./TopNavBar";
import { CourseSidebar } from "./CourseSidebar";
import { VisualCanvas } from "./VisualCanvas";
import { LessonTimeline } from "./LessonTimeline";
import { ExplanationPanel } from "./ExplanationPanel";
import {
  getVisualLessonConfig, getTopicAlias, buildVariablesSteps, buildConditionsSteps,
  buildForLoopSteps, buildIntroSteps, buildRecursionSteps, buildFunctionsSteps, guidedCode, type VisualStep,
} from "@/lib/visual-lessons";
import { ALL_LESSONS } from "@/lib/curriculum";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { useTheme } from "@/components/providers/ThemeProvider";

interface LearningWorkspaceProps {
  slugOrTopic: string;
  initialStepOneBased?: number;
  urlMode?: "learn" | "lessons" | "home";
  presenterGroupId?: string | null;
}

export function LearningWorkspace(props: LearningWorkspaceProps) {
  return <Lesson key={props.slugOrTopic} {...props} />;
}

function Lesson({
  slugOrTopic, initialStepOneBased = 1, urlMode = "learn", presenterGroupId = null,
}: LearningWorkspaceProps) {
  const router = useRouter();
  const { user, loading, startGuest } = useAuth();
  const { reducedMotion } = useTheme();
  const { toast } = useToast();
  const config = getVisualLessonConfig(slugOrTopic);
  const [dynamicSteps, setDynamicSteps] = useState<VisualStep[] | null>(null);
  const steps = dynamicSteps || config?.steps || [];
  const totalSteps = steps.length;
  const clampStep = useCallback(
    (idx: number) => Math.max(0, Math.min(totalSteps - 1, Math.floor(idx))), [totalSteps]
  );

  const [activeStepIdx, setActiveStepIdx] = useState(() => clampStep(initialStepOneBased - 1));
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [language, setLanguage] = useState<"en" | "kn-en">("en");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [completedSlugs, setCompletedSlugs] = useState<string[]>([]);
  const [bookmarkedSlugs, setBookmarkedSlugs] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [followPresenter, setFollowPresenter] = useState(Boolean(presenterGroupId));
  const [isPresenterHost, setIsPresenterHost] = useState(false);
  const groupQuery = presenterGroupId ? "?group=" + encodeURIComponent(presenterGroupId) : "";

  useEffect(() => {
    if (localStorage.getItem("pysprint_language") === "kn-en") setLanguage("kn-en");
  }, []);

  useEffect(() => {
    if (!user || saving) return;
    const controller = new AbortController();
    async function loadProgress() {
      const options = { signal: controller.signal, cache: "no-store" as const };
      const [dashboard, bookmarks] = await Promise.all([
        fetch("/api/dashboard", options), fetch("/api/bookmarks", options),
      ]);
      const [summary, saved] = await Promise.all([dashboard.json(), bookmarks.json()]);
      if (controller.signal.aborted) return;
      if (dashboard.ok) setCompletedSlugs(summary.completedLessonSlugs ?? []);
      if (bookmarks.ok) {
        const rows: { item_type: string; item_slug: string }[] = saved.bookmarks ?? [];
        setBookmarkedSlugs(rows.filter(row => row.item_type === "lesson").map(row => row.item_slug));
      }
    }
    loadProgress().catch(() => {
      if (!controller.signal.aborted) toast("Couldn’t refresh progress.", { variant: "error" });
    });
    return () => controller.abort();
  }, [user, saving, toast]);

  useEffect(() => {
    if (!config) return;
    const url = new URL(window.location.href);
    if (urlMode === "lessons") url.searchParams.set("step", String(activeStepIdx + 1));
    else url.pathname = urlMode === "home" && !activeStepIdx ? "/" : `/learn/${config.topicAlias}/${activeStepIdx + 1}`;
    if (url.href !== window.location.href) window.history.replaceState(null, "", url);
  }, [activeStepIdx, config, urlMode]);

  const choose = useCallback((index: number) => {
    setIsPlaying(false);
    setActiveStepIdx(clampStep(index));
  }, [clampStep]);

  const play = useCallback(() => {
    if (!isPlaying && activeStepIdx === totalSteps - 1) setActiveStepIdx(0);
    setIsPlaying(!isPlaying);
  }, [activeStepIdx, isPlaying, totalSteps]);

  const replay = useCallback(() => { setActiveStepIdx(0); setIsPlaying(true); }, []);

  useEffect(() => {
    if (!isPlaying) return;
    if (activeStepIdx >= totalSteps - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      const next = activeStepIdx + 1;
      setActiveStepIdx(next);
      if (steps[next]?.prediction && !isFullscreen) setIsPlaying(false);
    }, 3500 / speed);
    return () => window.clearTimeout(timer);
  }, [isPlaying, activeStepIdx, speed, totalSteps, steps, isFullscreen]);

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


  useEffect(() => {
    function shortcuts(event: KeyboardEvent) {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || document.querySelector("dialog[open]")) return;
      const target = event.target;
      if (target instanceof Element && target.closest("input,textarea,select,[contenteditable=true],.monaco-editor")) return;
      switch (event.key.toLowerCase()) {
        case "arrowright": choose(activeStepIdx + 1); break;
        case "arrowleft": choose(activeStepIdx - 1); break;
        case " ":
          if (target instanceof Element && target.closest("button,a,summary,[role=button]")) return;
          play();
          break;
        case "r": replay(); break;
        case "f": setIsFullscreen(value => !value); break;
        case "escape": setIsFullscreen(false); break;
        default: return;
      }
      event.preventDefault();
    }
    window.addEventListener("keydown", shortcuts);
    return () => window.removeEventListener("keydown", shortcuts);
  }, [choose, play, replay, activeStepIdx]);

  if (!config) return (
    <main className="grid min-h-screen place-content-center text-center">
      <h1 className="mb-4 text-xl font-bold">Lesson not found</h1>
      <button onClick={() => router.push("/")}>Open the first Python lesson</button>
    </main>
  );

  const currentStep = steps[activeStepIdx] ?? steps[0];
  const isCompleted = completedSlugs.includes(config.slug);
  const isBookmarked = bookmarkedSlugs.includes(config.slug);
  const next = ALL_LESSONS[ALL_LESSONS.indexOf(config.lesson) + 1];
  const nextUrl = next ? `/learn/${getTopicAlias(next.slug)}/1${groupQuery}` : "/dashboard";

  async function save(type: "bookmark" | "complete", advance = false) {
    if (!config || saving || loading) return;
    if (type === "complete" && isCompleted) {
      if (advance) router.push(nextUrl);
      return;
    }
    setSaving(true);
    try {
      if (!user && !(await startGuest())) throw Error();
      const bookmark = type === "bookmark";
      const res = await fetch(bookmark ? "/api/bookmarks" : `/api/lessons/${config.slug}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookmark
          ? { itemType: "lesson", itemSlug: config.slug, title: config.title }
          : { completed: true }),
      });
      if (!res.ok) throw Error();
      const result = await res.json();
      if (bookmark) {
        setBookmarkedSlugs(prev => result.bookmarked ? [...prev, config.slug] : prev.filter(s => s !== config.slug));
        toast(result.bookmarked ? "Lesson bookmarked" : "Bookmark removed");
      } else {
        setCompletedSlugs(prev => [...prev, config.slug]);
        toast("Lesson completed", { variant: "success" });
        if (advance) router.push(nextUrl);
      }
    } catch {
      toast("Couldn’t save your changes. Please try again.", { variant: "error" });
    } finally {
      setSaving(false);
    }
  }

  function updateScenario(nextSteps: VisualStep[], index: number) {
    setIsPlaying(false);
    setDynamicSteps(nextSteps);
    setActiveStepIdx(Math.min(index, nextSteps.length - 1));
  }

  return (
    <div className="workspace" data-collapsed={sidebarCollapsed} data-fullscreen={isFullscreen}>
      <TopNavBar language={language} onToggleLanguage={() => {
        const value = language === "en" ? "kn-en" : "en";
        localStorage.setItem("pysprint_language", value);
        setLanguage(value);
      }} onOpenMobileSidebar={() => { setIsPlaying(false); setMobileSidebarOpen(true); }} />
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


      <div className="workspace-layout">
        <CourseSidebar activeSlug={config.slug} completedSlugs={completedSlugs} bookmarkedSlugs={bookmarkedSlugs}
          collapsed={sidebarCollapsed} onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          mobileOpen={mobileSidebarOpen} onCloseMobile={() => setMobileSidebarOpen(false)} groupQuery={groupQuery} />
        <main className="workbench">
          <VisualCanvas config={config} step={currentStep} totalSteps={totalSteps}
            exampleCode={guidedCode(config, steps)}
            isPlaying={isPlaying} speed={speed} saving={loading || saving}
            isCompleted={isCompleted} isBookmarked={isBookmarked}
            reducedMotion={reducedMotion || user?.reducedMotion} isFullscreen={isFullscreen}
            onTogglePlay={play} onReplay={replay} onChangeSpeed={setSpeed} onPause={() => setIsPlaying(false)}
            onResetAll={() => { choose(0); setDynamicSteps(null); }}
            onToggleFullscreen={() => setIsFullscreen(!isFullscreen)}
            onToggleComplete={() => save("complete")} onToggleBookmark={() => save("bookmark")}
            onRecursionChange={n => updateScenario(buildRecursionSteps(n), 0)}
            onFunctionChange={(a, b, returns) => updateScenario(buildFunctionsSteps(a, b, returns), 1)}
            onUpdateVariablesSteps={(x, y) => updateScenario(buildVariablesSteps(x, y), 2)}
            onUpdateConditionsMarks={marks => updateScenario(buildConditionsSteps(marks), 3)}
            onUpdateForRange={(start, stop, n) => updateScenario(buildForLoopSteps(start, stop, n), 1)} />
          <LessonTimeline steps={steps} activeStep={activeStepIdx} onSelectStep={choose} />
        </main>
        <ExplanationPanel config={config} step={currentStep} totalSteps={totalSteps} language={language}
          onPrev={() => choose(activeStepIdx - 1)} onSelectStep={choose} onPause={() => setIsPlaying(false)}
          onNext={() => activeStepIdx === totalSteps - 1 ? save("complete", true) : choose(activeStepIdx + 1)}
          completed={isCompleted} lastLesson={!next} saving={saving || loading}
          onGreeting={message => updateScenario(buildIntroSteps(message), activeStepIdx)} />
      </div>
    </div>
  );
}
