"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronDown, ChevronRight, Check, Bookmark, PanelLeftClose, PanelLeftOpen,
  X, ArrowUpRight, Folder, FolderOpen, FileText, LibraryBig,
} from "lucide-react";
import { ALL_LESSONS, getLessonsByDay } from "@/lib/curriculum";
import { getTopicAlias } from "@/lib/visual-lessons";

export const chapters = [
  { name: "Fundamentals", color: "#ffca70" },
  { name: "Data & functions", color: "#90d6b1" },
  { name: "Object-oriented", color: "#b59df5" },
  { name: "Errors & algorithms", color: "#f19d83" },
  { name: "Revision & prep", color: "#88bbea" },
].map((chapter, index) => ({ ...chapter, number: index + 1, lessons: getLessonsByDay(index + 1) }));

const shortNames = [
  ["How Python runs", "Variables & types", "Input & output", "Type conversion", "Arithmetic operators", "Comparison & logic", "If, elif & else", "For loops & range()", "While loops", "Break, continue & pass", "Nested loops", "Number problems"],
  ["Strings", "Indexing & slicing", "String methods", "Lists", "List comprehensions", "Tuples", "Sets", "Dictionaries", "Functions & return", "Arguments & scope", "Lambda, map & filter", "Recursion"],
  ["Intro to OOP", "Classes & objects", "Methods & self", "Constructors", "Class vs instance", "Types of methods", "Inheritance", "Multiple inheritance", "super() & MRO", "Polymorphism", "Encapsulation", "Abstraction"],
  ["Errors & exceptions", "Try & except", "Multiple exceptions", "Else & finally", "Custom exceptions", "Built-in modules", "Custom modules", "File handling", "JSON storage", "Searching", "Sorting", "Time complexity"],
  ["Python basics", "Loops & patterns", "Strings", "Data structures", "Functions & recursion", "Object design", "Exceptions", "Modules & files", "Problem solving", "Debugging", "Optimisation", "Interview prep"],
];

interface CourseSidebarProps {
  activeSlug: string;
  completedSlugs: string[];
  bookmarkedSlugs: string[];
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  groupQuery: string;
}

export function CourseSidebar({
  activeSlug, completedSlugs, bookmarkedSlugs, collapsed, onToggleCollapse,
  mobileOpen, onCloseMobile, groupQuery,
}: CourseSidebarProps) {
  const active = ALL_LESSONS.find(lesson => lesson.slug === activeSlug)!;
  const [expanded, setExpanded] = useState<number | null>(active.day);
  const drawer = useRef<HTMLDialogElement>(null);
  const done = new Set(completedSlugs);
  const total = ALL_LESSONS.length;

  useEffect(() => {
    const dialog = drawer.current;
    if (mobileOpen) dialog?.showModal();
    else dialog?.close();
    const desktop = matchMedia("(min-width: 1080px)");
    const closeOnDesktop = () => { if (desktop.matches) dialog?.close(); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, [mobileOpen]);

  function contents(mobile: boolean) {
    return (
      <div className="course-tree">
        <div className="tree-heading">
          <LibraryBig /><strong>Course</strong><span>{total} lessons</span>
          <button className="icon-btn" onClick={mobile ? onCloseMobile : onToggleCollapse}
            aria-label={mobile ? "Close course navigation" : "Collapse sidebar"}>
            {mobile ? <X /> : <PanelLeftClose />}
          </button>
        </div>
        <nav aria-label="Python lessons">
          {chapters.map(({ number, name, lessons, color }) => {
            const open = expanded === number;
            const FolderIcon = open ? FolderOpen : Folder;
            const completed = lessons.filter(lesson => done.has(lesson.slug)).length;
            return (
              <div key={number}>
                <button className="chapter" aria-expanded={open} onClick={() => setExpanded(open ? null : number)}>
                  {open ? <ChevronDown /> : <ChevronRight />}
                  <FolderIcon fill={color} stroke="#413a36" size={18} strokeWidth={1.45} />
                  <span>0{number}. {name}</span><small>{completed}/{lessons.length}</small>
                </button>
                {open && <ul>
                  {lessons.map(lesson => (
                    <li key={lesson.slug}>
                      <Link href={`/learn/${getTopicAlias(lesson.slug)}/1${groupQuery}`}
                        onClick={onCloseMobile} title={lesson.title}
                        aria-current={lesson.slug === activeSlug ? "page" : undefined}>
                        {done.has(lesson.slug) ? <Check className="done" aria-label="Completed" /> : <FileText />}
                        <span>{shortNames[number - 1][lesson.order - 1] || lesson.title}</span>
                        {bookmarkedSlugs.includes(lesson.slug) && <Bookmark fill="currentColor" aria-label="Bookmarked" />}
                      </Link>
                    </li>
                  ))}
                </ul>}
              </div>
            );
          })}
        </nav>
        <Link href="/roadmap" className="tree-progress sheet" title="Open your roadmap">
          <span><strong>Course progress</strong><small>{done.size} / {total}</small><ArrowUpRight /></span>
          <progress value={done.size} max={total} aria-label="Completed lessons" />
        </Link>
      </div>
    );
  }

  return (
    <>
      <aside className="course-sidebar" aria-label="Course outline">
        {collapsed ? <button className="icon-btn" onClick={onToggleCollapse} aria-label="Expand sidebar"><PanelLeftOpen /></button> : contents(false)}
      </aside>
      <dialog ref={drawer} className="course-drawer" aria-label="Course outline" onClose={onCloseMobile}
        onClick={event => { if (event.target === event.currentTarget) onCloseMobile(); }}>
        {mobileOpen && contents(true)}
      </dialog>
    </>
  );
}
