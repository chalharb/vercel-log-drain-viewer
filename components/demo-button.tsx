"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PlayCircle, Loader2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

type DemoType = "logs" | "traces" | "analytics" | "speed" | "all";

const DEMO_LABELS = {
  logs: "Logs",
  traces: "Traces",
  analytics: "Web Analytics",
  speed: "Speed Insights",
} as const;

export function DemoButton() {
  const [loading, setLoading] = useState(false);

  const sendDemo = async (type: DemoType) => {
    setLoading(true);
    try {
      console.log(`[Demo Button] Sending ${type} demo data...`);

      const response = await fetch("/api/demo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ type }),
      });

      const result = await response.json();
      console.log(`[Demo Button] Response:`, result);

      if (!response.ok) {
        console.error("Failed to send demo data:", result);
      } else {
        console.log("Demo data sent successfully:", result);
      }
    } catch (error) {
      console.error("Failed to send demo data:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" disabled={loading}>
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <PlayCircle className="w-4 h-4" />
          )}
          Demo
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Send Example Data</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => sendDemo("all")}>
          All Events
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {(Object.entries(DEMO_LABELS) as [DemoType, string][]).map(
          ([key, label]) => (
            <DropdownMenuItem key={key} onClick={() => sendDemo(key)}>
              {label}
            </DropdownMenuItem>
          )
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
