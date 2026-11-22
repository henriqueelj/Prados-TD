import { createFileRoute } from '@tanstack/react-router';
import { SectionPage } from '@/components/section-page';
import { site, pageHead } from '@/lib/site-config';
export const Route = createFileRoute('/blog')({ head: () => pageHead('Blog', site.pages.blog.description), component: () => <SectionPage page="blog" /> });