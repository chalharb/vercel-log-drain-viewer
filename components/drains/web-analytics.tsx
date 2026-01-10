"use client";

import { Badge } from "@/components/ui/badge";
import { DrainContainer } from "@/components/helpers/drain-container";
import { ItemContainer, ItemTrigger } from "@/components/helpers/item";
import { CountBadge } from "../helpers/badges";
import { FieldGrid } from "../helpers/data-grid";
import { createField, type Field } from "@/lib/utils";
import { formatTimestamp } from "@/lib/utils";
import type { WebAnalyticsEvent } from "@/lib/types/web-analytics";

interface WebAnalyticsProps {
  data: WebAnalyticsEvent[];
  receivedAt: number;
}

function getAnalyticsFields(event: WebAnalyticsEvent): Field[] {
  return [
    // Core fields
    createField("Schema", event.schema),
    createField("Event Type", event.eventType),
    createField("Timestamp", event.timestamp),

    // Project info
    createField("Project ID", event.projectId),
    createField("Owner ID", event.ownerId),
    createField("Data Source", event.dataSourceName),

    // Session info
    createField("Session ID", event.sessionId),
    createField("Device ID", event.deviceId),

    // Location
    createField("Origin", event.origin),
    createField("Path", event.path),
    createField("Route", event.route),
    createField("Query Params", event.queryParams),
    createField("Referrer", event.referrer),

    // Custom event data
    createField("Event Name", event.eventName),
    createField("Event Data", event.eventData),
    createField("Flags", event.flags),

    // Geo
    createField("Country", event.country),
    createField("Region", event.region),
    createField("City", event.city),

    // OS
    createField("OS Name", event.osName),
    createField("OS Version", event.osVersion),

    // Device
    createField("Device Type", event.deviceType),
    createField("Device Brand", event.deviceBrand),
    createField("Device Model", event.deviceModel),

    // Client/Browser
    createField("Client Name", event.clientName),
    createField("Client Type", event.clientType),
    createField("Client Version", event.clientVersion),
    createField("Browser Engine", event.browserEngine),
    createField("Engine Version", event.browserEngineVersion),

    // SDK
    createField("SDK Name", event.sdkName),
    createField("SDK Version", event.sdkVersion),
    createField("SDK Version Full", event.sdkVersionFull),

    // Vercel
    createField("Environment", event.vercelEnvironment),
    createField("Vercel URL", event.vercelUrl),
    createField("Deployment", event.deployment),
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
      <FieldGrid fields={getAnalyticsFields(event)} />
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
