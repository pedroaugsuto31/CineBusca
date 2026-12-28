"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { ADULT_OPTIONS, buildCatalogHref, type AdultFilter } from "@/lib/search-params";

type AdultFilterSelectProps = {
  id: string;
  value: AdultFilter;
  query: string;
};

export function AdultFilterSelect({ id, value, query }: AdultFilterSelectProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [current, setCurrent] = useOptimistic(value);

  return (
    <div className={pending ? "opacity-60" : undefined} aria-busy={pending}>
      <label htmlFor={id} className="sr-only">
        Conteúdo adulto
      </label>
      <select
        id={id}
        className="field w-full"
        value={current}
        onChange={(event) => {
          const option = ADULT_OPTIONS.find((item) => item.value === event.target.value);
          if (!option) return;
          startTransition(() => {
            setCurrent(option.value);
            router.push(buildCatalogHref("/", { query, adult: option.value }), { scroll: false });
          });
        }}
      >
        {ADULT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
