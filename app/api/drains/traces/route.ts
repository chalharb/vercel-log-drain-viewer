import { NextRequest, NextResponse } from "next/server";
import { TracesSchema } from "@/lib/types/traces";
import { publishDrainEvent } from "@/lib/api/event-bus";
import { verifyRequest } from "@/lib/api/verify-signature";

export const runtime = "nodejs";

interface TraceResponse {
  success: boolean;
  receivedAt: number;
  message?: string;
  errors?: unknown[];
}

/**
 * Decode protobuf traces using the generated OTLP protobuf definitions
 */
async function decodeProtobuf(buffer: ArrayBuffer): Promise<unknown> {
  // Import the generated protobuf root from otlp-transformer
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const root = require("@opentelemetry/otlp-transformer/build/src/generated/root");

  const ExportTraceServiceRequest =
    root.opentelemetry.proto.collector.trace.v1.ExportTraceServiceRequest;

  const bytes = new Uint8Array(buffer);
  const decoded = ExportTraceServiceRequest.decode(bytes);

  // Convert to plain object with string representation of longs and bytes as base64
  return ExportTraceServiceRequest.toObject(decoded, {
    longs: String,
    bytes: String,
    defaults: true,
    arrays: true,
    objects: true,
  });
}

/**
 * POST /api/drains/traces
 * Accepts trace data in both JSON and Protobuf formats
 * Follows OpenTelemetry Protocol (OTLP) specification
 */
export async function POST(request: NextRequest) {
  const receivedAt = Date.now();

  try {
    const contentType = request.headers.get("content-type") || "";
    const isProtobuf =
      contentType.includes("application/x-protobuf") ||
      contentType.includes("application/protobuf");

    // Read raw body
    const buffer = await request.arrayBuffer();

    if (buffer.byteLength === 0) {
      return NextResponse.json<TraceResponse>(
        { success: false, message: "Request body is empty", receivedAt },
        { status: 400 }
      );
    }

    const bodyText = isProtobuf
      ? Buffer.from(buffer).toString("binary")
      : new TextDecoder().decode(buffer);

    // Verify signature before processing
    const verification = verifyRequest(bodyText, request.headers);
    if (!verification.verified) {
      return NextResponse.json<TraceResponse>(
        {
          success: false,
          message: verification.error || "Authentication failed",
          receivedAt,
        },
        { status: 401 }
      );
    }

    let data: unknown;

    if (isProtobuf) {
      // Handle protobuf format
      data = await decodeProtobuf(buffer);
    } else {
      // Handle JSON format
      data = JSON.parse(new TextDecoder().decode(buffer));
    }

    const result = TracesSchema.safeParse(data);

    if (result.success) {
      publishDrainEvent("vercel-trace", result.data);
      return NextResponse.json<TraceResponse>({
        success: true,
        receivedAt,
      });
    }

    console.error("[vercel-trace] Validation failed:", result.error.issues);
    return NextResponse.json<TraceResponse>(
      {
        success: false,
        message: "Trace validation failed",
        errors: result.error.issues,
        receivedAt,
      },
      { status: 400 }
    );
  } catch (error) {
    console.error("[vercel-trace] Error processing drain:", error);

    const message =
      error instanceof SyntaxError
        ? "Invalid data format"
        : error instanceof Error
        ? error.message
        : "Invalid request";

    return NextResponse.json<TraceResponse>(
      { success: false, message, receivedAt },
      { status: 400 }
    );
  }
}
