"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Play, Lightbulb, CheckCircle2, XCircle, Eye } from "lucide-react";
import { getDebuggingBySlug } from "@/lib/curriculum";
import { pyodideClient } from "@/lib/pyodide-client";
import { normalizeOutput } from "@/lib/utils";
import { PythonEditor } from "@/components/editor/PythonEditor";
import { Badge, Button, Card, CodeBlock } from "@/components/ui/primitives";
import { useToast } from "@/components/providers/ToastProvider";

export default function DebugDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const item = getDebuggingBySlug(slug);
  const { toast } = useToast();

  const [code, setCode] = useState(item?.brokenCode || "");
  const [output, setOutput] = useState("");
  const [err, setErr] = useState("");
  const [passed, setPassed] = useState<boolean | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showFix, setShowFix] = useState(false);
  const [running, setRunning] = useState(false);

  if (!item) {
    return (
      <Card className="p-10 text-center">
        <p>Challenge not found.</p>
        <Link href="/debugging" className="mt-4 inline-block"><Button>Back to Debugging Lab</Button></Link>
      </Card>
    );
  }

  const runCheck = async () => {
    setRunning(true);
    setPassed(null);
    try {
      const res = await pyodideClient.runCode(code, item.stdin, 8000);
      setOutput(res.stdout);
      setErr(res.stderr);
      const ok = !res.errorType && normalizeOutput(res.stdout) === normalizeOutput(item.expectedOutput);
      setPassed(ok);
      const apiRes = await fetch(`/api/debugging/${item.slug}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: ok, code }),
      });
      if (apiRes.ok) {
        const d = await apiRes.json();
        toast(
          ok
            ? d.xpAwarded
              ? `Bug fixed! +${d.xpAwarded} XP`
              : "Bug fixed and verified!"
            : "Still failing — check output vs expected!",
          { variant: ok ? "success" : "error" }
        );
      }
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/debugging">
            <Button variant="ghost" size="sm"><ArrowLeft className="h-4 w-4" /> Debugging Lab</Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold">{item.title}</h1>
              <Badge variant="error">{item.errorCategory}</Badge>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">{item.description}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowHint((v) => !v)}>
            <Lightbulb className="h-3.5 w-3.5" /> Hint
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowFix((v) => !v)}>
            <Eye className="h-3.5 w-3.5" /> {showFix ? "Hide Fix" : "Show Fix"}
          </Button>
          <Button size="sm" onClick={runCheck} loading={running}>
            <Play className="h-3.5 w-3.5" /> Verify Fix
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <PythonEditor value={code} onChange={setCode} height="360px" onRun={runCheck} />
          {showHint && (
            <Card className="border-[var(--warning)]/40 bg-[var(--warning-soft)]/30 p-3.5 text-xs">
              <strong>Hint:</strong> {item.hint}
            </Card>
          )}
          {showFix && (
            <Card className="p-3.5 space-y-2">
              <div className="text-xs font-semibold text-[var(--success)]">Reference Fix</div>
              <CodeBlock code={item.fixedCode} />
              <p className="text-xs text-[var(--text-secondary)]">{item.explanation}</p>
            </Card>
          )}
        </div>

        <div className="space-y-3">
          <Card className="space-y-2 text-xs">
            <div><strong>Expected Behaviour:</strong> {item.expectedBehaviour}</div>
            <div><strong>Sample Input:</strong> <code className="font-code text-[var(--primary)]">{item.stdin || "(none)"}</code></div>
            <div>
              <strong>Expected Output:</strong>
              <pre className="font-code mt-1 rounded-lg bg-[var(--bg)] p-2 border border-[var(--border)]">{item.expectedOutput}</pre>
            </div>
          </Card>

          <Card className={`space-y-2 ${passed === true ? "border-[var(--success)]" : passed === false ? "border-[var(--error)]" : ""}`}>
            <div className="flex items-center gap-2 text-xs font-semibold">
              {passed === true && <CheckCircle2 className="h-4 w-4 text-[var(--success)]" />}
              {passed === false && <XCircle className="h-4 w-4 text-[var(--error)]" />}
              Actual Output
            </div>
            <pre className="font-code min-h-[140px] whitespace-pre-wrap rounded-xl bg-[#0F172A] p-4 text-xs text-[#E2E8F0]">
              {output || (err ? "" : "Click Verify Fix to run your patched code...")}
              {err && <span className="text-red-400">{err}</span>}
            </pre>
            {passed === true && (
              <p className="text-xs text-[var(--success)] font-medium">
                <strong>Explanation:</strong> {item.explanation}
              </p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
