import type { Message } from "ai";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const ABORTED = "User aborted";

const REDACTED_IMAGE = {
  type: "text" as const,
  text: "Image redacted to save input tokens",
};

export const prunedMessages = (messages: Message[]): Message[] => {
  if (messages.at(-1)?.role === "assistant") {
    return messages;
  }

  return messages.map((message) => {
    if (!message.toolInvocations?.length) return message;
    const toolInvocations = message.toolInvocations.map((inv) => {
      if (inv.state !== "result") return inv;
      const result = inv.result as { type?: string; data?: string } | undefined;
      if (
        inv.toolName === "computer" &&
        result?.type === "image" &&
        result?.data
      ) {
        return { ...inv, result: REDACTED_IMAGE };
      }
      return inv;
    });
    return { ...message, toolInvocations };
  });
};
