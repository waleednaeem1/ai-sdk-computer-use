"use client";

import type { Message } from "ai";
import { AnimatePresence, motion } from "motion/react";
import { memo } from "react";
import equal from "fast-deep-equal";
import { Streamdown } from "streamdown";

import { ABORTED, cn } from "@/lib/utils";

type PartLike =
  | { type: "text"; text: string }
  | { type: "tool-invocation"; toolInvocation: Record<string, unknown> };

/** SDK 3 Message has content + toolInvocations; normalize to a parts-like array for rendering */
function messageParts(msg: Message): PartLike[] {
  const m = msg as unknown as { parts?: PartLike[] };
  if (Array.isArray(m.parts)) return m.parts;
  const parts: Array<
    | { type: "text"; text: string }
    | { type: "tool-invocation"; toolInvocation: Record<string, unknown> }
  > = [];
  if (typeof msg.content === "string" && msg.content) {
    parts.push({ type: "text", text: msg.content });
  }
  for (const inv of msg.toolInvocations ?? []) {
    const ti = inv as unknown as Record<string, unknown>;
    parts.push({
      type: "tool-invocation",
      toolInvocation: {
        ...ti,
        toolCallId: ti.toolCallId ?? "",
        args: "args" in ti ? ti.args : {},
        result: "result" in ti ? ti.result : undefined,
      },
    });
  }
  return parts;
}
import {
  Camera,
  CheckCircle,
  CircleSlash,
  Clock,
  Keyboard,
  KeyRound,
  Loader2,
  MousePointer,
  MousePointerClick,
  ScrollText,
  StopCircle,
} from "lucide-react";

