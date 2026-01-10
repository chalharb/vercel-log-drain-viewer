import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { publishDrainEvent, DrainEventType } from "./event-bus";
import { verifyRequest } from "./verify-signature";

interface DrainHandlerOptions {
  eventType: DrainEventType;
  schema: z.ZodSchema;
  mode: "batch" | "single";
  rejectContentTypes?: string[];
}

interface DrainResponse {
  success: boolean;
  receivedAt: number;
  message?: string;
  validatedCount?: number;
  totalCount?: number;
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

function validateItems<T>(items: unknown[], schema: z.ZodSchema<T>): T[] {
  const validated: T[] = [];

  for (const item of items) {
    const result = schema.safeParse(item);
    if (result.success) {
      validated.push(result.data);
    }
  }

  return validated;
}

export function createDrainHandler(options: DrainHandlerOptions) {
  const { eventType, schema, mode, rejectContentTypes = [] } = options;

  return async function POST(request: NextRequest) {
    console.log(`[${eventType}] Received drain request`);
    const receivedAt = Date.now();

    try {
      const contentType = request.headers.get("content-type") || "";

      for (const rejected of rejectContentTypes) {
        if (contentType.includes(rejected)) {
          return NextResponse.json<DrainResponse>(
            {
              success: false,
              message: `Content type '${rejected}' is not supported for this endpoint`,
              receivedAt,
            },
            { status: 415 }
          );
        }
      }

      const body = await request.text();

      if (!body || body.trim() === "") {
        return NextResponse.json<DrainResponse>(
          { success: false, message: "Request body is empty", receivedAt },
          { status: 400 }
        );
      }

      const verification = verifyRequest(body, request.headers);
      if (!verification.verified) {
        return NextResponse.json<DrainResponse>(
          {
            success: false,
            message: verification.error || "Authentication failed",
            receivedAt,
          },
          { status: 401 }
        );
      }

      if (mode === "batch") {
        const items = parseRequestBody(body, contentType);
        const validated = validateItems(items, schema);

        if (validated.length > 0) {
          publishDrainEvent(eventType, validated);
        }

        return NextResponse.json<DrainResponse>({
          success: validated.length > 0,
          receivedAt,
          validatedCount: validated.length,
          totalCount: items.length,
        });
      } else {
        const parsed = JSON.parse(body);
        const result = schema.safeParse(parsed);

        if (result.success) {
          publishDrainEvent(eventType, result.data);
          return NextResponse.json<DrainResponse>({
            success: true,
            receivedAt,
          });
        } else {
          return NextResponse.json<DrainResponse>(
            {
              success: false,
              message: "Validation failed",
              receivedAt,
            },
            { status: 400 }
          );
        }
      }
    } catch (error) {
      console.error(`[${eventType}] Error processing drain:`, error);

      const message =
        error instanceof SyntaxError
          ? "Invalid JSON format"
          : error instanceof Error
          ? error.message
          : "Invalid request";

      return NextResponse.json<DrainResponse>(
        { success: false, message, receivedAt },
        { status: 400 }
      );
    }
  };
}
