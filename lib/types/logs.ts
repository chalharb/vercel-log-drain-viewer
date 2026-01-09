import { z } from "zod";

/**
 * Vercel Log Drain Types
 * Based on: https://vercel.com/docs/drains/reference/logs
 */

// Log source types
export const LogSourceSchema = z.enum([
  "static",
  "lambda",
  "edge",
  "build",
  "external",
  "firewall",
  "redirect",
]);

// Log severity levels
export const LogLevelSchema = z.enum(["info", "warning", "error", "fatal"]);

// Deployment environment
export const EnvironmentSchema = z.enum(["production", "preview"]);

// Edge runtime type
export const EdgeTypeSchema = z.enum(["edge-function", "middleware"]);

// Log output type
export const LogOutputTypeSchema = z.enum([
  "command",
  "stdout",
  "stderr",
  "exit",
  "deployment-state",
  "delimiter",
  "middleware",
  "middleware-invocation",
  "edge-function-invocation",
  "metric",
  "report",
  "fatal",
]);

// Proxy cache status
export const ProxyVercelCacheSchema = z.enum([
  "MISS",
  "HIT",
  "STALE",
  "BYPASS",
  "PRERENDER",
  "REVALIDATED",
]);

// Firewall action
export const ProxyWafActionSchema = z.enum([
  "log",
  "challenge",
  "deny",
  "bypass",
  "rate_limit",
]);

// Path type for how the request was served
export const ProxyPathTypeSchema = z.enum([
  "func",
  "prerender",
  "background_func",
  "edge",
  "middleware",
  "streaming_func",
  "partial_prerender",
  "external",
  "static",
  "not_found",
  "unknown",
  "api",
]);

/**
 * Proxy object containing information about proxy requests
 * All fields except the marked ones are optional
 */
export const ProxySchema = z.object({
  // Required fields when proxy object is present
  timestamp: z.number(),
  method: z.string(),
  host: z.string(),
  path: z.string(),
  userAgent: z.array(z.string()),
  region: z.string(),
  // Optional fields
  referer: z.string().optional(),
  statusCode: z.number().optional(),
  clientIp: z.string().optional(),
  scheme: z.string().optional(),
  responseByteSize: z.number().optional(),
  cacheId: z.string().optional(),
  pathType: ProxyPathTypeSchema.optional(),
  pathTypeVariant: z.string().optional(),
  vercelId: z.string().optional(),
  vercelCache: ProxyVercelCacheSchema.optional(),
  lambdaRegion: z.string().optional(),
  wafAction: ProxyWafActionSchema.optional(),
  wafRuleId: z.string().optional(),
});

/**
 * Log Drain Entry Schema
 * Follows Vercel's log drain schema specification
 */
export const LogDrainEntrySchema = z.object({
  // Required fields
  id: z.string(),
  deploymentId: z.string(),
  source: LogSourceSchema,
  host: z.string(),
  timestamp: z.number(),
  projectId: z.string(),
  level: LogLevelSchema,

  // Optional fields
  message: z.string().optional(),
  buildId: z.string().optional(),
  entrypoint: z.string().optional(),
  destination: z.string().optional(),
  path: z.string().optional(),
  type: LogOutputTypeSchema.optional(),
  statusCode: z.number().optional(),
  requestId: z.string().optional(),
  environment: EnvironmentSchema.optional(),
  branch: z.string().optional(),
  ja3Digest: z.string().optional(),
  ja4Digest: z.string().optional(),
  edgeType: EdgeTypeSchema.optional(),
  projectName: z.string().optional(),
  executionRegion: z.string().optional(),

  // Trace correlation fields
  traceId: z.string().optional(),
  spanId: z.string().optional(),
  "trace.id": z.string().optional(),
  "span.id": z.string().optional(),

  // Proxy information
  proxy: ProxySchema.optional(),
});

// Batch of log entries (JSON format)
export const LogDrainEntriesBatchSchema = z.array(LogDrainEntrySchema);

// Type exports
export type LogSource = z.infer<typeof LogSourceSchema>;
export type LogLevel = z.infer<typeof LogLevelSchema>;
export type Environment = z.infer<typeof EnvironmentSchema>;
export type EdgeType = z.infer<typeof EdgeTypeSchema>;
export type LogOutputType = z.infer<typeof LogOutputTypeSchema>;
export type ProxyVercelCache = z.infer<typeof ProxyVercelCacheSchema>;
export type ProxyWafAction = z.infer<typeof ProxyWafActionSchema>;
export type ProxyPathType = z.infer<typeof ProxyPathTypeSchema>;
export type Proxy = z.infer<typeof ProxySchema>;
export type LogDrainEntry = z.infer<typeof LogDrainEntrySchema>;
export type LogDrainEntriesBatch = z.infer<typeof LogDrainEntriesBatchSchema>;
