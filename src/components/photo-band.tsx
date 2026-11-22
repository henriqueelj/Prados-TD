import type { CSSProperties, ReactNode } from "react";
import { site } from "@/lib/site-config";

type Props = {
  /** Qual foto de site.bands. */
  name: "orchard" | "breakfast";
  /** Foto repetida na página: decorativa para leitores de tela. */
  decorative?: boolean;
  children: ReactNode;
};

/**
 * Faixa de foto em largura total. A foto fica com as cores naturais (sem camada de cor por cima);
 * o texto vai num painel sólido e opaco em Forest Green, de tamanho moderado.
 */
export function PhotoBand({ name, decorative = false, children }: Props) {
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
      <div className="photo-band-panel">{children}</div>
    </section>
  );
}
