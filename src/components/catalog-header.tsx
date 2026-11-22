import { IllustrationSlot } from "@/components/illustration-slot";
import { site } from "@/lib/site-config";

/** Cabeçalho editorial do catálogo: etiqueta, título em duas cores, subtítulo e ilustrações nos cantos. */
export function CatalogHeader({ as: Title = "h2", id }: { as?: "h1" | "h2"; id?: string }) {
  const header = site.catalogHeader;
  return (
    <header className="catalog-header">
      <IllustrationSlot name="catalogLeft" />
      <IllustrationSlot name="catalogRight" />
      <div className="catalog-head">
        <p className="eyebrow">{header.eyebrow}</p>
        <Title id={id} className="catalog-title">
          {header.titleA}{" "}
          <span className="title-b">
            {header.titleB}
            {/* traço "feito à mão" sob a segunda frase */}
            <svg
              className="title-underline"
              viewBox="0 0 200 14"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M3 9c26-6 52 3 82-2s55-4 84 1 22 2 28-2" />
            </svg>
          </span>
        </Title>
        <p className="catalog-subtitle">{header.subtitle}</p>
      </div>
    </header>
  );
}
