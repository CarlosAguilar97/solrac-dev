import { DOCUMENT } from '@angular/common';
import { computed, effect, inject, Injectable, signal } from '@angular/core';

import { CONTENT, Content, Lang, LANGS } from './content';

export const LANG_KEY = 'portafolio:lang';

/** A saved choice wins; otherwise Spanish when the browser's first language is Spanish. */
export function detectLang(languages: readonly string[], stored: string | null): Lang {
  if (stored && (LANGS as readonly string[]).includes(stored)) {
    return stored as Lang;
  }
  return languages[0]?.toLowerCase().startsWith('es') ? 'es' : 'en';
}

function readStored(): string | null {
  try {
    return localStorage.getItem(LANG_KEY);
  } catch {
    return null;
  }
}

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly document = inject(DOCUMENT);
  private readonly _lang = signal<Lang>(detectLang(navigator.languages ?? [navigator.language], readStored()));

  readonly lang = this._lang.asReadonly();
  readonly content = computed<Content>(() => CONTENT[this._lang()]);

  constructor() {
    effect(() => {
      const content = this.content();
      this.document.documentElement.lang = this._lang();
      this.document.title = content.meta.title;
      this.document.querySelector('meta[name="description"]')?.setAttribute('content', content.meta.description);
    });
  }

  setLang(lang: Lang): void {
    this._lang.set(lang);
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Storage blocked: the choice lasts for this visit only.
    }
  }

  toggle(): void {
    this.setLang(this._lang() === 'es' ? 'en' : 'es');
  }
}
