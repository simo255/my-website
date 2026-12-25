import { Injectable, OnDestroy, signal } from '@angular/core';

export type ResolvedTheme = 'light' | 'dark';

@Injectable({ providedIn: 'root' })
export class ThemeService implements OnDestroy {
  private readonly storageKey = 'color-scheme';
  private readonly mediaQuery =
    typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  readonly resolvedTheme = signal<ResolvedTheme>(this.computeResolvedTheme());

  private readonly onMediaChange = () => {
    this.resolvedTheme.set(this.computeResolvedTheme());
  };

  private readonly onStorage = (event: StorageEvent) => {
    if (event.key === this.storageKey) {
      this.applyMeta(this.readStored());
      this.resolvedTheme.set(this.computeResolvedTheme());
    }
  };

  constructor() {
    this.applyMeta(this.readStored());
    this.mediaQuery?.addEventListener('change', this.onMediaChange);
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', this.onStorage);
    }
  }

  ngOnDestroy(): void {
    this.mediaQuery?.removeEventListener('change', this.onMediaChange);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', this.onStorage);
    }
  }

  toggle(): void {
    const current = this.computeResolvedTheme();
    const target: ResolvedTheme = current === 'dark' ? 'light' : 'dark';
    const system: ResolvedTheme = this.mediaQuery?.matches ? 'dark' : 'light';

    if (target === system) {
      this.clearStored();
      this.applyMeta(null);
    } else {
      this.writeStored(target);
      this.applyMeta(target);
    }

    this.resolvedTheme.set(target);
  }

  private computeResolvedTheme(): ResolvedTheme {
    const stored = this.readStored();
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
    return this.mediaQuery?.matches ? 'dark' : 'light';
  }

  private readStored(): ResolvedTheme | null {
    try {
      const value = localStorage.getItem(this.storageKey);
      return value === 'light' || value === 'dark' ? value : null;
    } catch {
      return null;
    }
  }

  private writeStored(value: ResolvedTheme): void {
    try {
      localStorage.setItem(this.storageKey, value);
    } catch {
      // ignore storage errors
    }
  }

  private clearStored(): void {
    try {
      localStorage.removeItem(this.storageKey);
    } catch {
      // ignore storage errors
    }
  }

  private applyMeta(value: ResolvedTheme | null): void {
    if (typeof document === 'undefined') return;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if (meta) {
      meta.content = value ?? 'light dark';
    }
  }
}
