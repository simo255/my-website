import { Injectable, effect, signal } from '@angular/core';

export type Lang = 'en' | 'fr';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly storageKey = 'mb-site-lang';
  readonly lang = signal<Lang>(this.loadInitialLang());

  constructor() {
    effect(() => {
      const current = this.lang();
      if (typeof document !== 'undefined') {
        document.documentElement.lang = current;
      }
    });
  }

  private loadInitialLang(): Lang {
    try {
      const saved = localStorage.getItem(this.storageKey);
      if (saved === 'en' || saved === 'fr') return saved;
    } catch {
      // ignore storage errors
    }
    return 'en';
  }

  setLang(next: Lang): void {
    this.lang.set(next);
    try {
      localStorage.setItem(this.storageKey, next);
    } catch {
      // ignore storage errors
    }
  }

  toggle(): void {
    this.setLang(this.lang() === 'en' ? 'fr' : 'en');
  }
}
