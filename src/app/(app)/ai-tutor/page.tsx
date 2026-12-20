"use client";

import React, { useState } from "react";
import { Sparkles, Send, Bot, User as UserIcon } from "lucide-react";
import { Badge, Button, Card, Input } from "@/components/ui/primitives";

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
  provider?: string;
}

const STARTERS = [
  "Explain recursion with a simple analogy",
  "Difference between list and tuple?",
  "Why am I getting KeyError in my dict?",
  "How does binary search work?",
  "What does super() do in Python OOP?",
];

export default function AiTutorPage() {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm your PySprint Python Tutor. Ask me to explain any concept from the 5-day curriculum, break down an error message, or give you hints without spoiling the answer.\n\nWhen `OPENAI_API_KEY` or `GEMINI_API_KEY` is configured I use live AI; otherwise I respond honestly via the built-in Offline Curriculum Guide.",
      provider: "local",
    },
  ]);
  const [input, setInput] = useState("");
  const [codeCtx, setCodeCtx] = useState("");
  const [loading, setLoading] = useState(false);

  const send = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content) return;
    const next: ChatMsg[] = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/ai-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next.map((m) => ({ role: m.role, content: m.content })),
          context: codeCtx.trim() ? { code: codeCtx } : undefined,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply || data.error || "Sorry, try asking again.",
          provider: data.provider || "local",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <Badge variant="blue"><Sparkles className="h-3 w-3" /> Interactive Mentor</Badge>
          <h1 className="font-editorial mt-2 text-3xl font-semibold">AI Python Tutor</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Simple explanations, real-life analogies, error debugging, and step-by-step hints.
          </p>
        </div>
      </div>

      {/* Starter chips */}
      <div className="flex flex-wrap gap-2">
        {STARTERS.map((s) => (
          <button
            key={s}
            onClick={() => send(s)}
            className="rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:border-[var(--primary)] hover:text-[var(--primary)] cursor-pointer"
          >
            {s}
          </button>
        ))}
      </div>

      {/* Chat Thread */}
      <Card className="space-y-4 p-5 min-h-[380px] max-h-[540px] overflow-y-auto">
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-3 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            {m.role === "assistant" && (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--soft-bg)] text-[var(--primary)]">
                <Bot className="h-4 w-4" />
              </div>
            )}
            <div
              className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                m.role === "user"
                  ? "bg-[var(--primary)] text-white dark:text-[#0B1120]"
                  : "border border-[var(--border)] bg-[var(--bg)] text-[var(--text)]"
              }`}
            >
              {m.role === "assistant" && m.provider && (
                <div className="mb-1.5">
                  <Badge variant={m.provider === "local" ? "outline" : "success"}>
                    {m.provider === "local" ? "Offline Curriculum Guide" : `Live ${m.provider.toUpperCase()}`}
                  </Badge>
                </div>
              )}
              <div className="whitespace-pre-wrap text-[13px]">{m.content}</div>
            </div>
            {m.role === "user" && (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--card-hover)] text-[var(--text)]">
                <UserIcon className="h-4 w-4" />
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[var(--primary)] border-t-transparent" />
            Thinking...
          </div>
        )}
      </Card>

      {/* Input & optional code snippet */}
      <Card className="space-y-2.5 p-3.5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className="flex gap-2"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask any Python question or paste an error..."
          />
          <Button type="submit" loading={loading}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
        <details className="text-xs text-[var(--text-secondary)]">
          <summary className="cursor-pointer hover:text-[var(--text)]">Attach optional Python code snippet</summary>
          <textarea
            value={codeCtx}
            onChange={(e) => setCodeCtx(e.target.value)}
            rows={4}
            placeholder="Paste code you'd like explained or debugged..."
            className="font-code mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs text-[var(--text)]"
          />
        </details>
      </Card>
    </div>
  );
}
