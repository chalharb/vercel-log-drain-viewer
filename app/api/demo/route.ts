import { NextRequest, NextResponse } from "next/server";
import logsExample from "@/lib/examples/json/logs.json";
import tracesExample from "@/lib/examples/json/traces.json";
import analyticsExample from "@/lib/examples/json/web-analytics.json";
import speedExample from "@/lib/examples/json/speed-insights.json";

export const runtime = "nodejs";

const DEMO_CONFIGS = {
  logs: {
    endpoint: "/api/drains/logs",
    data: logsExample,
  },
  traces: {
    endpoint: "/api/drains/traces",
    data: tracesExample,
  },
  analytics: {
    endpoint: "/api/drains/analytics",
    data: analyticsExample,
  },
  speed: {
    endpoint: "/api/drains/speed-insights",
    data: speedExample,
  },
} as const;

type DemoType = keyof typeof DEMO_CONFIGS | "all";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type } = body as { type: DemoType };

    if (!type) {
      return NextResponse.json(
        { success: false, message: "Missing type parameter" },
        { status: 400 }
      );
    }

    const baseUrl = request.nextUrl.origin;
    const drainToken = process.env.DRAIN_TOKEN;

    // Prepare headers with token if available
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    if (drainToken) {
      headers["x-drain-token"] = drainToken;
    }

    if (type === "all") {
      // Send all demo data sequentially with delays
      const results = [];

      for (const [key, config] of Object.entries(DEMO_CONFIGS)) {
        try {
          console.log(`[Demo] Sending ${key} to ${config.endpoint}`);

          const response = await fetch(`${baseUrl}${config.endpoint}`, {
            method: "POST",
            headers,
            body: JSON.stringify(config.data),
          });

          const responseData = await response.json().catch(() => ({}));

          console.log(`[Demo] ${key} response:`, response.status, responseData);

          results.push({
            type: key,
            endpoint: config.endpoint,
            status: response.status,
            success: response.ok,
            data: responseData,
          });

          // Add a delay between requests
          await new Promise((resolve) => setTimeout(resolve, 500));
        } catch (error) {
          console.error(`[Demo] Error sending ${key}:`, error);
          results.push({
            type: key,
            endpoint: config.endpoint,
            status: 500,
            success: false,
            error: error instanceof Error ? error.message : "Unknown error",
          });
        }
      }

      console.log("[Demo] All results:", results);

      return NextResponse.json({
        success: results.every((r) => r.success),
        results,
      });
    } else {
      // Send single demo data
      const config = DEMO_CONFIGS[type as keyof typeof DEMO_CONFIGS];

      if (!config) {
        return NextResponse.json(
          { success: false, message: "Invalid type parameter" },
          { status: 400 }
        );
      }

      const response = await fetch(`${baseUrl}${config.endpoint}`, {
        method: "POST",
        headers,
        body: JSON.stringify(config.data),
      });

      const result = await response.json();

      return NextResponse.json({
        success: response.ok,
        endpoint: config.endpoint,
        status: response.status,
        result,
      });
    }
  } catch (error) {
    console.error("Demo API error:", error);
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
