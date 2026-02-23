"use client";

import { useSyncExternalStore } from "react";
import {
  getEvents,
  subscribe,
  appendEvent,
  updateEventStatus,
  clearEvents,
} from "@/lib/events/store";
import {
  eventCountsByType,
  hasPendingOrRunning,
  lastEventStatus,
} from "@/lib/events/derive";
import type { ToolCallPayload, ToolCallStatus } from "@/types/events";
import type { CountByAction } from "@/lib/events/derive";

function selectEvents() {
  return getEvents();
}

function selectCounts(events: ReturnType<typeof getEvents>): CountByAction {
  return eventCountsByType(events);
}

function selectAgentStatus(events: ReturnType<typeof getEvents>) {
  return lastEventStatus(events);
}

export function useEventStore() {
  const events = useSyncExternalStore(subscribe, selectEvents, selectEvents);
  const countsByType = selectCounts(events);
  const agentStatus = selectAgentStatus(events);
  const hasActive = hasPendingOrRunning(events);

  return {
    events,
    countsByType,
    agentStatus,
    hasActive,
    appendEvent: (
      id: string,
      payload: ToolCallPayload,
      status?: ToolCallStatus,
      durationMs?: number | null,
      result?: unknown
    ) => appendEvent(id, payload, status ?? "pending", durationMs ?? null, result),
    updateEventStatus: (
      id: string,
      status: ToolCallStatus,
      durationMs?: number | null,
      result?: unknown
    ) => updateEventStatus(id, status, durationMs, result),
    clearEvents,
  };
}
