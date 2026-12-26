import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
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
    fixture.destroy();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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

  it('should place .brand-link, nav#navigation, and .header-right in visual DOM order', () => {
    const container = fixture.nativeElement.querySelector('.header-container') as HTMLElement;
    expect(container).toBeTruthy();

    const children = Array.from(container.children) as HTMLElement[];
    expect(children.length).toBe(3);
    expect(children[0].classList.contains('brand-link')).toBeTrue();
    expect(children[1].tagName).toBe('NAV');
    expect(children[1].id).toBe('navigation');
    expect(children[2].classList.contains('header-right')).toBeTrue();
  });

  it('should move focus to the first .nav-link when opening the mobile menu', fakeAsync(() => {
    const menuButton = fixture.nativeElement.querySelector('.menu-toggle') as HTMLButtonElement;
    const firstNavLink = fixture.nativeElement.querySelector('#navigation .nav-link') as HTMLElement;

    expect(component.menuOpen).toBeFalse();
    menuButton.click();
    fixture.detectChanges();
    tick();

    expect(component.menuOpen).toBeTrue();
    expect(document.activeElement).toBe(firstNavLink);
  }));

  it('should close the mobile menu and return focus to #menuButton on Escape', fakeAsync(() => {
    const header = fixture.nativeElement.querySelector('header.site-header') as HTMLElement;
    const menuButton = fixture.nativeElement.querySelector('.menu-toggle') as HTMLButtonElement;
    const firstNavLink = fixture.nativeElement.querySelector('#navigation .nav-link') as HTMLElement;

    menuButton.click();
    fixture.detectChanges();
    tick();

    expect(component.menuOpen).toBeTrue();
    expect(document.activeElement).toBe(firstNavLink);

    header.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();

    expect(component.menuOpen).toBeFalse();
    expect(document.activeElement).toBe(menuButton);
  }));

  it('should close the menu when clicking #menuButton while already open', fakeAsync(() => {
    const menuButton = fixture.nativeElement.querySelector('.menu-toggle') as HTMLButtonElement;

    menuButton.click();
    fixture.detectChanges();
    tick();
    expect(component.menuOpen).toBeTrue();

    menuButton.focus();
    menuButton.click();
    fixture.detectChanges();
    tick();

    expect(component.menuOpen).toBeFalse();
    expect(document.activeElement).toBe(menuButton);
  }));
});
