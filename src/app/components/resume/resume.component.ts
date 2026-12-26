import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  OnInit,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  site,
  uiCopy,
  organizations,
  education,
  experience,
  projects,
  skillGroups,
  Experience,
  Project,
  LocalizedText,
  t,
} from '../../data/site-data';
import { BlogService } from '../../services/blogs.service';
import { LanguageService } from '../../services/language.service';
import { Blog } from '../../interface/blog.model';

@Component({
  selector: 'app-resume',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './resume.component.html',
  styleUrl: './resume.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResumeComponent implements OnInit, AfterViewInit, OnDestroy {
  readonly site = site;
  readonly copy = uiCopy;
  readonly organizations = organizations;
  readonly education = education;
  readonly experience = experience;
  readonly projects = projects;
  readonly skillGroups = skillGroups;
  readonly langService = inject(LanguageService);
  private readonly ngZone = inject(NgZone);

  readonly posts = signal<Blog[]>([]);
  readonly showCourses = signal(false);
  readonly showEducation = signal(false);

  @ViewChild('organizationDialog')
  set organizationDialog(ref: ElementRef<HTMLDialogElement> | undefined) {
    ref?.nativeElement.showModal();
  }

  @ViewChild('projectDialog')
  set projectDialog(ref: ElementRef<HTMLDialogElement> | undefined) {
    const dialog = ref?.nativeElement;
    if (dialog && !dialog.open && typeof dialog.showModal === 'function') {
      dialog.showModal();
    }
  }

  readonly selectedExperience = signal<Experience | null>(null);
  readonly selectedProject = signal<Project | null>(null);
  readonly multiBot = projects.find(project => project.title.en === 'multiBot');

  private revealObserver?: IntersectionObserver;

  private readonly onDocumentKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.selectedProject()) {
      this.ngZone.run(() => {
        this.closeProject();
      });
    }
  };

  constructor(private blogService: BlogService) {}

  get lang() {
    return this.langService.lang();
  }

  tr(value: LocalizedText): string {
    return t(value, this.lang);
  }

  async ngOnInit(): Promise<void> {
    if (typeof document !== 'undefined') {
      this.ngZone.runOutsideAngular(() => {
        document.addEventListener('keydown', this.onDocumentKeydown);
      });
    }
    this.posts.set(await this.blogService.getAll());
  }

  ngAfterViewInit(): void {
    this.setupScrollReveal();
  }

  ngOnDestroy(): void {
    if (typeof document !== 'undefined') {
      document.removeEventListener('keydown', this.onDocumentKeydown);
    }
    this.revealObserver?.disconnect();
    this.unlockBodyScroll();
  }

  toggleCourses(): void {
    this.showCourses.update((open) => !open);
  }

  openOrganization(target: string): void {
    if (target === 'education') {
      this.showEducation.set(true);
      document.body.style.overflow = 'hidden';
      return;
    }
    const job = this.experience.find(item => item.id === target);
    if (job) this.openExperience(job);
  }

  openExperience(job: Experience): void {
    this.selectedExperience.set(job);
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
    }
  }

  closeOrganization(): void {
    this.showEducation.set(false);
    this.selectedExperience.set(null);
    this.unlockBodyScroll();
  }

  openProject(project: Project): void {
    this.selectedProject.set(project);
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
    }
  }

  closeProject(): void {
    this.selectedProject.set(null);
    this.unlockBodyScroll();
  }

  private unlockBodyScroll(): void {
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
  }

  formatDate(iso: string): string {
    return this.blogService.formatDate(iso, this.lang === 'fr' ? 'fr-CA' : 'en-CA');
  }

  private setupScrollReveal(): void {
    if (typeof IntersectionObserver === 'undefined') return;
    this.ngZone.runOutsideAngular(() => {
      const targets = document.querySelectorAll('.reveal');
      if (targets.length === 0) return;

      this.revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              this.revealObserver?.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.01, rootMargin: '0px 0px -40px 0px' }
      );

      targets.forEach((el) => this.revealObserver?.observe(el));
    });
  }
}
