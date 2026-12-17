import { Check, Info } from "lucide-react";
import type { Pack } from "@/content/packs";
import { packsSection } from "@/content/packs";
import { Button } from "./Button";
import { TiltCard } from "./TiltCard";

function DiscountBadge() {
  return (
    <div
      role="img"
      aria-label="Remise de 20 %"
      className="flex h-[5.5rem] w-[5.5rem] shrink-0 flex-col items-center justify-center rounded-full bg-gradient-to-br from-orange to-blue text-white shadow-[0_12px_32px_-8px_rgba(10,77,245,0.7)] ring-4 ring-white/10 sm:h-24 sm:w-24"
    >
      <span aria-hidden="true" className="font-heading text-2xl font-bold leading-none sm:text-3xl">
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
    <ul className="flex flex-col gap-2">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2.5 text-sm text-white/85">
          <Check className={`mt-0.5 h-4 w-4 shrink-0 ${accent}`} aria-hidden="true" />
          {item}
        </li>
      ))}
    </ul>
  );
}

export function PackCard({ pack }: { pack: Pack }) {
  return (
    <TiltCard className="relative flex h-full flex-col gap-6 overflow-hidden rounded-3xl border border-orange/40 bg-dark p-6 text-white shadow-[0_24px_60px_-24px_rgba(10,77,245,0.5)] sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_40%_at_100%_0%,rgba(139,47,239,0.22),transparent),radial-gradient(50%_35%_at_0%_100%,rgba(10,77,245,0.2),transparent)]"
      />

      <div className="relative flex items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-orange-light">Pack phare</span>
          <h3 className="font-heading text-2xl font-bold uppercase tracking-wide sm:text-3xl">{pack.name}</h3>
          <p className="font-heading text-base font-medium text-orange-light">{pack.signature}</p>
        </div>
        <DiscountBadge />
      </div>

      <p className="relative text-sm leading-relaxed text-white/70">{pack.presentation}</p>

      <div className="relative flex flex-col gap-3 rounded-2xl border border-orange-light/30 bg-white/[0.04] p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h4 className="font-heading text-base font-semibold text-orange-light">{packsSection.initialLabel}</h4>
          <span className="text-xs font-medium uppercase tracking-wide text-white/50">{packsSection.initialKind}</span>
        </div>
        <p className="text-xs leading-relaxed text-white/60">{pack.initial.description}</p>
        <p className="text-sm font-semibold">Prestations initiales</p>
        <ItemList items={pack.initial.items} accent="text-orange-light" />
      </div>

      <div className="relative flex flex-col gap-3 rounded-2xl border border-blue/50 bg-white/[0.04] p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h4 className="font-heading text-base font-semibold text-[#C79BFF]">{packsSection.monthlyLabel}</h4>
          <span className="text-xs font-medium uppercase tracking-wide text-white/50">{packsSection.monthlyKind}</span>
        </div>
        <p className="text-xs leading-relaxed text-white/60">{pack.monthly.description}</p>
        <p className="text-sm font-semibold">{pack.monthly.title}</p>
        <ItemList items={pack.monthly.items} accent="text-[#C79BFF]" />
      </div>

      <div className="relative flex flex-col gap-2 rounded-2xl bg-white/[0.06] p-5">
        <p className="font-heading text-lg font-semibold">{packsSection.discountText}</p>
        <p className="text-xs leading-relaxed text-white/60">{packsSection.discountBasis}</p>
      </div>

      <div className="relative mt-auto flex flex-col gap-4">
        <div className="flex flex-col gap-1.5 border-t border-white/10 pt-5">
          <p className="font-heading text-xl font-semibold">{packsSection.quoteLabel}</p>
          <p className="flex items-start gap-2 text-xs leading-relaxed text-white/60">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-light" aria-hidden="true" />
            {pack.quoteNote}
          </p>
        </div>
        <Button href={pack.href} className="w-full">
          {pack.cta}
        </Button>
      </div>
    </TiltCard>
  );
}
