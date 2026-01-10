import { z } from "zod";

/**
 * Vercel Trace Drain Types
 * Based on: https://vercel.com/docs/drains/reference/traces
 * Follows OpenTelemetry Protocol (OTLP) specification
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

export const ResourceSchema = z.object({
  attributes: z.array(AttributeSchema).optional().nullable(),
  droppedAttributesCount: z.number().optional().nullable(),
});

export const SpanKindSchema = z.union([
  z.enum([
    "unspecified",
    "internal",
    "server",
    "client",
    "producer",
    "consumer",
  ]),
  z.enum([
    "SPAN_KIND_UNSPECIFIED",
    "SPAN_KIND_INTERNAL",
    "SPAN_KIND_SERVER",
    "SPAN_KIND_CLIENT",
    "SPAN_KIND_PRODUCER",
    "SPAN_KIND_CONSUMER",
  ]),
  z.number().int().min(0).max(5),
]);

export const SpanStatusCodeSchema = z.union([
  z.enum(["unset", "ok", "error"]),
  z.enum(["STATUS_CODE_UNSET", "STATUS_CODE_OK", "STATUS_CODE_ERROR"]),
  z.number().int().min(0).max(2),
]);

export const SpanEventSchema = z.object({
  timeUnixNano: z.union([z.string(), z.number()]),
  name: z.string(),
  attributes: z.array(AttributeSchema).optional().nullable(),
  droppedAttributesCount: z.number().optional().nullable(),
});

export const SpanLinkSchema = z.object({
  traceId: z.string(),
  spanId: z.string(),
  attributes: z.array(AttributeSchema).optional().nullable(),
  traceState: z.string().optional().nullable(),
  droppedAttributesCount: z.number().optional().nullable(),
  flags: z.number().optional().nullable(),
});

export const SpanStatusSchema = z.object({
  code: SpanStatusCodeSchema.optional(),
  message: z.string().optional(),
});

export const SpanSchema = z.object({
  traceId: z.string(),
  spanId: z.string(),
  parentSpanId: z.string().optional().nullable(),
  name: z.string(),
  kind: SpanKindSchema.optional().nullable(),
  startTimeUnixNano: z.union([z.string(), z.number()]),
  endTimeUnixNano: z.union([z.string(), z.number()]),
  attributes: z.array(AttributeSchema).optional().nullable(),
  events: z.array(SpanEventSchema).optional().nullable(),
  links: z.array(SpanLinkSchema).optional().nullable(),
  status: SpanStatusSchema.optional().nullable(),
  traceState: z.string().optional().nullable(),
  droppedAttributesCount: z.number().optional().nullable(),
  droppedEventsCount: z.number().optional().nullable(),
  droppedLinksCount: z.number().optional().nullable(),
  flags: z.number().optional().nullable(),
});

export const ScopeSchema = z.object({
  name: z.string(),
  version: z.string().optional().nullable(),
  attributes: z.array(AttributeSchema).optional().nullable(),
  droppedAttributesCount: z.number().optional().nullable(),
});

export const ScopeSpansSchema = z.object({
  scope: ScopeSchema.optional().nullable(),
  spans: z.array(SpanSchema),
  schemaUrl: z.string().optional().nullable(),
});

export const ResourceSpansSchema = z.object({
  resource: ResourceSchema.optional().nullable(),
  scopeSpans: z.array(ScopeSpansSchema),
  schemaUrl: z.string().optional().nullable(),
});

export const TracesSchema = z.object({
  resourceSpans: z.array(ResourceSpansSchema),
});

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

export const VERCEL_RESOURCE_ATTRIBUTES = {
  PROJECT_ID: "vercel.project_id",
  DEPLOYMENT_ID: "vercel.deployment_id",
} as const;
