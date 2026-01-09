import { createDrainHandler } from "@/lib/api/drain-handler";
import { TracesSchema } from "@/lib/types/traces";

export const runtime = "nodejs";

export const POST = createDrainHandler({
  eventType: "vercel-trace",
  schema: TracesSchema,
  mode: "single",
  rejectContentTypes: ["application/x-protobuf"],
});
