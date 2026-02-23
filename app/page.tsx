"use client";

import { useCallback, useEffect, useState } from "react";
import { getDesktopURL } from "@/lib/e2b/utils";
import { useChat } from "@ai-sdk/react";
import { toast } from "sonner";
import { DeployButton } from "@/components/project-info";
import { AISDKLogo } from "@/components/icons";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { LeftPanel } from "@/components/dashboard/left-panel";
import { RightPanel } from "@/components/dashboard/right-panel";
import { useSessions } from "@/hooks/use-sessions";
import { useEventStore } from "@/hooks/use-event-store";
import { useSyncEvents } from "@/hooks/use-sync-events";
import { ABORTED } from "@/lib/utils";

export default function Dashboard() {
  const [streamUrl, setStreamUrl] = useState<string | null>(null);
  const [sandboxId, setSandboxId] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  const {
    sessions,
    currentId: currentSessionId,
    create: createSession,
    switchTo: switchSession,
    remove: deleteSession,
  } = useSessions();

  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    error,
    stop: stopGeneration,
    append,
    setMessages,
  } = useChat({
    api: "/api/chat",
    id: currentSessionId ?? undefined,
    body: { sandboxId },
    maxToolRoundtrips: 30,
    // Don't toast on every stream error; show error state in UI so user can retry
  });

  const status: "error" | "submitted" | "streaming" | "ready" = error
    ? "error"
    : isLoading
      ? "streaming"
      : "ready";

  useSyncEvents(messages);

  const { events } = useEventStore();
  const selectedEvent =
    selectedEventId != null
      ? events.find((e) => e.id === selectedEventId) ?? null
      : null;

  const stop = useCallback(() => {
    stopGeneration();
    const last = messages.at(-1);
    const invocations = last?.toolInvocations ?? [];
    const lastInv = invocations.at(-1);
    if (
      last?.role === "assistant" &&
      lastInv &&
      "state" in lastInv &&
      lastInv.state !== "result"
    ) {
      setMessages((prev) => [
        ...prev.slice(0, -1),
        {
          ...last,
          toolInvocations: [
            ...invocations.slice(0, -1),
            { ...lastInv, state: "result" as const, result: ABORTED },
          ],
        },
      ]);
    }
  }, [messages, setMessages, stopGeneration]);

  const refreshDesktop = useCallback(async () => {
    try {
      setIsInitializing(true);
      const { streamUrl: url, id } = await getDesktopURL(sandboxId ?? undefined);
      setStreamUrl(url);
      setSandboxId(id);
    } catch {
      toast.error("Failed to start desktop");
    } finally {
      setIsInitializing(false);
    }
  }, [sandboxId]);

  useEffect(() => {
    if (!sandboxId) return;
    const kill = () => {
      navigator.sendBeacon(
        `/api/kill-desktop?sandboxId=${encodeURIComponent(sandboxId)}`
      );
    };
    const isIOS =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    const ev = isIOS || isSafari ? "pagehide" : "beforeunload";
    window.addEventListener(ev, kill);
    return () => {
      window.removeEventListener(ev, kill);
      kill();
    };
  }, [sandboxId]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setIsInitializing(true);
        const { streamUrl: url, id } = await getDesktopURL(undefined);
        if (!cancelled) {
          setStreamUrl(url);
          setSandboxId(id);
        }
      } catch {
        if (!cancelled) toast.error("Failed to initialize desktop");
      } finally {
        if (!cancelled) setIsInitializing(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const vncProps = {
    streamUrl,
    sandboxId,
    isInitializing,
    onRefreshDesktop: refreshDesktop,
  };

  const leftPanelProps = {
    messages,
    status,
    input,
    onInputChange: handleInputChange,
    onSubmit: handleSubmit,
    onStop: stop,
    append,
    isInitializing,
    sessions,
    currentSessionId,
    onSwitchSession: switchSession,
    onCreateSession: createSession,
    onDeleteSession: deleteSession,
    selectedEventId,
    onSelectEvent: setSelectedEventId,
  };

  return (
    <div className="flex h-dvh flex-col bg-background">
      <header className="shrink-0 flex items-center justify-between py-3 px-4 border-b border-border">
        <AISDKLogo />
        <DeployButton />
      </header>
      <div className="xl:hidden flex items-center justify-center py-2 text-xs bg-muted/50 text-muted-foreground">
        Headless mode
      </div>
      <div className="flex-1 min-h-0 flex">
        <div className="xl:hidden flex-1 min-h-0 flex flex-col">
          <LeftPanel {...leftPanelProps} showSessionSidebar={false} />
        </div>
        <div className="hidden xl:flex flex-1 min-h-0 w-full">
          <ResizablePanelGroup direction="horizontal" className="h-full w-full">
            <ResizablePanel defaultSize={40} minSize={28} className="min-w-0 flex flex-col">
              <LeftPanel {...leftPanelProps} showSessionSidebar={true} />
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={60} minSize={35} className="min-w-0 bg-black">
              <RightPanel {...vncProps} selectedEvent={selectedEvent} />
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      </div>
    </div>
  );
}
