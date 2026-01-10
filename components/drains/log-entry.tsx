"use client";

import { Badge } from "@/components/ui/badge";
import { DrainContainer } from "@/components/helpers/drain-container";
import { ItemContainer, ItemTrigger } from "@/components/helpers/item";
import { CountBadge } from "../helpers/badges";
import { FieldGrid } from "../helpers/data-grid";
import { formatTimestamp } from "@/lib/utils";
import { createField, type Field } from "@/lib/utils";
import type { LogDrainEntry } from "@/lib/types/logs";

interface LogEntryProps {
  data: LogDrainEntry[];
  receivedAt: number;
}

function getLogFields(entry: LogDrainEntry): Field[] {
  return [
    // Core fields
    createField("ID", entry.id),
    createField("Timestamp", entry.timestamp),
    createField("Level", entry.level),
    createField("Source", entry.source),
    createField("Message", entry.message),

    // Project info
    createField("Project ID", entry.projectId),
    createField("Project Name", entry.projectName),
    createField("Deployment ID", entry.deploymentId),
    createField("Build ID", entry.buildId),
    createField("Environment", entry.environment),
    createField("Branch", entry.branch),

    // Request info
    createField("Host", entry.host),
    createField("Path", entry.path),
    createField("Entrypoint", entry.entrypoint),
    createField("Destination", entry.destination),
    createField("Type", entry.type),
    createField("Status Code", entry.statusCode),
    createField("Request ID", entry.requestId),

    // Execution info
    createField("Edge Type", entry.edgeType),
    createField("Execution Region", entry.executionRegion),

    // Trace correlation
    createField("Trace ID", entry.traceId || entry["trace.id"]),
    createField("Span ID", entry.spanId || entry["span.id"]),

    // Security
    createField("JA3 Digest", entry.ja3Digest),
    createField("JA4 Digest", entry.ja4Digest),

    // Proxy fields
    createField("Proxy Method", entry.proxy?.method),
    createField("Proxy Host", entry.proxy?.host),
    createField("Proxy Path", entry.proxy?.path),
    createField("Proxy Status", entry.proxy?.statusCode),
    createField("Proxy Region", entry.proxy?.region),
    createField("Proxy Cache", entry.proxy?.vercelCache),
    createField("Proxy Path Type", entry.proxy?.pathType),
    createField("Client IP", entry.proxy?.clientIp),
    createField("WAF Action", entry.proxy?.wafAction),
    createField("WAF Rule ID", entry.proxy?.wafRuleId),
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
  const title = entry.message || entry.path || entry.id;

  const trigger = (
    <ItemTrigger
      primaryBadge={
        <Badge className="bg-blue-600 text-white">{entry.level}</Badge>
      }
      title={title}
      secondaryBadge={
        <Badge className="bg-gray-500 text-white">{entry.source}</Badge>
      }
      timestamp={timestamp}
    />
  );

  return (
    <ItemContainer trigger={trigger} data={entry} defaultOpen={defaultOpen}>
      <FieldGrid fields={getLogFields(entry)} />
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
      {errors > 0 && (
        <CountBadge count={errors} singular="Error" variant="destructive" />
      )}
      {warnings > 0 && (
        <CountBadge count={warnings} singular="Warning" variant="secondary" />
      )}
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
