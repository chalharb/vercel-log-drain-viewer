import { z } from "zod";

/**
 * Vercel Web Analytics Drain Types
 * Based on: https://vercel.com/docs/drains/reference/analytics
 */

// Analytics event types
export const AnalyticsEventTypeSchema = z.enum(["pageview", "event"]);

/**
 * Web Analytics Event Schema
 * Follows Vercel's web analytics drain specification
 */
export const WebAnalyticsEventSchema = z.object({
  // Required fields
  schema: z.string(),
  eventType: AnalyticsEventTypeSchema,
  timestamp: z.number(), // Unix timestamp
  projectId: z.string(),
  ownerId: z.string(),
  dataSourceName: z.string(),
  sessionId: z.number(),
  deviceId: z.number(),
  origin: z.string(),
  path: z.string(),

  // Optional fields - custom event data
  eventName: z.string().optional(),
  eventData: z.string().optional(),

  // Optional fields - referrer and routing
  referrer: z.string().optional(),
  queryParams: z.string().optional(),
  route: z.string().optional(),

  // Optional fields - geo location
  country: z.string().optional(),
  region: z.string().optional(),
  city: z.string().optional(),

  // Optional fields - device/client info
  osName: z.string().optional(),
  osVersion: z.string().optional(),
  clientName: z.string().optional(),
  clientType: z.string().optional(),
  clientVersion: z.string().optional(),
  deviceType: z.string().optional(),
  deviceBrand: z.string().optional(),
  deviceModel: z.string().optional(),

  // Optional fields - browser info
  browserEngine: z.string().optional(),
  browserEngineVersion: z.string().optional(),

  // Optional fields - SDK info
  sdkVersion: z.string().optional(),
  sdkName: z.string().optional(),
  sdkVersionFull: z.string().optional(),

  // Optional fields - Vercel-specific
  vercelEnvironment: z.string().optional(),
  vercelUrl: z.string().optional(),
  flags: z.string().optional(),
  deployment: z.string().optional(),
});

// Batch of web analytics events (JSON format)
export const WebAnalyticsEventsBatchSchema = z.array(WebAnalyticsEventSchema);

// Type exports
export type AnalyticsEventType = z.infer<typeof AnalyticsEventTypeSchema>;
export type WebAnalyticsEvent = z.infer<typeof WebAnalyticsEventSchema>;
export type WebAnalyticsEventsBatch = z.infer<
  typeof WebAnalyticsEventsBatchSchema
>;
