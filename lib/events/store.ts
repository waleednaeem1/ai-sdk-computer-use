import type { ToolCallEvent, ToolCallPayload, ToolCallStatus } from "@/types/events";

type Listener = () => void;

let events: ToolCallEvent[] = [];
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((l) => l());
}

export function appendEvent(
  id: string,
  payload: ToolCallPayload,
  status: ToolCallStatus = "pending",
  durationMs: number | null = null,
  result?: unknown
): void {
  const event: ToolCallEvent = {
    id,
    timestamp: Date.now(),
    type: "tool_call",
    payload,
    status,
    durationMs,
    result,
  };
  events = [...events, event];
  emit();
}

export function updateEventStatus(
  id: string,
  status: ToolCallStatus,
  durationMs?: number | null,
  result?: unknown
): void {
  const idx = events.findIndex((e) => e.id === id);
  if (idx === -1) return;
  const next = [...events];
  const prev = next[idx];
  const resolvedDuration =
    durationMs ?? (status === "done" ? Date.now() - prev.timestamp : prev.durationMs);
  next[idx] = {
    ...prev,
    status,
    durationMs: resolvedDuration,
    result: result !== undefined ? result : prev.result,
  };
  events = next;
  emit();
}

export function getEvents(): ToolCallEvent[] {
  return events;
}

export function getEvent(id: string): ToolCallEvent | undefined {
  return events.find((e) => e.id === id);
}

export function clearEvents(): void {
  events = [];
  emit();
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
