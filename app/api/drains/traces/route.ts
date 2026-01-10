import { NextRequest, NextResponse } from "next/server";
import { TracesSchema } from "@/lib/types/traces";
import { publishDrainEvent } from "@/lib/api/event-bus";
import { verifyRequest } from "@/lib/api/verify-signature";

export const runtime = "nodejs";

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

export async function POST(request: NextRequest) {
  const receivedAt = Date.now();

  try {
    const contentType = request.headers.get("content-type") || "";
    const isProtobuf =
      contentType.includes("application/x-protobuf") ||
      contentType.includes("application/protobuf");

    // Read raw body for signature verification
    const buffer = await request.arrayBuffer();
    const bodyText = isProtobuf
      ? Buffer.from(buffer).toString("binary")
      : new TextDecoder().decode(buffer);

    // Verify signature before processing
    const verification = verifyRequest(bodyText, request.headers);
    if (!verification.verified) {
      return NextResponse.json(
        { success: false, message: verification.error },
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
      return NextResponse.json({ success: true, receivedAt });
    }

    console.error("Trace validation failed:", result.error.issues);
    return NextResponse.json(
      {
        success: false,
        message: "Validation failed",
        errors: result.error.issues,
      },
      { status: 400 }
    );
  } catch (error) {
    console.error("Error processing trace drain:", error);
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Invalid request",
      },
      { status: 400 }
    );
  }
}
