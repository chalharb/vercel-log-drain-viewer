"use client";

import { Badge } from "@/components/ui/badge";
import type { WebAnalyticsEvent } from "@/lib/types/web-analytics";
import {
  DrainContainer,
  ItemContainer,
  FieldGrid,
  CountBadge,
  ItemTrigger,
} from "./shared";
import { formatTimestamp } from "@/lib/utils";

interface WebAnalyticsProps {
  data: WebAnalyticsEvent[];
  receivedAt: number;
}

function getFields(event: WebAnalyticsEvent) {
  return [
    { label: "Schema", value: event.schema },
    { label: "Event Type", value: event.eventType },
    { label: "Timestamp", value: event.timestamp },
    { label: "Project ID", value: event.projectId },
    { label: "Owner ID", value: event.ownerId },
    { label: "Data Source", value: event.dataSourceName },
    { label: "Session ID", value: event.sessionId },
    { label: "Device ID", value: event.deviceId },
    { label: "Origin", value: event.origin },
    { label: "Path", value: event.path },
    { label: "Route", value: event.route },
    { label: "Query Params", value: event.queryParams },
    { label: "Referrer", value: event.referrer },
    { label: "Event Name", value: event.eventName },
    { label: "Event Data", value: event.eventData },
    { label: "Flags", value: event.flags },
    { label: "Country", value: event.country },
    { label: "Region", value: event.region },
    { label: "City", value: event.city },
    { label: "OS Name", value: event.osName },
    { label: "OS Version", value: event.osVersion },
    { label: "Device Type", value: event.deviceType },
    { label: "Device Brand", value: event.deviceBrand },
    { label: "Device Model", value: event.deviceModel },
    { label: "Client Name", value: event.clientName },
    { label: "Client Type", value: event.clientType },
    { label: "Client Version", value: event.clientVersion },
    { label: "Browser Engine", value: event.browserEngine },
    { label: "Engine Version", value: event.browserEngineVersion },
    { label: "SDK Name", value: event.sdkName },
    { label: "SDK Version", value: event.sdkVersion },
    { label: "SDK Version Full", value: event.sdkVersionFull },
    { label: "Environment", value: event.vercelEnvironment },
    { label: "Vercel URL", value: event.vercelUrl },
    { label: "Deployment", value: event.deployment },
  ];
}

function AnalyticsEventItem({
  event,
  defaultOpen = false,
}: {
  event: WebAnalyticsEvent;
  defaultOpen?: boolean;
}) {
  const timestamp = formatTimestamp(event.timestamp);

  const trigger = (
    <ItemTrigger
      primaryBadge={
        <Badge className="bg-blue-600 text-white">{event.eventType}</Badge>
      }
      title={event.path}
      secondaryBadge={
        event.eventName ? (
          <Badge className="bg-gray-500 text-white max-w-24 truncate">
            {event.eventName}
          </Badge>
        ) : undefined
      }
      timestamp={timestamp}
    />
  );

  return (
    <ItemContainer trigger={trigger} data={event} defaultOpen={defaultOpen}>
      <FieldGrid fields={getFields(event)} />
    </ItemContainer>
  );
}

export function WebAnalytics({ data, receivedAt }: WebAnalyticsProps) {
  const pageviews = data.filter((e) => e.eventType === "pageview").length;
  const customEvents = data.filter((e) => e.eventType === "event").length;

  const badges = (
    <>
      <CountBadge count={pageviews} singular="Page View" />
      <CountBadge count={customEvents} singular="Event" />
    </>
  );

  return (
    <DrainContainer
      title="Web Analytics Event"
      receivedAt={receivedAt}
      badges={badges}
      data={data}
      defaultOpen={false}
    >
      {data.map((event, index) => (
        <AnalyticsEventItem
          key={`${event.sessionId}-${event.timestamp}-${index}`}
          event={event}
          defaultOpen={false}
        />
      ))}
    </DrainContainer>
  );
}
