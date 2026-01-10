"use client";

import { Badge } from "@/components/ui/badge";
import type {
  Traces,
  Span,
  ResourceSpans,
  Attribute,
} from "@/lib/types/traces";
import {
  DrainContainer,
  ItemContainer,
  FieldGrid,
  CountBadge,
  ItemTrigger,
} from "./shared";
import { formatTimestamp } from "@/lib/utils";

interface TraceProps {
  data: Traces;
  receivedAt: number;
}

function getAttributeValue(attr: Attribute): string {
  const v = attr.value;
  if ("stringValue" in v) return v.stringValue;
  if ("boolValue" in v) return String(v.boolValue);
  if ("intValue" in v) return String(v.intValue);
  if ("doubleValue" in v) return String(v.doubleValue);
  if ("bytesValue" in v) return v.bytesValue;
  if ("arrayValue" in v) return JSON.stringify(v.arrayValue.values);
  return "";
}

function formatNanos(nanos: string | number): string {
  const ns = typeof nanos === "string" ? BigInt(nanos) : BigInt(nanos);
  const ms = Number(ns / BigInt(1_000_000));
  return formatTimestamp(ms);
}

function getDurationMs(start: string | number, end: string | number): string {
  const startNs = typeof start === "string" ? BigInt(start) : BigInt(start);
  const endNs = typeof end === "string" ? BigInt(end) : BigInt(end);
  const durationMs = Number((endNs - startNs) / BigInt(1_000_000));
  return `${durationMs}ms`;
}

function getSpanFields(span: Span) {
  const baseFields = [
    { label: "Trace ID", value: span.traceId },
    { label: "Span ID", value: span.spanId },
    { label: "Parent Span ID", value: span.parentSpanId },
    { label: "Name", value: span.name },
    { label: "Kind", value: String(span.kind) },
    { label: "Start Time", value: formatNanos(span.startTimeUnixNano) },
    { label: "End Time", value: formatNanos(span.endTimeUnixNano) },
    {
      label: "Duration",
      value: getDurationMs(span.startTimeUnixNano, span.endTimeUnixNano),
    },
    {
      label: "Status",
      value: span.status?.code ? String(span.status.code) : undefined,
    },
    { label: "Status Message", value: span.status?.message },
    { label: "Trace State", value: span.traceState },
    {
      label: "Events",
      value: span.events?.length ? `${span.events.length} event(s)` : undefined,
    },
    {
      label: "Links",
      value: span.links?.length ? `${span.links.length} link(s)` : undefined,
    },
  ];

  // Add attributes as fields
  const attrFields =
    span.attributes?.map((attr) => ({
      label: attr.key,
      value: getAttributeValue(attr),
    })) || [];

  return [...baseFields, ...attrFields];
}

function SpanItem({
  span,
  defaultOpen = false,
}: {
  span: Span;
  defaultOpen?: boolean;
}) {
  const duration = getDurationMs(span.startTimeUnixNano, span.endTimeUnixNano);

  const trigger = (
    <ItemTrigger
      primaryBadge={
        <Badge className="bg-blue-600 text-white">
          {String(span.kind || "internal")}
        </Badge>
      }
      title={span.name}
      secondaryBadge={
        <Badge className="bg-gray-500 text-white">{duration}</Badge>
      }
      timestamp={span.spanId.slice(0, 8)}
    />
  );

  return (
    <ItemContainer trigger={trigger} data={span} defaultOpen={defaultOpen}>
      <FieldGrid fields={getSpanFields(span)} />
    </ItemContainer>
  );
}

function ResourceSpansItem({
  resourceSpans,
  defaultOpen = false,
}: {
  resourceSpans: ResourceSpans;
  defaultOpen?: boolean;
}) {
  const spanCount = resourceSpans.scopeSpans.reduce(
    (t, ss) => t + ss.spans.length,
    0
  );

  // Get service name from resource attributes
  const serviceName = resourceSpans.resource?.attributes?.find(
    (a) => a.key === "service.name"
  );
  const serviceNameValue = serviceName
    ? getAttributeValue(serviceName)
    : "unknown";

  const trigger = (
    <ItemTrigger
      primaryBadge={<Badge className="bg-blue-600 text-white">resource</Badge>}
      title={serviceNameValue}
      secondaryBadge={
        <Badge className="bg-gray-500 text-white">
          {spanCount} span{spanCount !== 1 && "s"}
        </Badge>
      }
      timestamp=""
    />
  );

  return (
    <ItemContainer
      trigger={trigger}
      data={resourceSpans}
      defaultOpen={defaultOpen}
    >
      <div className="space-y-1 p-2">
        {resourceSpans.scopeSpans.flatMap((ss) =>
          ss.spans.map((span, idx) => (
            <SpanItem
              key={`${span.spanId}-${idx}`}
              span={span}
              defaultOpen={false}
            />
          ))
        )}
      </div>
    </ItemContainer>
  );
}

export function Trace({ data, receivedAt }: TraceProps) {
  const resourceCount = data.resourceSpans.length;
  const spanCount = data.resourceSpans.reduce(
    (total, rs) =>
      total + rs.scopeSpans.reduce((t, ss) => t + ss.spans.length, 0),
    0
  );

  const badges = (
    <>
      <CountBadge count={resourceCount} singular="Resource" />
      <CountBadge count={spanCount} singular="Span" />
    </>
  );

  return (
    <DrainContainer
      title="Trace Event"
      receivedAt={receivedAt}
      badges={badges}
      data={data}
      defaultOpen={false}
    >
      {data.resourceSpans.map((rs, index) => (
        <ResourceSpansItem key={index} resourceSpans={rs} defaultOpen={false} />
      ))}
    </DrainContainer>
  );
}
