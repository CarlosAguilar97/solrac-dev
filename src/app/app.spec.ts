import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { App } from './app';
import { CONTENT } from './i18n/content';

async function render(languages: string[]) {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(languages);
  await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
  const fixture = TestBed.createComponent(App);
  await fixture.whenStable();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

describe('App', () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('shows Spanish to a Spanish browser', async () => {
    const { el } = await render(['es-PE', 'en']);
    expect(el.querySelector('h1')?.textContent).toContain(CONTENT.es.hero.title);
    expect(document.documentElement.lang).toBe('es');
  });

  it('shows English to any other browser', async () => {
    const { el } = await render(['en-US']);
    expect(el.querySelector('h1')?.textContent).toContain(CONTENT.en.hero.title);
    expect(document.documentElement.lang).toBe('en');
  });

  it('the language button switches the page', async () => {
    const { fixture, el } = await render(['es-PE']);
    el.querySelector<HTMLButtonElement>('#lang-toggle')!.click();
    await fixture.whenStable();
    expect(el.querySelector('h1')?.textContent).toContain(CONTENT.en.hero.title);
    expect(el.querySelector('#experiencia h2')?.textContent).toContain('Experience');
  });

  it('lists every job with all its bullets', async () => {
    const { el } = await render(['es']);
    const jobs = el.querySelectorAll('#experiencia .job');
    expect(jobs).toHaveLength(CONTENT.es.experience.jobs.length);
    expect(jobs[0].querySelectorAll('li')).toHaveLength(CONTENT.es.experience.jobs[0].bullets.length);
  });

  it('the area filter narrows the skills', async () => {
    const { fixture, el } = await render(['es']);
    const all = el.querySelectorAll('#habilidades .skill').length;
    expect(all).toBe(CONTENT.es.skills.items.length);
    el.querySelector<HTMLButtonElement>('[data-area="frontend"]')!.click();
    await fixture.whenStable();
    const frontend = el.querySelectorAll('#habilidades .skill');
    expect(frontend.length).toBeLessThan(all);
    expect(el.querySelector('[data-area="frontend"]')?.getAttribute('aria-pressed')).toBe('true');
  });
});

describe('App photo', () => {
  afterEach(() => vi.restoreAllMocks());

  it('shows the portrait with a translated alt text', async () => {
    const { fixture, el } = await render(['es-PE']);
    const img = el.querySelector<HTMLImageElement>('.hero .portrait img');
    expect(img?.getAttribute('src')).toBe('carlos.jpg');
    expect(img?.alt).toBe(CONTENT.es.hero.photoAlt);
    el.querySelector<HTMLButtonElement>('#lang-toggle')!.click();
    await fixture.whenStable();
    expect(img?.alt).toBe(CONTENT.en.hero.photoAlt);
  });
});
