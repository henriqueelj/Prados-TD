import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { site, type Product } from "@/lib/site-config";
import { productMessage, whatsappLink } from "@/lib/whatsapp";

type Props = {
  /** Home: mostra o catálogo sem os botões de pedido. */
  compact?: boolean;
  /** Nível do título de cada categoria (os cards usam o nível seguinte). */
  headingLevel?: 2 | 3;
};

function ProductCard({
  product,
  compact,
  Title,
}: {
  product: Product;
  compact: boolean;
  Title: "h3" | "h4";
}) {
  const hasMedia = product.images.length > 0;
  return (
    <li className={hasMedia ? "product-card product-card-media" : "product-card"}>
      {hasMedia && (
        <div className="product-media">
          <div className="product-stage">
            {product.images.map((img) => (
              <img
                key={img.src}
                src={img.src}
                alt={img.alt}
                width={img.width}
                height={img.height}
                loading="lazy"
                style={{ "--scale": img.imageScale } as CSSProperties}
              />
            ))}
          </div>
        </div>
      )}
      <div className="product-body">
        <Title className="product-name">{product.name}</Title>
        <ul className="size-list">
          {product.sizes.map((option) => (
            <li key={option.size}>
              <span>{option.size}</span>
              {site.showPrices && <span className="size-price">{formatPrice(option.price)}</span>}
            </li>
          ))}
        </ul>
        {!compact && (
          <div className="product-actions">
            {site.channels.ifood && (
              <Button asChild variant="prados" size="sm" className="product-cta">
                <a href={site.channels.ifood} target="_blank" rel="noopener noreferrer">
                  {site.cta.ifood}
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </Button>
            )}
            {site.channels.noveNove && (
              <Button asChild variant="prados" size="sm" className="product-cta">
                <a href={site.channels.noveNove} target="_blank" rel="noopener noreferrer">
                  {site.cta.noveNove}
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </Button>
            )}
            <Button asChild variant="outline" size="sm" className="product-cta product-cta-quiet">
              <a
                href={whatsappLink(productMessage(product.name))}
                target="_blank"
                rel="noopener noreferrer"
              >
                {site.cta.whatsapp}
                <ArrowUpRight aria-hidden="true" />
              </a>
            </Button>
          </div>
        )}
      </div>
    </li>
  );
}

export function ProductList({ compact = false, headingLevel = 3 }: Props) {
  const CategoryTitle = headingLevel === 2 ? "h2" : "h3";
  const CardTitle = headingLevel === 2 ? "h3" : "h4";
  return (
    <div className="catalog">
      {site.showPrices && <p className="price-label">{site.pricing.label}</p>}
      {site.catalog.map((category) => (
        <section
          key={category.id}
          className="catalog-category"
          aria-labelledby={`cat-${category.id}`}
        >
          <CategoryTitle id={`cat-${category.id}`} className="category-title">
            {category.title}
          </CategoryTitle>
          <p className="category-description">{category.description}</p>
          <ul className="product-grid">
            {category.products.map((product) => (
              <ProductCard key={product.id} product={product} compact={compact} Title={CardTitle} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
