"use client";

import React, { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { useTheme } from "@/components/providers/ThemeProvider";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#0F172A]/5 text-xs text-[var(--text-secondary)]">
      Loading Python editor...
    </div>
  ),
});

interface PythonEditorProps {
  value: string;
  onChange: (v: string) => void;
  height?: string | number;
  readOnly?: boolean;
  highlightLine?: number | null;
  onRun?: () => void;
  onSave?: () => void;
  className?: string;
}

export function PythonEditor({
  value,
  onChange,
  height = "360px",
  readOnly = false,
  highlightLine = null,
  onRun,
  onSave,
  className = "",
}: PythonEditorProps) {
  const { theme } = useTheme();
  const editorRef = useRef<{
    deltaDecorations: (old: string[], next: unknown[]) => string[];
    revealLineInCenter: (line: number) => void;
    addCommand: (keybinding: number, handler: () => void) => void;
  } | null>(null);
  const monacoRef = useRef<{
    KeyMod: { CtrlCmd: number };
    KeyCode: { Enter: number; KeyS: number };
    Range: new (a: number, b: number, c: number, d: number) => unknown;
  } | null>(null);
  const decorationsRef = useRef<string[]>([]);

  useEffect(() => {
    const ed = editorRef.current;
    const mn = monacoRef.current;
    if (!ed || !mn) return;
    if (highlightLine && highlightLine > 0) {
      decorationsRef.current = ed.deltaDecorations(decorationsRef.current, [
        {
          range: new mn.Range(highlightLine, 1, highlightLine, 1),
          options: {
            isWholeLine: true,
            className: "pysprint-exec-line",
            glyphMarginClassName: "pysprint-exec-glyph",
          },
        },
      ]);
      ed.revealLineInCenter(highlightLine);
    } else {
      decorationsRef.current = ed.deltaDecorations(decorationsRef.current, []);
    }
  }, [highlightLine]);

  return (
    <div
      className={`overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)] ${className}`}
      style={{ height }}
    >
      <style>{`
        .pysprint-exec-line {
          background: rgba(37, 99, 235, 0.16) !important;
          border-left: 3px solid #2563EB;
        }
        html.dark .pysprint-exec-line {
          background: rgba(96, 165, 250, 0.18) !important;
          border-left: 3px solid #60A5FA;
        }
      `}</style>
      <MonacoEditor
        height="100%"
        language="python"
        theme={theme === "dark" ? "vs-dark" : "light"}
        value={value}
        onChange={(v) => onChange(v ?? "")}
        onMount={(editor, monaco) => {
          editorRef.current = editor as unknown as typeof editorRef.current;
          monacoRef.current = monaco as unknown as typeof monacoRef.current;
          if (onRun) {
            editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
              onRun();
            });
          }
          if (onSave) {
            editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
              onSave();
            });
          }
        }}
        options={{
          readOnly,
          fontSize: 13.5,
          fontFamily: "'JetBrains Mono', ui-monospace, monospace",
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          automaticLayout: true,
          lineNumbers: "on",
          tabSize: 4,
          insertSpaces: true,
          wordWrap: "on",
          padding: { top: 12, bottom: 12 },
          renderLineHighlight: "line",
          smoothScrolling: true,
        }}
      />
    </div>
  );
}
