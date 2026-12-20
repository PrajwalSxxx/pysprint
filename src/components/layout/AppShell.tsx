"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Map,
  Code2,
  Eye,
  Swords,
  Flame,
  Users,
  Trophy,
  Sparkles,
  FolderKanban,
  ClipboardCheck,
  Briefcase,
  FileText,
  Bookmark,
  Award,
  User,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sun,
  Moon,
  Menu,
  X,
  Bug,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { PythonMark } from "@/components/workspace/PythonMark";
import { CreatorLink } from "@/components/layout/CreatorLink";
import { useAuth } from "@/components/providers/AuthProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
import { cn } from "@/lib/utils";
import { ProgressBar } from "@/components/ui/primitives";

const PRIMARY_NAV = [
  { label: "Learn Python", href: "/", icon: BookOpen },
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "5-Day Roadmap", href: "/roadmap", icon: Map },
  { label: "Visual Lab", href: "/visual-lab", icon: Eye },
  { label: "Practice Arena", href: "/practice", icon: Swords },
  { label: "Playground", href: "/playground", icon: Code2 },
  { label: "Study Groups", href: "/groups", icon: Users },
  { label: "AI Tutor", href: "/ai-tutor", icon: Sparkles },
];

const MORE_NAV = [
  { label: "All 60 Lessons", href: "/learn", icon: BookOpen },
  { label: "Daily Challenges", href: "/challenges", icon: Flame },
  { label: "Debugging Lab", href: "/debugging", icon: Bug },
  { label: "Mini Projects", href: "/projects", icon: FolderKanban },
  { label: "Mock Tests", href: "/mock-tests", icon: ClipboardCheck },
  { label: "Leaderboard", href: "/leaderboard", icon: Trophy },
  { label: "Interview Prep", href: "/interview", icon: Briefcase },
  { label: "Revision Notes", href: "/notes", icon: FileText },
  { label: "Bookmarks", href: "/bookmarks", icon: Bookmark },
  { label: "Certificates", href: "/certificates", icon: Award },
  { label: "Profile", href: "/profile", icon: User },
  { label: "Settings", href: "/settings", icon: Settings },
];

interface SearchResult {
  type: string;
  title: string;
  subtitle: string;
  href: string;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [summary, setSummary] = useState({
    currentDay: 1,
    overallPercent: 0,
    problemsSolved: 0,
    problemsTotal: 150,
    streakDays: 0,
  });

  useEffect(() => {
    setMobileOpen(false);
    if (MORE_NAV.some((item) => pathname === item.href || pathname.startsWith(item.href + "/"))) {
      setMoreOpen(true);
    }
  }, [pathname]);

