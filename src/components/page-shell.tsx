import type { ReactNode } from "react";
import { PradosHeader, WhatsAppButton } from "@/components/prados-header";
import { SiteFooter } from "@/components/site-footer";
import { SketchBoil } from "@/components/sketch-boil";

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#conteudo" className="skip-link">
        Ir para o conteúdo
      </a>
      <SketchBoil />
      <div className="scroll-progress" aria-hidden="true" />
      <PradosHeader />
      <main id="conteudo" className="page-main">
        {children}
      </main>
      <SiteFooter />
      <WhatsAppButton />
    </>
  );
}
