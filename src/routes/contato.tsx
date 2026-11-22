import { createFileRoute } from '@tanstack/react-router';
import { SectionPage } from '@/components/section-page';
import { site, pageHead } from '@/lib/site-config';
export const Route = createFileRoute('/contato')({ head: () => pageHead('Contato', site.pages.contato.description), component: () => <SectionPage page="contato" /> });