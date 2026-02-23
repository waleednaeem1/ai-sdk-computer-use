"use client";

import { useState } from "react";
import * as Collapsible from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { EventList } from "./event-list";
import { ChevronDown, ChevronRight, BarChart2 } from "lucide-react";
import type { ToolCallEvent } from "@/types/events";
import type { CountByAction } from "@/lib/events/derive";

type DebugPanelProps = {
  events: ToolCallEvent[];
  countsByType: CountByAction;
  selectedEventId: string | null;
  onSelectEvent: (id: string) => void;
  onClear: () => void;
};

export function DebugPanel({
  events,
  countsByType,
  selectedEventId,
  onSelectEvent,
  onClear,
}: DebugPanelProps) {
  const [open, setOpen] = useState(false);
  return (
    <Collapsible.Collapsible open={open} onOpenChange={setOpen}>
      <div className="border-t border-border bg-muted/30">
        <Collapsible.CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-between rounded-none h-9 px-3"
          >
            <span className="flex items-center gap-2">
              {open ? (
                <ChevronDown className="size-4" />
              ) : (
                <ChevronRight className="size-4" />
              )}
              <BarChart2 className="size-4" />
              Events ({events.length})
            </span>
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onClear();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  e.stopPropagation();
                  onClear();
                }
              }}
              className="text-xs text-muted-foreground hover:text-foreground cursor-pointer"
            >
              Clear
            </span>
          </Button>
        </Collapsible.CollapsibleTrigger>
        <Collapsible.CollapsibleContent>
          <div className="max-h-48 overflow-y-auto border-t border-border">
            {Object.keys(countsByType).length > 0 && (
              <div className="px-3 py-2 flex flex-wrap gap-2 border-b border-border">
                {Object.entries(countsByType).map(([action, count]) => (
                  <span
                    key={action}
                    className="text-xs font-mono bg-background rounded px-2 py-0.5 border border-border"
                  >
                    {action}: {count}
                  </span>
                ))}
              </div>
            )}
            <EventList
              events={events}
              selectedId={selectedEventId}
              onSelect={onSelectEvent}
            />
          </div>
        </Collapsible.CollapsibleContent>
      </div>
    </Collapsible.Collapsible>
  );
}
