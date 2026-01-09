"use client";

import { useEffect, useState } from "react";

interface DrainEvent {
  type: "vercel-log" | "vercel-trace" | "vercel-analytics" | "vercel-speed";
  data: unknown;
}

interface EventWithId extends DrainEvent {
  id: string;
  receivedAt: number;
}

export default function Home() {
  const [events, setEvents] = useState<EventWithId[]>([]);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const eventSource = new EventSource("/api/sse");

    eventSource.addEventListener("connected", () => {
      if (mounted) {
        setConnected(true);
        setError(null);
      }
    });

    eventSource.addEventListener("drain", (event) => {
      if (!mounted) return;
      try {
        const parsed = JSON.parse(event.data) as DrainEvent;
        const eventWithId: EventWithId = {
          ...parsed,
          id: crypto.randomUUID(),
          receivedAt: Date.now(),
        };
        setEvents((prev) => [eventWithId, ...prev].slice(0, 100)); // Keep last 100 events
      } catch (e) {
        console.error("Failed to parse SSE event:", e);
      }
    });

    eventSource.onerror = () => {
      // Only show error if component is still mounted (ignore page unload interruptions)
      if (mounted && eventSource.readyState !== EventSource.CONNECTING) {
        setConnected(false);
        setError("Connection lost. Reconnecting...");
      }
    };

    return () => {
      mounted = false;
      eventSource.close();
    };
  }, []);

  const getEventColor = (type: DrainEvent["type"]) => {
    switch (type) {
      case "vercel-log":
        return "border-blue-500 bg-blue-500/10";
      case "vercel-trace":
        return "border-purple-500 bg-purple-500/10";
      case "vercel-analytics":
        return "border-green-500 bg-green-500/10";
      case "vercel-speed":
        return "border-orange-500 bg-orange-500/10";
      default:
        return "border-gray-500 bg-gray-500/10";
    }
  };

  const getEventLabel = (type: DrainEvent["type"]) => {
    switch (type) {
      case "vercel-log":
        return "Log";
      case "vercel-trace":
        return "Trace";
      case "vercel-analytics":
        return "Analytics";
      case "vercel-speed":
        return "Speed Insights";
      default:
        return "Unknown";
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6">
      <header className="mb-6">
        <h1 className="text-2xl font-bold mb-2">Vercel Log Drain Viewer</h1>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${
                connected ? "bg-green-500" : "bg-red-500"
              }`}
            />
            <span>{connected ? "Connected" : "Disconnected"}</span>
          </div>
          <span className="text-zinc-500">Events: {events.length}</span>
          {error && <span className="text-yellow-500">{error}</span>}
        </div>
      </header>

      <main className="space-y-4">
        {events.length === 0 ? (
          <div className="text-center py-12 text-zinc-500">
            <p>No events received yet.</p>
            <p className="text-sm mt-2">
              POST data to /api/drains/logs, /api/drains/traces,
              /api/drains/analytics, or /api/drains/speed-insights
            </p>
          </div>
        ) : (
          events.map((event) => (
            <div
              key={event.id}
              className={`border-l-4 rounded-r-lg p-4 ${getEventColor(
                event.type
              )}`}
            >
              <div className="flex items-center gap-3 mb-2">
                <span className="font-semibold">
                  {getEventLabel(event.type)}
                </span>
                <span className="text-xs text-zinc-500">
                  {new Date(event.receivedAt).toLocaleTimeString()}
                </span>
              </div>
              <pre className="text-xs overflow-x-auto whitespace-pre-wrap break-all bg-zinc-900/50 p-3 rounded">
                {JSON.stringify(event.data, null, 2)}
              </pre>
            </div>
          ))
        )}
      </main>
    </div>
  );
}
