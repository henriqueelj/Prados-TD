import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/page-shell";
import { ProductList } from "@/components/product-list";
import { RatingBadge } from "@/components/rating-badge";
import { getRatings } from "@/lib/ratings";
import { jsonLdScript, localBusinessJsonLd, pageHead } from "@/lib/seo";
import { site } from "@/lib/site-config";

export const Route = createFileRoute("/")({
  head: () => ({
    ...pageHead({
      title: `${site.pages.home.title} | ${site.name}`,
      description: site.pages.home.description,
      path: "/",
      fullTitle: true,
    }),
    scripts: [jsonLdScript(localBusinessJsonLd())],
  }),
  component: Index,
});

function Index() {
  const { hero, benefits } = site;
  const ratings = getRatings();
  return (
    <PageShell>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy fade-in">
          <p className="eyebrow">{hero.eyebrow}</p>
          <h1 id="hero-title">
            {hero.title} <span>{hero.accent}</span>
          </h1>
          <p className="hero-subtitle">{hero.subtitle}</p>
          <div className="hero-actions">
            <Button asChild variant="prados" size="pill">
              <Link to="/restaurantes">
                {hero.restaurantCta}
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="pill" className="hero-secondary">
              <Link to="/onde-comprar">{hero.buyCta}</Link>
            </Button>
          </div>
        </div>
        <div className="hero-art parallax">
          <img
            src={hero.image.src}
            alt={hero.image.alt}
            width={hero.image.width}
            height={hero.image.height}
            fetchPriority="high"
          />
        </div>
      </section>

      {ratings.length > 0 && (
        <section className="social-proof" aria-label="Avaliações dos clientes">
          <ul>
            {ratings.map((entry) => (
              <li key={entry.id}>
                <RatingBadge entry={entry} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="section reveal" aria-labelledby="benefits-title">
        <h2 id="benefits-title" className="section-title">
          {benefits.title}
        </h2>
        <ul className="benefits-grid">
          {benefits.items.map((item) => (
            <li key={item.title} className="benefit-card">
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="section reveal" aria-labelledby="catalog-title">
        <h2 id="catalog-title" className="section-title">
          Nossos produtos
        </h2>
        <ProductList compact />
        <p className="wholesale-note">{site.pricing.wholesaleNote}</p>
        <div className="section-action">
          <Button asChild variant="prados" size="pill">
            <Link to="/produtos">
              Ver catálogo completo
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>
    </PageShell>
  );
}
