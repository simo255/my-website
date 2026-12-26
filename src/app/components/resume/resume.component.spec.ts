import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ResumeComponent } from './resume.component';
import { BlogService } from '../../services/blogs.service';
import { LanguageService } from '../../services/language.service';
import { uiCopy } from '../../data/site-data';

describe('ResumeComponent', () => {
  let component: ResumeComponent;
  let fixture: ComponentFixture<ResumeComponent>;
  let langService: LanguageService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResumeComponent],
      providers: [
        provideRouter([]),
        {
          provide: BlogService,
          useValue: {
            getAll: () => Promise.resolve([]),
            formatDate: (iso: string) => iso,
          },
        },
      ],
    })
    .compileComponents();

    langService = TestBed.inject(LanguageService);
    langService.setLang('en');
    fixture = TestBed.createComponent(ResumeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    langService.setLang('en');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should give each project repository link a unique localized aria-label containing the project title', () => {
    const el: HTMLElement = fixture.nativeElement;
    const links = Array.from(el.querySelectorAll<HTMLAnchorElement>('.project-link'));
    expect(links.length).toBeGreaterThan(1);

    const enLabels = links.map((link) => link.getAttribute('aria-label') || '');
    expect(new Set(enLabels).size).toBe(links.length);
    enLabels.forEach((label) => {
      expect(label.startsWith(uiCopy.projects.repoLinkPrefix.en + ' ')).toBeTrue();
    });

    langService.setLang('fr');
    fixture.detectChanges();

    const frLabels = links.map((link) => link.getAttribute('aria-label') || '');
    expect(new Set(frLabels).size).toBe(links.length);
    frLabels.forEach((label) => {
      expect(label.startsWith(uiCopy.projects.repoLinkPrefix.fr + ' ')).toBeTrue();
    });
  });

  it('should expose aria-expanded, aria-controls, chevron aria-hidden, and unique IDs across education outlets', () => {
    const el: HTMLElement = fixture.nativeElement;
    const aboutToggle = el.querySelector<HTMLButtonElement>('#about .courses-toggle');
    expect(aboutToggle).toBeTruthy();
    expect(aboutToggle?.getAttribute('aria-expanded')).toBe('false');

    const aboutControlsId = aboutToggle?.getAttribute('aria-controls');
    expect(aboutControlsId).toBeTruthy();
    expect(el.querySelector(`#${aboutControlsId}`)).toBeTruthy();
    expect(aboutToggle?.querySelector('svg.chevron')?.getAttribute('aria-hidden')).toBe('true');

    aboutToggle?.click();
    fixture.detectChanges();
    expect(aboutToggle?.getAttribute('aria-expanded')).toBe('true');

    component.openOrganization('education');
    fixture.detectChanges();

    const toggles = Array.from(el.querySelectorAll<HTMLButtonElement>('.courses-toggle'));
    expect(toggles.length).toBe(2);
    const controlIds = toggles.map((btn) => btn.getAttribute('aria-controls'));
    expect(new Set(controlIds).size).toBe(2);
    controlIds.forEach((id) => {
      expect(el.querySelectorAll(`#${id}`).length).toBe(1);
    });
  });

  it('should render organization strip buttons at full opacity at rest', () => {
    const orgItems = fixture.nativeElement.querySelectorAll('.org-item') as NodeListOf<HTMLElement>;
    expect(orgItems.length).toBe(component.organizations.length);

    orgItems.forEach((button) => {
      expect(getComputedStyle(button).opacity).toBe('1');
      const orgName = button.querySelector('.org-name') as HTMLElement | null;
      expect(orgName).toBeTruthy();
      expect(getComputedStyle(orgName!).opacity).toBe('1');
    });
  });
});
