import { createFileRoute, redirect } from "@tanstack/react-router";

/** A página "Para restaurantes" foi removida: /restaurantes redireciona (301) para /contato. */
export const Route = createFileRoute("/restaurantes")({
  beforeLoad: () => {
    throw redirect({ to: "/contato", statusCode: 301 });
  },
});
