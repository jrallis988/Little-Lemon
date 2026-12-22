"use client";

import type { LoopFilter } from "@/lib/types";
import { loopFilters } from "@/lib/mock/vibe-social";
import { cn } from "@/lib/utils";

export function LoopFilters({
  active,
  onChange,
  className,
}: {
  active: LoopFilter;
  onChange: (filter: LoopFilter) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex gap-2 overflow-x-auto pb-1", className)} role="tablist">
      {loopFilters.map((filter) => {
        const selected = active === filter.id;
        return (
          <button
            key={filter.id}
            type="button"
            role="tab"
            aria-selected={selected}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-sm font-black transition",
              selected
                ? "border-brand-light bg-brand text-white shadow-[0_10px_30px_rgba(255,122,24,0.35)]"
                : "border-surface-border bg-white text-navy-700 hover:border-brand-light/60 hover:text-navy-900"
            )}
            onClick={() => onChange(filter.id)}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
  );
}
