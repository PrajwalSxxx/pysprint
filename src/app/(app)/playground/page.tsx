"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Play,
  Square,
  RotateCcw,
  Save,
  Download,
  Maximize2,
  Minimize2,
  Eye,
  Trash2,
  FolderOpen,
  Clock,
  Terminal,
} from "lucide-react";
import { pyodideClient } from "@/lib/pyodide-client";
import { PythonEditor } from "@/components/editor/PythonEditor";
import { Button, Badge, Input } from "@/components/ui/primitives";
import { useToast } from "@/components/providers/ToastProvider";

interface Snippet {
  id: string;
  title: string;
  code: string;
  stdin_text: string;
  updated_at: string;
}

const DEFAULT_CODE = `# Welcome to PySprint Python Playground!
# Press Ctrl + Enter to run, Ctrl + S to save.

def greet(name):
    return f"Hello, {name}! Ready to master Python in 5 days?"

name = input()
print(greet(name))

nums = [x * x for x in range(1, 6)]
print("Squares:", nums)
`;

export default function PlaygroundPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [code, setCode] = useState(DEFAULT_CODE);
  const [stdin, setStdin] = useState("Aarav");
  const [title, setTitle] = useState("My First Script");
  const [stdout, setStdout] = useState("");
  const [stderr, setStderr] = useState("");
  const [runtimeMs, setRuntimeMs] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  const [pyStatus, setPyStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [pyMsg, setPyMsg] = useState("");
  const [fullscreen, setFullscreen] = useState(false);
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [showSnippets, setShowSnippets] = useState(false);

  useEffect(() => {
    const unsub = pyodideClient.subscribe((st, msg) => {
      setPyStatus(st);
      setPyMsg(msg || "");
    });
    const draft = sessionStorage.getItem("pysprint_playground_draft");
    if (draft) {
      setCode(draft);
      sessionStorage.removeItem("pysprint_playground_draft");
    }
    fetch("/api/snippets")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setSnippets(d?.snippets || []))
      .catch(() => {});
    return () => {
      unsub();
    };
  }, []);

  const handleRun = async () => {
    setRunning(true);
    setStdout("");
    setStderr("");
    setRuntimeMs(null);
    try {
      const res = await pyodideClient.runCode(code, stdin);
      setStdout(res.stdout);
      setStderr(res.stderr);
      setRuntimeMs(res.runtimeMs);
    } finally {
      setRunning(false);
    }
  };

  const handleStop = () => {
    pyodideClient.terminate();
    setRunning(false);
    toast("Python runtime stopped & reset", { variant: "info" });
  };

  const handleSave = async () => {
    const res = await fetch("/api/snippets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, code, stdinText: stdin }),
    });
    if (res.ok) {
      const saved = await res.json();
      setSnippets((prev) => [saved, ...prev]);
      toast("Snippet saved!", { variant: "success" });
    } else {
      toast("Sign in or start guest mode to save snippets", { variant: "error" });
    }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/snippets/${id}`, { method: "DELETE" });
    setSnippets((prev) => prev.filter((s) => s.id !== id));
    toast("Snippet deleted");
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: "text/x-python" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "_") || "script"}.py`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleVisualise = () => {
    sessionStorage.setItem("pysprint_visual_code", code);
    sessionStorage.setItem("pysprint_visual_stdin", stdin);
    router.push("/visual-lab?custom=1");
  };

  return (
    <div className={fullscreen ? "fixed inset-0 z-50 flex flex-col bg-[var(--bg)] p-4" : "space-y-4"}>
      {/* Toolbar */}
      <div className="surface-card flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="h-8 w-44 text-xs font-medium"
            aria-label="Snippet title"
          />
          <Badge variant={pyStatus === "ready" ? "success" : pyStatus === "loading" ? "warning" : pyStatus === "error" ? "error" : "outline"}>
            <Terminal className="h-3 w-3" />
            {pyStatus === "ready" ? "Python Ready" : pyStatus === "loading" ? "Loading Pyodide..." : pyStatus === "error" ? "Runtime Error" : "Idle (runs on demand)"}
          </Badge>
          {pyMsg && pyStatus === "loading" && (
            <span className="text-[11px] text-[var(--text-secondary)]">{pyMsg}</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button size="sm" onClick={handleRun} loading={running}>
            <Play className="h-3.5 w-3.5" /> Run
          </Button>
          {running && (
            <Button size="sm" variant="danger" onClick={handleStop}>
              <Square className="h-3.5 w-3.5" /> Stop
            </Button>
          )}
          <Button size="sm" variant="secondary" onClick={handleVisualise}>
            <Eye className="h-3.5 w-3.5" /> Visualise
          </Button>
          <Button size="sm" variant="outline" onClick={handleSave}>
            <Save className="h-3.5 w-3.5" /> Save
          </Button>
          <Button size="sm" variant="outline" onClick={() => setShowSnippets((v) => !v)}>
            <FolderOpen className="h-3.5 w-3.5" /> Saved ({snippets.length})
          </Button>
          <Button size="sm" variant="ghost" onClick={handleDownload} title="Download .py">
            <Download className="h-3.5 w-3.5" />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setCode(DEFAULT_CODE)} title="Reset code">
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setFullscreen((v) => !v)} title="Toggle fullscreen">
            {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </Button>
        </div>
      </div>

      {/* Saved Snippets Panel */}
      {showSnippets && (
        <div className="surface-card p-4">
          <div className="mb-2 text-xs font-semibold">Saved Snippets</div>
          {snippets.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">No saved snippets yet. Click Save to keep your script.</p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {snippets.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                >
                  <button
                    onClick={() => {
                      setTitle(s.title);
                      setCode(s.code);
                      setStdin(s.stdin_text || "");
                      setShowSnippets(false);
                    }}
                    className="min-w-0 flex-1 text-left font-medium hover:text-[var(--primary)] cursor-pointer truncate"
                  >
                    {s.title}
                  </button>
                  <button
                    onClick={() => handleDelete(s.id)}
                    className="ml-2 text-[var(--text-secondary)] hover:text-[var(--error)] cursor-pointer"
                    aria-label="Delete snippet"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main split editor / IO */}
      <div className={`grid gap-4 lg:grid-cols-5 ${fullscreen ? "flex-1 min-h-0" : ""}`}>
        <div className="lg:col-span-3 flex flex-col">
          <PythonEditor
            value={code}
            onChange={setCode}
            height={fullscreen ? "100%" : "520px"}
            onRun={handleRun}
            onSave={handleSave}
            className="flex-1"
          />
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
            <span>Shortcuts: Ctrl + Enter to Run · Ctrl + S to Save</span>
            <span>Isolated Pyodide Web Worker</span>
          </div>
        </div>

        <div className="lg:col-span-2 flex flex-col gap-3">
          <div className="surface-card p-3.5">
            <label className="mb-1.5 block text-xs font-semibold text-[var(--text)]">
              Custom Input (stdin)
            </label>
            <textarea
              value={stdin}
              onChange={(e) => setStdin(e.target.value)}
              rows={5}
              placeholder="Enter lines read by input()..."
              className="font-code w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs focus:border-[var(--primary)] focus:outline-none"
            />
          </div>

          <div className="surface-card flex flex-1 flex-col p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--text)]">Output Console</span>
              {runtimeMs !== null && (
                <Badge variant="outline">
                  <Clock className="h-3 w-3" /> {runtimeMs} ms
                </Badge>
              )}
            </div>
            <pre className="font-code flex-1 min-h-[240px] overflow-auto whitespace-pre-wrap rounded-xl bg-[#0F172A] p-4 text-xs leading-relaxed text-[#E2E8F0]">
              {running
                ? "Running Python in isolated Web Worker..."
                : stdout || stderr
                ? (
                    <>
                      {stdout}
                      {stderr && <span className="text-red-400">{stderr}</span>}
                    </>
                  )
                : "Click Run (or Ctrl + Enter) to execute your Python code."}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