const PurePreviewMessage = ({
  message,
  isLatestMessage,
  status,
}: {
  message: Message;
  isLoading: boolean;
  status: "error" | "submitted" | "streaming" | "ready";
  isLatestMessage: boolean;
}) => {
  return (
    <AnimatePresence key={message.id}>
      <motion.div
        className="w-full mx-auto px-4 group/message"
        initial={{ y: 5, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        key={`message-${message.id}`}
        data-role={message.role}
      >
        <div
          className={cn(
            "flex gap-4 w-full group-data-[role=user]/message:ml-auto group-data-[role=user]/message:max-w-2xl",
            "group-data-[role=user]/message:w-fit",
          )}
        >
          {/* {message.role === "assistant" && (
            <div className="size-8 flex items-center rounded-full justify-center ring-1 shrink-0 ring-border bg-background">
              <div className="translate-y-px">
                <SparklesIcon size={14} />
              </div>
            </div>
          )} */}

          <div className="flex flex-col w-full">
            {messageParts(message).map((part, i) => {
              switch (part.type) {
                case "text":
                  return (
                    <motion.div
                      initial={{ y: 5, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      key={`message-${message.id}-part-${i}`}
                      className="flex flex-row gap-2 items-start w-full pb-4"
                    >
                      <div
                        className={cn("flex flex-col gap-4", {
                          "bg-secondary text-secondary-foreground px-3 py-2 rounded-xl":
                            message.role === "user",
                        })}
                      >
                        <Streamdown>{part.text}</Streamdown>
                      </div>
                    </motion.div>
                  );
                case "tool-invocation": {
                  const inv = part.toolInvocation as {
                    toolName: string;
                    toolCallId: string;
                    state: string;
                    args: Record<string, unknown>;
                    result?: { type?: string; data?: string } | string;
                  };
                  const { toolName, toolCallId, state, args } = inv;

                  if (toolName === "computer") {
                    const cargs = args as {
                      action?: string;
                      coordinate?: { x: number; y: number };
                      start_coordinate?: { x: number; y: number };
                      text?: string;
                      duration?: number;
                      scroll_amount?: number;
                      scroll_direction?: string;
                    };
                    const {
                      action,
                      coordinate,
                      start_coordinate,
                      text,
                      duration,
                      scroll_amount,
                      scroll_direction,
                    } = cargs;
                    const coordStr = (c: { x: number; y: number }) => `(${c.x}, ${c.y})`;
                    let actionLabel = "";
                    let actionDetail = "";
                    let ActionIcon = null;

                    switch (action) {
                      case "screenshot":
                        actionLabel = "Taking screenshot";
                        ActionIcon = Camera;
                        break;
                      case "left_click":
                        actionLabel = "Left clicking";
                        actionDetail = coordinate ? `at ${coordStr(coordinate)}` : "";
                        ActionIcon = MousePointer;
                        break;
                      case "right_click":
                        actionLabel = "Right clicking";
                        actionDetail = coordinate ? `at ${coordStr(coordinate)}` : "";
                        ActionIcon = MousePointerClick;
                        break;
                      case "double_click":
                        actionLabel = "Double clicking";
                        actionDetail = coordinate ? `at ${coordStr(coordinate)}` : "";
                        ActionIcon = MousePointerClick;
                        break;
                      case "mouse_move":
                        actionLabel = "Moving mouse";
                        actionDetail = coordinate ? `to ${coordStr(coordinate)}` : "";
                        ActionIcon = MousePointer;
                        break;
                      case "type":
                        actionLabel = "Typing";
                        actionDetail = text ? `"${text}"` : "";
                        ActionIcon = Keyboard;
                        break;
                      case "key":
                        actionLabel = "Pressing key";
                        actionDetail = text ? `"${text}"` : "";
                        ActionIcon = KeyRound;
                        break;
                      case "wait":
                        actionLabel = "Waiting";
                        actionDetail = duration ? `${duration} seconds` : "";
                        ActionIcon = Clock;
                        break;
                      case "scroll":
                        actionLabel = "Scrolling";
                        actionDetail =
                          scroll_direction && scroll_amount
                            ? `${scroll_direction} by ${scroll_amount}`
                            : "";
                        ActionIcon = ScrollText;
                        break;
                      case "left_click_drag":
                        actionLabel = "Drag";
                        actionDetail =
                          start_coordinate && coordinate
                            ? `from ${coordStr(start_coordinate)} to ${coordStr(coordinate)}`
                            : "";
                        ActionIcon = MousePointer;
                        break;
                      default:
                        actionLabel = action ?? "unknown";
                        ActionIcon = MousePointer;
                        break;
                    }

                    return (
                      <motion.div
                        initial={{ y: 5, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        key={`message-${message.id}-part-${i}`}
                        className="flex flex-col gap-2 p-2 mb-3 text-sm bg-zinc-50 dark:bg-zinc-900 rounded-md border border-zinc-200 dark:border-zinc-800"
                      >
                        <div className="flex-1 flex items-center justify-center">
                          <div className="flex items-center justify-center w-8 h-8 bg-zinc-50 dark:bg-zinc-800 rounded-full">
                            {ActionIcon && <ActionIcon className="w-4 h-4" />}
                          </div>
                          <div className="flex-1">
                            <div className="font-medium font-mono flex items-baseline gap-2">
                              {actionLabel}
                              {actionDetail && (
                                <span className="text-xs text-zinc-500 dark:text-zinc-400 font-normal">
                                  {actionDetail}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="w-5 h-5 flex items-center justify-center">
                            {(() => {
                              const isDone =
                                state === "result" ||
                                (isLatestMessage && status === "ready");
                              if (isDone) {
                                return inv.result === ABORTED ? (
                                  <CircleSlash
                                    size={14}
                                    className="text-amber-600"
                                  />
                                ) : (
                                  <CheckCircle
                                    size={14}
                                    className="text-green-600"
                                  />
                                );
                              }
                              if (state === "call") {
                                return isLatestMessage && status !== "ready" ? (
                                  <Loader2 className="animate-spin h-4 w-4 text-zinc-500" />
                                ) : (
                                  <StopCircle className="h-4 w-4 text-red-500" />
                                );
                              }
                              return null;
                            })()}
                          </div>
                        </div>
                        {(state === "result" ||
                          (isLatestMessage && status === "ready")) ? (
                          typeof inv.result === "object" &&
                          inv.result?.type === "image" && (
                            <div className="p-2">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={`data:image/png;base64,${(inv.result as { data?: string }).data}`}
                                alt="Generated Image"
                                className="w-full aspect-[1024/768] rounded-sm"
                              />
                            </div>
                          )
                        ) : action === "screenshot" ? (
                          <div className="w-full aspect-[1024/768] rounded-sm bg-zinc-200 dark:bg-zinc-800 animate-pulse"></div>
                        ) : null}
                      </motion.div>
                    );
                  }
                  if (toolName === "bash") {
                    const command = typeof args.command === "string" ? args.command : "";
                    // Done when we have a result, or when stream finished (avoid indefinite spinner)
                    const hasResult =
                      state === "result" ||
                      inv.result !== undefined ||
                      (isLatestMessage && status === "ready");
                    const resultText =
                      typeof inv.result === "string"
                        ? inv.result
                        : inv.result != null && typeof inv.result === "object" && "text" in inv.result
                          ? String((inv.result as { text?: string }).text ?? "")
                          : "";

                    return (
                      <motion.div
                        initial={{ y: 5, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        key={`message-${message.id}-part-${i}`}
                        className="flex items-center gap-2 p-2 mb-3 text-sm bg-zinc-50 dark:bg-zinc-900 rounded-md border border-zinc-200 dark:border-zinc-800"
                      >
                        <div className="flex items-center justify-center w-8 h-8 bg-zinc-50 dark:bg-zinc-800 rounded-full">
                          <ScrollText className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium flex items-baseline gap-2">
                            {hasResult ? "Command completed" : "Running command"}
                            <span className="text-xs text-zinc-500 dark:text-zinc-400 font-normal truncate">
                              {hasResult && resultText
                                ? resultText.slice(0, 60) + (resultText.length > 60 ? "…" : "")
                                : `${String(command).slice(0, 40)}...`}
                            </span>
                          </div>
                        </div>
                        <div className="w-5 h-5 flex items-center justify-center shrink-0">
                          {hasResult ? (
                            <CheckCircle size={14} className="text-green-600" />
                          ) : isLatestMessage && status !== "ready" ? (
                            <Loader2 className="animate-spin h-4 w-4 text-zinc-500" />
                          ) : (
                            <StopCircle className="h-4 w-4 text-red-500" />
                          )}
                        </div>
                      </motion.div>
                    );
                  }
                  return (
                    <div key={toolCallId}>
                      <h3>
                        {toolName}: {state}
                      </h3>
                      <pre>{JSON.stringify(args, null, 2)}</pre>
                    </div>
                  );
                }

                default:
                  return null;
              }
            })}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export const PreviewMessage = memo(
  PurePreviewMessage,
  (prevProps, nextProps) => {
    if (prevProps.status !== nextProps.status) return false;
    if (prevProps.message.annotations !== nextProps.message.annotations)
      return false;
    // if (prevProps.message.content !== nextProps.message.content) return false;
    if (!equal(messageParts(prevProps.message), messageParts(nextProps.message)))
      return false;

    return true;
  },
);
