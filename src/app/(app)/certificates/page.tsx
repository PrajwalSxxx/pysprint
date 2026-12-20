"use client";

import React, { useEffect, useState } from "react";
import { Award, CheckCircle2, Lock, Printer, Terminal } from "lucide-react";
import { Badge, Button, Card, ProgressBar } from "@/components/ui/primitives";
import { useToast } from "@/components/providers/ToastProvider";

interface CertState {
  eligible: boolean;
  certificate: {
    certificate_code: string;
    holder_name: string;
    completion_percent: number;
    problems_solved: number;
    average_score: number;
    issued_at: string;
  } | null;
  requirements: {
    lessonsCompleted: number;
    lessonsRequired: number;
    problemsSolved: number;
    problemsRequired: number;
    bestScore: number;
    scoreRequired: number;
    completionPercent: number;
  };
}

export default function CertificatesPage() {
  const { toast } = useToast();
  const [data, setData] = useState<CertState | null>(null);
  const [issuing, setIssuing] = useState(false);

  const load = () => {
    fetch("/api/certificates", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const claim = async () => {
    setIssuing(true);
    try {
      const res = await fetch("/api/certificates", { method: "POST" });
      const d = await res.json();
      if (!res.ok) {
        toast(d.error || "Not yet eligible", { variant: "error" });
        return;
      }
      toast("Certificate generated!", { variant: "success" });
      load();
    } finally {
      setIssuing(false);
    }
  };

  if (!data) return <div className="skeleton h-64 w-full" />;

  const req = data.requirements;

  return (
    <div className="space-y-6">
      <div className="no-print">
        <h1 className="font-editorial text-3xl font-semibold">Certificates</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Verified completion certificates unlocked automatically once you meet real curriculum milestones.
        </p>
      </div>

      {/* Eligibility Checklist */}
      <Card className="no-print">
        <h2 className="mb-4 flex items-center gap-2 text-base font-semibold">
          {data.eligible ? (
            <CheckCircle2 className="h-5 w-5 text-[var(--success)]" />
          ) : (
            <Lock className="h-5 w-5 text-[var(--text-secondary)]" />
          )}
          Eligibility Checklist
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { label: "Lessons Completed", curr: req.lessonsCompleted, target: req.lessonsRequired },
            { label: "Problems Solved", curr: req.problemsSolved, target: req.problemsRequired },
            { label: "Best Assessment Score (%)", curr: req.bestScore, target: req.scoreRequired },
          ].map((item) => (
            <div key={item.label} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-xs">
              <div className="flex justify-between font-medium">
                <span>{item.label}</span>
                <span className={item.curr >= item.target ? "text-[var(--success)] font-bold" : ""}>
                  {item.curr}/{item.target}
                </span>
              </div>
              <ProgressBar
                value={item.curr}
                max={item.target}
                className="mt-2 h-1.5"
                barClassName={item.curr >= item.target ? "bg-[var(--success)]" : "bg-[var(--primary)]"}
              />
            </div>
          ))}
        </div>
        {data.eligible && !data.certificate && (
          <div className="mt-4">
            <Button onClick={claim} loading={issuing}>
              <Award className="h-4 w-4" /> Issue My Certificate
            </Button>
          </div>
        )}
      </Card>

      {/* Issued Certificate */}
      {data.certificate && (
        <div className="space-y-4">
          <div className="flex justify-end no-print">
            <Button variant="outline" onClick={() => window.print()}>
              <Printer className="h-4 w-4" /> Print / Download PDF
            </Button>
          </div>
          <div className="mx-auto max-w-3xl rounded-3xl border-4 border-[var(--primary)] bg-white p-10 text-center text-slate-900 shadow-xl">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2563EB] text-white">
              <Terminal className="h-6 w-6" />
            </div>
            <div className="text-xs font-bold uppercase tracking-[0.25em] text-[#2563EB]">
              PySprint Certificate of Completion
            </div>
            <p className="mt-6 text-sm text-slate-500">This certifies that</p>
            <h2 className="font-editorial mt-2 text-4xl font-semibold text-slate-900">
              {data.certificate.holder_name}
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-slate-600">
              has successfully completed the <strong>PySprint — Master Python in 5 Days</strong> interactive curriculum, demonstrating proficiency across Python fundamentals, data structures, OOP, exception handling, algorithms, and applied problem-solving.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-4 border-y border-slate-200 py-4 text-xs">
              <div>
                <div className="text-slate-500">Problems Solved</div>
                <div className="mt-0.5 text-base font-bold text-slate-900">{data.certificate.problems_solved}</div>
              </div>
              <div>
                <div className="text-slate-500">Avg Assessment</div>
                <div className="mt-0.5 text-base font-bold text-slate-900">{data.certificate.average_score}%</div>
              </div>
              <div>
                <div className="text-slate-500">Verification ID</div>
                <div className="font-code mt-0.5 text-sm font-bold text-[#2563EB]">{data.certificate.certificate_code}</div>
              </div>
            </div>
            <div className="mt-6 flex items-center justify-between text-xs text-slate-500">
              <span>Issued: {new Date(data.certificate.issued_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</span>
              <Badge variant="blue">Verified Local Record</Badge>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
