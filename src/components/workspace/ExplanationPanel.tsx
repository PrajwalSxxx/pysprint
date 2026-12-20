"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft, ArrowRight, Lightbulb, Sparkles, Check, Code2, Loader2, Pencil, Target, ChevronDown, FileCode2,
} from "lucide-react";
import type { VisualLessonConfig, VisualStep } from "@/lib/visual-lessons";
import { DEFAULT_GREETING } from "@/lib/visual-lessons";

interface ExplanationPanelProps {
  config: VisualLessonConfig;
  step: VisualStep;
  totalSteps: number;
  language: "en" | "kn-en";
  onPrev: () => void;
  onNext: () => void;
  onPause: () => void;
  onGreeting: (message: string) => void;
  onSelectStep: (index: number) => void;
  completed: boolean;
  saving: boolean;
  lastLesson: boolean;
}

function QuickCheck({ prediction, onPause }: { prediction: NonNullable<VisualStep["prediction"]>; onPause: () => void }) {
  const [answer, setAnswer] = useState<number | null>(null);
  const [hint, setHint] = useState(false);
  const correct = prediction.correctIndex === answer;

  return (
    <div className="quick-check">
      <p>{prediction.question}</p>
      <div>
        {prediction.options.map((option, i) => (
          <button key={i} aria-pressed={answer === i} data-correct={answer === i ? correct : undefined}
            onClick={() => { onPause(); setAnswer(i); }}>{option}</button>
        ))}
      </div>
      {answer === null ? <button className="hint" onClick={() => { onPause(); setHint(!hint); }}>
        {hint ? "Hide hint" : "Show hint"}
      </button> : <p role="status">{correct ? "Correct! " + prediction.explanation : "Try again. " + prediction.hint}</p>}
      {hint && answer === null && <p>{prediction.hint}</p>}
    </div>
  );
}

function Tutor({ step, config, language, onPause }: Pick<ExplanationPanelProps, "step" | "config" | "language" | "onPause">) {
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  async function ask() {
    onPause();
    setOpen(!open);
    if (open || reply || loading) return;
    setLoading(true);
    try {
      const response = await fetch("/api/ai-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: language === "kn-en" ? "explain_kannada" : "explain_simple",
          prompt: `Explain this step in simple terms. ${config.title}. ${step.title}. ${step.codeSnippet}`,
          lessonSlug: config.slug,
        }),
      });
      if (!response.ok) throw Error();
      setReply((await response.json()).reply);
    } catch {
      setReply("The tutor is unavailable right now. " + step.keyIdea);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="guide-tutor">
      <button onClick={ask} aria-expanded={open}>
        {loading ? <Loader2 className="animate-spin" /> : <Sparkles />} {open ? "Hide explanation" : "Ask PyGuide"}
      </button>
      {open && <p aria-live="polite">{loading ? "Thinking…" : reply}</p>}
    </div>
  );
}

function Snippet({ step, onGreeting, onPause }: Pick<ExplanationPanelProps, "step" | "onGreeting" | "onPause">) {
  const message = step.sceneState?.greeting;
  const canEdit = typeof message === "string";
  const [editing, setEditing] = useState(step.index === 4 && canEdit);
  const [draft, setDraft] = useState(canEdit ? message : "");

  function change(value: string) {
    onPause();
    setDraft(value);
    onGreeting(value.trim() || DEFAULT_GREETING);
  }

  return (
    <div className="snippet">
      <div>
        <FileCode2 size={14} />main.py
        {canEdit ? <button onClick={() => { onPause(); setEditing(!editing); }}
          aria-label={editing ? "Finish editing" : "Edit greeting"} title="Edit greeting">
          {editing ? <Check /> : <Pencil />}
        </button> : <span>Line {step.activeLine}</span>}
      </div>
      <pre>{canEdit ? <><b>print</b>(<em>{JSON.stringify(message)}</em>)</> : step.codeSnippet}</pre>
      {editing && <label>Message
        <input autoFocus={step.index !== 4} value={draft} maxLength={48} placeholder={DEFAULT_GREETING}
          onKeyDown={event => { if (event.key === "Enter") setEditing(false); }}
          onChange={event => change(event.target.value)} />
      </label>}
      {canEdit && step.output && <samp>{step.output}</samp>}
    </div>
  );
}

export function ExplanationPanel({
  config, step, totalSteps, language, onPrev, onNext, onPause, onGreeting, onSelectStep, completed, saving, lastLesson,
}: ExplanationPanelProps) {
  const last = step.index === totalSteps - 1;
  const goals = config.objectivesChecklist;
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => { if (body.current) body.current.scrollTop = 0; }, [step.index]);
  const label = !last ? "Next step" : !completed ? "Finish lesson" : lastLesson ? "View progress" : "Next lesson";
  return (
    <aside className="guide" aria-label="Step guide">
      <section className="guide-panel sheet">
        <div className="guide-scroll" ref={body}>
          <div className="guide-kicker">
            <strong>Step {step.index + 1} / {totalSteps}</strong>
            <span>{step.conceptBadge.replaceAll("_", " ")}</span>
          </div>
          <div key={step.index} className="guide-step">
            <div aria-live="polite">
              <h2>{step.title}</h2>
              <p>{language === "kn-en" ? step.knExplanation : step.explanation}</p>
            </div>
            <Snippet step={step} onGreeting={onGreeting} onPause={onPause} />
            {step.prediction && <QuickCheck key={step.prediction.question} prediction={step.prediction} onPause={onPause} />}
            {!step.prediction && <div className="key-idea">
              <Lightbulb /><div><strong>Key idea</strong><p>{step.keyIdea}</p></div>
            </div>}
            {(step.variables.length > 0 || step.commonMistake) && (
              <details className="guide-details">
                <summary>Step details <ChevronDown size={14} /></summary>
                {step.variables.map((v, i) => <code key={i}>{v.name} = {v.value} ({v.type}) {v.diff === "add" ? "· new" : v.diff === "mod" ? "· changed" : ""}</code>)}
                {step.commonMistake && <p><b>Watch out</b> · {step.commonMistake}</p>}
                {step.prediction && <p>{step.keyIdea}</p>}
              </details>
            )}
            <Tutor key={language} config={config} step={step} language={language} onPause={onPause} />
            {last && <Link className="related" href={`/practice/${config.lesson.practiceSlug}`}><Code2 size={14} />Practice this topic</Link>}
          </div>
        </div>
        <div className="guide-actions">
          <div>
            <button className="press" onClick={onPrev} disabled={step.index === 0}><ArrowLeft />Back</button>
            <button className="press primary" onClick={onNext} disabled={last && saving}>{label}<ArrowRight /></button>
          </div>
          <small><kbd>←</kbd><kbd>→</kbd> Step <i /> <kbd>Space</kbd> Play <i /> <kbd>R</kbd> Replay</small>
        </div>
      </section>
      <section className="goal-panel sheet">
        <h3><Target />Lesson goals</h3>
        {goals.map((goal, i) => {
          const target = config.slug === "d1-intro-python-execution" ? [0, 1, 3, 4][i] : Math.floor(i * (totalSteps - 1) / goals.length);
          const done = completed || step.index > target;
          return (
            <button key={i} onClick={() => onSelectStep(target)} title={`Go to step ${target + 1}`} data-done={done}>
              <span>{done && <Check size={11} strokeWidth={3} />}</span>{goal}
            </button>
          );
        })}
      </section>
    </aside>
  );
}
