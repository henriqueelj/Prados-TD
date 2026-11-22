import { createFileRoute, Link } from '@tanstack/react-router';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { PradosHeader, WhatsAppButton } from '@/components/prados-header';
import { pageHead, site } from '@/lib/site-config';

export const Route = createFileRoute('/')({
  head: () => ({ ...pageHead('Laranja de verdade. Sem mistério.', site.hero.subtitle), scripts: [{ type: 'application/ld+json', children: JSON.stringify({ '@context': 'https://schema.org', '@type': 'LocalBusiness', name: site.name, telephone: site.phone, address: { '@type': 'PostalAddress', addressLocality: site.city, addressCountry: 'BR' } }) }] }),
  component: Index,
});

function Index() {
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 900], [0, -35]);
  const reveal = { initial: { opacity: 0, y: reduced ? 0 : 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: reduced ? 0 : 0.65 } };
  return <><PradosHeader /><main>
    <section className="hero" aria-labelledby="hero-title">
      <motion.div {...reveal}>
        <div className="eyebrow">{site.hero.eyebrow}</div>
        <h1 id="hero-title">{site.hero.title}<span>{site.hero.accent}</span></h1>
        <p className="hero-subtitle">{site.hero.subtitle}</p>
        <Button asChild variant="prados" size="pill"><Link to="/produtos">{site.hero.cta}<ArrowRight /></Link></Button>
      </motion.div>
      <motion.div className="hero-art" style={reduced ? {} : { y }}>
        <img src={site.studio} alt={site.hero.imageAlt} width="1536" height="1024" fetchPriority="high" />
        <span className="image-caption">Imagem ilustrativa.</span>
      </motion.div>
    </section>
    <section className="highlights-section" aria-label="A essência dos nossos sucos">
      <div className="highlights-grid">
        {site.highlights.map((item, index) => <motion.article className="highlight-card" key={item.value} {...reveal} transition={{ duration: reduced ? 0 : 0.6, delay: reduced ? 0 : index * 0.12 }}>
          <div className="highlight-value">{item.value}</div><h2>{item.label}</h2><p>{item.description}</p>
          <Dialog><DialogTrigger asChild><Button variant="quiet" className="detail-link" aria-label={`Saiba mais: ${item.label}`}>Saiba mais <ArrowRight /></Button></DialogTrigger><DialogContent className="detail-dialog"><DialogTitle className="text-2xl leading-snug">{item.label}</DialogTitle><DialogDescription className="text-base leading-relaxed">{item.detail}</DialogDescription></DialogContent></Dialog>
        </motion.article>)}
      </div>
      <p className="highlights-note">Informações ilustrativas, sujeitas à confirmação da Prados.</p>
    </section>
  </main><WhatsAppButton /></>;
}
