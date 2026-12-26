import { AfterViewInit, Component, ElementRef, ViewChild, OnDestroy, OnInit, inject } from '@angular/core';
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

  posts: Blog[] = [];
  showCourses = false;
  showEducation = false;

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

  selectedExperience: Experience | null = null;
  selectedProject: Project | null = null;
  readonly multiBot = projects.find(project => project.title.en === 'multiBot');

  private revealObserver?: IntersectionObserver;

  constructor(private blogService: BlogService) {}

  get lang() {
    return this.langService.lang();
  }

  tr(value: LocalizedText): string {
    return t(value, this.lang);
  }

  async ngOnInit(): Promise<void> {
    this.posts = await this.blogService.getAll();
  }

  ngAfterViewInit(): void {
    this.setupScrollReveal();
  }

  ngOnDestroy(): void {
    this.revealObserver?.disconnect();
    this.unlockBodyScroll();
  }

  toggleCourses(): void {
    this.showCourses = !this.showCourses;
  }

  openOrganization(target: string): void {
    if (target === 'education') {
      this.showEducation = true;
      document.body.style.overflow = 'hidden';
      return;
    }
    const job = this.experience.find(item => item.id === target);
    if (job) this.openExperience(job);
  }

  openExperience(job: Experience): void {
    this.selectedExperience = job;
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
    }
  }

  closeOrganization(): void {
    this.showEducation = false;
    this.selectedExperience = null;
    this.unlockBodyScroll();
  }

  openProject(project: Project): void {
    this.selectedProject = project;
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
    }
  }

  closeProject(): void {
    this.selectedProject = null;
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
  }
}
