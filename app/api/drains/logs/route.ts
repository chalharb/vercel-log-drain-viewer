import { createDrainHandler } from "@/lib/api/drain-handler";
import { LogDrainEntrySchema } from "@/lib/types/logs";

export const runtime = "nodejs";

export const POST = createDrainHandler({
  eventType: "vercel-log",
  schema: LogDrainEntrySchema,
  mode: "batch",
});
