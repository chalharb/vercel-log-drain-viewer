"use client";

import { useState, ReactNode } from "react";
import { ChevronRight, Code, Copy, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { formatTimestamp } from "@/lib/utils";

export function RawJson({ data }: { data: unknown }) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const jsonString = JSON.stringify(data, null, 2);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="py-2">
      <CollapsibleTrigger className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1 hover:cursor-pointer">
        <Code className="w-3 h-3" />
        <span>View Raw Data</span>
        <ChevronRight
          className={`w-3 h-3 transition-transform ${
            isOpen ? "rotate-90" : ""
          }`}
        />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="relative mx-2 mb-2">
          <button
            onClick={handleCopy}
            className="absolute top-2 right-6 p-1 rounded bg-background/80 hover:bg-background transition-colors hover:cursor-pointer"
            title="Copy to clipboard"
          >
            {copied ? (
              <Check className="w-4 h-4 text-green-500" />
            ) : (
              <Copy className="w-4 h-4 text-muted-foreground" />
            )}
          </button>
          <pre className="text-sm bg-muted p-2 pr-8 rounded overflow-x-auto max-h-64 overflow-y-auto">
            {jsonString}
          </pre>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function Cell({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) {
  if (value === undefined || value === null || value === "") return null;
  return (
    <div className="px-2 py-1">
      <span className="text-muted-foreground text-sm block">{label}</span>
      <div className="font-mono text-sm truncate" title={String(value)}>
        {value}
      </div>
    </div>
  );
}

export function FieldGrid({
  fields,
}: {
  fields: { label: string; value?: string | number | null }[];
}) {
  const definedFields = fields.filter(
    (f) => f.value !== undefined && f.value !== null && f.value !== ""
  );

  if (definedFields.length === 0) return null;

  return (
    <div className="p-2 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {definedFields.map((field) => (
        <Cell key={field.label} label={field.label} value={field.value} />
      ))}
    </div>
  );
}

interface DrainContainerProps {
  title: string;
  receivedAt: number;
  badges?: ReactNode;
  children: ReactNode;
  data: unknown;
  defaultOpen?: boolean;
}

export function DrainContainer({
  title,
  receivedAt,
  badges,
  children,
  data,
  defaultOpen = true,
}: DrainContainerProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <Collapsible
      open={isOpen}
      onOpenChange={setIsOpen}
      className="border-2 rounded-lg"
    >
      <CollapsibleTrigger className="flex items-center gap-2 w-full px-3 py-2 hover:bg-muted/50 pr-5 hover:cursor-pointer">
        <ChevronRight
          className={`w-4 h-4 shrink-0 transition-transform ${
            isOpen ? "rotate-90" : ""
          }`}
        />
        <span className="font-semibold">{title}</span>
        <div className="flex gap-1.5 ml-auto items-center">
          {badges}
          <span className="text-sm text-muted-foreground">
            {formatTimestamp(receivedAt)}
          </span>
        </div>
      </CollapsibleTrigger>

      <CollapsibleContent className="px-3">
        <div className="space-y-1">{children}</div>
        <RawJson data={data} />
      </CollapsibleContent>
    </Collapsible>
  );
}

interface ItemContainerProps {
  trigger: ReactNode;
  children: ReactNode;
  data: unknown;
  defaultOpen?: boolean;
}

export function ItemContainer({
  trigger,
  children,
  data,
  defaultOpen = false,
}: ItemContainerProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <Collapsible
      open={isOpen}
      onOpenChange={setIsOpen}
      className="border rounded-md"
    >
      <CollapsibleTrigger className="flex items-center gap-2 w-full px-2 py-2 text-left hover:bg-muted/50 transition-colors hover:cursor-pointer">
        <ChevronRight
          className={`w-3 h-3 shrink-0 transition-transform ${
            isOpen ? "rotate-90" : ""
          }`}
        />
        {trigger}
      </CollapsibleTrigger>

      <CollapsibleContent>
        <div className="border-t bg-muted/30">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function CountBadge({
  count,
  singular,
  plural,
}: {
  count: number;
  singular: string;
  plural?: string;
}) {
  if (count === 0) return null;
  return (
    <Badge>
      {count} {count === 1 ? singular : plural || `${singular}s`}
    </Badge>
  );
}

interface ItemTriggerProps {
  primaryBadge: ReactNode;
  title: string;
  secondaryBadge?: ReactNode;
  timestamp: string;
}

export function ItemTrigger({
  primaryBadge,
  title,
  secondaryBadge,
  timestamp,
}: ItemTriggerProps) {
  return (
    <>
      {primaryBadge}
      <span className="text-sm font-medium truncate flex-1 min-w-0 font-mono">
        {title}
      </span>
      <div className="items-center">
        {secondaryBadge}
        <span className="text-sm text-muted-foreground w-20 text-right pl-2">
          {timestamp}
        </span>
      </div>
    </>
  );
}
