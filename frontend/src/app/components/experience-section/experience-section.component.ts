import { Component, inject, Input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TimelineCardComponent } from '../timeline-card/timeline-card.component';
import { ResumeSubsectionComponent } from '../resume-subsection/resume-subsection.component';
import { ProjectCardComponent } from '../project-card/project-card.component';
import { PortfolioDataService } from '../../services/portfolio-data.service';
import { Project, ResumeSubsectionData } from '../../models/types';
import Lenis from 'lenis';

@Component({
  selector: 'app-experience-section',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    TimelineCardComponent,
    ResumeSubsectionComponent,
    ProjectCardComponent
  ],
  templateUrl: './experience-section.component.html',
  styleUrls: ['./experience-section.component.css']
})
export class ExperienceSectionComponent {
  dataService = inject(PortfolioDataService);

  @Input() resumeSubsections: () => ResumeSubsectionData[] = () => [];
  @Input() lenis: Lenis | null = null;

  activeTab: 'journey' | 'resume' | 'projects' = 'journey';

  loading = this.dataService.loading;
  error = this.dataService.error;
  yearGroups = this.dataService.yearGroups;
  projects = this.dataService.projects;
  projectsLoading = this.dataService.projectsLoading;

  featuredProjects = computed(() =>
    this.projects().filter(p => p.featured)
  );

  recentProjects = computed(() => {
    const sorted = [...this.projects()].sort(
      (a, b) => new Date(b.last_updated).getTime() - new Date(a.last_updated).getTime()
    );
    return sorted.slice(0, 10);
  });

  private scrollTo(el: Element) {
    if (this.lenis) {
      this.lenis.scrollTo(el as HTMLElement, { offset: -80, duration: 1.2 });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  goToSection(sectionId: string) {
    this.activeTab = sectionId as 'journey' | 'resume' | 'projects';
    setTimeout(() => {
      const el = document.querySelector('app-experience-section');
      if (el) this.scrollTo(el);
    }, 50);
  }

    goToCard(cardId: string) {
        const isProject = this.projects().some(p => p.name === cardId);
        const isJourney = this.yearGroups().some((g: any) =>
            g.experiences.some((e: any) => e.id === cardId)
        );

        // Don't navigate at all if the card ID isn't recognized
        if (!isProject && !isJourney) return;

        this.activeTab = isProject ? 'projects' : 'journey';

        setTimeout(() => {
            const el = document.querySelector(`[data-card-id="${CSS.escape(cardId)}"]`);
            if (el) {
                this.scrollTo(el);
                el.classList.add('card-highlight');
                setTimeout(() => el.classList.remove('card-highlight'), 2000);
            }
        }, 150);
    }
}
