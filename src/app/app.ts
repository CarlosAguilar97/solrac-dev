import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  signal,
} from '@angular/core';

import { highlight } from './highlight';
import { Area, EMAIL, LINKEDIN, STACK } from './i18n/content';
import { LanguageService } from './i18n/language';
import { canAnimate } from './motion/count';
import type { Motion } from './motion/motion';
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
  protected readonly stack = STACK;

  /** The role line under the headline; it rotates only when motion is on. */
  protected readonly roleIndex = signal(0);
  protected readonly role = computed(() => {
    const roles = this.t().hero.roles;
    return roles[this.roleIndex() % roles.length];
  });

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

  private readonly host: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly injector = inject(Injector);
  /** GSAP layer, loaded on its own chunk after first paint; null in tests and for reduced motion. */
  private motion: Motion | null = null;

  constructor() {
    const destroyRef = inject(DestroyRef);
    let destroyed = false;
    destroyRef.onDestroy(() => {
      destroyed = true;
      this.motion?.destroy();
    });
    afterNextRender(() => {
      if (canAnimate(window)) {
        const timer = setInterval(() => this.roleIndex.update((i) => i + 1), 2800);
        destroyRef.onDestroy(() => clearInterval(timer));
        import('./motion/motion')
          .then(({ startMotion }) => startMotion(this.host))
          .then((motion) => {
            if (destroyed) motion.destroy();
            else this.motion = motion;
          })
          .catch(() => document.documentElement.classList.remove('motion'));
      }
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
        const section = this.host.querySelector(`#${id}`);
        if (section) observer.observe(section);
      }
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  private afterRender(done: () => void): void {
    afterNextRender(done, { injector: this.injector });
  }

  protected toggleLanguage(): void {
    this.motion?.settle();
    this.language.toggle();
    this.afterRender(() => this.motion?.refresh());
  }

  protected selectArea(area: Area): void {
    if (!this.motion || area === this.area()) {
      this.area.set(area);
      return;
    }
    this.motion.swapSkills(() => this.area.set(area), (done) => this.afterRender(done));
  }

  protected toggleJob(index: number): void {
    const opening = !this.expanded().has(index);
    this.afterRender(() =>
      this.motion?.revealBullets(opening ? this.host.querySelector(`#logros-${index}`) : null, COLLAPSED_BULLETS),
    );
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
