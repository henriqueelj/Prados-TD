import { getRating, type PlatformId, type RatingEntry } from "@/lib/ratings";
import { ratingExamples, reviewExamples } from "@/lib/review-examples";
import { site, type Review } from "@/lib/site-config";

export type PlatformCard = {
  id: PlatformId;
  name: string;
  /** Nota e quantidade a exibir (real ou, no modo protótipo, de exemplo). */
  entry: RatingEntry | null;
  /** true = nota fictícia de exemplo (exibida com selo). */
  example: boolean;
  link: { label: string; href: string } | null;
};

const WHERE: Record<PlatformId, string> = {
  google: "no Google",
  ifood: "no iFood",
  ninetynine: "no 99",
};

function linkFor(id: PlatformId): PlatformCard["link"] {
  if (id === "google") {
    return site.ratings.google.url
      ? { label: site.reviewsText.googleLink, href: site.ratings.google.url }
      : null;
  }
  if (id === "ifood") {
    return site.channels.ifood ? { label: site.cta.ifood, href: site.channels.ifood } : null;
  }
  return site.channels.noveNove ? { label: site.cta.noveNove, href: site.channels.noveNove } : null;
}

/** Cards-resumo por plataforma. Notas reais têm prioridade; as de exemplo só existem no modo protótipo. */
export function getPlatformCards(): PlatformCard[] {
  const ids: PlatformId[] = ["google", "ifood", "ninetynine"];
  return ids.map((id) => {
    const real = getRating(id);
    if (real) {
      return {
        id,
        name: site.reviewsText.platforms[id],
        entry: real,
        example: false,
        link: linkFor(id),
      };
    }
    if (site.reviewsPrototype && ratingExamples && id !== "google") {
      const sample = ratingExamples[id];
      const entry: RatingEntry = {
        id,
        where: WHERE[id],
        rating: sample.rating,
        count: sample.count,
        url: "",
      };
      return { id, name: site.reviewsText.platforms[id], entry, example: true, link: linkFor(id) };
    }
    return {
      id,
      name: site.reviewsText.platforms[id],
      entry: null,
      example: false,
      link: linkFor(id),
    };
  });
}

/**
 * Comentários a exibir: se houver algum real (example !== true), só os reais;
 * senão, no modo protótipo, os de exemplo; senão, nenhum.
 */
export function getVisibleReviews(): Review[] {
  const real = site.reviews.filter((review) => review.example !== true);
  if (real.length > 0) return real;
  return site.reviewsPrototype ? reviewExamples : [];
}
