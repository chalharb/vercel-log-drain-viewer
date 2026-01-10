import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTimestamp(timestamp: string | number | Date): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZoneName: "short",
  });
}

export interface Field {
  label: string;
  value?: string | number | null;
}

export function createField(
  label: string,
  value?: string | number | null
): Field {
  return { label, value };
}

export function filterDefinedFields(fields: Field[]): Field[] {
  return fields.filter(
    (f) => f.value !== undefined && f.value !== null && f.value !== ""
  );
}
