import { z } from "zod";

/**
 * Vercel Speed Insights Drain Types
 * Based on: https://vercel.com/docs/drains/reference/speed-insights
 */

// Web Vitals metric types
export const MetricTypeSchema = z.enum([
  "LCP", // Largest Contentful Paint
  "FCP", // First Contentful Paint
  "CLS", // Cumulative Layout Shift
  "TTFB", // Time to First Byte
  "FID", // First Input Delay
  "INP", // Interaction to Next Paint
]);

/**
 * Speed Insights Metric Schema
 * Follows Vercel's speed insights drain specification
 */
export const SpeedInsightsMetricSchema = z.object({
  // Required fields
  schema: z.string(),
  timestamp: z.string(), // ISO timestamp
  projectId: z.string(),
  ownerId: z.string(),
  deviceId: z.number(),
  metricType: MetricTypeSchema,
  value: z.number(),
  origin: z.string(),
  path: z.string(),

  // Optional fields
  route: z.string().optional(),
  country: z.string().optional(),
  region: z.string().optional(),
  city: z.string().optional(),
  osName: z.string().optional(),
  osVersion: z.string().optional(),
  clientName: z.string().optional(),
  clientType: z.string().optional(),
  clientVersion: z.string().optional(),
  deviceType: z.string().optional(),
  deviceBrand: z.string().optional(),
  connectionSpeed: z.string().optional(),
  browserEngine: z.string().optional(),
  browserEngineVersion: z.string().optional(),
  scriptVersion: z.string().optional(),
  sdkVersion: z.string().optional(),
  sdkName: z.string().optional(),
  vercelEnvironment: z.string().optional(),
  vercelUrl: z.string().optional(),
  deploymentId: z.string().optional(),
  attribution: z.string().optional(),
});

// Batch of speed insights metrics (JSON format)
export const SpeedInsightsMetricsBatchSchema = z.array(
  SpeedInsightsMetricSchema
);

// Type exports
export type MetricType = z.infer<typeof MetricTypeSchema>;
export type SpeedInsightsMetric = z.infer<typeof SpeedInsightsMetricSchema>;
export type SpeedInsightsMetricsBatch = z.infer<
  typeof SpeedInsightsMetricsBatchSchema
>;
