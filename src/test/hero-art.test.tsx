import { QueryClient } from "@tanstack/react-query";
import { RouterProvider, createMemoryHistory, createRouter } from "@tanstack/react-router";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { site } from "@/lib/site-config";
import { routeTree } from "@/routeTree.gen";

type Callback = (entries: Partial<IntersectionObserverEntry>[]) => void;
let observers: { callback: Callback; targets: Element[] }[] = [];

class FakeObserver {
  entry: { callback: Callback; targets: Element[] };
  constructor(callback: Callback) {
    this.entry = { callback, targets: [] };
    observers.push(this.entry);
  }
  observe(el: Element) {
    this.entry.targets.push(el);
  }
  disconnect() {}
  unobserve() {}
}

const originalMatchMedia = window.matchMedia;
const setReducedMotion = (reduced: boolean) => {
  window.matchMedia = ((query: string) => ({
    matches: reduced && query.includes("reduce"),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
};

beforeEach(() => {
  observers = [];
  (globalThis as unknown as { IntersectionObserver: unknown }).IntersectionObserver = FakeObserver;
});
afterEach(() => {
  cleanup();
  window.matchMedia = originalMatchMedia;
  delete (globalThis as { IntersectionObserver?: unknown }).IntersectionObserver;
});

async function renderHome() {
  const router = createRouter({
    routeTree,
    context: { queryClient: new QueryClient() },
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  await router.load();
  render(<RouterProvider router={router} />);
  await screen.findByRole("heading", { level: 1, name: /Do pomar/ });
}

/** Simula o observer avisando que o hero entrou (ou saiu) da tela. */
const notify = (el: Element, isIntersecting: boolean) => {
  for (const o of observers.filter((x) => x.targets.includes(el))) {
    o.callback([{ target: el, isIntersecting }]);
  }
};

describe("Ilustração do hero (copo, galho e círculo)", () => {
  it("reserva o espaço da imagem (width/height) e marca o conjunto para flutuar", async () => {
    await renderHome();
    const art = document.querySelector<HTMLElement>(".hero-art")!;
    expect(art).toHaveAttribute("data-float");
    const img = screen.getByAltText(site.hero.image.alt);
    expect(img).toHaveAttribute("width", String(site.hero.image.width));
    expect(img).toHaveAttribute("height", String(site.hero.image.height));
    expect(art.contains(img)).toBe(true);
  });

  it("flutua só enquanto está na tela e pausa quando sai", async () => {
    setReducedMotion(false);
    await renderHome();
    const art = document.querySelector<HTMLElement>(".hero-art")!;
    await waitFor(() => expect(observers.some((o) => o.targets.includes(art))).toBe(true));
    expect(art).not.toHaveClass("is-floating");
    notify(art, true);
    expect(art).toHaveClass("is-floating");
    notify(art, false);
    expect(art).not.toHaveClass("is-floating");
  });

  it("com movimento reduzido nunca flutua", async () => {
    setReducedMotion(true);
    await renderHome();
    const art = document.querySelector<HTMLElement>(".hero-art")!;
    await waitFor(() => expect(observers.some((o) => o.targets.includes(art))).toBe(true));
    notify(art, true);
    expect(art).not.toHaveClass("is-floating");
  });
});
