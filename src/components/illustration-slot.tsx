import { site, type IllustrationKey } from "@/lib/site-config";

/**
 * Espaço reservado para ilustração. Com src vazio em site.illustrations, mostra uma forma
 * decorativa suave (aria-hidden); preenchendo src, a imagem ocupa o mesmo espaço, sem mexer no layout.
 */
export function IllustrationSlot({
  name,
  className,
}: {
  name: IllustrationKey;
  className?: string;
}) {
  const item = site.illustrations[name];
  const classes = ["illustration", `illustration-${name}`, className].filter(Boolean).join(" ");
  return (
    <div className={classes}>
      {item.src ? (
        <img src={item.src} alt={item.alt} loading="lazy" decoding="async" />
      ) : (
        <div className="illustration-blob" aria-hidden="true" />
      )}
    </div>
  );
}
