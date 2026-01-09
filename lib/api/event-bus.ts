export type DrainEventType =
  | "vercel-log"
  | "vercel-trace"
  | "vercel-analytics"
  | "vercel-speed";

export interface DrainEvent {
  type: DrainEventType;
  data: unknown;
  timestamp: number;
}

type Subscriber = (event: DrainEvent) => void;

class EventBus {
  private subscribers: Set<Subscriber> = new Set();

  subscribe(callback: Subscriber): () => void {
    this.subscribers.add(callback);
    console.log(`[EventBus] Subscriber added. Total: ${this.subscribers.size}`);
    return () => {
      this.subscribers.delete(callback);
      console.log(
        `[EventBus] Subscriber removed. Total: ${this.subscribers.size}`
      );
    };
  }

  publish(event: DrainEvent): void {
    console.log(
      `[EventBus] Publishing ${event.type} to ${this.subscribers.size} subscribers`
    );
    for (const subscriber of this.subscribers) {
      try {
        subscriber(event);
      } catch (error) {
        console.error("[EventBus] Error in subscriber:", error);
      }
    }
  }

  getSubscriberCount(): number {
    return this.subscribers.size;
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
