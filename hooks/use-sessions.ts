"use client";

import { useCallback, useEffect, useState } from "react";
import {
  loadSessions,
  saveSessions,
  sessionMeta,
  type StoredSession,
} from "@/lib/sessions/storage";

const defaultSession = (): StoredSession => ({
  id: crypto.randomUUID(),
  title: "New session",
  createdAt: Date.now(),
  sandboxId: null,
});

export function useSessions() {
  const [sessions, setSessions] = useState<StoredSession[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);

  useEffect(() => {
    const loaded = loadSessions();
    setSessions(loaded);
    if (loaded.length > 0 && !currentId) {
      setCurrentId(loaded[0].id);
    }
  }, []);

  useEffect(() => {
    if (sessions.length === 0) return;
    saveSessions(sessions);
  }, [sessions]);

  const current = sessions.find((s) => s.id === currentId) ?? null;

  const create = useCallback(() => {
    const next = defaultSession();
    setSessions((prev) => [next, ...prev]);
    setCurrentId(next.id);
    return next.id;
  }, []);

  const switchTo = useCallback((id: string) => {
    setCurrentId(id);
  }, []);

  const remove = useCallback((id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    setCurrentId((prev) => (prev === id ? null : prev));
  }, []);

  useEffect(() => {
    if (sessions.length === 0) return;
    const exists = currentId && sessions.some((s) => s.id === currentId);
    if (!exists) setCurrentId(sessions[0].id);
  }, [sessions, currentId]);

  const setTitle = useCallback((id: string, title: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, title } : s))
    );
  }, []);

  const setSandboxId = useCallback((id: string, sandboxId: string | null) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, sandboxId } : s))
    );
  }, []);

  return {
    sessions: sessions.map(sessionMeta),
    sessionsFull: sessions,
    current,
    currentId,
    create,
    switchTo,
    remove,
    setTitle,
    setSandboxId,
  };
}
