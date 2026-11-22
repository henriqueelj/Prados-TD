import { site } from "@/lib/site-config";

/**
 * Logo da marca no arquivo original (sem redimensionar nem comprimir). O tamanho vem só da altura
 * (--logo-h) com largura automática, preservando a proporção.
 */
export function BrandLogo({ className }: { className?: string }) {
  return (
    <img
      className={className ? `brand-logo ${className}` : "brand-logo"}
      src={site.logo}
      alt={site.name}
      width={site.logoSize.width}
      height={site.logoSize.height}
    />
  );
}
