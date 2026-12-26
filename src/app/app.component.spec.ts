import { ComponentFixture, TestBed, fakeAsync, flushMicrotasks, tick } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component';
import { LanguageService } from './services/language.service';
import { uiCopy } from './data/site-data';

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

  afterEach(() => {
    langService.setLang('en');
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

  it('should render a persistent sr-only status live region that announces email copy and clears after 2200ms', fakeAsync(() => {
    const el: HTMLElement = fixture.nativeElement;
    const statusEl = el.querySelector<HTMLElement>('.footer-actions .sr-only[role="status"][aria-live="polite"]');
    expect(statusEl).toBeTruthy();
    expect(statusEl?.textContent?.trim()).toBe('');

    const writeTextSpy = jasmine.createSpy('writeText').and.returnValue(Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextSpy },
      configurable: true,
    });

    component.copyEmail();
    flushMicrotasks();
    fixture.detectChanges();

    expect(writeTextSpy).toHaveBeenCalledWith(component.site.email);
    expect(statusEl?.textContent?.trim()).toBe(uiCopy.contact.emailCopiedStatus.en);

    tick(2200);
    fixture.detectChanges();

    expect(component.copied()).toBeFalse();
    expect(statusEl?.textContent?.trim()).toBe('');

    langService.setLang('fr');
    component.copyEmail();
    flushMicrotasks();
    fixture.detectChanges();

    expect(statusEl?.textContent?.trim()).toBe(uiCopy.contact.emailCopiedStatus.fr);

    tick(2200);
    fixture.detectChanges();
    expect(statusEl?.textContent?.trim()).toBe('');
  }));
});
