import { z } from "zod";

/**
 * Vercel Log Drain Types
 * Based on: https://vercel.com/docs/drains/reference/logs
 */

export const LogSourceSchema = z.enum([
  "static",
  "lambda",
  "edge",
  "build",
  "external",
  "firewall",
  "redirect",
]);

export const LogLevelSchema = z.enum(["info", "warning", "error", "fatal"]);
export const EnvironmentSchema = z.enum(["production", "preview"]);
export const EdgeTypeSchema = z.enum(["edge-function", "middleware"]);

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

export const ProxyVercelCacheSchema = z.enum([
  "MISS",
  "HIT",
  "STALE",
  "BYPASS",
  "PRERENDER",
  "REVALIDATED",
]);

export const ProxyWafActionSchema = z.enum([
  "log",
  "challenge",
  "deny",
  "bypass",
  "rate_limit",
]);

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

export const ProxySchema = z.object({
  // Required fields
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

export const LogDrainEntrySchema = z.object({
  // Required fields
  id: z.string(),
  deploymentId: z.string(),
  source: LogSourceSchema,
  host: z.string(),
  timestamp: z.number(),
  projectId: z.string(),
  level: LogLevelSchema,

  // Optional fields - core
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
  projectName: z.string().optional(),
  executionRegion: z.string().optional(),

  // Optional fields - security
  ja3Digest: z.string().optional(),
  ja4Digest: z.string().optional(),
  edgeType: EdgeTypeSchema.optional(),

  // Optional fields - trace correlation
  traceId: z.string().optional(),
  spanId: z.string().optional(),
  "trace.id": z.string().optional(),
  "span.id": z.string().optional(),

  // Proxy information
  proxy: ProxySchema.optional(),
});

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
