import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { App } from './app';
import { CONTENT, STACK } from './i18n/content';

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
    expect(jobs[2].querySelectorAll('li')).toHaveLength(CONTENT.es.experience.jobs[2].bullets.length);
  });

  it('the area filter narrows the skills', async () => {
    const { fixture, el } = await render(['es']);
    const all = el.querySelectorAll('#habilidades .skill').length;
    expect(all).toBe(CONTENT.es.skills.items.filter((s) => s.where || s.evidence).length);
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

describe('App recruiter details', () => {
  afterEach(() => vi.restoreAllMocks());

  it('offers the CV as a download', async () => {
    const { el } = await render(['es-PE']);
    const cv = el.querySelector<HTMLAnchorElement>('.hero a[download]');
    expect(cv?.getAttribute('href')).toBe('cv-carlos-aguilar.pdf');
  });

  it('shows the first four achievements and the rest on demand', async () => {
    const { fixture, el } = await render(['es-PE']);
    const first = () => el.querySelectorAll('#experiencia .job')[0].querySelectorAll('li');
    expect(first()).toHaveLength(4);
    el.querySelector<HTMLButtonElement>('#experiencia .more')!.click();
    await fixture.whenStable();
    expect(first()).toHaveLength(CONTENT.es.experience.jobs[0].bullets.length);
  });

  it('lists skills without evidence as tags, not as rows', async () => {
    const { el } = await render(['es-PE']);
    const rows = el.querySelectorAll('#habilidades .skill');
    const bare = CONTENT.es.skills.items.filter((s) => !s.where && !s.evidence);
    expect(rows).toHaveLength(CONTENT.es.skills.items.length - bare.length);
    expect(el.querySelector('#habilidades .also')?.textContent).toContain(bare[0].name);
  });

  it('has a skip link to the main content', async () => {
    const { el } = await render(['es-PE']);
    expect(el.querySelector('a.skip')?.getAttribute('href')).toBe('#contenido');
    expect(el.querySelector('main#contenido')).not.toBeNull();
  });
});

describe('App futurist hero', () => {
  afterEach(() => vi.restoreAllMocks());

  it('shows the first role under the headline, translated', async () => {
    const { fixture, el } = await render(['es-PE']);
    expect(el.querySelector('.hero .role')?.textContent).toContain(CONTENT.es.hero.roles[0]);
    el.querySelector<HTMLButtonElement>('#lang-toggle')!.click();
    await fixture.whenStable();
    expect(el.querySelector('.hero .role')?.textContent).toContain(CONTENT.en.hero.roles[0]);
  });

  it('runs the stack ticker once for readers and once more hidden for the loop', async () => {
    const { el } = await render(['es-PE']);
    const lists = el.querySelectorAll('.ticker ul');
    expect(lists).toHaveLength(2);
    expect(lists[0].textContent).toContain(STACK[0]);
    expect(lists[1].getAttribute('aria-hidden')).toBe('true');
  });
});
