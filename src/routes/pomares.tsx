import { createFileRoute } from '@tanstack/react-router';
import { SectionPage } from '@/components/section-page';
import { site, pageHead } from '@/lib/site-config';
export const Route = createFileRoute('/pomares')({ head: () => pageHead('Pomares', site.pages.pomares.description), component: () => <SectionPage page="pomares" /> });