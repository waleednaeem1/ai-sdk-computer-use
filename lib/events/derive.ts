import type { ToolCallEvent } from "@/types/events";

export type CountByAction = Record<string, number>;

export function eventCountsByType(events: ToolCallEvent[]): CountByAction {
  const out: CountByAction = {};
  for (const e of events) {
    if (e.payload.tool === "computer") {
      const key = e.payload.payload.action;
      out[key] = (out[key] ?? 0) + 1;
    } else {
      const key = "bash";
      out[key] = (out[key] ?? 0) + 1;
    }
  }
  return out;
}

export function hasPendingOrRunning(events: ToolCallEvent[]): boolean {
  return events.some(
    (e) => e.status === "pending" || e.status === "running"
  );
}

export function lastEventStatus(
  events: ToolCallEvent[]
): "idle" | "thinking" | "streaming" | "error" {
  if (events.length === 0) return "idle";
  const hasActive = hasPendingOrRunning(events);
  if (hasActive) return "streaming";
  const last = events[events.length - 1];
  if (last?.status === "error") return "error";
  return "idle";
}
