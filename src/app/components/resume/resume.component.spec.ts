import { ApplicationRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ResumeComponent } from './resume.component';
import { BlogService, formatBlogDate } from '../../services/blogs.service';
import { LanguageService } from '../../services/language.service';
import { Blog } from '../../interface/blog.model';

describe('ResumeComponent', () => {
  let component: ResumeComponent;
  let fixture: ComponentFixture<ResumeComponent>;
  let appRef: ApplicationRef;
  let langService: LanguageService;
  let originalIntersectionObserver: typeof IntersectionObserver;
  let capturedRevealCallback: IntersectionObserverCallback | undefined;
  let unobserveSpy: jasmine.Spy;

  const mockPosts: Blog[] = [
    {
      title: 'Test Post',
      slug: 'test-post',
      date: '2025-07-06',
      tags: ['AI', 'Engineering'],
      tagsLabel: 'AI · Engineering',
      excerpt: 'Excerpt text.',
      content: 'Full content.',
    },
  ];

  const mockBlogService = {
    getAll: () => Promise.resolve(mockPosts),
    formatDate: (iso: string, locale = 'en-CA') => formatBlogDate(iso, locale),
  };

  beforeEach(async () => {
    originalIntersectionObserver = window.IntersectionObserver;
    capturedRevealCallback = undefined;
    unobserveSpy = jasmine.createSpy('unobserve');

    class MockIntersectionObserver implements IntersectionObserver {
      readonly root = null;
      readonly rootMargin = '';
      readonly thresholds: ReadonlyArray<number> = [];
      constructor(cb: IntersectionObserverCallback) {
        capturedRevealCallback = cb;
      }
      observe(): void {}
      unobserve(target: Element): void {
        unobserveSpy(target);
      }
      disconnect(): void {}
      takeRecords(): IntersectionObserverEntry[] {
        return [];
      }
    }

    (window as unknown as { IntersectionObserver: typeof IntersectionObserver }).IntersectionObserver =
      MockIntersectionObserver;

    await TestBed.configureTestingModule({
      imports: [ResumeComponent],
      providers: [
        provideRouter([]),
        { provide: BlogService, useValue: mockBlogService },
      ],
    }).compileComponents();

    langService = TestBed.inject(LanguageService);
    langService.setLang('en');
    appRef = TestBed.inject(ApplicationRef);

    fixture = TestBed.createComponent(ResumeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  afterEach(() => {
    (window as unknown as { IntersectionObserver: typeof IntersectionObserver }).IntersectionObserver =
      originalIntersectionObserver;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('does not re-run tr or formatDate on window:resize, reveal intersection, or closed-modal Escape', () => {
    const trSpy = spyOn(component, 'tr').and.callThrough();
    const formatDateSpy = spyOn(component, 'formatDate').and.callThrough();

    // 1. Simulated window:resize
    window.dispatchEvent(new Event('resize'));
    appRef.tick();

    // 2. Simulated reveal IntersectionObserver callback
    const revealEl = fixture.nativeElement.querySelector('.reveal') as HTMLElement;
    expect(revealEl).toBeTruthy();
    expect(capturedRevealCallback).toBeDefined();
    capturedRevealCallback!(
      [{ isIntersecting: true, target: revealEl } as unknown as IntersectionObserverEntry],
      {} as IntersectionObserver
    );
    appRef.tick();
    expect(revealEl.classList.contains('is-visible')).toBeTrue();
    expect(unobserveSpy).toHaveBeenCalledWith(revealEl);

    // 3. Simulated Escape press with no open project modal
    expect(component.selectedProject()).toBeNull();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    appRef.tick();

    expect(trSpy).toHaveBeenCalledTimes(0);
    expect(formatDateSpy).toHaveBeenCalledTimes(0);
  });

  it('closes the project modal on Escape when open and unlocks body scroll', () => {
    component.openProject(component.projects[0]);
    fixture.detectChanges();
    expect(component.selectedProject()).toBe(component.projects[0]);
    expect(document.body.style.overflow).toBe('hidden');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();

    expect(component.selectedProject()).toBeNull();
    expect(document.body.style.overflow).toBe('');
  });

  it('updates OnPush view when language signal changes and renders precomputed labels', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain(component.projects[0].tagsLabel);
    expect(el.textContent).toContain(component.skillGroups[0].itemsLabel);
    expect(el.textContent).toContain('Download CV');

    langService.setLang('fr');
    fixture.detectChanges();
    expect(el.textContent).toContain('Télécharger le CV');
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
