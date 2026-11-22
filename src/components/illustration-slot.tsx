import { site, type IllustrationKey } from "@/lib/site-config";

/**
 * Espaço para ilustração (sketch). Sem src em site.illustrations não renderiza nada (espaço negativo):
 * nunca uma forma abstrata. Ilustrações decorativas têm alt vazio e ficam escondidas de leitores de tela.
 */
export function IllustrationSlot({
  name,
  className,
}: {
  name: IllustrationKey;
  className?: string;
}) {
  const item = site.illustrations[name];
  if (!item.src) return null;
  const classes = ["illustration", `illustration-${name}`, className].filter(Boolean).join(" ");
  return (
    <div className={classes} aria-hidden={item.alt ? undefined : true}>
      <img src={item.src} alt={item.alt} loading="lazy" decoding="async" />
    </div>
  );
}
