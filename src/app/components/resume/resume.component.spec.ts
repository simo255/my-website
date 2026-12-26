import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ResumeComponent } from './resume.component';
import { BlogService } from '../../services/blogs.service';

describe('ResumeComponent', () => {
  let component: ResumeComponent;
  let fixture: ComponentFixture<ResumeComponent>;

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

    fixture = TestBed.createComponent(ResumeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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

  it('should set width, height, and decoding="async" on every rendered logo img', () => {
    const el: HTMLElement = fixture.nativeElement;
    const initialLogos = Array.from(el.querySelectorAll('img'));
    expect(initialLogos.length).toBeGreaterThan(0);

    for (const img of initialLogos) {
      expect(img.getAttribute('width')).toBeTruthy();
      expect(img.getAttribute('height')).toBeTruthy();
      expect(img.getAttribute('decoding')).toBe('async');
    }

    component.openExperience(component.experience[0]);
    fixture.detectChanges();

    const modalLogo = el.querySelector<HTMLImageElement>('img.modal-logo');
    expect(modalLogo).not.toBeNull();
    expect(modalLogo?.getAttribute('width')).toBeTruthy();
    expect(modalLogo?.getAttribute('height')).toBeTruthy();
    expect(modalLogo?.getAttribute('decoding')).toBe('async');
    expect(modalLogo?.getAttribute('loading')).not.toBe('lazy');
  });

  it('should set loading="lazy" on below-the-fold experience and education logos', () => {
    const el: HTMLElement = fixture.nativeElement;
    const expLogos = Array.from(el.querySelectorAll<HTMLImageElement>('img.exp-logo'));
    const eduLogos = Array.from(el.querySelectorAll<HTMLImageElement>('img.edu-logo'));

    expect(expLogos.length).toBeGreaterThan(0);
    expect(eduLogos.length).toBeGreaterThan(0);

    for (const img of [...expLogos, ...eduLogos]) {
      expect(img.getAttribute('loading')).toBe('lazy');
    }
  });

  it('should keep hero logos eager by omitting loading="lazy"', () => {
    const el: HTMLElement = fixture.nativeElement;
    const snapshotLogos = Array.from(el.querySelectorAll<HTMLImageElement>('.snapshot-row img'));
    const orgLogos = Array.from(el.querySelectorAll<HTMLImageElement>('img.org-logo'));

    expect(snapshotLogos.length).toBe(2);
    expect(orgLogos.length).toBe(component.organizations.length);

    for (const img of [...snapshotLogos, ...orgLogos]) {
      expect(img.getAttribute('loading')).not.toBe('lazy');
    }
  });
});
