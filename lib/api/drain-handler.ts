import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { publishDrainEvent, DrainEventType } from "./event-bus";

interface DrainHandlerOptions {
  eventType: DrainEventType;
  schema: z.ZodSchema;
  mode: "batch" | "single";
  rejectContentTypes?: string[];
}

function parseRequestBody(body: string, contentType: string): unknown[] {
  if (contentType.includes("ndjson")) {
    return body
      .split("\n")
      .filter((line) => line.trim())
      .map((line) => JSON.parse(line));
  }
  const parsed = JSON.parse(body);
  return Array.isArray(parsed) ? parsed : [parsed];
}

export function createDrainHandler(options: DrainHandlerOptions) {
  const { eventType, schema, mode, rejectContentTypes = [] } = options;

  return async function POST(request: NextRequest) {
    const receivedAt = Date.now();

    try {
      const contentType = request.headers.get("content-type") || "";

      for (const rejected of rejectContentTypes) {
        if (contentType.includes(rejected)) {
          return NextResponse.json(
            { success: false, message: `${rejected} format not supported` },
            { status: 415 }
          );
        }
      }

      if (mode === "batch") {
        const body = await request.text();
        const items = parseRequestBody(body, contentType);
        const validated = items.filter((item) => schema.safeParse(item).success);

        if (validated.length > 0) {
          publishDrainEvent(eventType, validated);
        }

        return NextResponse.json({ success: validated.length > 0, receivedAt });
      } else {
        const body = await request.json();
        const result = schema.safeParse(body);

        if (result.success) {
          publishDrainEvent(eventType, result.data);
        }

        return NextResponse.json({ success: result.success, receivedAt });
      }
    } catch (error) {
      console.error(`Error processing ${eventType} drain:`, error);
      return NextResponse.json(
        { success: false, message: error instanceof Error ? error.message : "Invalid request" },
        { status: 400 }
      );
    }
  };
}
