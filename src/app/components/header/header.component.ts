import { Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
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
})
export class HeaderComponent implements OnInit, OnDestroy {
  readonly site = site;
  readonly copy = uiCopy;
  readonly langService = inject(LanguageService);
  readonly themeService = inject(ThemeService);
  @ViewChild('navigation') private navigation?: ElementRef<HTMLElement>;

  private readonly router = inject(Router);
  private routerSub?: Subscription;
  private observer?: IntersectionObserver;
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
    this.routerSub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => {
        this.menuOpen = false;
        this.updateRouteState(e.urlAfterRedirects);
        setTimeout(() => this.setupScrollSpy(), 80);
      });
    setTimeout(() => this.setupScrollSpy(), 120);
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
    if (this.menuFocusTimer !== undefined) {
      clearTimeout(this.menuFocusTimer);
    }
    this.routerSub?.unsubscribe();
    this.observer?.disconnect();
  }

  private updateRouteState(url: string): void {
    this.isBlogRoute = url.startsWith('/blogs');
    if (this.isBlogRoute) {
      this.activeSection = 'writing';
    }
  }

  @HostListener('window:resize')
  setupScrollSpy(): void {
    this.observer?.disconnect();
    if (typeof IntersectionObserver === 'undefined' || this.isBlogRoute) return;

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
          this.activeSection = visible[0].target.id;
        }
      },
      { rootMargin: `-110px 0px -${Math.max(0, window.innerHeight - 112)}px 0px`, threshold: 0 }
    );

    elements.forEach((el) => this.observer?.observe(el));
  }
}
