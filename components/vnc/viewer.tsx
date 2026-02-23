"use client";

import { memo } from "react";
import { Button } from "@/components/ui/button";

type VncViewerProps = {
  streamUrl: string | null;
  sandboxId: string | null;
  isInitializing: boolean;
  onRefresh: () => void;
};

function VncViewerInner({
  streamUrl,
  isInitializing,
  onRefresh,
}: VncViewerProps) {
  if (!streamUrl && !isInitializing) {
    return (
      <div className="flex items-center justify-center h-full text-zinc-500 text-sm">
        No desktop
      </div>
    );
  }
  if (!streamUrl) {
    return (
      <div className="flex items-center justify-center h-full text-white text-sm">
        Initializing…
      </div>
    );
  }
  return (
    <div className="w-full h-full bg-black relative flex items-center justify-center">
      <iframe
        src={streamUrl}
        className="w-full h-full border-0"
        style={{ transformOrigin: "center" }}
        allow="autoplay"
        title="Desktop stream"
      />
      <Button
        onClick={onRefresh}
        disabled={isInitializing}
        className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white px-3 py-1 rounded text-sm z-10"
      >
        {isInitializing ? "Creating…" : "New desktop"}
      </Button>
    </div>
  );
}

export const VncViewer = memo(VncViewerInner);
