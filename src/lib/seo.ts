import { site } from "@/lib/site-config";

/** URL absoluta; devolve '' enquanto site.url estiver vazio. */
export function absoluteUrl(path: string): string {
  if (!site.url) return "";
  return new URL(path, site.url).toString();
}

type HeadInput = {
  title: string;
  description: string;
  path: string;
  /** Usa o título exatamente como informado (sem " | Marca"). */
  fullTitle?: boolean;
  /** Páginas só de demonstração: pede aos buscadores para não indexar. */
  noindex?: boolean;
};

export function pageHead({ title, description, path, fullTitle, noindex }: HeadInput) {
  const fullTitleText = fullTitle ? title : `${title} | ${site.name}`;
  const url = absoluteUrl(path);
  const imageUrl = absoluteUrl(site.ogImage.src);
  return {
    meta: [
      { title: fullTitleText },
      { name: "description", content: description },
      ...(noindex ? [{ name: "robots", content: "noindex, nofollow" }] : []),
      { property: "og:title", content: fullTitleText },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "pt_BR" },
      { property: "og:site_name", content: site.name },
      { name: "twitter:card", content: imageUrl ? "summary_large_image" : "summary" },
      { name: "twitter:title", content: fullTitleText },
      { name: "twitter:description", content: description },
      ...(url ? [{ property: "og:url", content: url }] : []),
      ...(imageUrl
        ? [
            { property: "og:image", content: imageUrl },
            { property: "og:image:alt", content: site.ogImage.alt },
            { name: "twitter:image", content: imageUrl },
          ]
        : []),
    ],
    links: url ? [{ rel: "canonical", href: url }] : [],
  };
}

/** JSON-LD LocalBusiness só com os campos preenchidos. */
export function localBusinessJsonLd(): Record<string, unknown> {
  const imageUrl = absoluteUrl(site.ogImage.src);
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: site.name,
    description: site.seoDescription,
    ...(site.phone ? { telephone: site.phone } : {}),
    ...(site.url ? { url: site.url } : {}),
    ...(imageUrl ? { image: imageUrl } : {}),
    ...(site.instagram ? { sameAs: [site.instagram] } : {}),
    ...(site.openingHoursSchema ? { openingHours: site.openingHoursSchema } : {}),
    ...(site.address.street
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: site.address.street,
            addressLocality: site.address.city,
            addressRegion: site.address.state,
            postalCode: site.address.postalCode,
            addressCountry: "BR",
          },
        }
      : {}),
  };
}

export function jsonLdScript(data: Record<string, unknown>) {
  return { type: "application/ld+json", children: JSON.stringify(data).replace(/</g, "\\u003c") };
}
