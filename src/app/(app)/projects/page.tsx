"use client";

import React from "react";
import Link from "next/link";
import { FolderKanban, ArrowRight, Clock } from "lucide-react";
import { PROJECTS } from "@/lib/curriculum";
import { Badge, Card, DifficultyBadge } from "@/components/ui/primitives";

export default function ProjectsPage() {
  const guided = PROJECTS.filter((p) => p.kind === "guided");
  const optional = PROJECTS.filter((p) => p.kind === "optional");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-editorial text-3xl font-semibold">Mini Projects</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Build 5 end-of-day guided projects step by step, plus 5 optional portfolio projects.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">5 Guided Curriculum Projects</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {guided.map((p) => (
            <Link key={p.slug} href={`/projects/${p.slug}`}>
              <Card className="flex h-full flex-col hover:border-[var(--primary)] transition-colors">
                <div className="flex items-center justify-between">
                  <Badge variant="blue">Day {p.day} Project</Badge>
                  <DifficultyBadge difficulty={p.difficulty} />
                </div>
                <h3 className="mt-3 text-base font-semibold">{p.title}</h3>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {p.problemStatement}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs">
                  <span className="flex items-center gap-1 text-[var(--text-secondary)]">
                    <Clock className="h-3.5 w-3.5" /> {p.estimatedHours} · {p.milestones.length} milestones
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[var(--primary)]">
                    Build <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">5 Optional Bonus Projects</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {optional.map((p) => (
            <Link key={p.slug} href={`/projects/${p.slug}`}>
              <Card className="flex h-full flex-col hover:border-[var(--primary)] transition-colors">
                <div className="flex items-center justify-between">
                  <Badge variant="outline"><FolderKanban className="h-3 w-3" /> Optional</Badge>
                  <DifficultyBadge difficulty={p.difficulty} />
                </div>
                <h3 className="mt-3 text-base font-semibold">{p.title}</h3>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {p.problemStatement}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs">
                  <span className="text-[var(--text-secondary)]">{p.estimatedHours}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[var(--primary)]">
                    Open <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
