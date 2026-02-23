"use client";

import { Button } from "@/components/ui/button";
import type { SessionMeta } from "@/lib/sessions/storage";
import { Plus, Trash2, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

type SessionListProps = {
  sessions: SessionMeta[];
  currentId: string | null;
  onSwitch: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
};

function formatTime(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const sameDay =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();
  return sameDay
    ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString([], { month: "short", day: "numeric" });
}

export function SessionList({
  sessions,
  currentId,
  onSwitch,
  onCreate,
  onDelete,
}: SessionListProps) {
  return (
    <div className="flex flex-col h-full min-w-0">
      <div className="flex items-center justify-between gap-2 px-2 py-1.5 border-b border-border shrink-0">
        <span className="text-xs font-medium text-muted-foreground truncate">
          Sessions
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="size-7"
          onClick={onCreate}
          title="New session"
        >
          <Plus className="size-3.5" />
        </Button>
      </div>
      <ul className="flex-1 overflow-y-auto min-h-0 py-1">
        {sessions.map((s) => (
          <li key={s.id} className="group flex items-center gap-1 px-2 py-1">
            <button
              type="button"
              onClick={() => onSwitch(s.id)}
              className={cn(
                "flex-1 min-w-0 flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm truncate",
                "hover:bg-muted",
                currentId === s.id && "bg-muted font-medium"
              )}
            >
              <MessageSquare className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="truncate">{s.title}</span>
              <span className="shrink-0 text-xs text-muted-foreground ml-auto">
                {formatTime(s.createdAt)}
              </span>
            </button>
            <Button
              variant="ghost"
              size="icon"
              className="size-7 opacity-0 group-hover:opacity-100 shrink-0"
              onClick={() => onDelete(s.id)}
              title="Delete session"
            >
              <Trash2 className="size-3.5" />
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
