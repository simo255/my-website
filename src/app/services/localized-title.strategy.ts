import { Injectable, effect, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { LocalizedText, site, t } from '../data/site-data';
import { Lang, LanguageService } from './language.service';

export const ROUTE_TITLES: Record<string, LocalizedText> = {
  home: {
    en: 'Tech Project Management & Software Engineering',
    fr: 'Gestion de projets technologiques et génie logiciel',
  },
  blogs: {
    en: 'Writing',
    fr: 'Notes',
  },
  blogDetail: {
    en: 'Writing',
    fr: 'Notes',
  },
  notFound: {
    en: 'Page not found',
    fr: 'Page introuvable',
  },
};

function normalizePath(url: string): string {
  const path = url.split(/[?#]/)[0];
  return path || '/';
}

@Injectable()
export class LocalizedTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly languageService = inject(LanguageService);

  private hasRouteTitle = false;
  private activeRouteTitle: string | undefined;
  private dynamicTitle: { value: string | LocalizedText; routePath?: string } | null = null;

  constructor() {
    super();
    effect(() => {
      const lang = this.languageService.lang();
      if (this.hasRouteTitle || this.dynamicTitle) {
        this.applyTitle(lang);
      }
    });
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const nextPath = normalizePath(snapshot.url);
    if (
      !this.dynamicTitle ||
      !this.dynamicTitle.routePath ||
      this.dynamicTitle.routePath !== nextPath
    ) {
      this.dynamicTitle = null;
    }

    this.activeRouteTitle = this.buildTitle(snapshot);
    this.hasRouteTitle = true;
    this.applyTitle(this.languageService.lang());
  }

  setDynamicTitle(value: string | LocalizedText | null, routePath?: string): void {
    this.dynamicTitle = value
      ? { value, routePath: routePath ? normalizePath(routePath) : undefined }
      : null;
    this.applyTitle(this.languageService.lang());
  }

  clearDynamicTitle(): void {
    if (!this.dynamicTitle) return;
    this.dynamicTitle = null;
    if (this.hasRouteTitle) {
      this.applyTitle(this.languageService.lang());
    }
  }

  private applyTitle(lang: Lang): void {
    const topic = this.resolveTopic(lang);
    this.title.setTitle(this.formatTitle(topic));
  }

  private resolveTopic(lang: Lang): string {
    if (this.dynamicTitle) {
      const { value } = this.dynamicTitle;
      return typeof value === 'string' ? value : t(value, lang);
    }

    if (this.activeRouteTitle) {
      const localized = ROUTE_TITLES[this.activeRouteTitle];
      return localized ? t(localized, lang) : this.activeRouteTitle;
    }

    return t(ROUTE_TITLES['home'], lang);
  }

  private formatTitle(topic: string): string {
    const trimmed = topic.trim();
    if (!trimmed) {
      return site.name;
    }
    const suffix = ` — ${site.name}`;
    return trimmed.endsWith(suffix) ? trimmed : `${trimmed}${suffix}`;
  }
}
