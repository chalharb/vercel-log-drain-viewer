import { z } from "zod";

/**
 * Vercel Web Analytics Drain Types
 * Based on: https://vercel.com/docs/drains/reference/analytics
 */

export const AnalyticsEventTypeSchema = z.enum(["pageview", "event"]);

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

  // Optional fields - routing
  referrer: z.string().optional(),
  queryParams: z.string().optional(),
  route: z.string().optional(),

  // Optional fields - geo location
  country: z.string().optional(),
  region: z.string().optional(),
  city: z.string().optional(),

  // Optional fields - OS
  osName: z.string().optional(),
  osVersion: z.string().optional(),

  // Optional fields - client/browser
  clientName: z.string().optional(),
  clientType: z.string().optional(),
  clientVersion: z.string().optional(),
  browserEngine: z.string().optional(),
  browserEngineVersion: z.string().optional(),

  // Optional fields - device
  deviceType: z.string().optional(),
  deviceBrand: z.string().optional(),
  deviceModel: z.string().optional(),

  // Optional fields - SDK
  sdkVersion: z.string().optional(),
  sdkName: z.string().optional(),
  sdkVersionFull: z.string().optional(),

  // Optional fields - Vercel-specific
  vercelEnvironment: z.string().optional(),
  vercelUrl: z.string().optional(),
  flags: z.string().optional(),
  deployment: z.string().optional(),
});

export type AnalyticsEventType = z.infer<typeof AnalyticsEventTypeSchema>;
export type WebAnalyticsEvent = z.infer<typeof WebAnalyticsEventSchema>;
