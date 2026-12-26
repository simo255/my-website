import { Component, ElementRef, NgZone, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { debounceTime, filter, fromEvent, Subscription } from 'rxjs';
import { LanguageService } from '../../services/language.service';
import { ThemeService } from '../../services/theme.service';
import { site, uiCopy, t } from '../../data/site-data';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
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
  private resizeSub?: Subscription;
  private observer?: IntersectionObserver;
  private setupTimerId?: ReturnType<typeof setTimeout>;
  private menuFocusTimer?: ReturnType<typeof setTimeout>;

  menuOpen = false;
  activeSection: string = '';
  isBlogRoute = false;

  get lang() {
    return this.langService.lang();
  }

  tr(value: { en: string; fr: string }): string {
    return t(value, this.lang);
  }

  ngOnInit(): void {
    this.updateRouteState(this.router.url);
    this.scheduleScrollSpySetup(120);
    this.routerSub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => {
        this.menuOpen = false;
        this.updateRouteState(e.urlAfterRedirects);
        this.scheduleScrollSpySetup(80);
      });

    if (typeof window !== 'undefined') {
      this.ngZone.runOutsideAngular(() => {
        this.resizeSub = fromEvent(window, 'resize')
          .pipe(debounceTime(150))
          .subscribe(() => this.setupScrollSpy());
      });
    }
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
    if (this.menuFocusTimer !== undefined) {
      clearTimeout(this.menuFocusTimer);
      this.menuFocusTimer = undefined;
    }
    if (this.menuOpen) {
      this.menuFocusTimer = setTimeout(() => {
        this.menuFocusTimer = undefined;
        if (this.menuOpen) {
          this.navigation?.nativeElement.querySelector<HTMLElement>('.nav-link')?.focus();
        }
      }, 0);
    }
  }

  ngOnDestroy(): void {
    if (this.setupTimerId !== undefined) {
      clearTimeout(this.setupTimerId);
      this.setupTimerId = undefined;
    }
    if (this.menuFocusTimer !== undefined) {
      clearTimeout(this.menuFocusTimer);
      this.menuFocusTimer = undefined;
    }
    this.resizeSub?.unsubscribe();
    this.routerSub?.unsubscribe();
    this.observer?.disconnect();
    this.observer = undefined;
  }

  private scheduleScrollSpySetup(delayMs: number): void {
    if (this.setupTimerId !== undefined) {
      clearTimeout(this.setupTimerId);
      this.setupTimerId = undefined;
    }
    this.ngZone.runOutsideAngular(() => {
      this.setupTimerId = setTimeout(() => {
        this.setupTimerId = undefined;
        this.setupScrollSpy();
      }, delayMs);
    });
  }

  private updateRouteState(url: string): void {
    this.isBlogRoute = url.startsWith('/blogs');
    if (this.isBlogRoute) {
      this.activeSection = 'writing';
    }
  }

  setupScrollSpy(): void {
    this.observer?.disconnect();
    this.observer = undefined;
    if (
      typeof window === 'undefined' ||
      typeof document === 'undefined' ||
      typeof IntersectionObserver === 'undefined' ||
      this.isBlogRoute
    ) {
      return;
    }

    const sectionIds = ['top', 'experience', 'about', 'projects', 'writing'];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    this.ngZone.runOutsideAngular(() => {
      this.observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((e) => e.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
          if (visible.length > 0) {
            const nextSection = visible[0].target.id;
            if (nextSection !== this.activeSection) {
              this.ngZone.run(() => {
                this.activeSection = nextSection;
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
