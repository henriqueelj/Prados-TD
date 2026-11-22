import type { CSSProperties, ReactNode } from "react";
import { site } from "@/lib/site-config";

type Props = {
  /** Qual foto de site.bands. */
  name: "orchard" | "breakfast";
  /** true = texto sobre painel translúcido em Forest Green (para fotos claras/ocupadas). */
  panel?: boolean;
  /** Foto repetida na página: decorativa para leitores de tela. */
  decorative?: boolean;
  children: ReactNode;
};

/** Faixa de foto em largura total, com gradiente Forest Green para garantir o contraste do texto. */
export function PhotoBand({ name, panel = false, decorative = false, children }: Props) {
  const band = site.bands[name];
  return (
    <section
      className={`photo-band photo-band-${name}`}
      style={{ "--pos": band.focus.desktop, "--pos-m": band.focus.mobile } as CSSProperties}
    >
      <img
        src={band.src}
        srcSet={band.srcSet}
        sizes="100vw"
        width={band.width}
        height={band.height}
        alt={decorative ? "" : band.alt}
        loading="lazy"
        decoding="async"
      />
      <div className="photo-band-overlay" aria-hidden="true" />
      <div className={panel ? "photo-band-content photo-band-panel" : "photo-band-content"}>
        {children}
      </div>
    </section>
  );
}
