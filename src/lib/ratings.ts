import { site } from "@/lib/site-config";

export type PlatformId = "google" | "ifood" | "ninetynine";

export type RatingEntry = {
  id: PlatformId;
  /** Ex.: "no Google" */
  where: string;
  rating: number;
  /** número ou texto como "50+" */
  count: number | string;
  url: string;
};

const PLATFORMS: { id: PlatformId; where: string }[] = [
  { id: "google", where: "no Google" },
  { id: "ifood", where: "no iFood" },
  { id: "ninetynine", where: "no 99" },
];

/** Avaliação de uma plataforma, ou undefined se rating ou count não estiverem preenchidos. */
export function getRating(id: PlatformId): RatingEntry | undefined {
  const platform = PLATFORMS.find((p) => p.id === id);
  const data = site.ratings[id];
  if (!platform) return undefined;
  if (typeof data.rating !== "number" || data.rating <= 0 || data.rating > 5) return undefined;
  const okCount =
    (typeof data.count === "number" && data.count > 0) ||
    (typeof data.count === "string" && data.count.trim() !== "");
  if (!okCount) return undefined;
  return { id, where: platform.where, rating: data.rating, count: data.count, url: data.url };
}

/** Todas as avaliações preenchidas, na ordem Google, iFood, 99. */
export function getRatings(): RatingEntry[] {
  return PLATFORMS.map((p) => getRating(p.id)).filter((r): r is RatingEntry => r !== undefined);
}

export function formatRating(value: number): string {
  return value.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function countLabel(count: number | string): string {
  if (typeof count === "string") return `${count} avaliações`;
  return `${count} ${count === 1 ? "avaliação" : "avaliações"}`;
}

/** "4,4 · 35 avaliações no Google" */
export function ratingText(entry: RatingEntry): string {
  return `${formatRating(entry.rating)} · ${countLabel(entry.count)} ${entry.where}`;
}

/** Texto por extenso para leitores de tela. */
export function ratingAriaLabel(entry: RatingEntry): string {
  return `Nota ${formatRating(entry.rating)} de 5, com ${countLabel(entry.count)} ${entry.where}`;
}
