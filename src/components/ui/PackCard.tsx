"use client";

import { useId } from "react";
import { Check, ChevronDown, Percent, Plus } from "lucide-react";
import type { Pack } from "@/content/packs";
import { packsSection } from "@/content/packs";
import { Button } from "./Button";
import { TiltCard } from "./TiltCard";

function DiscountBadge() {
  return (
    <div
      role="img"
      aria-label="Remise de 20 %"
      className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-full bg-gradient-to-br from-orange to-blue text-white shadow-[0_12px_32px_-8px_rgba(10,77,245,0.7)] ring-4 ring-white/10 sm:h-[5.5rem] sm:w-[5.5rem]"
    >
      <span aria-hidden="true" className="font-heading text-2xl font-bold leading-none sm:text-[1.75rem]">
        {packsSection.discountLabel}
      </span>
      <span aria-hidden="true" className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-white/85">
        de remise
      </span>
    </div>
  );
}

function ItemList({ items, accent }: { items: string[]; accent: string }) {
  return (
    <ul className="flex flex-col gap-1.5">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2.5 text-sm text-white/85">
          <Check className={`mt-0.5 h-4 w-4 shrink-0 ${accent}`} aria-hidden="true" />
          {item}
        </li>
      ))}
    </ul>
  );
}

export function PackCard({
  pack,
  open,
  onToggle,
}: {
  pack: Pack;
  open: boolean;
  onToggle: () => void;
}) {
  const baseId = useId();
  const buttonId = `${baseId}-toggle`;
  const panelId = `${baseId}-details`;

  return (
    <TiltCard className="relative flex h-full flex-col gap-5 overflow-hidden rounded-3xl border border-orange/40 bg-dark p-6 text-white shadow-[0_24px_60px_-24px_rgba(10,77,245,0.5)] sm:p-7">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_40%_at_100%_0%,rgba(139,47,239,0.22),transparent),radial-gradient(50%_35%_at_0%_100%,rgba(10,77,245,0.2),transparent)]"
      />

      {/* Top: name + discount */}
      <div className="relative flex items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-orange-light">Pack phare</span>
          <h3 className="font-heading text-2xl font-bold uppercase tracking-wide sm:text-3xl">
            <span className="sr-only">Pack </span>
            {pack.name}
          </h3>
        </div>
        <DiscountBadge />
      </div>

      <p className="relative font-heading text-base font-medium leading-snug text-orange-light">
        «&nbsp;{pack.signature}&nbsp;»
      </p>

      {/* Included */}
      <div className="relative flex flex-col gap-2.5">
        <p className="text-sm font-semibold">{packsSection.includedLabel}</p>
        <ItemList items={pack.included} accent="text-orange-light" />
      </div>

      {/* Pricing */}
      <div className="relative flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.05] p-4">
        <p className="text-sm font-semibold">{packsSection.pricingLabel}</p>
        <div className="flex flex-wrap items-center gap-2 text-sm font-medium">
          <span className="rounded-full border border-orange-light/40 px-3 py-1 text-orange-light">
            {packsSection.initialLabel}
          </span>
          <Plus className="h-4 w-4 shrink-0 text-white/50" aria-label="plus" />
          <span className="rounded-full border border-blue/60 px-3 py-1 text-[#C79BFF]">
            {packsSection.monthlyLabel}
          </span>
        </div>
        <p className="font-heading text-lg font-semibold">{packsSection.quoteLabel}</p>
        <p className="flex items-start gap-2 text-sm text-white/80">
          <Percent className="mt-0.5 h-4 w-4 shrink-0 text-orange-light" aria-hidden="true" />
          {packsSection.discountMention}
        </p>
      </div>

      {/* Expandable details */}
      <div className="relative flex flex-col">
        <button
          id={buttonId}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="inline-flex w-fit items-center gap-1 rounded-md py-1 text-sm font-medium text-white/70 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-light"
        >
          {open ? packsSection.less : packsSection.more}
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-300 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>

        <div
          id={panelId}
          role="region"
          aria-labelledby={buttonId}
          inert={!open}
          className={`grid transition-all duration-300 ease-out motion-reduce:transition-none ${
            open ? "mt-4 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-3 rounded-2xl border border-orange-light/30 bg-white/[0.04] p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <h4 className="font-heading text-sm font-semibold text-orange-light">
                    {packsSection.initialListTitle}
                  </h4>
                  <span className="text-xs font-medium uppercase tracking-wide text-white/50">
                    {packsSection.initialLabel} · {packsSection.initialKind}
                  </span>
                </div>
                <ItemList items={pack.initial.items} accent="text-orange-light" />
              </div>

              <div className="flex flex-col gap-3 rounded-2xl border border-blue/50 bg-white/[0.04] p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <h4 className="font-heading text-sm font-semibold text-[#C79BFF]">{pack.monthly.title}</h4>
                  <span className="text-xs font-medium uppercase tracking-wide text-white/50">
                    {packsSection.monthlyLabel} · {packsSection.monthlyKind}
                  </span>
                </div>
                <ItemList items={pack.monthly.items} accent="text-[#C79BFF]" />
              </div>

              <p className="text-xs leading-relaxed text-white/70">{pack.adaptation}</p>
              <p className="text-xs leading-relaxed text-white/55">{packsSection.discountScope}</p>
            </div>
          </div>
        </div>
      </div>

      <Button href={pack.href} className="relative mt-auto w-full">
        {pack.cta}
        <span className="sr-only"> {pack.name}</span>
      </Button>
    </TiltCard>
  );
}
