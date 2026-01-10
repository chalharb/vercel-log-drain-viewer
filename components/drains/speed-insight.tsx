"use client";

import { Badge } from "@/components/ui/badge";
import type { SpeedInsightsMetric } from "@/lib/types/speed-insights";
import {
  DrainContainer,
  ItemContainer,
  FieldGrid,
  ItemTrigger,
} from "./shared";
import { formatTimestamp } from "@/lib/utils";

interface SpeedInsightProps {
  data: SpeedInsightsMetric[];
  receivedAt: number;
}

function getFields(metric: SpeedInsightsMetric) {
  return [
    { label: "Schema", value: metric.schema },
    { label: "Timestamp", value: metric.timestamp },
    { label: "Metric Type", value: metric.metricType },
    { label: "Value", value: metric.value },
    { label: "Project ID", value: metric.projectId },
    { label: "Owner ID", value: metric.ownerId },
    { label: "Device ID", value: metric.deviceId },
    { label: "Origin", value: metric.origin },
    { label: "Path", value: metric.path },
    { label: "Route", value: metric.route },
    { label: "Country", value: metric.country },
    { label: "Region", value: metric.region },
    { label: "City", value: metric.city },
    { label: "OS Name", value: metric.osName },
    { label: "OS Version", value: metric.osVersion },
    { label: "Device Type", value: metric.deviceType },
    { label: "Device Brand", value: metric.deviceBrand },
    { label: "Connection Speed", value: metric.connectionSpeed },
    { label: "Client Name", value: metric.clientName },
    { label: "Client Type", value: metric.clientType },
    { label: "Client Version", value: metric.clientVersion },
    { label: "Browser Engine", value: metric.browserEngine },
    { label: "Engine Version", value: metric.browserEngineVersion },
    { label: "Script Version", value: metric.scriptVersion },
    { label: "SDK Name", value: metric.sdkName },
    { label: "SDK Version", value: metric.sdkVersion },
    { label: "Environment", value: metric.vercelEnvironment },
    { label: "Vercel URL", value: metric.vercelUrl },
    { label: "Deployment ID", value: metric.deploymentId },
    { label: "Attribution", value: metric.attribution },
  ];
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
      <FieldGrid fields={getFields(metric)} />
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
