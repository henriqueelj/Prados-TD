import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory, createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { Route as PartnerRoute } from "@/routes/p";
import { site } from "@/lib/site-config";

function makeRouter() {
  return createRouter({ routeTree, context: { queryClient: new QueryClient() } });
}

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it.each(["/", "/produtos", "/avaliacoes", "/contato", "/p", "/fidelidade", "/fidelidade/balcao"])(
    "matches a page for %s",
    (path) => {
      const matches = makeRouter().matchRoutes(path);
      expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
    },
  );

  it.each(["/blog", "/pomares", "/quem-somos", "/privacidade", "/como-fazemos"])(
    "%s não existe mais",
    (path) => {
      const matches = makeRouter().matchRoutes(path);
      expect(matches.at(-1)?.routeId).toBe(rootRouteId);
    },
  );

  it("o menu aponta só para rotas existentes, na ordem combinada", () => {
    expect(site.navigation.map((item) => item.label)).toEqual([
      "Produtos",
      "Avaliações",
      "Página principal",
      "Contato",
      "Fidelidade",
    ]);
    const router = makeRouter();
    expect(site.navigation.map((item) => item.to)).not.toContain("/restaurantes");
    for (const item of site.navigation) {
      expect(router.matchRoutes(item.to).at(-1)?.routeId).not.toBe(rootRouteId);
    }
  });
});

describe("Redirecionamento", () => {
  it("/restaurantes redireciona para /contato", async () => {
    const router = createRouter({
      routeTree,
      context: { queryClient: new QueryClient() },
      history: createMemoryHistory({ initialEntries: ["/restaurantes"] }),
    });
    await router.load();
    expect(router.state.location.pathname).toBe("/contato");
  });

  it("/onde-comprar redireciona para /avaliacoes", async () => {
    const router = createRouter({
      routeTree,
      context: { queryClient: new QueryClient() },
      history: createMemoryHistory({ initialEntries: ["/onde-comprar"] }),
    });
    await router.load();
    expect(router.state.location.pathname).toBe("/avaliacoes");
  });
});

describe("Rota /p (QR code de parceiros)", () => {
  const validate = PartnerRoute.options.validateSearch as unknown as (
    search: Record<string, unknown>,
  ) => { o?: string };

  it("lê o parâmetro ?o= e limpa o valor", () => {
    expect(validate({ o: "  Bar do Zé " })).toEqual({ o: "Bar do Zé" });
  });

  it("funciona sem parâmetro", () => {
    expect(validate({})).toEqual({});
    expect(validate({ o: "" })).toEqual({});
    expect(validate({ o: 123 })).toEqual({});
  });
});
