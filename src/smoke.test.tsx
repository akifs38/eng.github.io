import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { App } from './App';

/**
 * Bütün bileşen ağacının render sırasında çökmediğini doğrulayan duman testi.
 * (localStorage / clipboard gibi tarayıcı API'leri yalnız olay anında kullanıldığı
 * için sunucu tarafı render güvenle çalışır.)
 */
describe('App render duman testi', () => {
  it('çökmeden render olur ve temel başlıkları içerir', () => {
    const html = renderToStaticMarkup(<App />);
    expect(html).toContain('Pano Tasarım Asistanı');
    expect(html).toContain('Toplam Klemens');
    expect(html).toContain('Kablo Kanalları');
    expect(html).toContain('Pano Yerleşimi');
    // Varsayılan durumda toplam klemens 144 olmalı (motor testiyle tutarlı).
    expect(html).toContain('144');
  });
});
