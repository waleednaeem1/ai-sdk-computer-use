import { tool } from "ai";
import { z } from "zod";
import { getDesktop } from "./utils";

const wait = async (seconds: number) => {
  await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
};

export const resolution = { x: 1024, y: 768 };

const computerActionSchema = z.enum([
  "screenshot",
  "wait",
  "left_click",
  "double_click",
  "right_click",
  "mouse_move",
  "type",
  "key",
  "scroll",
  "left_click_drag",
]);

const coordinateSchema = z
  .object({ x: z.number(), y: z.number() })
  .describe("(x, y) pixel coordinates");

const computerParametersSchema = z.object({
  action: computerActionSchema.describe(
    "The action to perform: screenshot, wait, left_click, double_click, right_click, mouse_move, type, key, scroll, left_click_drag"
  ),
  coordinate: coordinateSchema
    .optional()
    .describe(
      "(x, y) pixel coordinates. Required for mouse_move, left_click, right_click, double_click, scroll."
    ),
  start_coordinate: coordinateSchema
    .optional()
    .describe(
      "Start (x, y) for left_click_drag. Required for left_click_drag."
    ),
  text: z
    .string()
    .optional()
    .describe("Text to type or key name. Required for type and key actions."),
  duration: z
    .number()
    .optional()
    .describe("Seconds to wait. Required for wait action."),
  scroll_amount: z.number().optional().describe("Required for scroll action."),
  scroll_direction: z
    .enum(["up", "down"])
    .optional()
    .describe("Required for scroll action."),
});

type ComputerResult =
  | { type: "image"; data: string }
  | { type: "text"; text: string };

export const computerTool = (sandboxId: string) =>
  tool({
    description:
      "Control the computer: take screenshots, move/click mouse, type, press keys, scroll, run waits. Use coordinate for (x, y) in pixels (e.g. 1024x768 display).",
    parameters: computerParametersSchema,
    execute: async ({
      action,
      coordinate,
      text,
      duration,
      scroll_amount,
      scroll_direction,
      start_coordinate,
    }) => {
      const desktop = await getDesktop(sandboxId);

      switch (action) {
        case "screenshot": {
          const image = await desktop.screenshot();
          const base64Data = Buffer.from(image).toString("base64");
          return { type: "image" as const, data: base64Data };
        }
        case "wait": {
          if (!duration) throw new Error("Duration required for wait action");
          const actualDuration = Math.min(duration, 2);
          await wait(actualDuration);
          return {
            type: "text" as const,
            text: `Waited for ${actualDuration} seconds`,
          };
        }
        case "left_click": {
          if (!coordinate)
            throw new Error("Coordinate required for left click action");
          const { x, y } = coordinate;
          await desktop.moveMouse(x, y);
          await desktop.leftClick();
          return { type: "text" as const, text: `Left clicked at ${x}, ${y}` };
        }
        case "double_click": {
          if (!coordinate)
            throw new Error("Coordinate required for double click action");
          const { x, y } = coordinate;
          await desktop.moveMouse(x, y);
          await desktop.doubleClick();
          return {
            type: "text" as const,
            text: `Double clicked at ${x}, ${y}`,
          };
        }
        case "right_click": {
          if (!coordinate)
            throw new Error("Coordinate required for right click action");
          const { x, y } = coordinate;
          await desktop.moveMouse(x, y);
          await desktop.rightClick();
          return { type: "text" as const, text: `Right clicked at ${x}, ${y}` };
        }
        case "mouse_move": {
          if (!coordinate)
            throw new Error("Coordinate required for mouse move action");
          const { x, y } = coordinate;
          await desktop.moveMouse(x, y);
          return { type: "text" as const, text: `Moved mouse to ${x}, ${y}` };
        }
        case "type": {
          if (!text) throw new Error("Text required for type action");
          await desktop.write(text);
          return { type: "text" as const, text: `Typed: ${text}` };
        }
        case "key": {
          if (!text) throw new Error("Key required for key action");
          await desktop.press(text === "Return" ? "enter" : text);
          return { type: "text" as const, text: `Pressed key: ${text}` };
        }
        case "scroll": {
          if (!scroll_direction)
            throw new Error("Scroll direction required for scroll action");
          if (!scroll_amount)
            throw new Error("Scroll amount required for scroll action");
          await desktop.scroll(
            scroll_direction as "up" | "down",
            scroll_amount,
          );
          return { type: "text" as const, text: `Scrolled` };
        }
        case "left_click_drag": {
          if (!start_coordinate || !coordinate)
            throw new Error("Coordinates required for left_click_drag");
          const { x: startX, y: startY } = start_coordinate;
          const { x: endX, y: endY } = coordinate;
          await desktop.drag([startX, startY], [endX, endY]);
          return {
            type: "text" as const,
            text: `Dragged from ${startX}, ${startY} to ${endX}, ${endY}`,
          };
        }
        default:
          throw new Error(`Unsupported action: ${action}`);
      }
    },
    experimental_toToolResultContent(result: ComputerResult) {
      if (result.type === "image" && result.data) {
        return [{ type: "image" as const, data: result.data, mimeType: "image/png" }];
      }
      if (result.type === "text" && result.text) {
        return [{ type: "text" as const, text: result.text }];
      }
      throw new Error("Invalid result format");
    },
  });

const bashParametersSchema = z.object({
  command: z.string().describe("The bash command to run."),
});

export const bashTool = (sandboxId?: string) =>
  tool({
    description:
      "Run a bash command on the computer. Use for creating files, folders, and running shell commands.",
    parameters: bashParametersSchema,
    execute: async ({ command }) => {
      const desktop = await getDesktop(sandboxId);
      try {
        const result = await desktop.commands.run(command);
        return result.stdout || "(Command executed successfully with no output)";
      } catch (error) {
        console.error("Bash command failed:", error);
        if (error instanceof Error) {
          return `Error executing command: ${error.message}`;
        }
        return `Error executing command: ${String(error)}`;
      }
    },
  });
