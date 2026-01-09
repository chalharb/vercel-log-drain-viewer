import { z } from "zod";

/**
 * Vercel Trace Drain Types
 * Based on: https://vercel.com/docs/drains/reference/traces
 * Follows OpenTelemetry Protocol (OTLP) specification
 */

/**
 * OTLP Attribute Value types
 * Per OTLP JSON mapping specification
 */
export type AttributeValueJSON =
  | { stringValue: string }
  | { boolValue: boolean }
  | { intValue: string | number }
  | { doubleValue: string | number }
  | { bytesValue: string }
  | { arrayValue: { values: AttributeValueJSON[] } };

export const AttributeValueSchema: z.ZodType<AttributeValueJSON> = z.lazy(() =>
  z.union([
    z.object({ stringValue: z.string() }),
    z.object({ boolValue: z.boolean() }),
    z.object({ intValue: z.union([z.string(), z.number()]) }),
    z.object({ doubleValue: z.union([z.string(), z.number()]) }),
    z.object({ bytesValue: z.string() }), // base64-encoded
    z.object({
      arrayValue: z.object({ values: z.array(AttributeValueSchema) }),
    }),
  ])
);

export const AttributeSchema = z.object({
  key: z.string(),
  value: AttributeValueSchema,
});

/**
 * Resource attributes
 * Vercel adds vercel.project_id and vercel.deployment_id
 */
export const ResourceSchema = z.object({
  attributes: z.array(AttributeSchema).optional(),
  droppedAttributesCount: z.number().optional(),
});

/**
 * Span Kind values (OTLP specification)
 * Supports multiple formats: lowercase strings, uppercase OTLP enum strings, or numeric values
 */
export const SpanKindSchema = z.union([
  // Lowercase string values (as seen in Vercel's examples)
  z.enum(["unspecified", "internal", "server", "client", "producer", "consumer"]),
  // OTLP JSON uppercase enum string values
  z.enum([
    "SPAN_KIND_UNSPECIFIED",
    "SPAN_KIND_INTERNAL",
    "SPAN_KIND_SERVER",
    "SPAN_KIND_CLIENT",
    "SPAN_KIND_PRODUCER",
    "SPAN_KIND_CONSUMER",
  ]),
  // Numeric enum values (0-5)
  z.number().int().min(0).max(5),
]);

/**
 * Span Event
 */
export const SpanEventSchema = z.object({
  timeUnixNano: z.union([z.string(), z.number()]),
  name: z.string(),
  attributes: z.array(AttributeSchema).optional(),
  droppedAttributesCount: z.number().optional(),
});

/**
 * Span Link
 */
export const SpanLinkSchema = z.object({
  traceId: z.string(),
  spanId: z.string(),
  attributes: z.array(AttributeSchema).optional(),
  traceState: z.string().optional(),
  droppedAttributesCount: z.number().optional(),
  flags: z.number().optional(),
});

/**
 * Span Status Code (OTLP specification)
 * Supports multiple formats: lowercase strings, uppercase OTLP enum strings, or numeric values
 */
export const SpanStatusCodeSchema = z.union([
  // Lowercase string values (as seen in Vercel's examples)
  z.enum(["unset", "ok", "error"]),
  // OTLP JSON uppercase enum string values
  z.enum(["STATUS_CODE_UNSET", "STATUS_CODE_OK", "STATUS_CODE_ERROR"]),
  // Numeric enum values (0-2)
  z.number().int().min(0).max(2),
]);

export const SpanStatusSchema = z.object({
  code: SpanStatusCodeSchema.optional(),
  message: z.string().optional(),
});

/**
 * Span Schema (OTLP specification)
 */
export const SpanSchema = z.object({
  traceId: z.string(),
  spanId: z.string(),
  parentSpanId: z.string().optional(),
  name: z.string(),
  kind: SpanKindSchema.optional(),
  startTimeUnixNano: z.union([z.string(), z.number()]),
  endTimeUnixNano: z.union([z.string(), z.number()]),
  attributes: z.array(AttributeSchema).optional(),
  events: z.array(SpanEventSchema).optional(),
  links: z.array(SpanLinkSchema).optional(),
  status: SpanStatusSchema.optional(),
  traceState: z.string().optional(),
  droppedAttributesCount: z.number().optional(),
  droppedEventsCount: z.number().optional(),
  droppedLinksCount: z.number().optional(),
  flags: z.number().optional(),
});

/**
 * Instrumentation Scope
 */
export const ScopeSchema = z.object({
  name: z.string(),
  version: z.string().optional(),
  attributes: z.array(AttributeSchema).optional(),
  droppedAttributesCount: z.number().optional(),
});

/**
 * Scope Spans container
 */
export const ScopeSpansSchema = z.object({
  scope: ScopeSchema.optional(),
  spans: z.array(SpanSchema),
  schemaUrl: z.string().optional(),
});

/**
 * Resource Spans container
 */
export const ResourceSpansSchema = z.object({
  resource: ResourceSchema.optional(),
  scopeSpans: z.array(ScopeSpansSchema),
  schemaUrl: z.string().optional(),
});

/**
 * Top-level OTLP traces payload
 * This is the format Vercel sends for trace drains
 */
export const TracesSchema = z.object({
  resourceSpans: z.array(ResourceSpansSchema),
});

// Batch schema (for multiple trace payloads)
export const TracesBatchSchema = z.array(TracesSchema);

// Type exports
export type AttributeValue = z.infer<typeof AttributeValueSchema>;
export type Attribute = z.infer<typeof AttributeSchema>;
export type Resource = z.infer<typeof ResourceSchema>;
export type SpanKind = z.infer<typeof SpanKindSchema>;
export type SpanEvent = z.infer<typeof SpanEventSchema>;
export type SpanLink = z.infer<typeof SpanLinkSchema>;
export type SpanStatusCode = z.infer<typeof SpanStatusCodeSchema>;
export type SpanStatus = z.infer<typeof SpanStatusSchema>;
export type Span = z.infer<typeof SpanSchema>;
export type Scope = z.infer<typeof ScopeSchema>;
export type ScopeSpans = z.infer<typeof ScopeSpansSchema>;
export type ResourceSpans = z.infer<typeof ResourceSpansSchema>;
export type Traces = z.infer<typeof TracesSchema>;
export type TracesBatch = z.infer<typeof TracesBatchSchema>;

/**
 * Vercel-specific resource attribute keys
 * These are automatically added by Vercel to all traces
 */
export const VERCEL_RESOURCE_ATTRIBUTES = {
  PROJECT_ID: "vercel.project_id",
  DEPLOYMENT_ID: "vercel.deployment_id",
} as const;
