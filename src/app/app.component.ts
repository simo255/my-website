import { ChangeDetectionStrategy, Component, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from './components/header/header.component';
import { LanguageService } from './services/language.service';
import { site, uiCopy, t } from './data/site-data';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent implements OnDestroy {
  readonly site = site;
  readonly copy = uiCopy;
  readonly langService = inject(LanguageService);
  readonly copied = signal(false);
  private copyTimer?: ReturnType<typeof setTimeout>;

  get lang() {
    return this.langService.lang();
  }

  tr(value: { en: string; fr: string }): string {
    return t(value, this.lang);
  }

  async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.site.email);
      this.copied.set(true);
      if (this.copyTimer !== undefined) {
        clearTimeout(this.copyTimer);
      }
      this.copyTimer = setTimeout(() => {
        this.copyTimer = undefined;
        this.copied.set(false);
      }, 2200);
    } catch {
      window.location.href = `mailto:${this.site.email}`;
    }
  }

  ngOnDestroy(): void {
    if (this.copyTimer !== undefined) {
      clearTimeout(this.copyTimer);
    }
  }

  scrollToTop(event: Event): void {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
