import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { ReviewsSection } from "@/components/reviews-section";
import { reviewExamples } from "@/lib/review-examples";
import { getPlatformCards, getVisibleReviews } from "@/lib/reviews";
import { localBusinessJsonLd, pageHead } from "@/lib/seo";
import { site, type Review } from "@/lib/site-config";

const original = {
  prototype: site.reviewsPrototype,
  reviews: site.reviews,
  ifood: { ...site.ratings.ifood },
  ninetynine: { ...site.ratings.ninetynine },
  ifoodUrl: site.channels.ifood,
  noveNoveUrl: site.channels.noveNove,
};

afterEach(() => {
  site.reviewsPrototype = original.prototype;
  site.reviews = original.reviews;
  site.ratings.ifood = { ...original.ifood };
  site.ratings.ninetynine = { ...original.ninetynine };
  site.channels.ifood = original.ifoodUrl;
  site.channels.noveNove = original.noveNoveUrl;
});

function render(variant: "home" | "page" = "home"): HTMLElement {
  const el = document.createElement("div");
  el.innerHTML = renderToStaticMarkup(<ReviewsSection variant={variant} />);
  return el;
}

const realReview: Review = {
  id: "real-1",
  platform: "google",
  author: "Maria S.",
  rating: 5,
  text: "Texto real da avaliação.",
  date: "há 2 semanas",
  url: "https://maps.google.com/review/1",
};

describe("Avaliações: modo protótipo ligado", () => {
  beforeEach(() => {
    site.reviewsPrototype = true;
  });

  it("os exemplos fictícios são 6 (2 por plataforma), todos marcados como exemplo", () => {
    expect(reviewExamples).toHaveLength(6);
    for (const platform of ["google", "ifood", "ninetynine"] as const) {
      expect(reviewExamples.filter((r) => r.platform === platform)).toHaveLength(2);
    }
    for (const review of reviewExamples) {
      expect(review.example).toBe(true);
      expect(review.author).toBe("Cliente exemplo");
      expect([4, 5]).toContain(review.rating);
      expect(review.date).toBeUndefined();
    }
  });

  it("todo dado fictício exibido tem o selo e data-prototype", () => {
    const root = render();
    const flagged = root.querySelectorAll('[data-prototype="true"]');
    // 2 notas de exemplo (iFood e 99) + 6 comentários
    expect(flagged).toHaveLength(8);
    for (const el of flagged) {
      expect(el.querySelector(".prototype-seal")?.textContent).toBe("Exemplo (protótipo)");
    }
    expect(root.querySelectorAll(".prototype-seal")).toHaveLength(8);
    expect(root.querySelectorAll(".review-card")).toHaveLength(6);
  });

  it("o card do Google usa dados reais (4,4 · 35), sem selo, e mostra os temas citados", () => {
    const root = render();
    const google = root.querySelector('[data-platform="google"]');
    expect(google?.hasAttribute("data-prototype")).toBe(false);
    expect(google?.querySelector(".prototype-seal")).toBeNull();
    expect(google?.textContent).toContain("4,4 · 35 avaliações no Google");
    expect(root.textContent).toContain("Temas citados nas avaliações do Google");
    for (const theme of [
      "suco de laranja (4)",
      "ambiente limpo (3)",
      "lugar agradável (2)",
      "polpa (2)",
      "educado (2)",
    ]) {
      expect(root.textContent).toContain(theme);
    }
  });

  it("notas de exemplo: iFood 4,8 · 120 e 99 4,7 · 85, só enquanto as reais estiverem vazias", () => {
    const text = render().textContent ?? "";
    expect(text).toContain("4,8 · 120 avaliações no iFood");
    expect(text).toContain("4,7 · 85 avaliações no 99");
    site.ratings.ifood = { rating: 4.9, count: 10, url: "" };
    const cards = getPlatformCards();
    const ifood = cards.find((c) => c.id === "ifood");
    expect(ifood?.example).toBe(false);
    expect(ifood?.entry?.rating).toBe(4.9);
    expect(cards.find((c) => c.id === "ninetynine")?.example).toBe(true);
  });

  it("links dos cards: Google Maps, iFood e 99 com target e rel; só se o link existir", () => {
    const root = render();
    const labels = Array.from(root.querySelectorAll(".platform-card a")).map((a) => a.textContent);
    expect(labels).toEqual(["Ver no Google Maps", "Pedir pelo iFood", "Pedir pelo 99"]);
    for (const link of root.querySelectorAll(".platform-card a")) {
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    }
    site.channels.ifood = "";
    site.channels.noveNove = "";
    const labels2 = Array.from(render().querySelectorAll(".platform-card a")).map(
      (a) => a.textContent,
    );
    expect(labels2).toEqual(["Ver no Google Maps"]);
  });

  it("comentários reais têm prioridade e os de exemplo somem", () => {
    site.reviews = [...site.reviews, realReview];
    expect(getVisibleReviews()).toEqual([realReview]);
    const root = render();
    const cards = root.querySelectorAll(".review-card");
    expect(cards).toHaveLength(1);
    expect(cards[0]?.hasAttribute("data-prototype")).toBe(false);
    expect(cards[0]?.textContent).toContain("Texto real da avaliação.");
    expect(cards[0]?.textContent).toContain("Maria S. · há 2 semanas");
    expect(cards[0]?.querySelector("a")?.getAttribute("rel")).toBe("noopener noreferrer");
    expect(cards[0]?.querySelector(".prototype-seal")).toBeNull();
  });

  it("cada card tem estrelas decorativas com nota por extenso", () => {
    const root = render();
    const first = root.querySelector(".review-card");
    expect(first?.querySelector('[role="img"]')?.getAttribute("aria-label")).toMatch(
      /^Nota [45] de 5$/,
    );
    expect(first?.querySelector(".stars")?.getAttribute("aria-hidden")).toBe("true");
  });

  it("dados de exemplo nunca entram no JSON-LD nem nas metas", () => {
    const ld = JSON.stringify(localBusinessJsonLd());
    expect(ld).not.toMatch(
      /exemplo|aggregateRating|ratingValue|reviewCount|"review"|"4\.8"|"4\.7"/i,
    );
    const head = JSON.stringify(
      pageHead({
        title: "Avaliações",
        description: site.pages.avaliacoes.metaDescription,
        path: "/avaliacoes",
      }),
    );
    expect(head).not.toMatch(/exemplo|4,8|4,7|120 avalia|85 avalia/i);
  });
});

