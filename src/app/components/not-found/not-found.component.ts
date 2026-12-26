import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LanguageService } from '../../services/language.service';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main id="main" style="max-width: 42rem; margin: 0 auto; padding: 6rem 1.25rem; text-align: center;">
      <p style="font-size: 0.75rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: var(--color-accent); margin: 0;">404</p>
      <h1 style="font-size: 2.25rem; margin: 0.75rem 0 0; color: var(--color-fg);">
        {{ lang === 'fr' ? 'Page introuvable' : 'Page not found' }}
      </h1>
      <p style="font-size: 1rem; color: var(--color-muted); margin: 0.75rem 0 2rem;">
        {{ lang === 'fr' ? 'Cette adresse ne correspond à aucune page du site.' : 'The page you are looking for does not exist.' }}
      </p>
      <a routerLink="/" class="btn btn-primary">
        {{ lang === 'fr' ? 'Retour à l’accueil' : 'Back to home' }}
      </a>
    </main>
  `,
})
export class NotFoundComponent {
  readonly langService = inject(LanguageService);

  get lang() {
    return this.langService.lang();
  }
}
