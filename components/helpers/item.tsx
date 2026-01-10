import { ReactNode, useState } from "react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible";
import { ChevronRight } from "lucide-react";

interface ItemContainerProps {
  trigger: ReactNode;
  children: ReactNode;
  data: unknown;
  defaultOpen?: boolean;
}

interface ItemTriggerProps {
  primaryBadge: ReactNode;
  title: string;
  secondaryBadge?: ReactNode;
  timestamp: string;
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
      <div className="flex items-center gap-2">
        {secondaryBadge}
        {timestamp && (
          <span className="text-sm text-muted-foreground w-20 text-right">
            {timestamp}
          </span>
        )}
      </div>
    </>
  );
}
