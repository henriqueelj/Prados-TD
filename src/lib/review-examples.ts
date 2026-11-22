/**
 * Notas FICTÍCIAS do modo protótipo (cards de resumo). Em produção (import.meta.env.PROD) tudo vira vazio e o
 * bundler descarta os textos: nenhum exemplo é publicado, mesmo que a flag seja ligada por engano.
 */
const dev = !import.meta.env.PROD;

export const exampleBadge = dev ? "Exemplo (protótipo)" : "";

/** Notas fictícias de exemplo (iFood e 99), só fora de produção. */
export const ratingExamples: Record<
  "ifood" | "ninetynine",
  { rating: number; count: number }
> | null = dev
  ? { ifood: { rating: 4.8, count: 120 }, ninetynine: { rating: 4.7, count: 85 } }
  : null;
