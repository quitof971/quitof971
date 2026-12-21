import type { ServiceOption } from "./validation";

/**
 * Builds a link to the contact form with the matching service preselected.
 * `formule` carries a more specific offer or topic name (e.g. "Site Internet
 * Vitrine") that the form pre-fills into the free message field.
 */
export function contactHref(service: ServiceOption, formule?: string): string {
  const params = new URLSearchParams({ offre: service });
  if (formule) params.set("formule", formule);
  return `/contact?${params.toString().replace(/\+/g, "%20")}`;
}
