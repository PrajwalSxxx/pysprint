"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Users, Plus, Copy, Send, Swords, UserPlus, Flame } from "lucide-react";
import { ALL_PROBLEMS } from "@/lib/curriculum";
import { Badge, Button, Card, EmptyState, Input } from "@/components/ui/primitives";
import { useToast } from "@/components/providers/ToastProvider";
import { getRelativeTime } from "@/lib/utils";

interface GroupSummary {
  id: string;
  name: string;
  description: string;
  invite_code: string;
  member_count: number;
  role: string;
}

interface GroupDetail {
  group: GroupSummary & { daily_target_problems: number };
  members: Array<{
    id: string;
    display_name: string;
    avatar: string;
    avatar_color: string;
    xp: number;
    streak_days: number;
    problems_solved: number;
    lessons_completed: number;
  }>;
  messages: Array<{
    id: string;
    content: string;
    created_at: string;
    display_name: string;
    avatar: string;
    avatar_color: string;
  }>;
  challenges: Array<{
    id: string;
    title: string;
    problem_slug: string;
    creator_name: string;
    solved_count: number;
    created_at: string;
  }>;
}

export default function StudyGroupsPage() {
  const { toast } = useToast();
  const [groups, setGroups] = useState<GroupSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<GroupDetail | null>(null);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [msgText, setMsgText] = useState("");
  const [challengeSlug, setChallengeSlug] = useState(ALL_PROBLEMS[0].slug);

  const loadGroups = useCallback(async () => {
    const res = await fetch("/api/groups", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setGroups(data.groups || []);
      if (!selectedId && data.groups?.length) {
        setSelectedId(data.groups[0].id);
      }
    }
  }, [selectedId]);

  const loadDetail = useCallback(async (id: string) => {
    const res = await fetch(`/api/groups/${id}`, { cache: "no-store" });
    if (res.ok) {
      setDetail(await res.json());
    }
  }, []);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  // Realtime polling for active group updates
  useEffect(() => {
    if (!selectedId) return;
    loadDetail(selectedId);
    const t = setInterval(() => loadDetail(selectedId), 5000);
    return () => clearInterval(t);
  }, [selectedId, loadDetail]);

  const createGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName, description: newDesc }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || "Could not create group", { variant: "error" });
      return;
    }
    setNewName("");
    setNewDesc("");
    toast(`Created "${data.group.name}" — Invite Code: ${data.group.invite_code}`, { variant: "success" });
    await loadGroups();
    setSelectedId(data.group.id);
  };

  const joinGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/groups/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inviteCode: joinCode }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || "Could not join group", { variant: "error" });
      return;
    }
    setJoinCode("");
    toast(`Joined "${data.group.name}"!`, { variant: "success" });
    await loadGroups();
    setSelectedId(data.group.id);
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || !msgText.trim()) return;
    const res = await fetch(`/api/groups/${selectedId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: msgText }),
    });
    if (res.ok) {
      setMsgText("");
      loadDetail(selectedId);
    }
  };

  const postChallenge = async () => {
    if (!selectedId) return;
    const prob = ALL_PROBLEMS.find((p) => p.slug === challengeSlug);
    const res = await fetch(`/api/groups/${selectedId}/challenges`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ problemSlug: challengeSlug, title: `Challenge: ${prob?.title || challengeSlug}` }),
    });
    if (res.ok) {
      toast("Friend challenge posted!", { variant: "success" });
      loadDetail(selectedId);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-semibold">Private Study Groups</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Learn with friends, share an invite code, challenge each other on coding problems, and track real progress together.
        </p>
      </div>

      {/* Create & Join Forms */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="mb-3 flex items-center gap-1.5 text-sm font-semibold">
            <Plus className="h-4 w-4 text-[var(--primary)]" /> Create a Study Group
          </h2>
          <form onSubmit={createGroup} className="space-y-2.5">
            <Input
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g., Hostel Room 302 Python Squad"
            />
            <Input
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Short goal (optional)"
            />
            <Button size="sm" type="submit">Create Group</Button>
          </form>
        </Card>

        <Card>
          <h2 className="mb-3 flex items-center gap-1.5 text-sm font-semibold">
            <UserPlus className="h-4 w-4 text-[var(--primary)]" /> Join with Invite Code
          </h2>
          <form onSubmit={joinGroup} className="space-y-2.5">
            <Input
              required
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="Enter invite code (e.g., PY-AB12CD)"
              className="font-code uppercase"
            />
            <Button size="sm" variant="secondary" type="submit">Join Group</Button>
          </form>
        </Card>
      </div>

      {groups.length === 0 ? (
        <EmptyState
          icon={<Users className="h-5 w-5" />}
          title="No study groups yet"
          description="Create your first private group above or enter a friend's invite code to get started."
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Group Sidebar */}
          <div className="lg:col-span-3 space-y-2">
            {groups.map((g) => (
              <button
                key={g.id}
                onClick={() => setSelectedId(g.id)}
                className={`w-full rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                  selectedId === g.id
                    ? "border-[var(--primary)] bg-[var(--soft-bg)]"
                    : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="text-sm font-semibold truncate">{g.name}</div>
                <div className="mt-1 flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                  <span>{g.member_count} member(s)</span>
                  <span className="font-code text-[var(--primary)]">{g.invite_code}</span>
                </div>
              </button>
            ))}
          </div>

          {/* Active Group Workspace */}
          {detail && (
            <div className="lg:col-span-9 space-y-4">
              <Card className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">{detail.group.name}</h2>
                  <p className="text-xs text-[var(--text-secondary)]">{detail.group.description || "Collaborative Python sprint group"}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/learn/variables/1?group=${detail.group.id}`}>
                    <Button size="sm">Live Visual Room (Follow Presenter)</Button>
                  </Link>
                  <Badge variant="blue" className="font-code text-xs px-3 py-1">
                    {detail.group.invite_code}
                  </Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard?.writeText(detail.group.invite_code);
                      toast("Invite code copied!", { variant: "success" });
                    }}
                  >
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </Button>
                </div>
              </Card>

              <div className="grid gap-4 lg:grid-cols-2">
                {/* Members & Progress */}
                <Card>
                  <h3 className="mb-3 text-sm font-semibold">Members &amp; Live Progress</h3>
                  <div className="space-y-2.5">
                    {detail.members.map((m, i) => (
                      <div key={m.id} className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-[11px] font-bold text-[var(--text-secondary)]">#{i + 1}</span>
                          <div
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                            style={{ backgroundColor: m.avatar_color }}
                          >
                            {m.avatar}
                          </div>
                          <div className="min-w-0">
                            <div className="truncate font-semibold">{m.display_name}</div>
                            <div className="text-[10px] text-[var(--text-secondary)]">
                              {m.lessons_completed} lessons · {m.problems_solved} solved
                            </div>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-bold text-[var(--primary)]">{m.xp} XP</div>
                          <div className="flex items-center justify-end gap-0.5 text-[10px] text-[var(--warning)]">
                            <Flame className="h-3 w-3" /> {m.streak_days}d
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Friend Challenges */}
                <Card className="space-y-3">
                  <h3 className="flex items-center gap-1.5 text-sm font-semibold">
                    <Swords className="h-4 w-4 text-[var(--primary)]" /> Friend Challenges
                  </h3>
                  <div className="flex gap-2">
                    <select
                      value={challengeSlug}
                      onChange={(e) => setChallengeSlug(e.target.value)}
                      className="h-9 flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-2.5 text-xs"
                    >
                      {ALL_PROBLEMS.slice(0, 60).map((p) => (
                        <option key={p.slug} value={p.slug}>D{p.day}: {p.title}</option>
                      ))}
                    </select>
                    <Button size="sm" onClick={postChallenge}>Send</Button>
                  </div>
                  <div className="max-h-52 space-y-2 overflow-y-auto">
                    {detail.challenges.length === 0 ? (
                      <p className="text-xs text-[var(--text-secondary)]">No challenges posted yet. Send the first one!</p>
                    ) : (
                      detail.challenges.map((c) => (
                        <Link
                          key={c.id}
                          href={`/practice/${c.problem_slug}`}
                          className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs hover:border-[var(--primary)]"
                        >
                          <div className="min-w-0">
                            <div className="truncate font-semibold">{c.title}</div>
                            <div className="text-[10px] text-[var(--text-secondary)]">
                              by {c.creator_name} · {c.solved_count} solved
                            </div>
                          </div>
                          <Badge variant="blue">Solve</Badge>
                        </Link>
                      ))
                    )}
                  </div>
                </Card>
              </div>

              {/* Group Chat */}
              <Card>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Group Discussion</h3>
                  <span className="text-[10px] text-[var(--text-secondary)]">Updates live every 5s</span>
                </div>
                <div className="mb-3 max-h-60 space-y-2.5 overflow-y-auto rounded-xl bg-[var(--bg)] p-3 border border-[var(--border)]">
                  {detail.messages.length === 0 ? (
                    <p className="py-4 text-center text-xs text-[var(--text-secondary)]">
                      No messages yet. Say hello to your study group!
                    </p>
                  ) : (
                    detail.messages.map((m) => (
                      <div key={m.id} className="flex items-start gap-2.5 text-xs">
                        <div
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white"
                          style={{ backgroundColor: m.avatar_color }}
                        >
                          {m.avatar}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">{m.display_name}</span>
                            <span className="text-[10px] text-[var(--text-secondary)]">{getRelativeTime(m.created_at)}</span>
                          </div>
                          <p className="mt-0.5 text-[var(--text)]">{m.content}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <form onSubmit={sendMessage} className="flex gap-2">
                  <Input
                    value={msgText}
                    onChange={(e) => setMsgText(e.target.value)}
                    placeholder="Share a hint, ask a doubt, or celebrate a solve..."
                  />
                  <Button type="submit" size="md">
                    <Send className="h-4 w-4" />
                  </Button>
                </form>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
