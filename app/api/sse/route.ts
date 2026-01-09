import { NextRequest, NextResponse } from "next/server";
import { subscribe, DrainEvent } from "@/lib/api/event-bus";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/sse
 * Server-Sent Events endpoint for real-time drain event streaming
 * Clients connect here to receive validated drain events in real-time
 *
 * Event format:
 * {
 *   type: "vercel-log" | "vercel-trace" | "vercel-analytics" | "vercel-speed",
 *   data: { <validated drain data> }
 * }
 */
export async function GET(request: NextRequest) {
  const encoder = new TextEncoder();
  let closed = false;
  let unsubscribe: (() => void) | null = null;
  let heartbeatTimer: ReturnType<typeof setInterval> | null = null;

  const stream = new ReadableStream({
    start(controller) {
      const safeEnqueue = (text: string) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(text));
        } catch {
          // Connection closed
        }
      };

      // Send initial connection message
      safeEnqueue("retry: 10000\n");
      safeEnqueue(`event: connected\ndata: ${JSON.stringify({ status: "connected", timestamp: Date.now() })}\n\n`);

      // Subscribe to drain events
      unsubscribe = subscribe((event: DrainEvent) => {
        const sseMessage = {
          type: event.type,
          data: event.data,
        };
        safeEnqueue(`event: drain\ndata: ${JSON.stringify(sseMessage)}\n\n`);
      });

      // Heartbeat to keep connection alive (every 15 seconds)
      heartbeatTimer = setInterval(() => {
        safeEnqueue(`:heartbeat ${Date.now()}\n\n`);
      }, 15000);

      // Handle client disconnect
      const close = () => {
        if (closed) return;
        closed = true;
        if (heartbeatTimer) clearInterval(heartbeatTimer);
        if (unsubscribe) unsubscribe();
        try {
          controller.close();
        } catch {
          // Already closed
        }
      };

      request.signal.addEventListener("abort", close);
    },
    cancel() {
      closed = true;
      if (heartbeatTimer) clearInterval(heartbeatTimer);
      if (unsubscribe) unsubscribe();
    },
  });

  return new NextResponse(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
