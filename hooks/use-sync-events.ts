"use client";

import { useEffect, useRef } from "react";
import type { Message } from "ai";
import type { ToolCallPayload, ComputerAction, Coordinate } from "@/types/events";
import { appendEvent, updateEventStatus, getEvent } from "@/lib/events/store";

const COMPUTER_ACTIONS: ComputerAction[] = [
  "screenshot", "wait", "left_click", "double_click", "right_click",
  "mouse_move", "type", "key", "scroll", "left_click_drag",
];

function toPayload(
  toolName: string,
  args: Record<string, unknown>
): ToolCallPayload | null {
  if (toolName === "computer") {
    const action = args.action as string;
    if (!COMPUTER_ACTIONS.includes(action as ComputerAction)) return null;
    return {
      tool: "computer",
      payload: {
        action: action as ComputerAction,
        coordinate: args.coordinate as Coordinate | undefined,
        start_coordinate: args.start_coordinate as Coordinate | undefined,
        text: typeof args.text === "string" ? args.text : undefined,
        duration: typeof args.duration === "number" ? args.duration : undefined,
        scroll_amount: typeof args.scroll_amount === "number" ? args.scroll_amount : undefined,
        scroll_direction: typeof args.scroll_direction === "string" ? args.scroll_direction : undefined,
      },
    };
  }
  if (toolName === "bash") {
    const command = args.command;
    return {
      tool: "bash",
      payload: { command: typeof command === "string" ? command : "" },
    };
  }
  return null;
}

export function useSyncEvents(messages: Message[]) {
  const appended = useRef<Set<string>>(new Set());

  useEffect(() => {
    for (const msg of messages) {
      const invocations = msg.toolInvocations ?? [];
      for (const inv of invocations) {
        const toolCallId = "toolCallId" in inv ? inv.toolCallId : "";
        const toolName = inv.toolName;
        const state = inv.state;
        const args = "args" in inv ? (inv.args as Record<string, unknown>) : {};
        const payload = toPayload(toolName, args);
        if (!payload) continue;

        if (state === "call" && !appended.current.has(toolCallId)) {
          appended.current.add(toolCallId);
          appendEvent(toolCallId, payload, "running");
        }
        if (state === "result") {
          const result = "result" in inv ? inv.result : undefined;
          const existing = getEvent(toolCallId);
          const durationMs =
            existing != null ? Date.now() - existing.timestamp : null;
          updateEventStatus(toolCallId, "done", durationMs, result);
        }
      }
    }
  }, [messages]);
}
