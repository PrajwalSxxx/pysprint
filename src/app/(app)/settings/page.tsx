"use client";

import React, { useState } from "react";
import { Save, Sun, Moon } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
import { AVATAR_COLORS } from "@/lib/utils";
import { Button, Card, Input } from "@/components/ui/primitives";
import { useToast } from "@/components/providers/ToastProvider";

export default function SettingsPage() {
  const { user, setUser } = useAuth();
  const { theme, setTheme, reducedMotion, setReducedMotion } = useTheme();
  const { toast } = useToast();

  const [displayName, setDisplayName] = useState(user?.displayName || "");
  const [avatarColor, setAvatarColor] = useState(user?.avatarColor || AVATAR_COLORS[0]);
  const [dailyHours, setDailyHours] = useState(user?.dailyStudyHours || 4);
  const [saving, setSaving] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName, avatarColor, dailyStudyHours: dailyHours }),
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        toast("Settings saved!", { variant: "success" });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-semibold">Settings</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Personalise your profile, study target, theme, and accessibility preferences.
        </p>
      </div>

      <Card>
        <form onSubmit={save} className="space-y-4">
          <h2 className="text-base font-semibold">Profile</h2>
          <div>
            <label className="mb-1.5 block text-xs font-medium">Display Name</label>
            <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} required minLength={2} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium">Avatar Colour</label>
            <div className="flex gap-2">
              {AVATAR_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setAvatarColor(c)}
                  className={`h-8 w-8 rounded-full cursor-pointer ${avatarColor === c ? "ring-2 ring-[var(--text)] ring-offset-2" : ""}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium">Daily Study Target (hours)</label>
            <select
              value={dailyHours}
              onChange={(e) => setDailyHours(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-sm"
            >
              {[1, 2, 3, 4, 5].map((h) => (
                <option key={h} value={h}>{h === 5 ? "5+ hours" : `${h} hour${h > 1 ? "s" : ""}`}</option>
              ))}
            </select>
          </div>
          <Button type="submit" loading={saving}>
            <Save className="h-4 w-4" /> Save Profile
          </Button>
        </form>
      </Card>

      <Card className="space-y-4">
        <h2 className="text-base font-semibold">Appearance &amp; Accessibility</h2>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-medium">Colour Theme</div>
            <div className="text-xs text-[var(--text-secondary)]">Switch between crisp Light mode and Slate Dark mode.</div>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant={theme === "light" ? "primary" : "outline"} onClick={() => setTheme("light")}>
              <Sun className="h-3.5 w-3.5" /> Light
            </Button>
            <Button size="sm" variant={theme === "dark" ? "primary" : "outline"} onClick={() => setTheme("dark")}>
              <Moon className="h-3.5 w-3.5" /> Dark
            </Button>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-[var(--border)] pt-4">
          <div>
            <div className="text-sm font-medium">Reduced Motion</div>
            <div className="text-xs text-[var(--text-secondary)]">Minimize transitions and animations throughout the workspace.</div>
          </div>
          <button
            onClick={() => setReducedMotion(!reducedMotion)}
            className={`h-6 w-11 rounded-full transition-colors cursor-pointer ${reducedMotion ? "bg-[var(--primary)]" : "bg-[var(--border-strong)]"}`}
            aria-label="Toggle reduced motion"
          >
            <span className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${reducedMotion ? "translate-x-5.5" : "translate-x-0.5"}`} />
          </button>
        </div>
      </Card>
    </div>
  );
}
