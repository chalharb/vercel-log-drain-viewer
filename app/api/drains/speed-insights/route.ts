import { createDrainHandler } from "@/lib/api/drain-handler";
import { SpeedInsightsMetricSchema } from "@/lib/types/speed-insights";

export const runtime = "nodejs";

export const POST = createDrainHandler({
  eventType: "vercel-speed",
  schema: SpeedInsightsMetricSchema,
  mode: "batch",
});
