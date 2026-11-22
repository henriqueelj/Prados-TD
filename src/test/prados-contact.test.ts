import { describe, it, expect } from 'vitest';
import { site } from '@/lib/site-config';

describe('Prados pedidos', () => {
  it('direciona os pedidos ao WhatsApp informado', () => {
    const url = new URL(site.whatsapp);
    expect(url.origin).toBe('https://wa.me');
    expect(url.pathname).toBe('/556291064401');
  });
});