import { createDrainHandler } from "@/lib/api/drain-handler";
import { WebAnalyticsEventSchema } from "@/lib/types/web-analytics";

export const runtime = "nodejs";

export const POST = createDrainHandler({
  eventType: "vercel-analytics",
  schema: WebAnalyticsEventSchema,
  mode: "batch",
});
