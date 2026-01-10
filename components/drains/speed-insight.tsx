"use client";

import { Badge } from "@/components/ui/badge";
import { DrainContainer } from "@/components/helpers/drain-container";
import { ItemContainer, ItemTrigger } from "@/components/helpers/item";
import { FieldGrid } from "../helpers/data-grid";
import { createField, type Field } from "@/lib/utils";
import { formatTimestamp } from "@/lib/utils";
import type { SpeedInsightsMetric } from "@/lib/types/speed-insights";

interface SpeedInsightProps {
  data: SpeedInsightsMetric[];
  receivedAt: number;
}

function formatMetricValue(type: string, value: number): string {
  switch (type) {
    case "CLS":
      return value.toFixed(3);
    case "LCP":
    case "FCP":
    case "TTFB":
    case "FID":
    case "INP":
      return `${Math.round(value)}ms`;
    default:
      return String(value);
  }
}

function getSpeedInsightFields(metric: SpeedInsightsMetric): Field[] {
  return [
    // Core fields
    createField("Schema", metric.schema),
    createField("Timestamp", metric.timestamp),
    createField("Metric Type", metric.metricType),
    createField("Value", metric.value),

    // Project info
    createField("Project ID", metric.projectId),
    createField("Owner ID", metric.ownerId),
    createField("Device ID", metric.deviceId),

    // Location
    createField("Origin", metric.origin),
    createField("Path", metric.path),
    createField("Route", metric.route),

    // Geo
    createField("Country", metric.country),
    createField("Region", metric.region),
    createField("City", metric.city),

    // Device/OS
    createField("OS Name", metric.osName),
    createField("OS Version", metric.osVersion),
    createField("Device Type", metric.deviceType),
    createField("Device Brand", metric.deviceBrand),

    // Browser/Client
    createField("Client Name", metric.clientName),
    createField("Client Type", metric.clientType),
    createField("Client Version", metric.clientVersion),
    createField("Browser Engine", metric.browserEngine),
    createField("Engine Version", metric.browserEngineVersion),

    // Network
    createField("Connection Speed", metric.connectionSpeed),

    // SDK
    createField("Script Version", metric.scriptVersion),
    createField("SDK Name", metric.sdkName),
    createField("SDK Version", metric.sdkVersion),

    // Vercel
    createField("Environment", metric.vercelEnvironment),
    createField("Vercel URL", metric.vercelUrl),
    createField("Deployment ID", metric.deploymentId),
    createField("Attribution", metric.attribution),
  ];
}

function SpeedInsightItem({
  metric,
  defaultOpen = false,
}: {
  metric: SpeedInsightsMetric;
  defaultOpen?: boolean;
}) {
  const trigger = (
    <ItemTrigger
      primaryBadge={
        <Badge className="bg-blue-600 text-white">{metric.metricType}</Badge>
      }
      title={metric.path}
      secondaryBadge={
        <Badge className="bg-gray-500 text-white">
          {formatMetricValue(metric.metricType, metric.value)}
        </Badge>
      }
      timestamp={formatTimestamp(metric.timestamp)}
    />
  );

  return (
    <ItemContainer trigger={trigger} data={metric} defaultOpen={defaultOpen}>
      <FieldGrid fields={getSpeedInsightFields(metric)} />
    </ItemContainer>
  );
}

export function SpeedInsight({ data, receivedAt }: SpeedInsightProps) {
  const metricCounts = data.reduce((acc, m) => {
    acc[m.metricType] = (acc[m.metricType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const badges = (
    <>
      {Object.entries(metricCounts).map(([type, count]) => (
        <Badge key={type}>
          {count} {type}
        </Badge>
      ))}
    </>
  );

  return (
    <DrainContainer
      title="Speed Insights Event"
      receivedAt={receivedAt}
      badges={badges}
      data={data}
      defaultOpen={false}
    >
      {data.map((metric, index) => (
        <SpeedInsightItem
          key={`${metric.metricType}-${metric.timestamp}-${index}`}
          metric={metric}
          defaultOpen={false}
        />
      ))}
    </DrainContainer>
  );
}
