import { readdirSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { ReviewsSection } from "@/components/reviews-section";
import { countLabel, getRating, ratingText } from "@/lib/ratings";
import { getPlatformCards } from "@/lib/reviews";
import { localBusinessJsonLd, pageHead } from "@/lib/seo";
import { site } from "@/lib/site-config";

const original = {
  prototype: site.reviewsPrototype,
  ratings: {
    google: { ...site.ratings.google },
    ifood: { ...site.ratings.ifood },
    ninetynine: { ...site.ratings.ninetynine },
  },
  logos: structuredClone(site.platformLogos),
  ifoodUrl: site.channels.ifood,
  noveNoveUrl: site.channels.noveNove,
};

afterEach(() => {
  site.reviewsPrototype = original.prototype;
  site.ratings.google = { ...original.ratings.google };
  site.ratings.ifood = { ...original.ratings.ifood };
  site.ratings.ninetynine = { ...original.ratings.ninetynine };
  site.platformLogos.google = { ...original.logos.google };
  site.platformLogos.ifood = { ...original.logos.ifood };
  site.platformLogos.ninetynine = { ...original.logos.ninetynine };
  site.channels.ifood = original.ifoodUrl;
  site.channels.noveNove = original.noveNoveUrl;
});

function render(variant: "home" | "page" = "home"): HTMLElement {
  const el = document.createElement("div");
  el.innerHTML = renderToStaticMarkup(<ReviewsSection variant={variant} />);
  return el;
}

const text = (el: Element | null | undefined) => el?.textContent?.replace(/\s+/g, " ").trim() ?? "";

describe("Seção de avaliações (só os cards-resumo)", () => {
  it("o modo protótipo vem desligado e nenhum texto de exemplo aparece", () => {
    expect(original.prototype).toBe(false);
    const html = renderToStaticMarkup(<ReviewsSection variant="home" />);
    expect(html).not.toContain("Exemplo (protótipo)");
    expect(html).not.toContain("Cliente exemplo");
    expect(html).not.toContain("data-prototype");
  });

  it("notas reais: Google 4,4 · 35, iFood 5,0 · 89 e 99 4,9 · 50+", () => {
    const google = getRating("google");
    const ifood = getRating("ifood");
    const noveNove = getRating("ninetynine");
    expect(google && ratingText(google)).toBe("4,4 · 35 avaliações no Google");
    expect(ifood && ratingText(ifood)).toBe("5,0 · 89 avaliações no iFood");
    expect(noveNove && ratingText(noveNove)).toBe("4,9 · 50+ avaliações no 99");
    expect(countLabel(1)).toBe("1 avaliação");
  });

  it("3 cards-resumo com a mesma estrutura: logo, nota, estrelas, contagem e botão", () => {
    const root = render();
    const cards = Array.from(root.querySelectorAll(".platform-card"));
    expect(cards.map((c) => c.getAttribute("data-platform"))).toEqual([
      "google",
      "ifood",
      "ninetynine",
    ]);
    const expected = [
      ["4,4", "35 avaliações", "Ver no Google Maps"],
      ["5,0", "89 avaliações", "Pedir pelo iFood"],
      ["4,9", "50+ avaliações", "Pedir pelo 99"],
    ];
    cards.forEach((card, i) => {
      const [score, count, button] = expected[i] ?? [];
      expect(card.querySelector(".platform-head .platform-logo")).not.toBeNull();
      expect(text(card.querySelector(".score-number"))).toBe(score);
      expect(card.querySelector(".platform-score .stars")).not.toBeNull();
      expect(text(card.querySelector(".score-count"))).toBe(count);
      expect(text(card.querySelector("a"))).toBe(button);
      const link = card.querySelector("a");
      expect(link?.getAttribute("target")).toBe("_blank");
      expect(link?.getAttribute("rel")).toBe("noopener noreferrer");
      expect(card.querySelector(".platform-score")?.getAttribute("aria-label")).toMatch(/^Nota /);
    });
  });

  it("usa os logos oficiais (arquivos em src/assets/logos) com alt e a mesma classe de altura", () => {
    const files = readdirSync("src/assets/logos").filter((f) => /\.(svg|png|webp)$/.test(f));
    for (const name of ["google", "ifood", "99"]) {
      expect(files.some((f) => f.startsWith(`${name}.`))).toBe(true);
    }
    const root = render();
    const logos = Array.from(root.querySelectorAll(".platform-card .platform-logo"));
    expect(logos.map((i) => i.getAttribute("alt"))).toEqual([
      "Logo do Google",
      "Logo do iFood",
      "Logo do 99",
    ]);
    expect(logos.every((i) => Boolean(i.getAttribute("src")))).toBe(true);
    // o nome vem logo depois do logo, na mesma linha
    const heads = Array.from(root.querySelectorAll(".platform-head"));
    expect(heads.map((h) => text(h))).toEqual(["Google", "iFood", "99"]);
    for (const head of heads) {
      expect(head.firstElementChild?.tagName).toBe("IMG");
      expect(head.lastElementChild?.className).toBe("platform-name");
    }
  });

  it("sem arquivo de logo, mostra o nome da plataforma em texto (placeholder)", () => {
    site.platformLogos.ifood = { src: "", alt: "Logo do iFood" };
    const root = render();
    expect(text(root.querySelector('[data-platform="ifood"] .platform-name'))).toBe("iFood");
    expect(root.querySelector('[data-platform="ifood"] .platform-logo')).toBeNull();
    expect(root.querySelectorAll(".platform-logo")).toHaveLength(2);
  });

  it("não há mais grid de depoimentos, selos, datas, temas nem tags", () => {
    const root = render();
    for (const selector of [
      ".review-grid",
      ".review-card",
      ".review-date",
      ".review-tags",
      ".review-themes",
      ".theme-chips",
    ]) {
      expect(root.querySelector(selector)).toBeNull();
    }
    const html = root.textContent ?? "";
    for (const name of [
      "Marcos S.",
      "Juan",
      "Mariana",
      "Tiago",
      "Izabel",
      "Gustavo",
      "Victor A.",
      "Claudion",
    ]) {
      expect(html).not.toContain(name);
    }
    expect(html).not.toContain("Temas citados");
  });

  it("links dos cards só aparecem quando existem", () => {
    site.channels.ifood = "";
    site.channels.noveNove = "";
    const labels = Array.from(render().querySelectorAll(".platform-card a")).map((a) => text(a));
    expect(labels).toEqual(["Ver no Google Maps"]);
  });

  it("nunca há aggregateRating nem dados de exemplo no JSON-LD e nas metas", () => {
    const ld = JSON.stringify(localBusinessJsonLd());
    expect(ld).not.toMatch(/exemplo|aggregateRating|ratingValue|reviewCount|"review"/i);
    const head = JSON.stringify(
      pageHead({
        title: "Avaliações",
        description: site.pages.avaliacoes.metaDescription,
        path: "/avaliacoes",
      }),
    );
    expect(head).not.toMatch(/exemplo|aggregateRating/i);
  });

  it("variante da página: sem título duplicado (o h1 vem da rota)", () => {
    const root = render("page");
    expect(root.querySelector("h2.sr-only")).not.toBeNull();
    expect(root.querySelector(".section-title")).toBeNull();
  });

  it("'Onde estamos' continua com endereço e Como chegar", () => {
    const root = render();
    expect(root.textContent).toContain(site.addressLine);
    expect(root.textContent).toContain("Como chegar");
  });
});

describe("Modo protótipo (desligado por padrão)", () => {
  beforeEach(() => {
    // exemplos só aparecem com a flag ligada e sem nota real na plataforma
    site.reviewsPrototype = true;
    site.ratings.ifood = { rating: "", count: "", url: site.channels.ifood };
    site.ratings.ninetynine = { rating: "", count: "", url: site.channels.noveNove };
  });

  it("com a flag ligada e sem nota real, as notas de exemplo levam selo e data-prototype", () => {
    const root = render();
    const flagged = root.querySelectorAll('[data-prototype="true"]');
    expect(flagged).toHaveLength(2); // iFood e 99
    for (const el of flagged) {
      expect(el.querySelector(".prototype-seal")?.textContent).toBe("Exemplo (protótipo)");
    }
    expect(getPlatformCards().find((c) => c.id === "google")?.example).toBe(false);
  });

  it("com notas reais, os exemplos nunca aparecem, mesmo com a flag ligada", () => {
    site.ratings.ifood = { ...original.ratings.ifood };
    site.ratings.ninetynine = { ...original.ratings.ninetynine };
    expect(getPlatformCards().some((c) => c.example)).toBe(false);
  });

  it("com a flag desligada nenhum exemplo é renderizado", () => {
    site.reviewsPrototype = false;
    const root = render();
    expect(root.querySelectorAll("[data-prototype]")).toHaveLength(0);
    expect(root.textContent).not.toContain("Exemplo");
  });
});
