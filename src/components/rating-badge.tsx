import type { CSSProperties } from "react";
import { ratingAriaLabel, ratingText, type RatingEntry } from "@/lib/ratings";

/** Cinco estrelas decorativas, com preenchimento proporcional à nota (ex.: 4,4). */
export function Stars({ rating }: { rating: number }) {
  const star = (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8L12 2.5z" />
    </svg>
  );
  const row = [0, 1, 2, 3, 4].map((i) => <span key={i}>{star}</span>);
  return (
    <span className="stars" aria-hidden="true">
      <span className="stars-row stars-empty">{row}</span>
      <span
        className="stars-row stars-fill"
        style={{ "--fill": `${(rating / 5) * 100}%` } as CSSProperties}
      >
        {row}
      </span>
    </span>
  );
}

type Props = {
  entry: RatingEntry;
  compact?: boolean;
  /** Link externo (entry.url, em nova aba). */
  link?: boolean;
  /** Link interno/âncora (ex.: "#avaliacoes"); tem prioridade sobre entry.url. */
  href?: string;
};

/** Estrelas decorativas + "4,4 · 35 avaliações no Google". O aria-label traz a nota por extenso. */
export function RatingBadge({ entry, compact = false, link = true, href }: Props) {
  const content = (
    <span
      className={compact ? "rating rating-compact" : "rating"}
      role="img"
      aria-label={ratingAriaLabel(entry)}
    >
      <Stars rating={entry.rating} />
      <span className="rating-text" aria-hidden="true">
        {ratingText(entry)}
      </span>
    </span>
  );
  if (href) {
    return (
      <a className="rating-link" href={href}>
        {content}
      </a>
    );
  }
  if (link && entry.url) {
    return (
      <a className="rating-link" href={entry.url} target="_blank" rel="noopener noreferrer">
        {content}
      </a>
    );
  }
  return content;
}
