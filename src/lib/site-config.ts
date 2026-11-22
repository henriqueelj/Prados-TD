import logo from '@/assets/prados-logo.png.asset.json';
import studio from '@/assets/prados-studio.png.asset.json';

export const site = {
  name: 'Prados Sucos Naturais',
  logo: logo.url,
  studio: studio.url,
  whatsapp: 'https://wa.me/556291064401?text=Ol%C3%A1%2C%20Prados!%20Quero%20pedir%20um%20suco.',
  phone: '+55 62 9106-4401',
  city: '[CIDADE]',
  hero: {
    eyebrow: 'NATUREZA BOA. SUCO MELHOR.',
    title: 'Laranja de verdade.',
    accent: 'Sem mistério.',
    subtitle: 'Só o melhor da fruta. E nada que não precise estar ali.',
    cta: 'Conheça nossos sucos',
    imageAlt: 'Imagem ilustrativa de uma garrafa de suco Prados com laranjas frescas e folhas verdes',
  },
  highlights: [
    { value: '100%', label: 'suco de laranja', description: 'A fruta é a protagonista. Sempre.', detail: 'Um ingrediente, todo o sabor: laranja. Nossa proposta é levar a simplicidade da fruta para cada garrafa.' },
    { value: '0 g', label: 'de açúcar adicionado', description: 'Doce do jeito que a natureza fez.', detail: 'A doçura vem da própria laranja. Sem açúcar adicionado, para você aproveitar o sabor que a fruta tem de verdade.' },
    { value: '24 h', label: 'da colheita à garrafa', description: 'Frescor que não perde tempo.', detail: 'Da colheita ao envase, cada etapa é pensada para preservar o frescor. O prazo de 24 horas é uma referência ilustrativa, a confirmar com a Prados.' },
  ],
  navigation: [
    { label: 'Produtos', to: '/produtos' },
    { label: 'Quem somos', to: '/quem-somos' },
    { label: 'Pomares', to: '/pomares' },
    { label: 'Blog', to: '/blog' },
    { label: 'Contato', to: '/contato' },
  ] as const,
  pages: {
    produtos: { title: 'Da fruta para sua rotina.', eyebrow: 'NOSSOS SUCOS', description: 'Suco de laranja integral. Para o café da manhã, a pausa da tarde e a mesa cheia.', cta: 'Consultar produtos' },
    'quem-somos': { title: 'O simples é a nossa essência.', eyebrow: 'QUEM SOMOS', description: 'Somos a Prados Sucos Naturais. Acreditamos em fruta de verdade, cuidado em cada etapa e transparência em cada garrafa.', cta: 'Converse com a Prados' },
    pomares: { title: 'Tudo começa no pé.', eyebrow: 'NOSSOS POMARES', description: 'O sabor de um bom suco começa na escolha da laranja. Da terra à colheita, o cuidado com a fruta vem primeiro.', cta: 'Conheça nossa origem' },
    blog: { title: 'Uma boa dose de natureza.', eyebrow: 'BLOG PRADOS', description: 'Fruta, frescor e boas conversas. Histórias sobre o que faz parte de uma vida mais natural.', cta: 'Fale com a gente' },
    contato: { title: 'Vamos conversar?', eyebrow: 'CONTATO', description: 'Quer pedir um suco, revender ou conhecer a Prados? A conversa começa aqui.', cta: 'Chamar no WhatsApp' },
  },
};

export function pageHead(title: string, description: string) {
  return { meta: [
    { title: `${title} | Prados Sucos Naturais` },
    { name: 'description', content: description },
    { property: 'og:title', content: `${title} | Prados Sucos Naturais` },
    { property: 'og:description', content: description },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] };
}