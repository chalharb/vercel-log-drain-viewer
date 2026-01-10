"use client";

import { useEffect, useState, useMemo } from "react";
import {
  Filter,
  ArrowUpDown,
  ChevronDown,
  Search,
  X,
  RotateCcw,
  GithubIcon,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { DemoButton } from "@/components/demo-button";
import { LogEntry } from "@/components/drains/log-entry";
import { Trace } from "@/components/drains/trace";
import { WebAnalytics } from "@/components/drains/web-analytics";
import { SpeedInsight } from "@/components/drains/speed-insight";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import type { LogDrainEntry } from "@/lib/types/logs";
import type { Traces } from "@/lib/types/traces";
import type { WebAnalyticsEvent } from "@/lib/types/web-analytics";
import type { SpeedInsightsMetric } from "@/lib/types/speed-insights";

type DrainEventType =
  | "vercel-log"
  | "vercel-trace"
  | "vercel-analytics"
  | "vercel-speed";

interface DrainEvent {
  type: DrainEventType;
  data: LogDrainEntry[] | Traces | WebAnalyticsEvent[] | SpeedInsightsMetric[];
}

interface EventWithId extends DrainEvent {
  id: string;
  receivedAt: number;
}

type SortOrder = "newest" | "oldest";

const EVENT_TYPE_LABELS: Record<DrainEventType, string> = {
  "vercel-log": "Logs",
  "vercel-trace": "Traces",
  "vercel-analytics": "Analytics",
  "vercel-speed": "Speed Insights",
};

export default function Home() {
  const [events, setEvents] = useState<EventWithId[]>([]);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<Record<DrainEventType, boolean>>({
    "vercel-log": true,
    "vercel-trace": true,
    "vercel-analytics": true,
    "vercel-speed": true,
  });
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let mounted = true;
    let eventSource: EventSource | null = null;
    let reconnectTimeout: NodeJS.Timeout | null = null;

    const connect = () => {
      if (!mounted) return;

      eventSource = new EventSource("/api/sse");

      eventSource.addEventListener("connected", () => {
        if (mounted) {
          setConnected(true);
          setError(null);
        }
      });

      eventSource.addEventListener("drain", (event) => {
        if (!mounted) return;
        try {
          const parsed = JSON.parse(event.data) as DrainEvent;
          const eventWithId: EventWithId = {
            ...parsed,
            id: crypto.randomUUID(),
            receivedAt: Date.now(),
          };
          setEvents((prev) => [eventWithId, ...prev].slice(0, 100));
        } catch (e) {
          console.error("Failed to parse SSE event:", e);
        }
      });

      // Handle server-initiated reconnect (before Vercel timeout)
      eventSource.addEventListener("reconnect", () => {
        if (!mounted) return;
        eventSource?.close();
        // Reconnect immediately
        reconnectTimeout = setTimeout(connect, 100);
      });

      eventSource.onerror = () => {
        if (!mounted) return;

        if (eventSource?.readyState === EventSource.CLOSED) {
          setConnected(false);
          setError("Connection lost. Reconnecting...");
          // EventSource will auto-reconnect, but let's ensure we reconnect
          eventSource?.close();
          reconnectTimeout = setTimeout(connect, 3000);
        }
      };
    };

    connect();

    return () => {
      mounted = false;
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
      eventSource?.close();
    };
  }, []);

  const toggleFilter = (type: DrainEventType) => {
    setFilters((prev) => ({ ...prev, [type]: !prev[type] }));
  };

  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  const hasActiveFilters =
    activeFilterCount < 4 || sortOrder !== "newest" || searchQuery !== "";

  const resetFilters = () => {
    setFilters({
      "vercel-log": true,
      "vercel-trace": true,
      "vercel-analytics": true,
      "vercel-speed": true,
    });
    setSortOrder("newest");
    setSearchQuery("");
  };

  const matchesSearch = (event: EventWithId, query: string): boolean => {
    if (!query.trim()) return true;
    const lowerQuery = query.toLowerCase();
    const jsonString = JSON.stringify(event.data).toLowerCase();
    return jsonString.includes(lowerQuery);
  };

  const filteredAndSortedEvents = useMemo(() => {
    const filtered = events.filter(
      (e) => filters[e.type] && matchesSearch(e, searchQuery)
    );
    return sortOrder === "newest" ? filtered : [...filtered].reverse();
  }, [events, filters, sortOrder, searchQuery]);

  const renderEvent = (event: EventWithId) => {
    switch (event.type) {
      case "vercel-log":
        return (
          <LogEntry
            key={event.id}
            data={event.data as LogDrainEntry[]}
            receivedAt={event.receivedAt}
          />
        );
      case "vercel-trace":
        return (
          <Trace
            key={event.id}
            data={event.data as Traces}
            receivedAt={event.receivedAt}
          />
        );
      case "vercel-analytics":
        return (
          <WebAnalytics
            key={event.id}
            data={event.data as WebAnalyticsEvent[]}
            receivedAt={event.receivedAt}
          />
        );
      case "vercel-speed":
        return (
          <SpeedInsight
            key={event.id}
            data={event.data as SpeedInsightsMetric[]}
            receivedAt={event.receivedAt}
          />
        );
      default:
        return null;
    }
  };

  return (
    <>
      <div className="min-h-screen 2xl:max-w-3/4 mx-auto p-4">
        <header className="mb-6 flex flex-row justify-between">
          <h1 className="scroll-m-20 text-2xl md:text-4xl font-extrabold tracking-tight text-balance">
            Vercel Log Drain Viewer
          </h1>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="outline" asChild>
              <a
                href="https://github.com/chalharb/vercel-log-drain-viewer"
                target="_blank"
                rel="noopener noreferrer"
              >
                <GithubIcon />
              </a>
            </Button>
          </div>
        </header>

        {/* Filters Section */}
        <div className="flex flex-col gap-3 text-sm mb-4">
          {/* First row: Status, Count, Demo */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <div
                className={`w-2 h-2 rounded-full ${
                  connected ? "bg-green-500" : "bg-red-500"
                }`}
              />
              <span>{connected ? "Connected" : "Disconnected"}</span>
            </div>
            <span className="text-muted-foreground">
              Showing {filteredAndSortedEvents.length} of {events.length}
            </span>
            <div className="ml-auto">
              <DemoButton />
            </div>
          </div>

          {/* Second row: Search, Filter, Sort, Reset */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Search Input */}
            <div className="relative flex-1 min-w-[100px]">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-8 h-8 w-full"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Filter Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <Filter className="w-4 h-4" />
                  Filter
                  {activeFilterCount < 4 && (
                    <span className="ml-1 text-muted-foreground">
                      ({activeFilterCount})
                    </span>
                  )}
                  <ChevronDown className="w-3 h-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Event Types</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {(Object.keys(EVENT_TYPE_LABELS) as DrainEventType[]).map(
                  (type) => (
                    <DropdownMenuCheckboxItem
                      key={type}
                      checked={filters[type]}
                      onCheckedChange={() => toggleFilter(type)}
                    >
                      {EVENT_TYPE_LABELS[type]}
                    </DropdownMenuCheckboxItem>
                  )
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Sort Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <ArrowUpDown className="w-4 h-4" />
                  {sortOrder === "newest" ? "Newest" : "Oldest"}
                  <ChevronDown className="w-3 h-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Sort Order</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuRadioGroup
                  value={sortOrder}
                  onValueChange={(v) => setSortOrder(v as SortOrder)}
                >
                  <DropdownMenuRadioItem value="newest">
                    Newest First
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="oldest">
                    Oldest First
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Reset Button */}
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={resetFilters}>
                <RotateCcw className="w-4 h-4" />
                Reset
              </Button>
            )}
          </div>
        </div>

        <main className="space-y-2">
          {error && <span className="text-yellow-500">{error}</span>}
          {events.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>No events received yet.</p>
              <p className="text-sm mt-2">
                POST data to /api/drains/logs, /api/drains/traces,
                /api/drains/analytics, or /api/drains/speed-insights
              </p>
            </div>
          ) : filteredAndSortedEvents.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>No events match the current filter.</p>
            </div>
          ) : (
            filteredAndSortedEvents.map(renderEvent)
          )}
        </main>
      </div>
    </>
  );
}
