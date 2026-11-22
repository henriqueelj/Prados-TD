import type { Review } from "@/lib/site-config";

/**
 * Dados FICTÍCIOS do modo protótipo. Em produção (import.meta.env.PROD) tudo vira vazio e o
 * bundler descarta os textos: nenhum exemplo é publicado, mesmo que a flag seja ligada por engano.
 */
const dev = !import.meta.env.PROD;

export const exampleBadge = dev ? "Exemplo (protótipo)" : "";

export const reviewExamples: Review[] = dev
  ? [
      {
        id: "ex-google-1",
        platform: "google",
        author: "Cliente exemplo",
        rating: 5,
        text: "Suco geladinho e saboroso. Chegou bem embalado.",
        example: true,
      },
      {
        id: "ex-google-2",
        platform: "google",
        author: "Cliente exemplo",
        rating: 4,
        text: "Ótimo para o dia a dia, a garrafa de 1 litro rende bastante.",
        example: true,
      },
      {
        id: "ex-ifood-1",
        platform: "ifood",
        author: "Cliente exemplo",
        rating: 5,
        text: "Atendimento educado e entrega no prazo.",
        example: true,
      },
      {
        id: "ex-ifood-2",
        platform: "ifood",
        author: "Cliente exemplo",
        rating: 5,
        text: "Gostei do sabor de goiaba, vou pedir de novo.",
        example: true,
      },
      {
        id: "ex-99-1",
        platform: "ninetynine",
        author: "Cliente exemplo",
        rating: 4,
        text: "Bom para servir no restaurante, o pessoal gostou.",
        example: true,
      },
      {
        id: "ex-99-2",
        platform: "ninetynine",
        author: "Cliente exemplo",
        rating: 5,
        text: "Preço justo e suco bem gostoso.",
        example: true,
      },
    ]
  : [];

/** Notas fictícias de exemplo (iFood e 99), só fora de produção. */
export const ratingExamples: Record<
  "ifood" | "ninetynine",
  { rating: number; count: number }
> | null = dev
  ? { ifood: { rating: 4.8, count: 120 }, ninetynine: { rating: 4.7, count: 85 } }
  : null;
