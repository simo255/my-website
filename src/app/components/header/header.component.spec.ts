import { ApplicationRef, NgZone } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ActivatedRoute, Event as RouterEvent, NavigationEnd, Router, provideRouter } from '@angular/router';
import { Subject } from 'rxjs';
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

    component.isBlogRoute.set(false);
    component.activeSection.set('about');
    fixture.detectChanges();

    expect(navLinks[0].getAttribute('aria-current')).toBeNull();
    expect(navLinks[1].getAttribute('aria-current')).toBe('location');
    expect(navLinks[2].getAttribute('aria-current')).toBeNull();
    expect(navLinks[3].getAttribute('aria-current')).toBeNull();

    component.isBlogRoute.set(true);
    component.activeSection.set('writing');
    fixture.detectChanges();

    expect(navLinks[0].getAttribute('aria-current')).toBeNull();
    expect(navLinks[1].getAttribute('aria-current')).toBeNull();
    expect(navLinks[2].getAttribute('aria-current')).toBeNull();
    expect(navLinks[3].getAttribute('aria-current')).toBe('page');
  });
});

interface MockObserverInstance {
  callback: IntersectionObserverCallback;
  options?: IntersectionObserverInit;
  observed: Element[];
  disconnected: boolean;
  createdInAngularZone: boolean;
  observe: jasmine.Spy;
  unobserve: jasmine.Spy;
  disconnect: jasmine.Spy;
  takeRecords: jasmine.Spy;
  trigger(entries: Partial<IntersectionObserverEntry>[]): void;
}

