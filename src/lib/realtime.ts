type Listener = (payload: { type: string; timestamp: number }) => void;

const globalForRealtime = globalThis as unknown as {
  __blocktopiaListeners?: Set<Listener>;
};

const listeners = (globalForRealtime.__blocktopiaListeners ??= new Set<Listener>());

export function subscribeLeaderboard(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function broadcastLeaderboardUpdate(type = "leaderboard_updated"): void {
  const event = { type, timestamp: Date.now() };
  for (const listener of listeners) {
    try {
      listener(event);
    } catch {
      // Ignore closed streams
    }
  }
}
