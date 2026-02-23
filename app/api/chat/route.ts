import { createOpenAI } from "@ai-sdk/openai";
import { streamText, type Message } from "ai";
import { killDesktop } from "@/lib/e2b/utils";
import { bashTool, computerTool } from "@/lib/e2b/tool";
import { prunedMessages } from "@/lib/utils";

export const maxDuration = 300;

const DEFAULT_MODEL = "gpt-4o-mini";

export async function POST(req: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey?.trim()) {
    return new Response(
      JSON.stringify({
        error:
          "OPENAI_API_KEY is missing or empty. Add it to your .env file. Get a key at https://platform.openai.com/api-keys.",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  let body: { messages?: Message[]; sandboxId?: string } = {};
  try {
    body = await req.json();
  } catch (error) {
    console.error("[chat] Invalid JSON body:", error);
    return new Response(
      JSON.stringify({ error: "Invalid request body" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const messages = Array.isArray(body.messages) ? body.messages : [];
  const sandboxId = typeof body.sandboxId === "string" ? body.sandboxId : "";

  try {
    const openaiProvider = createOpenAI({ apiKey });
    const result = await streamText({
      model: openaiProvider(DEFAULT_MODEL) as Parameters<typeof streamText>[0]["model"],
      system:
        "You are a helpful assistant with access to a computer. " +
        "Use the computer tool to help the user with their requests. " +
        "Use the bash tool to execute commands on the computer. You can create files and folders using the bash tool. Always prefer the bash tool where it is viable for the task. " +
        "Be sure to advise the user when waiting is necessary. " +
        "If the browser opens with a setup wizard, YOU MUST IGNORE IT and move straight to the next step (e.g. input the url in the search bar).",
      messages: prunedMessages(messages),
      tools: { computer: computerTool(sandboxId), bash: bashTool(sandboxId) },
    });

    return result.toDataStreamResponse({
      getErrorMessage(error: unknown) {
        console.error(error);
        return error instanceof Error ? error.message : String(error);
      },
    });
  } catch (error) {
    console.error("Chat API error:", error);
    if (sandboxId) await killDesktop(sandboxId).catch(() => {});
    return new Response(
      JSON.stringify({ error: "Internal Server Error" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
