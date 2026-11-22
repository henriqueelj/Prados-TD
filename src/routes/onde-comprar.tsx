import { createFileRoute, redirect } from "@tanstack/react-router";

/** A antiga página "Onde comprar" virou /avaliacoes: redireciona (301) para não quebrar links antigos. */
export const Route = createFileRoute("/onde-comprar")({
  beforeLoad: () => {
    throw redirect({ to: "/avaliacoes", statusCode: 301 });
  },
});
