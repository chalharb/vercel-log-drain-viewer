import { ReactNode, useState } from "react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible";
import { Check, ChevronRight, Code, Copy } from "lucide-react";

export function JsonContainer({ data }: { data: unknown }) {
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
