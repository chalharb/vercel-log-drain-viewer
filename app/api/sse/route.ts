import { NextRequest, NextResponse } from "next/server";
import { subscribe, DrainEvent } from "@/lib/api/event-bus";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HEARTBEAT_INTERVAL = 15_000; // 15 seconds
const RETRY_INTERVAL = 10_000; // 10 seconds

/**
 * GET /api/sse
 * Server-Sent Events endpoint for real-time drain event streaming
 * Clients connect here to receive validated drain events in real-time
 */
export async function GET(request: NextRequest) {
  const encoder = new TextEncoder();
  let closed = false;
  let unsubscribe: (() => void) | null = null;
  let heartbeatTimer: NodeJS.Timeout | null = null;
  let abortController: AbortController | null = null;

  const cleanup = () => {
    if (closed) return;
    closed = true;

    if (heartbeatTimer) {
      clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }

    if (unsubscribe) {
      unsubscribe();
      unsubscribe = null;
    }

    if (abortController) {
      abortController.abort();
      abortController = null;
    }
  };

  // Create a readable stream for SSE
  const stream = new ReadableStream({
    start(controller) {
      abortController = new AbortController();

      const safeEnqueue = (text: string): boolean => {
        if (closed) return false;
        try {
          controller.enqueue(encoder.encode(text));
          return true;
        } catch (error) {
          console.log("Error enqueueing text:", error);
          cleanup();
          return false;
        }
      };

      // Send initial connection message with retry configuration
      safeEnqueue(`retry: ${RETRY_INTERVAL}\n`);
      safeEnqueue(
        `event: connected\ndata: ${JSON.stringify({
          status: "connected",
          timestamp: Date.now(),
        })}\n\n`
      );

      // Subscribe to drain events
      unsubscribe = subscribe((event: DrainEvent) => {
        if (closed) return;

        const sseMessage = {
          type: event.type,
          data: event.data,
        };

        safeEnqueue(`event: drain\ndata: ${JSON.stringify(sseMessage)}\n\n`);
      });

      // Set up heartbeat to keep connection alive
      heartbeatTimer = setInterval(() => {
        if (!safeEnqueue(`:heartbeat ${Date.now()}\n\n`)) {
          cleanup();
        }
      }, HEARTBEAT_INTERVAL);

      request.signal.addEventListener("abort", () => {
        cleanup();
        try {
          controller.close();
        } catch (error) {
          console.log("Error closing controller:", error);
        }
      });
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
