import { QueryClient } from "@tanstack/react-query";
import { RouterProvider, createMemoryHistory, createRouter } from "@tanstack/react-router";
import { cleanup, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";

import { RatingBadge } from "@/components/rating-badge";
import { getRating, getRatings, ratingAriaLabel, ratingText } from "@/lib/ratings";
import { localBusinessJsonLd } from "@/lib/seo";
import { site } from "@/lib/site-config";
import { routeTree } from "@/routeTree.gen";

const original = {
  showPrices: site.showPrices,
  ifood: site.channels.ifood,
  noveNove: site.channels.noveNove,
  ratings: structuredClone(site.ratings),
};

afterEach(() => {
  cleanup();
  site.showPrices = original.showPrices;
  site.channels.ifood = original.ifood;
  site.channels.noveNove = original.noveNove;
  site.ratings.google = { ...original.ratings.google };
  site.ratings.ifood = { ...original.ratings.ifood };
  site.ratings.ninetynine = { ...original.ratings.ninetynine };
});

function dom(markup: string): HTMLElement {
  const el = document.createElement("div");
  el.innerHTML = markup;
  return el;
}

describe("Avaliações", () => {
  it("Google, iFood e 99 estão preenchidos (dados reais)", () => {
    expect(getRatings().map((r) => r.id)).toEqual(["google", "ifood", "ninetynine"]);
    const google = getRating("google");
    expect(google && ratingText(google)).toBe("4,4 · 35 avaliações no Google");
    expect(google && ratingAriaLabel(google)).toBe("Nota 4,4 de 5, com 35 avaliações no Google");
  });

  it("não mostra plataforma sem nota ou sem quantidade", () => {
    site.ratings.ifood = { rating: 4.8, count: "", url: "https://exemplo.com/ifood" };
    site.ratings.ninetynine = { rating: "", count: 10, url: "https://exemplo.com/99" };
    expect(getRating("ifood")).toBeUndefined();
    expect(getRating("ninetynine")).toBeUndefined();
    expect(getRatings().map((r) => r.id)).toEqual(["google"]);
    // contagem em texto (ex.: "50+") também vale; texto vazio não
    site.ratings.ninetynine = { rating: 4.9, count: "50+", url: "" };
    expect(getRating("ninetynine")?.count).toBe("50+");
  });

  it("mostra iFood e 99 quando nota e quantidade estão preenchidas", () => {
    site.ratings.ifood = { rating: 4.8, count: 120, url: "https://exemplo.com/ifood" };
    site.ratings.ninetynine = { rating: 4.5, count: 1, url: "https://exemplo.com/99" };
    expect(getRatings().map((r) => r.id)).toEqual(["google", "ifood", "ninetynine"]);
    const noveNove = getRating("ninetynine");
    expect(noveNove && ratingText(noveNove)).toBe("4,5 · 1 avaliação no 99");
  });

  it("estrelas são decorativas e o aria-label traz a nota por extenso", () => {
    const google = getRating("google");
    expect(google).toBeDefined();
    if (!google) return;
    const root = dom(renderToStaticMarkup(<RatingBadge entry={google} />));
    const img = root.querySelector('[role="img"]');
    expect(img?.getAttribute("aria-label")).toBe("Nota 4,4 de 5, com 35 avaliações no Google");
    expect(root.querySelector(".stars")?.getAttribute("aria-hidden")).toBe("true");
    const link = root.querySelector("a");
    expect(link?.getAttribute("rel")).toBe("noopener noreferrer");
    expect(link?.getAttribute("href")).toBe(site.maps.searchUrl);
  });

  it("o JSON-LD não tem aggregateRating nem depoimentos", () => {
    const data = localBusinessJsonLd();
    expect(data).not.toHaveProperty("aggregateRating");
    expect(data).not.toHaveProperty("review");
  });
});

describe("Localização", () => {
  const expectedAddress = "R. 233, 579 - Leste Universitário, Goiânia - GO, 74605-120, Brasil";

  it("guarda o endereço completo e a cidade", () => {
    expect(site.addressLine).toBe(expectedAddress);
    expect(site.city).toBe("Goiânia");
    expect(site.address).toMatchObject({
      street: "R. 233, 579",
      district: "Leste Universitário",
      city: "Goiânia",
      state: "GO",
      postalCode: "74605-120",
    });
  });

  it("monta os links do Google Maps sem chave de API", () => {
    const q = encodeURIComponent(expectedAddress);
    expect(site.maps.embedUrl).toBe(`https://www.google.com/maps?q=${q}&output=embed`);
    expect(site.maps.searchUrl).toBe(`https://www.google.com/maps/search/?api=1&query=${q}`);
    expect(site.ratings.google.url).toBe(site.maps.searchUrl);
  });

  it("JSON-LD traz o endereço postal completo", () => {
    expect(localBusinessJsonLd()["address"]).toEqual({
      "@type": "PostalAddress",
      streetAddress: "R. 233, 579",
      addressLocality: "Goiânia",
      addressRegion: "GO",
      postalCode: "74605-120",
      addressCountry: "BR",
    });
  });

  async function renderPage(path: string) {
    const router = createRouter({
      routeTree,
      context: { queryClient: new QueryClient() },
      history: createMemoryHistory({ initialEntries: [path] }),
    });
    await router.load();
    render(<RouterProvider router={router} />);
    return router;
  }

  it("/contato mostra endereço, mapa embutido e botão Como chegar", async () => {
    await renderPage("/contato");
    const frame = await screen.findByTitle(site.maps.title);
    expect(frame.tagName).toBe("IFRAME");
    expect(frame.getAttribute("src")).toBe(site.maps.embedUrl);
    expect(frame.getAttribute("loading")).toBe("lazy");
    const directions = screen.getByRole("link", { name: /Como chegar/ });
    expect(directions.getAttribute("href")).toBe(site.maps.searchUrl);
    expect(directions.getAttribute("target")).toBe("_blank");
    expect(directions.getAttribute("rel")).toBe("noopener noreferrer");
    expect(screen.getAllByText(expectedAddress).length).toBeGreaterThan(0);
    // nota completa em /contato + versão compacta no rodapé
    expect(screen.getAllByRole("img", { name: /Nota 4,4 de 5/ })).toHaveLength(2);
  });

  it("/avaliacoes e o rodapé mostram o endereço", async () => {
    await renderPage("/avaliacoes");
    await screen.findByRole("heading", { name: site.pages.avaliacoes.title });
    expect(screen.getAllByText(expectedAddress).length).toBeGreaterThanOrEqual(2);
  });
});
