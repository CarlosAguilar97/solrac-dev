import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';

import { Area, EMAIL, LINKEDIN } from './i18n/content';
import { LanguageService } from './i18n/language';
import { AREAS, filterSkills } from './skills';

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

  protected readonly area = signal<Area>('all');
  protected readonly skills = computed(() => filterSkills(this.t().skills.items, this.area()));
  protected readonly copyStatus = signal<'idle' | 'copied' | 'selected'>('idle');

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
