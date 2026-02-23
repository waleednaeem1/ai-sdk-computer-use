const STORAGE_KEY = "ai-agent-sessions";

export type SessionMeta = {
  id: string;
  title: string;
  createdAt: number;
};

export type StoredSession = {
  id: string;
  title: string;
  createdAt: number;
  sandboxId: string | null;
};

export function loadSessions(): StoredSession[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (s): s is StoredSession =>
        s &&
        typeof s === "object" &&
        typeof s.id === "string" &&
        typeof s.title === "string" &&
        typeof s.createdAt === "number"
    );
  } catch {
    return [];
  }
}

export function saveSessions(sessions: StoredSession[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch {
    //
  }
}

export function sessionMeta(s: StoredSession): SessionMeta {
  return { id: s.id, title: s.title, createdAt: s.createdAt };
}
