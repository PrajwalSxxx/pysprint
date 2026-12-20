import { Github } from "lucide-react";

export function CreatorLink({ placement, collapsed = false }: {
  placement: "header" | "sidebar";
  collapsed?: boolean;
}) {
  const header = placement === "header";
  return (
    <a
      href="https://github.com/PrajwalSxxx"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="PySprint by @PrajwalSxxx on GitHub (opens in a new tab)"
      title="PySprint by @PrajwalSxxx on GitHub"
      className={header
        ? "icon-btn border border-[var(--border)] min-[1350px]:px-3"
        : "mb-2 flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] py-2 text-xs hover:bg-[var(--card-hover)]"}
    >
      <Github size={16} aria-hidden="true" />
      {!collapsed && (
        <span className={header ? "hidden min-[1350px]:inline" : undefined}>
          By <strong>@PrajwalSxxx</strong>
        </span>
      )}
    </a>
  );
}
