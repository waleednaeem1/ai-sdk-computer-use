"use client";

import { useScrollToBottom } from "@/lib/use-scroll-to-bottom";
import { PreviewMessage } from "@/components/message";
import { Input } from "@/components/input";
import { PromptSuggestions } from "@/components/prompt-suggestions";
import { ProjectInfo } from "@/components/project-info";
import { DebugPanel } from "@/components/debug/panel";
import { SessionList } from "@/components/chat/session-list";
import { useEventStore } from "@/hooks/use-event-store";
import type { Message } from "ai";
import type { SessionMeta } from "@/lib/sessions/storage";

type LeftPanelProps = {
  messages: Message[];
  status: "error" | "submitted" | "streaming" | "ready";
  input: string;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  onStop: () => void;
  append: (msg: { role: "user"; content: string }) => void;
  isInitializing: boolean;
  sessions: SessionMeta[];
  currentSessionId: string | null;
  onSwitchSession: (id: string) => void;
  onCreateSession: () => void;
  onDeleteSession: (id: string) => void;
  selectedEventId: string | null;
  onSelectEvent: (id: string) => void;
  showSessionSidebar: boolean;
};

export function LeftPanel({
  messages,
  status,
  input,
  onInputChange,
  onSubmit,
  onStop,
  append,
  isInitializing,
  sessions,
  currentSessionId,
  onSwitchSession,
  onCreateSession,
  onDeleteSession,
  selectedEventId,
  onSelectEvent,
  showSessionSidebar,
}: LeftPanelProps) {
  const [containerRef, endRef] = useScrollToBottom();
  const { events, countsByType, clearEvents } = useEventStore();
  const isLoading = status !== "ready";

  return (
    <div className="flex flex-col h-full min-w-0 flex-1">
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {showSessionSidebar && (
          <aside className="w-44 shrink-0 border-r border-border flex flex-col bg-muted/20 hidden sm:flex">
            <SessionList
              sessions={sessions}
              currentId={currentSessionId}
              onSwitch={onSwitchSession}
              onCreate={onCreateSession}
              onDelete={onDeleteSession}
            />
          </aside>
        )}
        <div className="flex flex-col flex-1 min-w-0">
          <div
            ref={containerRef}
            className="flex-1 overflow-y-auto py-4 px-4 space-y-6 min-h-0"
          >
            {messages.length === 0 ? <ProjectInfo /> : null}
            {messages.map((message, i) => (
              <PreviewMessage
                message={message}
                key={message.id}
                isLoading={isLoading}
                status={status}
                isLatestMessage={i === messages.length - 1}
              />
            ))}
            <div ref={endRef} className="pb-2" />
          </div>
          {messages.length === 0 && (
            <PromptSuggestions
              disabled={isInitializing}
              submitPrompt={(prompt: string) => append({ role: "user", content: prompt })}
            />
          )}
          <DebugPanel
            events={events}
            countsByType={countsByType}
            selectedEventId={selectedEventId}
            onSelectEvent={onSelectEvent}
            onClear={clearEvents}
          />
          <form onSubmit={onSubmit} className="p-4 border-t border-border shrink-0">
            <Input
              handleInputChange={onInputChange}
              input={input}
              isInitializing={isInitializing}
              isLoading={isLoading}
              status={status}
              stop={onStop}
            />
          </form>
        </div>
      </div>
    </div>
  );
}
