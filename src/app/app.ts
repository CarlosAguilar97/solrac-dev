import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
} from '@angular/core';

import { highlight } from './highlight';
import { Area, EMAIL, LINKEDIN } from './i18n/content';
import { LanguageService } from './i18n/language';
import { AREAS, filterSkills } from './skills';

const COLLAPSED_BULLETS = 4;
const SECTIONS = ['conecta-t', 'experiencia', 'habilidades', 'contacto'] as const;

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly language = inject(LanguageService);
  protected readonly t = this.language.content;

  protected readonly email = EMAIL;
  protected readonly linkedin = LINKEDIN;
  protected readonly areas = AREAS;
  protected readonly collapsedBullets = COLLAPSED_BULLETS;

  /** Section in view, for the nav. */
  protected readonly active = signal<string | null>(null);

  /** Jobs whose full achievement list is open. */
  private readonly expanded = signal<ReadonlySet<number>>(new Set());
  protected readonly jobs = computed(() =>
    this.t().experience.jobs.map((job, index) => {
      const open = this.expanded().has(index) || job.bullets.length <= COLLAPSED_BULLETS;
      const shown = open ? job.bullets : job.bullets.slice(0, COLLAPSED_BULLETS);
      return { ...job, index, open, bullets: shown.map(highlight), total: job.bullets.length };
    }),
  );

  protected readonly area = signal<Area>('all');
  private readonly inArea = computed(() => filterSkills(this.t().skills.items, this.area()));
  protected readonly provenSkills = computed(() => this.inArea().filter((s) => s.where || s.evidence));
  protected readonly otherSkills = computed(() => this.inArea().filter((s) => !s.where && !s.evidence));
  protected readonly copyStatus = signal<'idle' | 'copied' | 'selected'>('idle');

  constructor() {
    const host = inject(ElementRef<HTMLElement>);
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') return;
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) this.active.set(entry.target.id);
          }
        },
        { rootMargin: '-45% 0px -50% 0px' },
      );
      for (const id of SECTIONS) {
        const section = (host.nativeElement as HTMLElement).querySelector(`#${id}`);
        if (section) observer.observe(section);
      }
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected toggleJob(index: number): void {
    this.expanded.update((open) => {
      const next = new Set(open);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  protected copyEmail(target: HTMLElement): void {
    const select = () => {
      const range = document.createRange();
      range.selectNodeContents(target);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      this.copyStatus.set('selected');
    };
    if (!navigator.clipboard?.writeText) {
      select();
      return;
    }
    navigator.clipboard.writeText(this.email).then(() => this.copyStatus.set('copied'), select);
  }
}
