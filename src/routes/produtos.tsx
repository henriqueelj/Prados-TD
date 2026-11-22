import { createFileRoute } from '@tanstack/react-router';
import { SectionPage } from '@/components/section-page';
import { site, pageHead } from '@/lib/site-config';
export const Route = createFileRoute('/produtos')({ head: () => pageHead('Produtos', site.pages.produtos.description), component: () => <SectionPage page="produtos" /> });