import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HeaderComponent } from './header.component';
import { LanguageService } from '../../services/language.service';
import { uiCopy } from '../../data/site-data';

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;
  let langService: LanguageService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    langService = TestBed.inject(LanguageService);
    langService.setLang('en');
    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    langService.setLang('en');
  });

  it('should expose localized aria-label and aria-pressed states in English and French', () => {
    const el: HTMLElement = fixture.nativeElement;
    const langGroup = el.querySelector('.lang-toggle');
    const menuBtn = el.querySelector('.menu-toggle');
    const langBtns = el.querySelectorAll<HTMLButtonElement>('.lang-btn');

    expect(langGroup?.getAttribute('aria-label')).toBe(uiCopy.nav.languageSwitcher.en);
    expect(menuBtn?.getAttribute('aria-label')).toBe(uiCopy.nav.menu.en);
    expect(langBtns[0].getAttribute('aria-pressed')).toBe('true');
    expect(langBtns[1].getAttribute('aria-pressed')).toBe('false');

    langBtns[1].click();
    fixture.detectChanges();

    expect(langGroup?.getAttribute('aria-label')).toBe(uiCopy.nav.languageSwitcher.fr);
    expect(menuBtn?.getAttribute('aria-label')).toBe(uiCopy.nav.menu.fr);
    expect(langBtns[0].getAttribute('aria-pressed')).toBe('false');
    expect(langBtns[1].getAttribute('aria-pressed')).toBe('true');
  });

  it('should bind aria-current="location" for active home sections and aria-current="page" for /blogs', () => {
    const el: HTMLElement = fixture.nativeElement;
    const navLinks = Array.from(el.querySelectorAll<HTMLAnchorElement>('.nav-link'));

    component.isBlogRoute = false;
    component.activeSection = 'about';
    fixture.detectChanges();

    expect(navLinks[0].getAttribute('aria-current')).toBeNull();
    expect(navLinks[1].getAttribute('aria-current')).toBe('location');
    expect(navLinks[2].getAttribute('aria-current')).toBeNull();
    expect(navLinks[3].getAttribute('aria-current')).toBeNull();

    component.isBlogRoute = true;
    component.activeSection = 'writing';
    fixture.detectChanges();

    expect(navLinks[0].getAttribute('aria-current')).toBeNull();
    expect(navLinks[1].getAttribute('aria-current')).toBeNull();
    expect(navLinks[2].getAttribute('aria-current')).toBeNull();
    expect(navLinks[3].getAttribute('aria-current')).toBe('page');
  });
});
