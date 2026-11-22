import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { IllustrationSlot } from "@/components/illustration-slot";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { site, type Category, type IllustrationKey, type Product } from "@/lib/site-config";
import { whatsappLink } from "@/lib/whatsapp";

type Mode = "home" | "catalog";

/** Ilustração (IllustrationSlot) ao lado do título de cada grupo. */
const GROUP_SLOT: Record<string, IllustrationKey> = {
  "suco-de-laranja": "groupLaranja",
  "novos-sabores": "groupNovos",
};

function JuiceBody({ product, Title }: { product: Product; Title: "h2" | "h3" | "h4" }) {
  const { image } = product;
  return (
    <>
      <div className="juice-media">
        <div className="juice-stage">
          {image && (
            <img
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              loading="lazy"
              style={{ "--scale": product.imageScale } as CSSProperties}
            />
          )}
        </div>
      </div>
      <div className="juice-info">
        <Title className="juice-name">
          <span>{product.name}</span> <span className="juice-size">{product.size}</span>
        </Title>
        {site.showPrices && <p className="juice-price">{formatPrice(product.price)}</p>}
      </div>
    </>
  );
}

/** No máximo dois links compactos por card (iFood e 99), só quando o link existe. */
function JuiceActions({ product }: { product: Product }) {
  const label = `${product.name}, ${product.size}`;
  if (!site.channels.ifood && !site.channels.noveNove) return null;
  return (
    <div className="juice-actions">
      {site.channels.ifood && (
        <a
          className="juice-chip"
          href={site.channels.ifood}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${site.cta.ifood}: ${label}`}
        >
          {site.cta.ifoodShort}
          <ArrowUpRight aria-hidden="true" />
        </a>
      )}
      {site.channels.noveNove && (
        <a
          className="juice-chip"
          href={site.channels.noveNove}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${site.cta.noveNove}: ${label}`}
        >
          {site.cta.noveNoveShort}
          <ArrowUpRight aria-hidden="true" />
        </a>
      )}
    </div>
  );
}

/** Células vazias no fim de uma fileira (3 colunas no desktop, 2 no tablet) viram um espaço de ilustração. */
function fillers(count: number, fruit: Category["fruit"]) {
  const wide = (3 - (count % 3)) % 3;
  const narrow = (2 - (count % 2)) % 2;
  return Array.from({ length: Math.max(wide, narrow) }, (_, i) => (
    <li
      key={`fill-${i}`}
      role="presentation"
      className="juice-cell juice-fill"
      data-fruit={fruit}
      data-wide={i < wide ? "1" : "0"}
      data-narrow={i < narrow ? "1" : "0"}
    >
      <IllustrationSlot name="flavorsFill" />
    </li>
  ));
}

function JuiceGroup({ category, mode }: { category: Category; mode: Mode }) {
  const items = site.products.filter((p) => p.category === category.id);
  const GroupTitle = mode === "catalog" ? "h2" : "h3";
  const CellTitle = mode === "catalog" ? "h3" : "h4";
  const slot = GROUP_SLOT[category.id];
  return (
    <div className="juice-group" data-fruit={category.fruit}>
      <div className="group-head">
        <GroupTitle className="group-title">{category.title}</GroupTitle>
        <p className="category-description">{category.description}</p>
        {slot && <IllustrationSlot name={slot} />}
      </div>
      <ul className={`juice-grid juice-grid-${mode}`}>
        {items.map((product) => (
          <li
            key={product.id}
            id={mode === "catalog" ? product.id : undefined}
            className="juice-cell"
            data-fruit={product.fruit}
          >
            {mode === "home" ? (
              <Link to="/produtos" hash={product.id} className="juice-link">
                <JuiceBody product={product} Title={CellTitle} />
              </Link>
            ) : (
              <>
                <JuiceBody product={product} Title={CellTitle} />
                <JuiceActions product={product} />
              </>
            )}
          </li>
        ))}
        {fillers(items.length, category.fruit)}
      </ul>
      {mode === "catalog" && (
        <div className="group-cta">
          <Button asChild variant="outline" size="pill" className="hero-secondary">
            <a href={whatsappLink(site.messages.catalog)} target="_blank" rel="noopener noreferrer">
              {site.cta.whatsapp}
              <ArrowUpRight aria-hidden="true" />
            </a>
          </Button>
        </div>
      )}
    </div>
  );
}

/** Abas acessíveis (setas, Home/End) com suporte a #categoria e #produto na URL. */
function CatalogTabs() {
  const categories = site.categories;
  const [active, setActive] = useState(categories[0]?.id ?? "");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const apply = () => {
      const hash = decodeURIComponent(window.location.hash.replace(/^#/, ""));
      if (!hash) return;
      const category =
        categories.find((c) => c.id === hash)?.id ??
        site.products.find((p) => p.id === hash)?.category;
      if (!category) return;
      setActive(category);
      if (hash !== category) {
        // espera a aba abrir e então leva o card para a tela
        requestAnimationFrame(() =>
          requestAnimationFrame(() =>
            document.getElementById(hash)?.scrollIntoView({ block: "center" }),
          ),
        );
      }
    };
    apply();
    window.addEventListener("hashchange", apply);
    window.addEventListener("popstate", apply);
    return () => {
      window.removeEventListener("hashchange", apply);
      window.removeEventListener("popstate", apply);
    };
  }, [categories]);

  const select = (id: string) => {
    setActive(id);
    window.history.replaceState(null, "", `#${id}`);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = categories.length - 1;
    let next = index;
    if (event.key === "ArrowRight") next = index === last ? 0 : index + 1;
    else if (event.key === "ArrowLeft") next = index === 0 ? last : index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else return;
    event.preventDefault();
    const target = categories[next];
    if (!target) return;
    select(target.id);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="catalog-tabs">
      <div role="tablist" aria-label="Categorias de suco" className="tablist">
        {categories.map((category, index) => (
          <button
            key={category.id}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${category.id}`}
            aria-selected={active === category.id}
            aria-controls={`panel-${category.id}`}
            tabIndex={active === category.id ? 0 : -1}
            data-fruit={category.fruit}
            className="tab"
            onClick={() => select(category.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            {category.title}
          </button>
        ))}
      </div>
      {categories.map((category) => (
        <div
          key={category.id}
          role="tabpanel"
          id={`panel-${category.id}`}
          aria-labelledby={`tab-${category.id}`}
          hidden={active !== category.id}
          tabIndex={0}
          className="tabpanel"
        >
          <JuiceGroup category={category} mode="catalog" />
        </div>
      ))}
    </div>
  );
}

/**
 * Catálogo de sucos: um card por item, com fundo pastel da fruta.
 * home = grupos empilhados (sem abas), cards levam a /produtos#slug, sem links de pedido;
 * catalog = abas por categoria, com iFood/99 em cada card e WhatsApp uma vez por grupo.
 */
export function JuiceGrid({ mode }: { mode: Mode }) {
  return (
    <div className="juice">
      {site.showPrices && <p className="price-label">{site.pricing.label}</p>}
      {mode === "home" ? (
        site.categories.map((category) => (
          <JuiceGroup key={category.id} category={category} mode="home" />
        ))
      ) : (
        <CatalogTabs />
      )}
      <div className="juice-footer">
        <p className="wholesale-note">{site.pricing.wholesaleNote}</p>
        {mode === "home" && (
          <Button asChild variant="prados" size="pill">
            <Link to="/produtos">
              {site.home.flavors.viewAll}
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
