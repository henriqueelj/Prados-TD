import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { CatalogHeader } from "@/components/catalog-header";
import { IllustrationSlot } from "@/components/illustration-slot";
import { JuiceGrid } from "@/components/juice-grid";
import { PageShell } from "@/components/page-shell";
import { PhotoBand } from "@/components/photo-band";
import { RatingBadge } from "@/components/rating-badge";
import { ReviewsSection } from "@/components/reviews-section";
import { Button } from "@/components/ui/button";
import { getRatings } from "@/lib/ratings";
import { jsonLdScript, localBusinessJsonLd, pageHead } from "@/lib/seo";
import { site } from "@/lib/site-config";
import { whatsappLink } from "@/lib/whatsapp";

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

/** Foto da mesa (ou, se você preencher site.illustrations.restaurants, a sua ilustração). */
function RestaurantsVisual() {
  const photo = site.restaurantsPhoto;
  if (site.illustrations.restaurants.src) return <IllustrationSlot name="restaurants" />;
  return (
    <figure className="restaurants-visual">
      <img
        src={photo.src}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        loading="lazy"
        decoding="async"
      />
    </figure>
  );
}

function Index() {
  const { hero, home } = site;
  const ratings = getRatings();
  const restaurants = site.pages.restaurantes;
  const tasting = whatsappLink(site.messages.tasting);
  return (
    <PageShell>
      {/* 1. Hero */}
      <div className="band band-plain">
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
                <Link to="/produtos">{hero.buyCta}</Link>
              </Button>
            </div>
          </div>
          <div className="hero-art parallax">
            <IllustrationSlot name="hero" />
            <img
              src={hero.image.src}
              alt={hero.image.alt}
              width={hero.image.width}
              height={hero.image.height}
              fetchPriority="high"
            />
          </div>
        </section>
      </div>

      {/* 2. Prova social (nota real do Google) -> leva às avaliações */}
      {ratings.length > 0 && (
        <div className="band band-plain">
          <section className="social-proof" aria-label="Avaliações dos clientes">
            <ul>
              {ratings.map((entry) => (
                <li key={entry.id}>
                  <RatingBadge entry={entry} href="#avaliacoes" />
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      {/* 3. Catálogo: cards individuais por sabor */}
      <div className="band band-surface">
        <section className="section catalog-section" aria-labelledby="flavors-title">
          <CatalogHeader as="h2" id="flavors-title" />
          <JuiceGrid mode="home" />
        </section>
      </div>

      {/* 4. Como fazemos + ilustração */}
      <section id={home.process.id} className="section split-block" aria-labelledby="process-title">
        <div className="split-text">
          <p className="eyebrow">{home.process.eyebrow}</p>
          <h2 id="process-title" className="section-title">
            {home.process.title}
          </h2>
          <p className="lede">{home.process.description}</p>
          <ol className="process-list">
            {home.process.steps.map((step) => (
              <li key={step.title}>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
          <p className="process-note">
            <strong>{home.process.coldChainTitle}.</strong> {home.process.coldChainText}
          </p>
        </div>
        <IllustrationSlot name="process" />
      </section>

      {/* 5. Faixa do pomar */}
      <PhotoBand name="orchard">
        <h2 className="photo-band-title">{site.slogan}</h2>
        <p>{home.band.text}</p>
        <Button asChild variant="prados" size="pill">
          <a href={`#${home.process.id}`}>{home.band.cta}</a>
        </Button>
      </PhotoBand>

      {/* 6. Para restaurantes */}
      <div className="band band-alt">
        <section className="section split-block split-reverse" aria-labelledby="restaurants-title">
          <RestaurantsVisual />
          <div className="split-text">
            <p className="eyebrow">{restaurants.eyebrow}</p>
            <h2 id="restaurants-title" className="section-title">
              {restaurants.title}
            </h2>
            <p className="lede">{restaurants.description}</p>
            <ul className="benefit-list">
              {site.benefits.items.map((item) => (
                <li key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </li>
              ))}
            </ul>
            <Button asChild variant="prados" size="pill">
              <a href={tasting} target="_blank" rel="noopener noreferrer">
                {site.cta.tasting}
                <ArrowUpRight aria-hidden="true" />
              </a>
            </Button>
          </div>
        </section>
      </div>

      {/* 7. Avaliações (no lugar de "Onde comprar") + onde estamos */}
      <ReviewsSection variant="home" />

      {/* 8. Segunda faixa: café da manhã + CTA final */}
      <PhotoBand name="breakfast">
        <h2 className="photo-band-title">{home.finalCta.title}</h2>
        <p>{home.finalCta.text}</p>
        <Button asChild variant="prados" size="pill">
          <a href={tasting} target="_blank" rel="noopener noreferrer">
            {site.cta.tasting}
            <ArrowUpRight aria-hidden="true" />
          </a>
        </Button>
      </PhotoBand>
    </PageShell>
  );
}