describe('HeaderComponent scroll-spy', () => {
  let routerEvents$: Subject<RouterEvent>;
  let currentUrl: string;
  let originalIntersectionObserver: typeof IntersectionObserver;
  let observerInstances: MockObserverInstance[];
  let sectionElements: HTMLElement[];

  function createSectionElements(): void {
    const ids = ['top', 'experience', 'about', 'projects', 'writing'];
    sectionElements = ids.map((id) => {
      const el = document.createElement('section');
      el.id = id;
      document.body.appendChild(el);
      return el;
    });
  }

  function removeSectionElements(): void {
    sectionElements.forEach((el) => el.remove());
    sectionElements = [];
  }

  function installMockIntersectionObserver(): void {
    observerInstances = [];
    originalIntersectionObserver = window.IntersectionObserver;

    class MockIntersectionObserver implements IntersectionObserver {
      readonly root: Element | Document | null = null;
      readonly rootMargin: string = '';
      readonly thresholds: ReadonlyArray<number> = [0];

      private readonly record: MockObserverInstance;

      constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        this.rootMargin = options?.rootMargin ?? '';
        const observed: Element[] = [];
        const record: MockObserverInstance = {
          callback,
          options,
          observed,
          disconnected: false,
          createdInAngularZone: NgZone.isInAngularZone(),
          observe: jasmine.createSpy('observe').and.callFake((el: Element) => {
            observed.push(el);
          }),
          unobserve: jasmine.createSpy('unobserve'),
          disconnect: jasmine.createSpy('disconnect').and.callFake(() => {
            record.disconnected = true;
          }),
          takeRecords: jasmine.createSpy('takeRecords').and.returnValue([]),
          trigger: (entries: Partial<IntersectionObserverEntry>[]) => {
            callback(entries as IntersectionObserverEntry[], this);
          },
        };
        this.record = record;
        observerInstances.push(record);
      }

      observe(target: Element): void {
        this.record.observe(target);
      }

      unobserve(target: Element): void {
        this.record.unobserve(target);
      }

      disconnect(): void {
        this.record.disconnect();
      }

      takeRecords(): IntersectionObserverEntry[] {
        return this.record.takeRecords();
      }
    }

    (window as unknown as { IntersectionObserver: typeof IntersectionObserver }).IntersectionObserver =
      MockIntersectionObserver;
  }

  function createComponent(initialUrl = '/'): ComponentFixture<HeaderComponent> {
    currentUrl = initialUrl;
    const fixture = TestBed.createComponent(HeaderComponent);
    fixture.detectChanges();
    return fixture;
  }

  beforeEach(async () => {
    routerEvents$ = new Subject<RouterEvent>();
    currentUrl = '/';
    sectionElements = [];
    createSectionElements();
    installMockIntersectionObserver();

    const routerStub = {
      get url() {
        return currentUrl;
      },
      events: routerEvents$.asObservable(),
      createUrlTree: () => ({}),
      serializeUrl: () => '/',
    };

    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [
        { provide: Router, useValue: routerStub },
        { provide: ActivatedRoute, useValue: {} },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    (window as unknown as { IntersectionObserver: typeof IntersectionObserver }).IntersectionObserver =
      originalIntersectionObserver;
    removeSectionElements();
  });

  it('should debounce a 60-event resize burst to one IntersectionObserver outside NgZone', fakeAsync(() => {
    const fixture = createComponent('/');
    const appRef = TestBed.inject(ApplicationRef);

    // Complete initial setup from ngOnInit (120ms)
    tick(120);
    expect(observerInstances.length).toBe(1);
    expect(observerInstances[0].createdInAngularZone).toBeFalse();

    const tickSpy = spyOn(appRef, 'tick').and.callThrough();

    // Dispatch a 60-event resize burst
    for (let i = 0; i < 60; i++) {
      window.dispatchEvent(new Event('resize'));
    }

    // Before 150ms debounce elapses, no new observer should be created
    tick(149);
    expect(observerInstances.length).toBe(1);
    expect(tickSpy).not.toHaveBeenCalled();

    // At 150ms, exactly one new observer is created outside NgZone
    tick(1);
    expect(observerInstances.length).toBe(2);
    expect(observerInstances[0].disconnected).toBeTrue();
    expect(observerInstances[1].createdInAngularZone).toBeFalse();
    expect(observerInstances[1].observed.length).toBe(5);
    expect(tickSpy).not.toHaveBeenCalled();

    fixture.destroy();
  }));

  it('should re-enter NgZone only when activeSection changes on IntersectionObserver callback', fakeAsync(() => {
    const fixture = createComponent('/');
    const component = fixture.componentInstance;
    const ngZone = TestBed.inject(NgZone);
    const appRef = TestBed.inject(ApplicationRef);

    tick(120);
    expect(observerInstances.length).toBe(1);

    const runSpy = spyOn(ngZone, 'run').and.callThrough();
    const tickSpy = spyOn(appRef, 'tick').and.callThrough();

    // Simulate observer firing outside NgZone with highest-ratio intersecting section
    ngZone.runOutsideAngular(() => {
      observerInstances[0].trigger([
        { target: sectionElements[1], isIntersecting: true, intersectionRatio: 0.4 },
        { target: sectionElements[2], isIntersecting: true, intersectionRatio: 0.8 },
      ]);
    });

    expect(component.activeSection()).toBe('about');
    expect(runSpy).toHaveBeenCalled();
    expect(tickSpy).toHaveBeenCalledTimes(1);

    // Firing again with the same highest-ratio section should not re-enter NgZone
    runSpy.calls.reset();
    tickSpy.calls.reset();
    ngZone.runOutsideAngular(() => {
      observerInstances[0].trigger([
        { target: sectionElements[2], isIntersecting: true, intersectionRatio: 0.9 },
      ]);
    });

    expect(component.activeSection()).toBe('about');
    expect(runSpy).not.toHaveBeenCalled();
    expect(tickSpy).not.toHaveBeenCalled();

    // Firing with a different section should re-enter NgZone once
    ngZone.runOutsideAngular(() => {
      observerInstances[0].trigger([
        { target: sectionElements[3], isIntersecting: true, intersectionRatio: 0.7 },
      ]);
    });

    expect(component.activeSection()).toBe('projects');
    expect(runSpy).toHaveBeenCalled();
    expect(tickSpy).toHaveBeenCalledTimes(1);

    fixture.destroy();
  }));

  it('should cancel initial ngOnInit timer on NavigationEnd so cold load runs setup once', fakeAsync(() => {
    const fixture = createComponent('/');

    // Simulate NavigationEnd arriving shortly after ngOnInit during cold load
    tick(10);
    routerEvents$.next(new NavigationEnd(1, '/', '/'));

    // 80ms after NavigationEnd -> setup runs once
    tick(80);
    expect(observerInstances.length).toBe(1);
    expect(observerInstances[0].createdInAngularZone).toBeFalse();

    // Advancing past the original 120ms mark does not trigger a second setup
    tick(200);
    expect(observerInstances.length).toBe(1);

    fixture.destroy();
  }));

  it('should cancel pending timers, unsubscribe resize, and disconnect observer on ngOnDestroy', fakeAsync(() => {
    const fixture = createComponent('/');

    // Destroy at 20ms while initial 120ms timer is still pending
    tick(20);
    fixture.destroy();

    // Fire resize events after destroy and advance time well past both 120ms and 150ms
    for (let i = 0; i < 10; i++) {
      window.dispatchEvent(new Event('resize'));
    }
    tick(500);

    expect(observerInstances.length).toBe(0);

    // Also verify disconnecting an active observer on destroy
    const fixture2 = createComponent('/');
    tick(120);
    expect(observerInstances.length).toBe(1);
    expect(observerInstances[0].disconnected).toBeFalse();

    fixture2.destroy();
    expect(observerInstances[0].disconnected).toBeTrue();
  }));

  it('should set isBlogRoute and activeSection on /blogs without creating an observer or Zone ticks on resize', fakeAsync(() => {
    const fixture = createComponent('/blogs');
    const component = fixture.componentInstance;
    const appRef = TestBed.inject(ApplicationRef);

    expect(component.isBlogRoute()).toBeTrue();
    expect(component.activeSection()).toBe('writing');

    tick(120);
    expect(observerInstances.length).toBe(0);

    const tickSpy = spyOn(appRef, 'tick').and.callThrough();

    // 60-event resize burst on /blogs
    for (let i = 0; i < 60; i++) {
      window.dispatchEvent(new Event('resize'));
    }
    tick(200);

    expect(observerInstances.length).toBe(0);
    expect(tickSpy).not.toHaveBeenCalled();

    // Also verify navigating from / to /blogs disconnects existing observer
    fixture.destroy();

    const homeFixture = createComponent('/');
    tick(120);
    expect(observerInstances.length).toBe(1);
    expect(observerInstances[0].disconnected).toBeFalse();

    currentUrl = '/blogs/my-post';
    routerEvents$.next(new NavigationEnd(2, '/blogs/my-post', '/blogs/my-post'));
    expect(homeFixture.componentInstance.isBlogRoute()).toBeTrue();
    expect(homeFixture.componentInstance.activeSection()).toBe('writing');

    tick(80);
    expect(observerInstances[0].disconnected).toBeTrue();
    expect(observerInstances.length).toBe(1);

    homeFixture.destroy();
  }));
});