describe("Avaliações: padrão publicado (protótipo desligado)", () => {
  it("a flag vem desligada e site.reviews só guarda comentários reais (vazio)", () => {
    expect(original.prototype).toBe(false);
    expect(original.reviews).toEqual([]);
  });

  it("sem tocar na flag, nenhum texto de protótipo aparece", () => {
    const html = renderToStaticMarkup(<ReviewsSection variant="home" />);
    expect(html).not.toContain("Exemplo (protótipo)");
    expect(html).not.toContain("Cliente exemplo");
    expect(html).not.toContain("data-prototype");
  });

  it("nenhum dado de exemplo é renderizado", () => {
    site.reviewsPrototype = false;
    const root = render();
    expect(root.querySelectorAll("[data-prototype]")).toHaveLength(0);
    expect(root.querySelector(".prototype-seal")).toBeNull();
    expect(root.textContent).not.toContain("Exemplo");
    expect(root.textContent).not.toContain("Cliente exemplo");
    expect(root.textContent).not.toMatch(/4,8|4,7|120 avalia|85 avalia/);
    expect(root.querySelectorAll(".review-card")).toHaveLength(0);
    expect(root.querySelector(".review-grid")).toBeNull();
  });

  it("mostra só o real: nota e temas do Google, links e endereço", () => {
    site.reviewsPrototype = false;
    const root = render();
    expect(root.textContent).toContain("4,4 · 35 avaliações no Google");
    expect(root.textContent).toContain("suco de laranja (4)");
    expect(root.textContent).toContain(site.addressLine);
    expect(root.textContent).toContain("Como chegar");
    // iFood e 99 ficam só com o link, sem nota
    const ifood = root.querySelector('[data-platform="ifood"]');
    expect(ifood?.querySelector(".rating")).toBeNull();
    expect(ifood?.textContent).toContain("Pedir pelo iFood");
  });

  it("com comentários reais, eles aparecem mesmo com o protótipo desligado", () => {
    site.reviewsPrototype = false;
    site.reviews = [realReview];
    expect(render().querySelectorAll(".review-card")).toHaveLength(1);
  });

  it("variante da página: sem título duplicado (o h1 vem da rota)", () => {
    const root = render("page");
    expect(root.querySelector("h2.sr-only")).not.toBeNull();
    expect(root.querySelector(".section-title")).toBeNull();
  });
});
