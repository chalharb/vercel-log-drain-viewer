export type DrainEventType =
  | "vercel-log"
  | "vercel-trace"
  | "vercel-analytics"
  | "vercel-speed";

export interface DrainEvent<T = unknown> {
  id: string;
  type: DrainEventType;
  data: T;
  timestamp: number;
}

// Configuration
const MAX_EVENTS = 1000; // Maximum events to keep in memory
const EVENT_TTL = 60_000; // Events expire after 60 seconds

/**
 * Global event store that persists across requests in the same instance
 * Uses globalThis to survive module reloads in development
 */
const globalStore = globalThis as unknown as {
  __drainEvents: DrainEvent[];
  __eventCounter: number;
};

if (!globalStore.__drainEvents) {
  globalStore.__drainEvents = [];
  globalStore.__eventCounter = 0;
}

/**
 * Generate a unique event ID
 */
function generateEventId(): string {
  globalStore.__eventCounter += 1;
  return `${Date.now()}-${globalStore.__eventCounter}`;
}

/**
 * Clean up expired events
 */
function cleanupExpiredEvents(): void {
  const cutoff = Date.now() - EVENT_TTL;
  globalStore.__drainEvents = globalStore.__drainEvents.filter(
    (event) => event.timestamp > cutoff
  );
}

/**
 * Publish an event to the store
 */
export function publishDrainEvent(type: DrainEventType, data: unknown): void {
  cleanupExpiredEvents();

  const event: DrainEvent = {
    id: generateEventId(),
    type,
    data,
    timestamp: Date.now(),
  };

  globalStore.__drainEvents.push(event);

  // Trim to max size (keep most recent)
  if (globalStore.__drainEvents.length > MAX_EVENTS) {
    globalStore.__drainEvents = globalStore.__drainEvents.slice(-MAX_EVENTS);
  }

  if (process.env.NODE_ENV !== "production") {
    console.log(
      `[EventBus] Published ${type}, total events: ${globalStore.__drainEvents.length}`
    );
  }
}

/**
 * Get events since a given timestamp or event ID
 */
export function getEventsSince(since: number | string): DrainEvent[] {
  cleanupExpiredEvents();

  if (typeof since === "string") {
    // Find by event ID
    const index = globalStore.__drainEvents.findIndex((e) => e.id === since);
    if (index === -1) {
      // ID not found, return all events
      return [...globalStore.__drainEvents];
    }
    return globalStore.__drainEvents.slice(index + 1);
  }

  // Find by timestamp
  return globalStore.__drainEvents.filter((event) => event.timestamp > since);
}

/**
 * Get the latest event ID (for cursor-based polling)
 */
export function getLatestEventId(): string | null {
  if (globalStore.__drainEvents.length === 0) {
    return null;
  }
  return globalStore.__drainEvents[globalStore.__drainEvents.length - 1].id;
}

/**
 * Get all current events (for initial load)
 */
export function getAllEvents(): DrainEvent[] {
  cleanupExpiredEvents();
  return [...globalStore.__drainEvents];
}

/**
 * Clear all events (for testing)
 */
export function clearEvents(): void {
  globalStore.__drainEvents = [];
}
