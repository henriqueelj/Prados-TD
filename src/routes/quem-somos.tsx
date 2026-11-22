import { createFileRoute } from '@tanstack/react-router';
import { SectionPage } from '@/components/section-page';
import { site, pageHead } from '@/lib/site-config';
export const Route = createFileRoute('/quem-somos')({ head: () => pageHead('Quem somos', site.pages['quem-somos'].description), component: () => <SectionPage page="quem-somos" /> });