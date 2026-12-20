"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  Sun,
  Moon,
  Users,
  Menu,
  X,
  BookOpen,
  Code2,
  Eye,
  FolderKanban,
  FileText,
  User,
} from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useAuth } from "@/components/providers/AuthProvider";

interface SearchHit {
  type: string;
  title: string;
  subtitle: string;
  href: string;
}

interface TopNavBarProps {
  language?: "en" | "kn-en";
  onToggleLanguage?: () => void;
  onOpenMobileSidebar?: () => void;
  showSidebarTrigger?: boolean;
}

export function TopNavBar({
  language = "en",
  onToggleLanguage,
  onOpenMobileSidebar,
  showSidebarTrigger = false,
}: TopNavBarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [searching, setSearching] = useState(false);

  // Ctrl + K global shortcut (allowed cleanly anywhere)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape" && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    let active = true;
    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`);
        if (res.ok && active) {
          const data = await res.json();
          setHits(data.results || []);
        }
      } catch {
        // ignore network errors silently
      } finally {
        if (active) setSearching(false);
      }
    }, 140);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [query, searchOpen]);

  const navLinks = [
    { label: "Learn", href: "/learn/variables/1", match: ["/learn", "/lessons"], icon: BookOpen },
    { label: "Practice", href: "/practice", match: ["/practice"], icon: Code2 },
    { label: "Visual Lab", href: "/visual-lab", match: ["/visual-lab"], icon: Eye },
    { label: "Projects", href: "/projects", match: ["/projects"], icon: FolderKanban },
    { label: "Cheatsheets", href: "/notes", match: ["/notes", "/interview"], icon: FileText },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 flex h-14 w-full shrink-0 items-center justify-between border-b border-[var(--border)] bg-[var(--panel)]/95 px-3 backdrop-blur sm:px-4">
        <div className="flex items-center gap-2.5">
          {showSidebarTrigger && onOpenMobileSidebar && (
            <button
              type="button"
              onClick={onOpenMobileSidebar}
              aria-label="Open course navigation"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
          )}
          <Link href="/" className="flex items-center gap-2">
            {/* Illustrated Python-inspired PySprint emblem */}
            <svg width="28" height="28" viewBox="0 0 32 32" className="shrink-0" aria-hidden="true">
              <rect x="2" y="2" width="28" height="28" rx="8" fill="#2563EB" />
              <path
                d="M10 11 C10 8.5 12 7 16 7 C20 7 21 8.5 21 11 L21 14 L13 14 C10.5 14 9 15.5 9 18 L9 21 C9 23.5 11.5 25 16 25 C20 25 22 23.5 22 21"
                fill="none"
                stroke="#F8FAFC"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <circle cx="13.5" cy="10.2" r="1.2" fill="#93C5FD" />
              <circle cx="18.5" cy="21.8" r="1.2" fill="#FDE68A" />
            </svg>
            <span className="font-mono text-sm font-bold tracking-tight text-[var(--text-primary)]">
              PySprint
            </span>
          </Link>
        </div>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary sections">
          {navLinks.map((item) => {
            const active = item.match.some((m) => pathname.startsWith(m));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-[#DBEAFE] text-[#1D4ED8] dark:bg-[#1E3A8A]/40 dark:text-[#93C5FD]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--surface)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs text-[var(--text-secondary)] transition hover:border-[var(--primary)] hover:text-[var(--text-primary)]"
            aria-label="Global search (Ctrl+K)"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded border border-[var(--border)] bg-[var(--panel)] px-1 font-mono text-[10px] xl:inline">
              Ctrl K
            </kbd>
          </button>

          {onToggleLanguage && (
            <button
              type="button"
              onClick={onToggleLanguage}
              title="Toggle Simple English vs Kannada-English mentor notes"
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono text-[11px] font-semibold text-[var(--text-primary)] hover:border-[var(--primary)]"
            >
              {language === "kn-en" ? "KN-EN" : "EN"}
            </button>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle light or dark mode"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link
            href="/groups"
            title="Study Groups & Collaborative Rooms"
            className="hidden h-8 items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--primary)] sm:flex"
          >
            <Users className="h-3.5 w-3.5 text-[var(--primary)]" />
            <span className="hidden xl:inline">Groups</span>
          </Link>

          <Link
            href={user ? "/dashboard" : "/login"}
            title={user ? `${user.displayName} — Dashboard` : "Sign In"}
            className="flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--primary)]"
          >
            <User className="h-3.5 w-3.5 text-[var(--primary)]" />
            <span className="hidden max-w-[84px] truncate sm:inline">
              {user?.displayName || "Guest"}
            </span>
          </Link>
        </div>
      </header>

      {/* Command Palette Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#0F172A]/45 p-4 pt-20 backdrop-blur-xs"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b border-[var(--border)] px-3.5 py-2.5">
              <Search className="h-4 w-4 text-[var(--text-secondary)]" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 60 Python lessons, 150 problems, OOP, recursion..."
                className="flex-1 bg-transparent text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-secondary)]"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--surface)]"
                aria-label="Close search"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {searching ? (
                <div className="p-4 text-center text-xs text-[var(--text-secondary)]">Searching curriculum...</div>
              ) : hits.length === 0 ? (
                <div className="p-4 text-center text-xs text-[var(--text-secondary)]">
                  Type keywords like &quot;for loop&quot;, &quot;recursion&quot;, &quot;class&quot;, or &quot;binary search&quot;.
                </div>
              ) : (
                hits.slice(0, 14).map((h, i) => (
                  <button
                    key={`${h.href}-${i}`}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      router.push(h.href);
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition hover:bg-[var(--surface)]"
                  >
                    <div>
                      <div className="font-medium text-[var(--text-primary)]">{h.title}</div>
                      <div className="text-[11px] text-[var(--text-secondary)]">{h.subtitle}</div>
                    </div>
                    <span className="rounded-md bg-[#DBEAFE] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#1D4ED8] dark:bg-[#1E3A8A]/40 dark:text-[#93C5FD]">
                      {h.type}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
