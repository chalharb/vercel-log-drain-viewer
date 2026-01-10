"use client";

import { Badge } from "@/components/ui/badge";
import type { LogDrainEntry } from "@/lib/types/logs";
import {
  DrainContainer,
  ItemContainer,
  FieldGrid,
  CountBadge,
  ItemTrigger,
} from "./shared";
import { formatTimestamp } from "@/lib/utils";

interface LogEntryProps {
  data: LogDrainEntry[];
  receivedAt: number;
}

function getFields(entry: LogDrainEntry) {
  return [
    { label: "ID", value: entry.id },
    { label: "Timestamp", value: entry.timestamp },
    { label: "Level", value: entry.level },
    { label: "Source", value: entry.source },
    { label: "Message", value: entry.message },
    { label: "Project ID", value: entry.projectId },
    { label: "Project Name", value: entry.projectName },
    { label: "Deployment ID", value: entry.deploymentId },
    { label: "Build ID", value: entry.buildId },
    { label: "Host", value: entry.host },
    { label: "Path", value: entry.path },
    { label: "Entrypoint", value: entry.entrypoint },
    { label: "Destination", value: entry.destination },
    { label: "Type", value: entry.type },
    { label: "Status Code", value: entry.statusCode },
    { label: "Request ID", value: entry.requestId },
    { label: "Environment", value: entry.environment },
    { label: "Branch", value: entry.branch },
    { label: "Edge Type", value: entry.edgeType },
    { label: "Execution Region", value: entry.executionRegion },
    { label: "Trace ID", value: entry.traceId || entry["trace.id"] },
    { label: "Span ID", value: entry.spanId || entry["span.id"] },
    { label: "JA3 Digest", value: entry.ja3Digest },
    { label: "JA4 Digest", value: entry.ja4Digest },
    { label: "Proxy Method", value: entry.proxy?.method },
    { label: "Proxy Host", value: entry.proxy?.host },
    { label: "Proxy Path", value: entry.proxy?.path },
    { label: "Proxy Status", value: entry.proxy?.statusCode },
    { label: "Proxy Region", value: entry.proxy?.region },
    { label: "Proxy Cache", value: entry.proxy?.vercelCache },
    { label: "Proxy Path Type", value: entry.proxy?.pathType },
    { label: "Client IP", value: entry.proxy?.clientIp },
    { label: "WAF Action", value: entry.proxy?.wafAction },
    { label: "WAF Rule ID", value: entry.proxy?.wafRuleId },
  ];
}

function LogEntryItem({
  entry,
  defaultOpen = false,
}: {
  entry: LogDrainEntry;
  defaultOpen?: boolean;
}) {
  const timestamp = formatTimestamp(entry.timestamp);

  const trigger = (
    <ItemTrigger
      primaryBadge={
        <Badge className="bg-blue-600 text-white">{entry.level}</Badge>
      }
      title={entry.message || entry.path || entry.id}
      secondaryBadge={
        <Badge className="bg-gray-500 text-white">{entry.source}</Badge>
      }
      timestamp={timestamp}
    />
  );

  return (
    <ItemContainer trigger={trigger} data={entry} defaultOpen={defaultOpen}>
      <FieldGrid fields={getFields(entry)} />
    </ItemContainer>
  );
}

export function LogEntry({ data, receivedAt }: LogEntryProps) {
  const errors = data.filter(
    (e) => e.level === "error" || e.level === "fatal"
  ).length;
  const warnings = data.filter((e) => e.level === "warning").length;
  const info = data.filter((e) => e.level === "info").length;

  const badges = (
    <>
      {errors > 0 && <CountBadge count={errors} singular="Error" />}
      {warnings > 0 && <CountBadge count={warnings} singular="Warning" />}
      {info > 0 && <CountBadge count={info} singular="Info" />}
      {errors === 0 && warnings === 0 && info === 0 && (
        <CountBadge count={data.length} singular="Entry" plural="Entries" />
      )}
    </>
  );

  return (
    <DrainContainer
      title="Log Event"
      receivedAt={receivedAt}
      badges={badges}
      data={data}
      defaultOpen={false}
    >
      {data.map((entry, index) => (
        <LogEntryItem
          key={`${entry.id}-${index}`}
          entry={entry}
          defaultOpen={false}
        />
      ))}
    </DrainContainer>
  );
}
