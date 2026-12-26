import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { AppComponent } from './app/app.component';
import { provideRouter, TitleStrategy, withInMemoryScrolling } from '@angular/router';
import { routes } from './app/app.routes';
import { LocalizedTitleStrategy } from './app/services/localized-title.strategy';
import { MarkdownModule } from 'ngx-markdown';
import { importProvidersFrom } from '@angular/core';

bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(),
    provideRouter(
      routes,
      withInMemoryScrolling({
        scrollPositionRestoration: 'top',
        anchorScrolling: 'enabled',
      })
    ),
    { provide: TitleStrategy, useClass: LocalizedTitleStrategy },
    importProvidersFrom(MarkdownModule.forRoot()),
  ],
}).catch((err) => console.error(err));
