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
  copyStatusMessage = '';
  private copyResetTimer?: ReturnType<typeof setTimeout>;

  get lang() {
    return this.langService.lang();
  }

  tr(value: { en: string; fr: string }): string {
    return t(value, this.lang);
  }

  ngOnDestroy(): void {
    clearTimeout(this.copyResetTimer);
  }

  async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.site.email);
      this.copied.set(true);
      this.copyStatusMessage = this.tr(this.copy.contact.emailCopiedStatus);
      clearTimeout(this.copyResetTimer);
      this.copyResetTimer = setTimeout(() => {
        this.copied.set(false);
        this.copyStatusMessage = '';
      }, 2200);
    } catch {
      window.location.href = `mailto:${this.site.email}`;
    }
  }

  scrollToTop(event: Event): void {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
