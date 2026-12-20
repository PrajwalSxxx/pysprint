"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Play, Download, CheckCircle2, Eye } from "lucide-react";
import { getProjectBySlug } from "@/lib/curriculum";
import { pyodideClient } from "@/lib/pyodide-client";
import { PythonEditor } from "@/components/editor/PythonEditor";
import { Badge, Button, Card, CodeBlock, DifficultyBadge, ProgressBar } from "@/components/ui/primitives";
import { useToast } from "@/components/providers/ToastProvider";

export default function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const project = getProjectBySlug(slug);
  const { toast } = useToast();

  const [code, setCode] = useState(project?.starterCode || "");
  const [stdin, setStdin] = useState(project?.sampleInput || "");
  const [output, setOutput] = useState("");
  const [err, setErr] = useState("");
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [showRef, setShowRef] = useState(false);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!project) return;
    fetch(`/api/projects/${project.slug}/progress`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d?.progress) return;
        if (d.progress.saved_code) setCode(d.progress.saved_code);
        try {
          const arr = JSON.parse(d.progress.completed_milestones_json || "[]");
          setChecked(new Set(arr));
        } catch {
          // ignore
        }
      })
      .catch(() => {});
  }, [project]);

  if (!project) {
    return (
      <Card className="p-10 text-center">
        <p>Project not found.</p>
        <Link href="/projects" className="mt-4 inline-block"><Button>Back to Projects</Button></Link>
      </Card>
    );
  }

  const toggleMilestone = async (mId: string) => {
    const next = new Set(checked);
    if (next.has(mId)) next.delete(mId);
    else next.add(mId);
    setChecked(next);
    const res = await fetch(`/api/projects/${project.slug}/progress`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completedMilestones: Array.from(next), code }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.xpAwarded) toast(`Progress saved! +${data.xpAwarded} XP`, { variant: "success" });
    }
  };

  const runCode = async () => {
    setRunning(true);
    try {
      const res = await pyodideClient.runCode(code, stdin);
      setOutput(res.stdout);
      setErr(res.stderr);
      fetch(`/api/projects/${project.slug}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completedMilestones: Array.from(checked), code }),
      }).catch(() => {});
    } finally {
      setRunning(false);
    }
  };

  const downloadPy = () => {
    const blob = new Blob([code], { type: "text/x-python" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${project.slug}.py`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/projects">
            <Button variant="ghost" size="sm"><ArrowLeft className="h-4 w-4" /> Projects</Button>
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold">{project.title}</h1>
              <DifficultyBadge difficulty={project.difficulty} />
              {project.day && <Badge variant="blue">Day {project.day}</Badge>}
            </div>
            <p className="text-xs text-[var(--text-secondary)]">{project.realWorldUseCase}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowRef((v) => !v)}>
            <Eye className="h-3.5 w-3.5" /> {showRef ? "Hide Reference" : "Reference Code"}
          </Button>
          <Button variant="outline" size="sm" onClick={downloadPy}>
            <Download className="h-3.5 w-3.5" /> Download .py
          </Button>
          <Button size="sm" onClick={runCode} loading={running}>
            <Play className="h-3.5 w-3.5" /> Run Project
          </Button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-4">
          <Card>
            <h2 className="text-sm font-semibold">Brief &amp; Requirements</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">{project.problemStatement}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {project.concepts.map((c) => <Badge key={c} variant="outline">{c}</Badge>)}
            </div>
            <ul className="mt-3 list-disc space-y-1 pl-4 text-xs text-[var(--text)]">
              {project.requirements.map((r, i) => <li key={i}>{r}</li>)}
            </ul>
          </Card>

          <Card>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-semibold">Milestones Checklist</h2>
              <span className="text-xs font-semibold text-[var(--primary)]">
                {checked.size}/{project.milestones.length}
              </span>
            </div>
            <ProgressBar value={checked.size} max={project.milestones.length} className="mb-3 h-1.5" />
            <div className="space-y-2">
              {project.milestones.map((m) => {
                const isDone = checked.has(m.id);
                return (
                  <button
                    key={m.id}
                    onClick={() => toggleMilestone(m.id)}
                    className={`flex w-full items-start gap-2.5 rounded-xl border p-3 text-left text-xs cursor-pointer ${
                      isDone ? "border-[var(--success)]/40 bg-[var(--success-soft)]/30" : "border-[var(--border)] bg-[var(--bg)]"
                    }`}
                  >
                    <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${isDone ? "text-[var(--success)]" : "text-[var(--border-strong)]"}`} />
                    <div>
                      <div className="font-semibold text-[var(--text)]">{m.title}</div>
                      <div className="text-[var(--text-secondary)]">{m.checkHint}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card>
            <h2 className="text-sm font-semibold">Improvement Challenges</h2>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[var(--text-secondary)]">
              {project.challenges.map((ch, i) => <li key={i}>{ch}</li>)}
            </ul>
          </Card>
        </div>

        <div className="lg:col-span-7 space-y-3">
          <PythonEditor value={code} onChange={setCode} height="400px" onRun={runCode} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Card className="p-3">
              <label className="mb-1 block text-xs font-semibold">Sample Input (stdin)</label>
              <textarea
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
                rows={4}
                className="font-code w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2 text-xs"
              />
            </Card>
            <Card className="p-3">
              <div className="mb-1 text-xs font-semibold">Output Console</div>
              <pre className="font-code min-h-[100px] whitespace-pre-wrap rounded-lg bg-[#0F172A] p-3 text-xs text-[#E2E8F0]">
                {output || (err ? "" : "Run project to test output...")}
                {err && <span className="text-red-400">{err}</span>}
              </pre>
            </Card>
          </div>
          {showRef && (
            <Card>
              <div className="mb-2 text-xs font-semibold text-[var(--primary)]">Reference Implementation</div>
              <CodeBlock code={project.referenceCode} />
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
