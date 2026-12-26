import { ChangeDetectionStrategy, Component, ElementRef, NgZone, OnDestroy, OnInit, ViewChild, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { LanguageService } from '../../services/language.service';
import { ThemeService } from '../../services/theme.service';
import { site, uiCopy, t } from '../../data/site-data';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent implements OnInit, OnDestroy {
  readonly site = site;
  readonly copy = uiCopy;
  readonly langService = inject(LanguageService);
  readonly themeService = inject(ThemeService);
  @ViewChild('navigation') private navigation?: ElementRef<HTMLElement>;

  private readonly router = inject(Router);
  private readonly ngZone = inject(NgZone);
  private routerSub?: Subscription;
  private observer?: IntersectionObserver;
  private resizeTimer?: ReturnType<typeof setTimeout>;
  private spyTimer?: ReturnType<typeof setTimeout>;
  private menuFocusTimer?: ReturnType<typeof setTimeout>;

  readonly menuOpen = signal(false);
  readonly activeSection = signal('');
  readonly isBlogRoute = signal(false);

  private readonly onWindowResize = (): void => {
    if (this.resizeTimer !== undefined) return;
    this.resizeTimer = setTimeout(() => {
      this.resizeTimer = undefined;
      this.setupScrollSpy();
    }, 150);
  };

  get lang() {
    return this.langService.lang();
  }

  tr(value: { en: string; fr: string }): string {
    return t(value, this.lang);
  }

  ngOnInit(): void {
    this.updateRouteState(this.router.url);
    this.routerSub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => {
        this.menuOpen.set(false);
        this.updateRouteState(e.urlAfterRedirects);
        this.scheduleScrollSpy(80);
      });

    if (typeof window !== 'undefined') {
      this.ngZone.runOutsideAngular(() => {
        window.addEventListener('resize', this.onWindowResize, { passive: true });
      });
    }

    this.scheduleScrollSpy(120);
  }

  toggleMenu(): void {
    const nextOpen = !this.menuOpen();
    this.menuOpen.set(nextOpen);
    if (this.menuFocusTimer !== undefined) {
      clearTimeout(this.menuFocusTimer);
      this.menuFocusTimer = undefined;
    }
    if (nextOpen) {
      this.menuFocusTimer = setTimeout(() => {
        this.menuFocusTimer = undefined;
        if (this.menuOpen()) {
          this.navigation?.nativeElement.querySelector<HTMLElement>('.nav-link')?.focus();
        }
      }, 0);
    }
  }

  ngOnDestroy(): void {
    if (this.menuFocusTimer !== undefined) {
      clearTimeout(this.menuFocusTimer);
    }
    this.routerSub?.unsubscribe();
    this.observer?.disconnect();
    if (this.resizeTimer !== undefined) {
      clearTimeout(this.resizeTimer);
      this.resizeTimer = undefined;
    }
    if (this.spyTimer !== undefined) {
      clearTimeout(this.spyTimer);
      this.spyTimer = undefined;
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', this.onWindowResize);
    }
  }

  private scheduleScrollSpy(delayMs: number): void {
    if (this.spyTimer !== undefined) {
      clearTimeout(this.spyTimer);
    }
    this.ngZone.runOutsideAngular(() => {
      this.spyTimer = setTimeout(() => {
        this.spyTimer = undefined;
        this.setupScrollSpy();
      }, delayMs);
    });
  }

  private updateRouteState(url: string): void {
    const blogRoute = url.startsWith('/blogs');
    this.isBlogRoute.set(blogRoute);
    if (blogRoute) {
      this.activeSection.set('writing');
    }
  }

  setupScrollSpy(): void {
    this.ngZone.runOutsideAngular(() => {
      this.observer?.disconnect();
      if (typeof IntersectionObserver === 'undefined' || this.isBlogRoute()) return;

      const sectionIds = ['top', 'experience', 'about', 'projects', 'writing'];
      const elements = sectionIds
        .map((id) => document.getElementById(id))
        .filter((el): el is HTMLElement => el !== null);

      if (elements.length === 0) return;

      this.observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((e) => e.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
          if (visible.length > 0) {
            const nextSection = visible[0].target.id;
            if (nextSection !== this.activeSection()) {
              this.ngZone.run(() => {
                this.activeSection.set(nextSection);
              });
            }
          }
        },
        { rootMargin: `-110px 0px -${Math.max(0, window.innerHeight - 112)}px 0px`, threshold: 0 }
      );

      elements.forEach((el) => this.observer?.observe(el));
    });
  }
}
