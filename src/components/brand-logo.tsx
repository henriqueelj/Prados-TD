import type { CSSProperties } from "react";
import { site } from "@/lib/site-config";

/**
 * Logo original (arquivo intacto). Se o PNG tiver margem transparente, só enquadramos a área da arte
 * (site.logoArt) por CSS, para que o tamanho definido seja o da arte visível.
 */
export function BrandLogo({ className }: { className?: string }) {
  const art = site.logoArt;
  const wrap: CSSProperties = { aspectRatio: `${art.width} / ${art.height}` };
  const img: CSSProperties = {
    left: `${(-art.x / art.width) * 100}%`,
    top: `${(-art.y / art.height) * 100}%`,
    width: `${(art.imageWidth / art.width) * 100}%`,
    height: `${(art.imageHeight / art.height) * 100}%`,
  };
  return (
    <span className={className ? `brand-mark ${className}` : "brand-mark"} style={wrap}>
      <img
        src={site.logo}
        alt={site.name}
        width={art.imageWidth}
        height={art.imageHeight}
        style={img}
      />
    </span>
  );
}
