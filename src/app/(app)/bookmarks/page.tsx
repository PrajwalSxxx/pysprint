"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Trash2, ArrowRight } from "lucide-react";
import { Badge, Card, EmptyState } from "@/components/ui/primitives";

interface BmRow {
  id: string;
  item_type: string;
  item_slug: string;
  title: string;
  subtitle: string;
}

export default function BookmarksPage() {
  const [items, setItems] = useState<BmRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/bookmarks")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setItems(d?.bookmarks || []))
      .finally(() => setLoading(false));
  }, []);

  const remove = async (b: BmRow) => {
    await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemType: b.item_type, itemSlug: b.item_slug, title: b.title }),
    });
    setItems((prev) => prev.filter((x) => x.id !== b.id));
  };

  const hrefFor = (b: BmRow) => {
    if (b.item_type === "lesson") return `/lessons/${b.item_slug}`;
    if (b.item_type === "problem") return `/practice/${b.item_slug}`;
    if (b.item_type === "debugging") return `/debugging/${b.item_slug}`;
    return "/interview";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-semibold">Bookmarks</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Quickly revisit tricky lessons, coding problems, and revision topics you saved.
        </p>
      </div>

      {loading ? (
        <div className="skeleton h-40 w-full" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Bookmark className="h-5 w-5" />}
          title="No bookmarks yet"
          description="Click the Bookmark button inside any lesson or coding problem to save it here for quick revision."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((b) => (
            <Card key={b.id} className="flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between">
                  <Badge variant="blue">{b.item_type}</Badge>
                  <button
                    onClick={() => remove(b)}
                    className="text-[var(--text-secondary)] hover:text-[var(--error)] cursor-pointer"
                    aria-label="Remove bookmark"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <h3 className="mt-2.5 text-sm font-semibold">{b.title}</h3>
                <p className="text-xs text-[var(--text-secondary)]">{b.subtitle}</p>
              </div>
              <Link href={hrefFor(b)} className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline">
                Open <ArrowRight className="h-3 w-3" />
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
