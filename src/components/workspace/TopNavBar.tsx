"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search, Sun, Moon, Users, Menu, X, BookOpen, Code2, Eye, FolderKanban,
  FileText, User, Languages, CornerDownLeft, ChevronDown, Map, LayoutDashboard,
} from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { CreatorLink } from "@/components/layout/CreatorLink";
import { useAuth } from "@/components/providers/AuthProvider";
import { PythonMark } from "./PythonMark";

interface SearchHit {
  type: string;
  title: string;
  subtitle: string;
  href: string;
}

interface TopNavBarProps {
  language: "en" | "kn-en";
  onToggleLanguage: () => void;
  onOpenMobileSidebar: () => void;
}

const sections = [
  { label: "Learn", href: "/", icon: BookOpen },
  { label: "Practice", href: "/practice", icon: Code2 },
  { label: "Projects", href: "/projects", icon: FolderKanban },
  { label: "Notes", href: "/notes", icon: FileText },
];
const extras = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Roadmap", href: "/roadmap", icon: Map },
  { label: "Visual lab", href: "/visual-lab", icon: Eye },
  { label: "Study groups", href: "/groups", icon: Users },
];

function CourseSearch({ close }: { close: () => void }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [status, setStatus] = useState("Searching…");
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    dialog.current?.showModal();
    dialog.current?.querySelector("input")?.focus();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch("/api/search?q=" + encodeURIComponent(query.trim()), { signal: controller.signal });
        if (!response.ok) throw Error();
        const { results } = await response.json();
        if (controller.signal.aborted) return;
        setHits(results);
        setStatus(results.length ? "" : "No results. Try another topic.");
      } catch {
        if (!controller.signal.aborted) setStatus("Search is unavailable. Try again in a moment.");
      }
    }, 120);
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, [query]);

  function openHit(hit: SearchHit) {
    close();
    router.push(hit.href);
  }

  return (
    <dialog className="course-search" ref={dialog} onCancel={close} aria-label="Search PySprint"
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div>
        <div className="search-input">
          <Search size={18} />
          <input aria-label="Search lessons and problems" placeholder="Search lessons and problems…" value={query}
            onChange={event => {
              setHits([]);
              setSelected(0);
              setStatus("Searching…");
              setQuery(event.target.value);
            }}
            onKeyDown={event => {
              if (!hits.length) return;
              if (event.key === "Enter") openHit(hits[selected]);
              if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                event.preventDefault();
                const next = (selected + (event.key === "ArrowUp" ? -1 : 1) + hits.length) % hits.length;
                setSelected(next);
                dialog.current?.querySelectorAll(".search-result")[next]?.scrollIntoView({ block: "nearest" });
              }
            }} />
          <button aria-label="Close search" onClick={close}><X size={18} /></button>
        </div>
        <div className="search-results">
          {status && <p role="status">{status}</p>}
          {hits.map((hit, index) => (
            <button key={hit.href + index} className="search-result" data-current={index === selected}
              onMouseEnter={() => setSelected(index)} onClick={() => openHit(hit)}>
              <span>{hit.title}<small>{hit.type} · {hit.subtitle}</small></span>
              {index === selected && <CornerDownLeft size={16} />}
            </button>
          ))}
        </div>
      </div>
    </dialog>
  );
}

export function TopNavBar({ language, onToggleLanguage, onOpenMobileSidebar }: TopNavBarProps) {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [search, setSearch] = useState(false);
  const [menu, setMenu] = useState(false);
  const account = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function shortcuts(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setMenu(false);
        if (search || !document.querySelector("dialog[open]")) setSearch(!search);
      }
      if (event.key === "Escape") setMenu(false);
    }
    function outside(event: PointerEvent) {
      if (!account.current?.contains(event.target as Node)) setMenu(false);
    }
    window.addEventListener("keydown", shortcuts);
    window.addEventListener("pointerdown", outside);
    return () => {
      window.removeEventListener("keydown", shortcuts);
      window.removeEventListener("pointerdown", outside);
    };
  }, [search]);

  return (
    <header className="course-bar">
      <button className="course-menu icon-btn" aria-label="Open course navigation" onClick={onOpenMobileSidebar}><Menu /></button>
      <Link href="/" className="course-brand"><PythonMark /><span>PySprint</span></Link>
      <nav aria-label="Primary">
        {sections.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} aria-current={href === "/" ? "page" : undefined}>
            <Icon />{label}
          </Link>
        ))}
      </nav>
      <div className="course-actions">
        <button className="course-find" ref={trigger} onClick={() => setSearch(true)} aria-label="Search lessons and problems (Ctrl+K)">
          <Search /><span>Search lessons…</span><kbd>Ctrl K</kbd>
        </button>
        <button className="icon-btn lang-btn" onClick={onToggleLanguage} title="Switch between English and Kannada-English" aria-label="Switch explanation language">
          <Languages />{language === "en" ? "EN" : "KN"}
        </button>
        <button className="icon-btn" onClick={toggleTheme} aria-label={theme === "dark" ? "Light theme" : "Dark theme"}>
          {theme === "dark" ? <Sun /> : <Moon />}
        </button>
        <CreatorLink placement="header" />
        <div className="account-wrap" ref={account} onBlur={e => {
          if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false);
        }}>
          <button className="account-toggle" aria-label="Account and tools" aria-expanded={menu} onClick={() => setMenu(!menu)}>
            <span>{user && !user.isGuest ? user.displayName[0] : <User />}</span>
            <b>{user && !user.isGuest ? user.displayName : "Guest"}</b><ChevronDown />
          </button>
          {menu && <nav className="account-menu sheet" aria-label="More tools">
            {(!user || user.isGuest) && <Link href="/login"><User />Sign in</Link>}
            {[...sections.slice(1), ...extras].map(({ href, label, icon: Icon }) =>
              <Link href={href} key={href}><Icon />{label}</Link>
            )}
            <button onClick={onToggleLanguage}><Languages />{language === "en" ? "Kannada-English" : "English"}</button>
          </nav>}
        </div>
      </div>
      {search && <CourseSearch close={() => { setSearch(false); trigger.current?.focus(); }} />}
    </header>
  );
}
