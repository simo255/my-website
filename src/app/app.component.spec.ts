import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AppComponent } from './app.component';
import { LanguageService } from './services/language.service';

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let langService: LanguageService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    langService = TestBed.inject(LanguageService);
    langService.setLang('en');

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('updates footer copy when copied and language signals change under OnPush', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain(component.site.email);

    component.copied.set(true);
    fixture.detectChanges();
    expect(el.textContent).toContain('Copied!');

    langService.setLang('fr');
    fixture.detectChanges();
    expect(el.textContent).toContain('Copié!');
  });
});
