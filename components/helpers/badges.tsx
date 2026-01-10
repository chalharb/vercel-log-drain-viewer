import { Badge } from "../ui/badge";

interface CountBadgeProps {
  count: number;
  singular: string;
  plural?: string;
  variant?: "default" | "destructive" | "secondary";
}

export function CountBadge({
  count,
  singular,
  plural,
  variant = "default",
}: CountBadgeProps) {
  if (count === 0) return null;

  const label = count === 1 ? singular : plural || `${singular}s`;

  return (
    <Badge variant={variant}>
      {count} {label}
    </Badge>
  );
}
