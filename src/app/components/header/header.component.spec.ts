import { ApplicationRef } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { HeaderComponent } from './header.component';
import { LanguageService } from '../../services/language.service';

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;
  let appRef: ApplicationRef;
  let langService: LanguageService;
  let originalIntersectionObserver: typeof IntersectionObserver;
  let capturedSpyCallback: IntersectionObserverCallback | undefined;
  let sectionEl: HTMLElement;

  beforeEach(async () => {
    originalIntersectionObserver = window.IntersectionObserver;
    capturedSpyCallback = undefined;

    sectionEl = document.createElement('section');
    sectionEl.id = 'experience';
    document.body.appendChild(sectionEl);

    class MockIntersectionObserver implements IntersectionObserver {
      readonly root = null;
      readonly rootMargin = '';
      readonly thresholds: ReadonlyArray<number> = [];
      constructor(cb: IntersectionObserverCallback) {
        capturedSpyCallback = cb;
      }
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
      takeRecords(): IntersectionObserverEntry[] {
        return [];
      }
    }

    (window as unknown as { IntersectionObserver: typeof IntersectionObserver }).IntersectionObserver =
      MockIntersectionObserver;
    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    langService = TestBed.inject(LanguageService);
    langService.setLang('en');
    appRef = TestBed.inject(ApplicationRef);

    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.setupScrollSpy();
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    sectionEl.remove();
    (window as unknown as { IntersectionObserver: typeof IntersectionObserver }).IntersectionObserver =
      originalIntersectionObserver;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('does not trigger template re-evaluation on window:resize or unchanged activeSection', () => {
    component.activeSection.set('experience');
    fixture.detectChanges();

    const trSpy = spyOn(component, 'tr').and.callThrough();

    window.dispatchEvent(new Event('resize'));
    appRef.tick();

    expect(capturedSpyCallback).toBeDefined();
    capturedSpyCallback!(
      [
        {
          isIntersecting: true,
          intersectionRatio: 0.8,
          target: sectionEl,
        } as unknown as IntersectionObserverEntry,
      ],
      {} as IntersectionObserver
    );
    appRef.tick();

    expect(trSpy).toHaveBeenCalledTimes(0);
  });

  it('updates activeSection signal when scroll-spy detects a different section', () => {
    expect(component.activeSection()).toBe('');
    expect(capturedSpyCallback).toBeDefined();

    capturedSpyCallback!(
      [
        {
          isIntersecting: true,
          intersectionRatio: 0.9,
          target: sectionEl,
        } as unknown as IntersectionObserverEntry,
      ],
      {} as IntersectionObserver
    );
    fixture.detectChanges();

    expect(component.activeSection()).toBe('experience');
    const expLink = fixture.nativeElement.querySelector('a[fragment="experience"]') as HTMLElement;
    expect(expLink.classList.contains('active')).toBeTrue();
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

    expect(component.menuOpen()).toBeFalse();
    menuButton.click();
    fixture.detectChanges();
    tick();

    expect(component.menuOpen()).toBeTrue();
    expect(document.activeElement).toBe(firstNavLink);
  }));

  it('should close the mobile menu and return focus to #menuButton on Escape', fakeAsync(() => {
    const header = fixture.nativeElement.querySelector('header.site-header') as HTMLElement;
    const menuButton = fixture.nativeElement.querySelector('.menu-toggle') as HTMLButtonElement;
    const firstNavLink = fixture.nativeElement.querySelector('#navigation .nav-link') as HTMLElement;

    menuButton.click();
    fixture.detectChanges();
    tick();

    expect(component.menuOpen()).toBeTrue();
    expect(document.activeElement).toBe(firstNavLink);

    header.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();

    expect(component.menuOpen()).toBeFalse();
    expect(document.activeElement).toBe(menuButton);
  }));

  it('should close the menu when clicking #menuButton while already open', fakeAsync(() => {
    const menuButton = fixture.nativeElement.querySelector('.menu-toggle') as HTMLButtonElement;

    menuButton.click();
    fixture.detectChanges();
    tick();
    expect(component.menuOpen()).toBeTrue();

    menuButton.focus();
    menuButton.click();
    fixture.detectChanges();
    tick();

    expect(component.menuOpen()).toBeFalse();
    expect(document.activeElement).toBe(menuButton);
  }));
});
