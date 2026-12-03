"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import type { CompareOffer } from "@/content/diagnostics";
import { Button } from "./Button";
import { Badge } from "./Badge";
import { TiltCard } from "./TiltCard";

export function OfferCompareCard({
  offer,
  detailHref,
  reservePriceNote = false,
}: {
  offer: CompareOffer;
  /** When set, the card links to a dedicated page instead of expanding in place. */
  detailHref?: string;
  /** Keeps the price block the same height as sibling cards that carry a price note. */
  reservePriceNote?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const featured = Boolean(offer.featured);
  const expandable = !detailHref && Boolean(offer.included?.length || offer.deliverables?.length);

  const muted = featured ? "text-white/60" : "text-steel";
  const accent = featured ? "text-orange-light" : "text-orange";
  const divider = featured ? "border-white/10" : "border-border";

  return (
    <TiltCard
      className={`relative flex flex-col gap-6 rounded-2xl border p-6 sm:p-8 ${
        featured
          ? "border-orange bg-dark text-white shadow-[0_24px_60px_-24px_rgba(10,77,245,0.45)]"
          : "border-border bg-white text-black"
      }`}
    >
      {offer.badge ? (
        <Badge
          tone="orange"
          className="min-w-0 max-w-full self-start whitespace-normal text-center sm:absolute sm:-top-3 sm:left-6 sm:max-w-[calc(100%-3rem)] sm:whitespace-nowrap"
        >
          {offer.badge}
        </Badge>
      ) : null}

      <div className="flex flex-col gap-2">
        <h3 className="font-heading text-2xl font-semibold">{offer.name}</h3>
        <p className={`text-sm font-medium ${accent}`}>{offer.profile}</p>
        <p className={`text-sm leading-relaxed ${featured ? "text-white/70" : "text-steel"}`}>{offer.description}</p>
      </div>

      <div className={`flex flex-col gap-1 border-t pt-6 ${divider}`}>
        <p className="font-heading text-3xl font-semibold">{offer.price}</p>
        {offer.priceNote ? (
          <p className={`text-xs ${muted}`}>{offer.priceNote}</p>
        ) : reservePriceNote ? (
          <p aria-hidden="true" className="hidden text-xs lg:block">
            &nbsp;
          </p>
        ) : null}
      </div>

      <ul className={`flex flex-col gap-2.5 border-t pt-6 ${divider}`}>
        {offer.highlights.map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-sm">
            <Check className={`mt-0.5 h-4 w-4 shrink-0 ${accent}`} aria-hidden="true" />
            <span className={featured ? "text-white/85" : "text-black/80"}>
              <span className="sr-only">Inclus : </span>
              {item}
            </span>
          </li>
        ))}
      </ul>

      {offer.keyOutput ? (
        <p
          className={`rounded-xl px-4 py-3 text-sm ${
            featured ? "bg-white/5 text-white/85" : "bg-orange/5 text-black/80"
          }`}
        >
          <span className={`block text-xs font-semibold uppercase tracking-wide ${accent}`}>
            {offer.keyOutput.label}
          </span>
          {offer.keyOutput.value}
        </p>
      ) : null}

      {expandable ? (
        <div className="flex flex-col">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((value) => !value)}
            className={`inline-flex w-fit items-center gap-1.5 text-sm font-semibold ${accent}`}
          >
            {open ? "Masquer les détails" : "Voir tous les détails"}
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>

          <div
            id={panelId}
            inert={!open}
            className={`grid transition-all duration-300 ease-out ${
              open ? "mt-5 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="overflow-hidden">
              <div className="flex flex-col gap-5">
                {offer.included?.length ? (
                  <div>
                    <p className="mb-3 font-heading text-sm font-semibold">Éléments inclus</p>
                    <ul className="flex flex-col gap-2">
                      {offer.included.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-sm">
                          <Check className={`mt-0.5 h-4 w-4 shrink-0 ${accent}`} aria-hidden="true" />
                          <span className={featured ? "text-white/80" : "text-black/75"}>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {offer.deliverables?.length ? (
                  <div className={`border-t pt-5 ${divider}`}>
                    <p className="mb-3 font-heading text-sm font-semibold">Livrables</p>
                    <ul className="flex flex-col gap-2">
                      {offer.deliverables.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-sm">
                          <Check className={`mt-0.5 h-4 w-4 shrink-0 ${accent}`} aria-hidden="true" />
                          <span className={featured ? "text-white/80" : "text-black/75"}>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {detailHref ? (
        <Link href={detailHref} className={`inline-flex w-fit items-center gap-1.5 text-sm font-semibold ${accent} hover:underline`}>
          Voir tous les détails
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      ) : null}

      <Button href={offer.href} variant="primary" className="mt-auto w-full">
        {offer.cta}
      </Button>
    </TiltCard>
  );
}
