import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HeaderComponent } from './header.component';

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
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
