import type { CSSProperties, ReactNode } from "react";
import { site } from "@/lib/site-config";

type Props = {
  /** Qual foto de site.bands. */
  name: "orchard" | "breakfast";
  /** Lado do texto; o sujeito da foto fica no lado oposto. */
  side: "left" | "right";
  /** Foto repetida na página: decorativa para leitores de tela. */
  decorative?: boolean;
  children: ReactNode;
};

/**
 * Header com foto full-bleed: overlay leve em Forest só do lado do texto (contraste), título em serifa
 * display, subtexto curto e botão. O sujeito da foto fica no outro lado.
 */
export function PhotoBand({ name, side, decorative = false, children }: Props) {
  const band = site.bands[name];
  return (
    <section
      className={`photo-band photo-band-${name}`}
      style={{ "--pos": band.focus.desktop, "--pos-m": band.focus.mobile } as CSSProperties}
    >
      <img
        className="band-img"
        src={band.src}
        srcSet={band.srcSet}
        sizes="100vw"
        width={band.width}
        height={band.height}
        alt={decorative ? "" : band.alt}
        loading="lazy"
        decoding="async"
      />
      <div className={`photo-band-overlay photo-band-overlay-${side}`} aria-hidden="true" />
      <div className={`photo-band-content photo-band-content-${side}`}>
        <div className="photo-band-copy reveal">{children}</div>
      </div>
    </section>
  );
}
