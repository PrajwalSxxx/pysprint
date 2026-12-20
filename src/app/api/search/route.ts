import { NextResponse } from "next/server";
import { ALL_LESSONS, ALL_PROBLEMS, DEBUGGING_CHALLENGES, INTERVIEW_QAS, PROJECTS } from "@/lib/curriculum";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();

  if (!q) {
    return NextResponse.json({
      results: [
        ...ALL_LESSONS.slice(0, 4).map((l) => ({ type: "Lesson", title: l.title, subtitle: `Day ${l.day} · ${l.topic}`, href: `/lessons/${l.slug}` })),
        ...ALL_PROBLEMS.slice(0, 4).map((p) => ({ type: "Problem", title: p.title, subtitle: `Day ${p.day} · ${p.difficulty}`, href: `/practice/${p.slug}` })),
      ],
    });
  }

  const results = [
    ...ALL_LESSONS.filter((l) => l.title.toLowerCase().includes(q) || l.topic.toLowerCase().includes(q))
      .slice(0, 6)
      .map((l) => ({ type: "Lesson", title: l.title, subtitle: `Day ${l.day} · ${l.topic}`, href: `/lessons/${l.slug}` })),
    ...ALL_PROBLEMS.filter((p) => p.title.toLowerCase().includes(q) || p.topic.toLowerCase().includes(q))
      .slice(0, 8)
      .map((p) => ({ type: "Problem", title: p.title, subtitle: `Day ${p.day} · ${p.difficulty}`, href: `/practice/${p.slug}` })),
    ...DEBUGGING_CHALLENGES.filter((d) => d.title.toLowerCase().includes(q) || d.errorCategory.toLowerCase().includes(q))
      .slice(0, 4)
      .map((d) => ({ type: "Debug", title: d.title, subtitle: `Day ${d.day} · ${d.errorCategory}`, href: `/debugging/${d.slug}` })),
    ...PROJECTS.filter((pr) => pr.title.toLowerCase().includes(q))
      .slice(0, 3)
      .map((pr) => ({ type: "Project", title: pr.title, subtitle: pr.difficulty, href: `/projects/${pr.slug}` })),
    ...INTERVIEW_QAS.filter((qa) => qa.question.toLowerCase().includes(q) || qa.category.toLowerCase().includes(q))
      .slice(0, 4)
      .map((qa) => ({ type: "Interview", title: qa.question, subtitle: qa.category, href: `/interview` })),
  ];

  return NextResponse.json({ results: results.slice(0, 18) });
}
