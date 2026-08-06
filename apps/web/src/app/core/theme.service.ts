import { DOCUMENT } from '@angular/common';
import { computed, inject, Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  readonly theme = signal<'dark' | 'light'>((localStorage.getItem('gf-theme') as 'dark' | 'light') || 'dark');
  readonly isDark = computed(() => this.theme() === 'dark');
  constructor() { this.apply(); }
  toggle(): void { this.theme.update(v => v === 'dark' ? 'light' : 'dark'); localStorage.setItem('gf-theme', this.theme()); this.apply(); }
  private apply(): void { this.document.documentElement.dataset['theme'] = this.theme(); }
}
