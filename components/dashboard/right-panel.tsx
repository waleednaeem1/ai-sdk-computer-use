"use client";

import { memo } from "react";
import { VncViewer } from "@/components/vnc/viewer";
import { EventDetail } from "@/components/debug/event-detail";
import type { ToolCallEvent } from "@/types/events";

type RightPanelProps = {
  streamUrl: string | null;
  sandboxId: string | null;
  isInitializing: boolean;
  onRefreshDesktop: () => void;
  selectedEvent: ToolCallEvent | null;
};

function RightPanelInner({
  streamUrl,
  sandboxId,
  isInitializing,
  onRefreshDesktop,
  selectedEvent,
}: RightPanelProps) {
  return (
    <div className="flex flex-col h-full min-w-0">
      <div className="flex-1 min-h-0 bg-black flex flex-col">
        <VncViewer
          streamUrl={streamUrl}
          sandboxId={sandboxId}
          isInitializing={isInitializing}
          onRefresh={onRefreshDesktop}
        />
      </div>
      <div className="shrink-0 max-h-64 overflow-hidden border-t border-border bg-background">
        <EventDetail event={selectedEvent} />
      </div>
    </div>
  );
}

export const RightPanel = memo(RightPanelInner);
