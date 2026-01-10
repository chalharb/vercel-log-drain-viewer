export type DrainEventType =
  | "vercel-log"
  | "vercel-trace"
  | "vercel-analytics"
  | "vercel-speed";

export interface DrainEvent<T = unknown> {
  type: DrainEventType;
  data: T;
  timestamp: number;
}

type Subscriber = (event: DrainEvent) => void;

class EventBus {
  private subscribers: Set<Subscriber> = new Set();
  private readonly isProduction = process.env.NODE_ENV === "production";

  subscribe(callback: Subscriber): () => void {
    if (typeof callback !== "function") {
      throw new TypeError("Subscriber callback must be a function");
    }

    this.subscribers.add(callback);

    if (!this.isProduction) {
      console.log(
        `[EventBus] Subscriber added. Total: ${this.subscribers.size}`
      );
    }

    return () => {
      this.subscribers.delete(callback);
      if (!this.isProduction) {
        console.log(
          `[EventBus] Subscriber removed. Total: ${this.subscribers.size}`
        );
      }
    };
  }

  publish(event: DrainEvent): void {
    if (!this.isProduction) {
      console.log(
        `[EventBus] Publishing ${event.type} to ${this.subscribers.size} subscriber(s)`
      );
    }

    if (this.subscribers.size === 0) return;

    for (const subscriber of this.subscribers) {
      try {
        subscriber(event);
      } catch (error) {
        console.error(
          `[EventBus] Error in subscriber for ${event.type}:`,
          error instanceof Error ? error.message : error
        );
      }
    }
  }

  getSubscriberCount(): number {
    return this.subscribers.size;
  }

  clear(): void {
    this.subscribers.clear();
    if (!this.isProduction) {
      console.log("[EventBus] All subscribers cleared");
    }
  }
}

// Use globalThis to persist across module reloads in development
const globalForEventBus = globalThis as unknown as {
  eventBus: EventBus | undefined;
};

export const eventBus = globalForEventBus.eventBus ?? new EventBus();

if (process.env.NODE_ENV !== "production") {
  globalForEventBus.eventBus = eventBus;
}

// Helper to publish drain events
export function publishDrainEvent(type: DrainEventType, data: unknown): void {
  eventBus.publish({
    type,
    data,
    timestamp: Date.now(),
  });
}

// Helper to subscribe to drain events
export function subscribe(callback: Subscriber): () => void {
  return eventBus.subscribe(callback);
}
