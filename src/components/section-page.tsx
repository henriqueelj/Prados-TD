import { Link } from '@tanstack/react-router';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { PradosHeader, WhatsAppButton } from '@/components/prados-header';
import { Button } from '@/components/ui/button';
import { site } from '@/lib/site-config';

export function SectionPage({ page }: { page: keyof typeof site.pages }) {
  const content = site.pages[page];
  return <><PradosHeader /><main className="section-page"><div className="eyebrow">{content.eyebrow}</div><h1>{content.title}</h1><p>{content.description}</p><Button asChild variant="prados" size="pill"><a href={site.whatsapp} target="_blank" rel="noopener noreferrer">{content.cta}<ArrowUpRight /></a></Button>{page === 'produtos' && <img src={site.studio} alt={site.hero.imageAlt} loading="lazy" />}<div><Link to="/" className="back-link"><ArrowLeft size={16} />Voltar ao início</Link></div></main><WhatsAppButton /></>;
}