"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronRight,
  Check,
  Bookmark,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  ArrowRight,
} from "lucide-react";
import { ALL_LESSONS } from "@/lib/curriculum";
import { getTopicAlias } from "@/lib/visual-lessons";

const DAY_FOLDERS = [
  { day: 1 as const, num: "01", title: "Python Fundamentals", tint: "#BFDBFE", stroke: "#1D4ED8" },
  { day: 2 as const, num: "02", title: "Data Structures & Functions", tint: "#DDD6FE", stroke: "#5B21B6" },
  { day: 3 as const, num: "03", title: "Object-Oriented Programming", tint: "#C7D2FE", stroke: "#3730A3" },
  { day: 4 as const, num: "04", title: "Exceptions & Algorithms", tint: "#A7F3D0", stroke: "#047857" },
  { day: 5 as const, num: "05", title: "Practice & Projects", tint: "#FDE68A", stroke: "#B45309" },
];

interface CourseSidebarProps {
  activeSlug: string;
  completedSlugs: string[];
  bookmarkedSlugs: string[];
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
  useLearnUrls?: boolean;
}

export function CourseSidebar({
  activeSlug,
  completedSlugs,
  bookmarkedSlugs,
  collapsed,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
  useLearnUrls = true,
}: CourseSidebarProps) {
  const activeLesson = ALL_LESSONS.find((l) => l.slug === activeSlug) || ALL_LESSONS[0];
  const [openDays, setOpenDays] = useState<Record<number, boolean>>({
    1: activeLesson.day === 1 || true,
    2: activeLesson.day === 2,
    3: activeLesson.day === 3,
    4: activeLesson.day === 4,
    5: activeLesson.day === 5,
  });

  const completedSet = new Set(completedSlugs);
  const bookmarkSet = new Set(bookmarkedSlugs);
  const totalDone = completedSet.size;
  const pct = Math.round((totalDone / Math.max(1, ALL_LESSONS.length)) * 100);

  const nextUnread = ALL_LESSONS.find((l) => !completedSet.has(l.slug)) || ALL_LESSONS[0];
  const buildHref = (slug: string) =>
    useLearnUrls ? `/learn/${getTopicAlias(slug)}/1` : `/lessons/${slug}`;

  const renderInner = () => (
    <div className="flex h-full flex-col bg-[var(--sidebar)] text-[var(--text-primary)]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[var(--border)] px-3.5 py-2.5">
        <div>
          <div className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            Course
          </div>
          <div className="text-[11px] text-[var(--text-secondary)]">
            {ALL_LESSONS.length} lessons · 5 days
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile || onToggleCollapse}
          aria-label={onCloseMobile ? "Close course drawer" : "Collapse sidebar"}
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--panel)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          {onCloseMobile ? <X className="h-3.5 w-3.5" /> : <PanelLeftClose className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Scrollable folder tree */}
      <div className="flex-1 space-y-1.5 overflow-y-auto px-2 py-2.5">
        {DAY_FOLDERS.map((folder) => {
          const dayLessons = ALL_LESSONS.filter((l) => l.day === folder.day).sort((a, b) => a.order - b.order);
          const doneCount = dayLessons.filter((l) => completedSet.has(l.slug)).length;
          const isOpen = openDays[folder.day];

          return (
            <div key={folder.day} className="rounded-xl">
              <button
                type="button"
                onClick={() => setOpenDays((prev) => ({ ...prev, [folder.day]: !prev[folder.day] }))}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition hover:bg-[var(--panel)]/80"
              >
                {/* Pastel folder icon */}
                <svg width="20" height="16" viewBox="0 0 20 16" className="shrink-0" aria-hidden="true">
                  <path
                    d="M1 3 C1 2 2 1 3 1 L8 1 L9.8 3 L17 3 C18 3 19 4 19 5 L19 13 C19 14 18 15 17 15 L3 15 C2 15 1 14 1 13 Z"
                    fill={folder.tint}
                    stroke={folder.stroke}
                    strokeWidth="1.2"
                  />
                </svg>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-mono text-[11px] font-bold text-[var(--text-primary)]">
                    {folder.num}. {folder.title}
                  </div>
                </div>
                <span className="rounded bg-[var(--panel)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-secondary)]">
                  {doneCount}/{dayLessons.length}
                </span>
                {isOpen ? (
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
                )}
              </button>

              {isOpen && (
                <div className="ds-tree-branch mt-0.5 space-y-0.5 pr-1">
                  {dayLessons.map((lesson) => {
                    const isCurrent = lesson.slug === activeSlug;
                    const isDone = completedSet.has(lesson.slug);
                    const isBookmarked = bookmarkSet.has(lesson.slug);
                    return (
                      <Link
                        key={lesson.slug}
                        href={buildHref(lesson.slug)}
                        onClick={onCloseMobile}
                        className={`ds-tree-leaf group flex items-center justify-between gap-1.5 rounded-lg px-2 py-1.5 text-[12px] leading-snug transition ${
                          isCurrent
                            ? "bg-[#DBEAFE] font-semibold text-[#1D4ED8] shadow-xs dark:bg-[#1E3A8A]/45 dark:text-[#93C5FD]"
                            : "text-[var(--text-secondary)] hover:bg-[var(--panel)]/80 hover:text-[var(--text-primary)]"
                        }`}
                      >
                        <span className="line-clamp-1">{lesson.title}</span>
                        <span className="flex shrink-0 items-center gap-1">
                          {isBookmarked && <Bookmark className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />}
                          {isDone && (
                            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#16A34A]/15 text-[#16A34A]">
                              <Check className="h-2.5 w-2.5 stroke-[2.5]" />
                            </span>
                          )}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Progress & Continue Learning */}
      <div className="border-t border-[var(--border)] bg-[var(--panel)]/75 p-3">
        <div className="mb-1.5 flex items-center justify-between text-[11px]">
          <span className="font-mono font-semibold text-[var(--text-secondary)]">
            Day {activeLesson.day} · {totalDone}/{ALL_LESSONS.length}
          </span>
          <span className="font-mono font-bold text-[#2563EB] dark:text-[#60A5FA]">{pct}%</span>
        </div>
        <div className="mb-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border)]">
          <div
            className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <Link
          href={buildHref(nextUnread.slug)}
          onClick={onCloseMobile}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1D4ED8]"
        >
          <span>Continue Learning</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop rail */}
      {collapsed ? (
        <aside className="hidden shrink-0 border-r border-[var(--border)] bg-[var(--sidebar)] p-2 lg:flex lg:flex-col lg:items-center">
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Expand course curriculum"
            aria-label="Expand course curriculum"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--panel)] text-[var(--text-primary)] hover:border-[var(--primary)]"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
          <div className="mt-4 font-mono text-[10px] font-bold [writing-mode:vertical-rl] text-[var(--text-secondary)]">
            {totalDone}/{ALL_LESSONS.length} LESSONS
          </div>
        </aside>
      ) : (
        <aside className="hidden w-[258px] shrink-0 border-r border-[var(--border)] lg:block">
          {renderInner()}
        </aside>
      )}

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-[#0F172A]/45" onClick={onCloseMobile} />
          <div className="relative z-10 h-full w-72 max-w-[85vw] border-r border-[var(--border)] shadow-2xl">
            {renderInner()}
          </div>
        </div>
      )}
    </>
  );
}
