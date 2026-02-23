"use client";

import type { ToolCallEvent } from "@/types/events";
import { cn } from "@/lib/utils";
import { Terminal, MousePointer } from "lucide-react";

type EventListProps = {
  events: ToolCallEvent[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

function eventLabel(e: ToolCallEvent): string {
  if (e.payload.tool === "computer") {
    return e.payload.payload.action;
  }
  const cmd = e.payload.payload.command;
  return cmd.length > 24 ? cmd.slice(0, 24) + "…" : cmd;
}

export function EventList({ events, selectedId, onSelect }: EventListProps) {
  if (events.length === 0) {
    return (
      <div className="p-3 text-muted-foreground text-sm">No events yet</div>
    );
  }
  return (
    <ul className="flex flex-col">
      {[...events].reverse().map((e) => {
        const isSelected = e.id === selectedId;
        const Icon = e.payload.tool === "computer" ? MousePointer : Terminal;
        return (
          <li key={e.id}>
            <button
              type="button"
              onClick={() => onSelect(e.id)}
              className={cn(
                "w-full flex items-center gap-2 px-3 py-2 text-left text-sm border-b border-border last:border-b-0",
                "hover:bg-muted/50",
                isSelected && "bg-muted"
              )}
            >
              <Icon className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="truncate font-mono">{eventLabel(e)}</span>
              <span
                className={cn(
                  "shrink-0 text-xs",
                  e.status === "done" && "text-green-600 dark:text-green-400",
                  e.status === "error" && "text-destructive",
                  (e.status === "pending" || e.status === "running") &&
                    "text-amber-600 dark:text-amber-400"
                )}
              >
                {e.status}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
