import { Field, filterDefinedFields, formatTimestamp } from "@/lib/utils";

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

export function FieldGrid({ fields }: { fields: Field[] }) {
  const definedFields = filterDefinedFields(fields);

  if (definedFields.length === 0) return null;

  return (
    <div className="p-2 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {definedFields.map((field) => (
        <Cell key={field.label} label={field.label} value={field.value} />
      ))}
    </div>
  );
}
