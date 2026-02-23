export type ToolCallStatus = "pending" | "running" | "done" | "error";

export type ComputerAction =
  | "screenshot"
  | "wait"
  | "left_click"
  | "double_click"
  | "right_click"
  | "mouse_move"
  | "type"
  | "key"
  | "scroll"
  | "left_click_drag";

export type Coordinate = { x: number; y: number };

export type ComputerPayload = {
  action: ComputerAction;
  coordinate?: Coordinate;
  start_coordinate?: Coordinate;
  text?: string;
  duration?: number;
  scroll_amount?: number;
  scroll_direction?: string;
};

export type BashPayload = {
  command: string;
};

export type ToolCallPayload =
  | { tool: "computer"; payload: ComputerPayload }
  | { tool: "bash"; payload: BashPayload };

export type ToolCallEvent = {
  id: string;
  timestamp: number;
  type: "tool_call";
  payload: ToolCallPayload;
  status: ToolCallStatus;
  durationMs: number | null;
  result?: unknown;
};

export type AgentStatus = "idle" | "thinking" | "streaming" | "error";

export function isComputerPayload(
  p: ToolCallPayload
): p is { tool: "computer"; payload: ComputerPayload } {
  return p.tool === "computer";
}

export function isBashPayload(
  p: ToolCallPayload
): p is { tool: "bash"; payload: BashPayload } {
  return p.tool === "bash";
}
