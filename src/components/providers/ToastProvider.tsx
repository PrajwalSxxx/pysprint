"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

interface ToastItem {
  id: number;
  title: string;
  description?: string;
  variant: "success" | "error" | "info";
}

const ToastContext = createContext<{
  toast: (title: string, opts?: { description?: string; variant?: "success" | "error" | "info" }) => void;
}>({
  toast: () => {},
});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const toast = useCallback(
    (title: string, opts?: { description?: string; variant?: "success" | "error" | "info" }) => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setItems((prev) => [...prev, { id, title, description: opts?.description, variant: opts?.variant || "info" }]);
      setTimeout(() => {
        setItems((prev) => prev.filter((x) => x.id !== id));
      }, 3600);
    },
    []
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed right-4 bottom-4 z-[60] flex max-w-sm flex-col gap-2 no-print">
        {items.map((t) => (
          <div
            key={t.id}
            className="surface-card flex items-start gap-3 p-3.5 shadow-lg animate-in fade-in slide-in-from-bottom-2"
          >
            {t.variant === "success" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]" />
            ) : t.variant === "error" ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--error)]" />
            ) : (
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
            )}
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium text-[var(--text)]">{t.title}</div>
              {t.description && (
                <div className="mt-0.5 text-xs text-[var(--text-secondary)]">{t.description}</div>
              )}
            </div>
            <button
              onClick={() => setItems((prev) => prev.filter((x) => x.id !== t.id))}
              className="text-[var(--text-secondary)] hover:text-[var(--text)]"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
