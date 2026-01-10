"use client";

import { useState, ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { formatTimestamp } from "@/lib/utils";
import { JsonContainer } from "../helpers/json-container";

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
        <span className="font-semibold truncate">{title}</span>
        <div className="flex gap-1.5 ml-auto items-center">
          {badges}
          <span className="text-sm text-muted-foreground truncate">
            {formatTimestamp(receivedAt)}
          </span>
        </div>
      </CollapsibleTrigger>

      <CollapsibleContent className="px-3">
        <div className="space-y-1">{children}</div>
        <JsonContainer data={data} />
      </CollapsibleContent>
    </Collapsible>
  );
}
