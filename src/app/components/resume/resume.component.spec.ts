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
    }).compileComponents();

    fixture = TestBed.createComponent(ResumeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    document.body.style.overflow = '';
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('marks project detail trigger buttons with aria-haspopup="dialog"', () => {
    const buttons: NodeListOf<HTMLButtonElement> =
      fixture.nativeElement.querySelectorAll('.project-detail-btn');
    expect(buttons.length).toBeGreaterThan(0);
    buttons.forEach((button) => {
      expect(button.getAttribute('aria-haspopup')).toBe('dialog');
    });
  });

  it('opens the native project dialog with showModal() and locks body scroll', () => {
    const projectWithPoints = component.projects.find((p) => p.points?.en?.length)!;
    const showModalSpy = spyOn(HTMLDialogElement.prototype, 'showModal').and.callThrough();

    component.openProject(projectWithPoints);
    fixture.detectChanges();

    const dialog: HTMLDialogElement | null = fixture.nativeElement.querySelector(
      'dialog[aria-labelledby="project-modal-title"]'
    );
    expect(dialog).not.toBeNull();
    expect(dialog?.querySelector('#project-modal-title')?.textContent?.trim()).toBe(
      component.tr(projectWithPoints.title)
    );
    expect(showModalSpy).toHaveBeenCalledTimes(1);
    expect(dialog?.open).toBeTrue();
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('clears selectedProject and unlocks body scroll when the project dialog closes', async () => {
    const projectWithPoints = component.projects.find((p) => p.points?.en?.length)!;

    component.openProject(projectWithPoints);
    fixture.detectChanges();

    const dialog: HTMLDialogElement = fixture.nativeElement.querySelector(
      'dialog[aria-labelledby="project-modal-title"]'
    );
    expect(dialog.open).toBeTrue();

    const closed = new Promise<void>((resolve) => {
      dialog.addEventListener('close', () => resolve(), { once: true });
    });
    dialog.close();
    await closed;
    fixture.detectChanges();

    expect(component.selectedProject).toBeNull();
    expect(document.body.style.overflow).toBe('');
    expect(
      fixture.nativeElement.querySelector('dialog[aria-labelledby="project-modal-title"]')
    ).toBeNull();
  });

  it('does not call showModal() again if the dialog is already open', () => {
    const projectWithPoints = component.projects.find((p) => p.points?.en?.length)!;
    const showModalSpy = spyOn(HTMLDialogElement.prototype, 'showModal').and.callThrough();

    component.openProject(projectWithPoints);
    fixture.detectChanges();
    expect(showModalSpy).toHaveBeenCalledTimes(1);

    const dialog: HTMLDialogElement = fixture.nativeElement.querySelector(
      'dialog[aria-labelledby="project-modal-title"]'
    );
    component.projectDialog = { nativeElement: dialog } as any;
    expect(showModalSpy).toHaveBeenCalledTimes(1);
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
