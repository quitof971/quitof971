import type { CompareOffer } from "@/content/diagnostics";
import { Reveal } from "./Reveal";
import { OfferCompareCard } from "./OfferCompareCard";

/**
 * Three comparison cards side by side on desktop (equal height, aligned
 * buttons), stacked on mobile.
 */
export function OfferCardsGrid({
  offers,
  detailHref,
}: {
  offers: CompareOffer[];
  detailHref?: string;
}) {
  const reservePriceNote = offers.some((offer) => offer.priceNote);

  return (
    <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-3">
      {offers.map((offer, index) => (
        <Reveal key={offer.id} delay={index * 0.1}>
          <OfferCompareCard offer={offer} detailHref={detailHref} reservePriceNote={reservePriceNote} />
        </Reveal>
      ))}
    </div>
  );
}
