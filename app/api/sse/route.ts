import { NextRequest, NextResponse } from "next/server";
import { getEventsSince, getLatestEventId, DrainEvent } from "@/lib/api/event-bus";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const POLL_INTERVAL = 500; // Poll every 500ms
const HEARTBEAT_INTERVAL = 15_000; // Send heartbeat every 15 seconds
const MAX_DURATION = 55_000; // Close connection before Vercel's 60s timeout

/**
 * GET /api/sse
 * Server-Sent Events endpoint for real-time drain event streaming
 * Uses polling internally to check for new events
 */
export async function GET(request: NextRequest) {
  const encoder = new TextEncoder();
  let closed = false;
  let lastEventId = getLatestEventId();
  const startTime = Date.now();
  let lastHeartbeat = Date.now();

  const cleanup = () => {
    closed = true;
  };

  // Listen for client disconnect
  request.signal.addEventListener("abort", cleanup);

  const stream = new ReadableStream({
    async start(controller) {
      const enqueue = (text: string): boolean => {
        if (closed) return false;
        try {
          controller.enqueue(encoder.encode(text));
          return true;
        } catch {
          cleanup();
          return false;
        }
      };

      // Send initial connection message
      enqueue(`retry: 3000\n`);
      enqueue(
        `event: connected\ndata: ${JSON.stringify({
          status: "connected",
          timestamp: Date.now(),
        })}\n\n`
      );

      // Polling loop
      while (!closed) {
        // Check if we've exceeded max duration (Vercel timeout protection)
        if (Date.now() - startTime > MAX_DURATION) {
          // Send reconnect hint and close gracefully
          enqueue(`event: reconnect\ndata: ${JSON.stringify({ reason: "timeout" })}\n\n`);
          break;
        }

        // Check for new events
        const newEvents = lastEventId
          ? getEventsSince(lastEventId)
          : getEventsSince(Date.now() - 1000); // Get recent events on first poll

        for (const event of newEvents) {
          const sseMessage = {
            type: event.type,
            data: event.data,
          };

          if (!enqueue(`event: drain\ndata: ${JSON.stringify(sseMessage)}\n\n`)) {
            break;
          }

          lastEventId = event.id;
        }

        // Send heartbeat if needed
        if (Date.now() - lastHeartbeat > HEARTBEAT_INTERVAL) {
          if (!enqueue(`:heartbeat ${Date.now()}\n\n`)) {
            break;
          }
          lastHeartbeat = Date.now();
        }

        // Wait before next poll
        await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL));
      }

      // Close the stream
      try {
        controller.close();
      } catch {
        // Already closed
      }
    },

    cancel() {
      cleanup();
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