  useEffect(() => {
    if (!user) return;
    fetch("/api/dashboard")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d) return;
        setSummary({
          currentDay: d.currentDay || 1,
          overallPercent: d.overallPercent || 0,
          problemsSolved: d.problemsSolved || 0,
          problemsTotal: d.problemsTotal || 150,
          streakDays: d.user?.streakDays || 0,
        });
      })
      .catch(() => {});
  }, [user, pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!cmdOpen) return;
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(query)}`)
        .then((r) => r.json())
        .then((d) => setResults(d.results || []))
        .catch(() => {});
    }, 120);
    return () => clearTimeout(t);
  }, [cmdOpen, query]);

  const renderNavLink = (item: { label: string; href: string; icon: React.ComponentType<{ className?: string }> }) => {
    const Icon = item.icon;
    const active =
      pathname === item.href ||
      pathname.startsWith(item.href + "/") ||
      (item.href === "/roadmap" && pathname.startsWith("/lessons/"));

    return (
      <Link
        key={item.href}
        href={item.href}
        title={collapsed ? item.label : undefined}
        className={cn(
          "flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors",
          collapsed && "justify-center px-0",
          active
            ? "bg-[var(--soft-bg)] text-[var(--primary)] font-semibold"
            : "text-[var(--text-secondary)] hover:bg-[var(--card-hover)] hover:text-[var(--text)]"
        )}
      >
        <Icon className="h-4 w-4 shrink-0" />
        {!collapsed && <span className="truncate">{item.label}</span>}
      </Link>
    );
  };

  const SidebarContent = (
    <div className="flex h-full flex-col">
      {/* Brand header */}
      <div className="flex h-14 items-center justify-between border-b border-[var(--border)] px-3.5">
        <Link href="/dashboard" className="flex items-center gap-2.5 overflow-hidden">
          <PythonMark />
          {!collapsed && (
            <div className="truncate">
              <div className="font-mono text-lg font-bold leading-none tracking-tight text-[var(--text)]">PySprint</div>
              <div className="mt-0.5 text-[10px] text-[var(--text-secondary)]">Master Python in 5 Days</div>
            </div>
          )}
        </Link>
        <button
          onClick={() => setCollapsed((v) => !v)}
          className="hidden h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--card-hover)] hover:text-[var(--text)] lg:flex cursor-pointer"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
        <button
          onClick={() => setMobileOpen(false)}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Quick search */}
      <div className="p-3">
        <button
          onClick={() => setCmdOpen(true)}
          className={cn(
            "flex w-full items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--text-secondary)] hover:border-[var(--primary)] transition-colors cursor-pointer",
            collapsed && "justify-center px-0"
          )}
        >
          <Search className="h-3.5 w-3.5 shrink-0" />
          {!collapsed && (
            <>
              <span className="flex-1 text-left">Jump to...</span>
              <kbd className="rounded bg-[var(--card)] px-1.5 py-0.5 text-[10px] font-medium border border-[var(--border)]">
                Ctrl K
              </kbd>
            </>
          )}
        </button>
      </div>

      {/* Calm Streamlined Navigation */}
      <nav className="flex-1 overflow-y-auto px-2.5 pb-3 space-y-1">
        <div className="space-y-0.5">{PRIMARY_NAV.map(renderNavLink)}</div>

        <div className="pt-3">
          {!collapsed ? (
            <button
              onClick={() => setMoreOpen((v) => !v)}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--card-hover)] hover:text-[var(--text)] cursor-pointer"
            >
              <span>More Tools</span>
              <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", moreOpen && "rotate-180")} />
            </button>
          ) : (
            <div className="my-2 border-t border-[var(--border)]" />
          )}

          {(moreOpen || collapsed) && (
            <div className="mt-1 space-y-0.5">{MORE_NAV.map(renderNavLink)}</div>
          )}
        </div>
      </nav>

      {/* Bottom learner status card */}
      <div className="border-t border-[var(--border)] p-3">
        <CreatorLink placement="sidebar" collapsed={collapsed} />
        {!collapsed && user && (
          <div className="mb-2.5 rounded-xl bg-[var(--bg)] p-2.5 border border-[var(--border)]">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[var(--text)]">Day {summary.currentDay} of 5</span>
              <span className="font-semibold text-[var(--primary)]">{summary.overallPercent}%</span>
            </div>
            <ProgressBar value={summary.overallPercent} className="mt-1.5 h-1.5" />
            <div className="mt-2 flex items-center justify-between text-[10px] text-[var(--text-secondary)]">
              <span>{summary.problemsSolved}/{summary.problemsTotal} solved</span>
              <span className="flex items-center gap-1 text-[var(--warning)] font-medium">
                <Flame className="h-3 w-3" /> {summary.streakDays}d streak
              </span>
            </div>
          </div>
        )}

        <div className={cn("flex items-center gap-2", collapsed ? "flex-col" : "justify-between")}>
          <Link href="/profile" className="flex min-w-0 items-center gap-2">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
              style={{ backgroundColor: user?.avatarColor || "#2563EB" }}
            >
              {user?.avatar || "PS"}
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-[var(--text)]">
                  {user?.displayName || "Guest Learner"}
                </div>
                <div className="truncate text-[10px] text-[var(--text-secondary)]">
                  {user?.isGuest ? "Guest Mode" : `${user?.xp || 0} XP`}
                </div>
              </div>
            )}
          </Link>

          <div className="flex items-center gap-1">
            <button
              onClick={toggleTheme}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--card-hover)] hover:text-[var(--text)] cursor-pointer"
              title="Toggle theme"
              aria-label="Toggle light/dark theme"
            >
              {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
            {user && (
              <button
                onClick={async () => {
                  await logout();
                  router.push("/");
                }}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--error-soft)] hover:text-[var(--error)] cursor-pointer"
                title="Log out"
                aria-label="Log out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  if (pathname?.startsWith("/lessons/")) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen bg-[var(--bg)]">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 border-r border-[var(--border)] bg-[var(--sidebar)] transition-all duration-200 lg:block no-print",
          collapsed ? "w-[68px]" : "w-[244px]"
        )}
      >
        {SidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden no-print"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setMobileOpen(false);
          }}
        >
          <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 h-full w-[264px] border-r border-[var(--border)] bg-[var(--sidebar)] shadow-xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-13 items-center justify-between border-b border-[var(--border)] bg-[var(--sidebar)]/90 px-4 backdrop-blur-md lg:hidden no-print">
          <button
            onClick={() => setMobileOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text)] hover:bg-[var(--card-hover)]"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link href="/dashboard" className="text-sm font-bold text-[var(--text)]">
            PySprint
          </Link>
          <button
            onClick={() => setCmdOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--card-hover)]"
            aria-label="Search"
          >
            <Search className="h-4 w-4" />
          </button>
        </header>

        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>

      {/* Ctrl+K Command Palette */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-start justify-center bg-slate-950/50 p-4 pt-20 backdrop-blur-xs no-print"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setCmdOpen(false);
          }}
        >
          <div className="surface-card w-full max-w-xl overflow-hidden shadow-2xl">
            <div className="flex items-center gap-2.5 border-b border-[var(--border)] px-4 py-3">
              <Search className="h-4 w-4 text-[var(--text-secondary)]" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search lessons, problems, bugs, projects, interview Q&As..."
                className="flex-1 bg-transparent text-sm text-[var(--text)] placeholder:text-[var(--text-secondary)] focus:outline-none"
              />
              <button
                onClick={() => setCmdOpen(false)}
                className="rounded-md border border-[var(--border)] px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)]"
              >
                ESC
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2">
              {results.map((r, i) => (
                <button
                  key={`${r.href}-${i}`}
                  onClick={() => {
                    setCmdOpen(false);
                    setQuery("");
                    router.push(r.href);
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left hover:bg-[var(--card-hover)] cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-[var(--text)]">{r.title}</div>
                    <div className="truncate text-xs text-[var(--text-secondary)]">{r.subtitle}</div>
                  </div>
                  <span className="ml-3 shrink-0 rounded-full bg-[var(--soft-bg)] px-2 py-0.5 text-[10px] font-medium text-[var(--primary)]">
                    {r.type}
                  </span>
                </button>
              ))}
              {results.length === 0 && (
                <div className="py-8 text-center text-xs text-[var(--text-secondary)]">
                  No matches found for &ldquo;{query}&rdquo;.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
