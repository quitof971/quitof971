import { Check, Minus } from "lucide-react";
import type { CompareRow } from "@/content/diagnostics";

function Cell({ value }: { value: string }) {
  if (value === "Inclus" || value === "✓") {
    return (
      <span className="inline-flex items-center gap-1.5 font-medium text-black">
        <Check className="h-4 w-4 shrink-0 text-orange" aria-hidden="true" />
        {value === "✓" ? <span className="sr-only">Inclus</span> : "Inclus"}
      </span>
    );
  }
  if (value === "Non inclus" || value === "—") {
    return (
      <span className="inline-flex items-center gap-1.5 text-steel">
        <Minus className="h-4 w-4 shrink-0" aria-hidden="true" />
        {value === "—" ? <span className="sr-only">Non inclus</span> : "Non inclus"}
      </span>
    );
  }
  return <span className="text-black/80">{value}</span>;
}

export function ComparisonTable({
  columns,
  rows,
  highlightIndex,
  firstColumnLabel = "Fonctionnalité",
  caption,
}: {
  columns: string[];
  rows: CompareRow[];
  highlightIndex?: number;
  firstColumnLabel?: string;
  caption?: string;
}) {
  return (
    <div className="relative overflow-x-auto rounded-2xl border border-border" tabIndex={0} role="region" aria-label={caption ?? "Tableau comparatif"}>
      <table className="w-full min-w-[720px] border-collapse text-sm">
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead>
          <tr className="bg-[#F7F8FA]">
            <th scope="col" className="sticky left-0 z-10 bg-[#F7F8FA] px-5 py-4 text-left font-heading text-sm font-semibold text-black">
              {firstColumnLabel}
            </th>
            {columns.map((column, index) => (
              <th
                key={column}
                scope="col"
                className={`px-5 py-4 text-left font-heading text-sm font-semibold ${
                  index === highlightIndex ? "text-orange" : "text-black"
                }`}
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={row.feature} className={rowIndex % 2 === 1 ? "bg-[#FBFBFC]" : "bg-white"}>
              <th
                scope="row"
                className={`sticky left-0 z-10 px-5 py-3.5 text-left font-medium text-black ${
                  rowIndex % 2 === 1 ? "bg-[#FBFBFC]" : "bg-white"
                }`}
              >
                {row.feature}
              </th>
              {row.values.map((value, columnIndex) => (
                <td
                  key={`${row.feature}-${columnIndex}`}
                  className={`px-5 py-3.5 ${columnIndex === highlightIndex ? "bg-orange/5" : ""}`}
                >
                  <Cell value={value} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
