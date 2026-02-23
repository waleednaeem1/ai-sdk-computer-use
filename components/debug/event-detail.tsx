"use client";

import type { ToolCallEvent } from "@/types/events";
import { cn } from "@/lib/utils";

type EventDetailProps = {
  event: ToolCallEvent | null;
};

function PayloadBlock({ label, value }: { label: string; value: unknown }) {
  return (
    <div className="space-y-1">
      <div className="text-xs font-medium text-muted-foreground">{label}</div>
      <pre className="text-xs font-mono bg-muted/50 rounded p-2 overflow-auto max-h-40">
        {JSON.stringify(value, null, 2)}
      </pre>
    </div>
  );
}

export function EventDetail({ event }: EventDetailProps) {
  if (!event) {
    return (
      <div className="p-4 text-muted-foreground text-sm">
        Select an event to view details
      </div>
    );
  }
  const payload =
    event.payload.tool === "computer"
      ? event.payload.payload
      : { command: event.payload.payload.command };
  return (
    <div className="p-4 space-y-4 border-l border-border">
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div>
          <span className="text-muted-foreground">ID </span>
          <span className="font-mono text-xs break-all">{event.id}</span>
        </div>
        <div>
          <span className="text-muted-foreground">Status </span>
          <span
            className={cn(
              event.status === "done" && "text-green-600 dark:text-green-400",
              event.status === "error" && "text-destructive",
              (event.status === "pending" || event.status === "running") &&
                "text-amber-600 dark:text-amber-400"
            )}
          >
            {event.status}
          </span>
        </div>
        <div>
          <span className="text-muted-foreground">Duration </span>
          <span>
            {event.durationMs != null ? `${event.durationMs}ms` : "—"}
          </span>
        </div>
        <div>
          <span className="text-muted-foreground">Time </span>
          <span>{new Date(event.timestamp).toLocaleTimeString()}</span>
        </div>
      </div>
      <PayloadBlock label="Payload" value={payload} />
      {event.result !== undefined && (
        <PayloadBlock label="Result" value={event.result} />
      )}
    </div>
  );
}
