import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { detectLang, LANG_KEY, LanguageService } from './language';

describe('detectLang', () => {
  it.each([
    [['es-PE', 'es', 'en'], 'es'],
    [['es'], 'es'],
    [['ES-mx'], 'es'],
    [['en-US', 'es'], 'en'],
    [['pt-BR', 'es'], 'en'],
    [[], 'en'],
  ] as const)('browser %j gives %s', (languages, expected) => {
    expect(detectLang(languages, null)).toBe(expected);
  });

  it('a saved choice wins over the browser', () => {
    expect(detectLang(['es-PE'], 'en')).toBe('en');
    expect(detectLang(['en-US'], 'es')).toBe('es');
  });

  it('ignores a saved value that is not a language', () => {
    expect(detectLang(['es-PE'], 'fr')).toBe('es');
  });
});

describe('LanguageService', () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('starts in the browser language and switches content', () => {
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['es-PE']);
    const service = TestBed.inject(LanguageService);
    expect(service.lang()).toBe('es');
    expect(service.content().nav.contact).toBe('Contacto');

    service.setLang('en');
    expect(service.lang()).toBe('en');
    expect(service.content().nav.contact).toBe('Contact');
    expect(localStorage.getItem(LANG_KEY)).toBe('en');
  });

  it('keeps working when storage is blocked', () => {
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en-US']);
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const service = TestBed.inject(LanguageService);
    expect(service.lang()).toBe('en');
    expect(() => service.setLang('es')).not.toThrow();
    expect(service.lang()).toBe('es');
  });
});
