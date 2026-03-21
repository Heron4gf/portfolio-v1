import { Component, inject, Input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TimelineCardComponent } from '../timeline-card/timeline-card.component';
import { ResumeSubsectionComponent, ResumeSubsectionData } from '../resume-subsection/resume-subsection.component';
import { ProjectCardComponent, Project } from '../project-card/project-card.component';
import { PortfolioDataService } from '../../services/portfolio-data.service';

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

  // Tab state
  activeTab: 'journey' | 'resume' | 'projects' = 'journey';

  // Expose service signals for template
  loading = this.dataService.loading;
  error = this.dataService.error;
  yearGroups = this.dataService.yearGroups;
  projects = this.dataService.projects;
  projectsLoading = this.dataService.projectsLoading;

  // Computed project groups
  featuredProjects = computed(() => 
    this.projects().filter(p => p.featured)
  );

  recentProjects = computed(() => {
    const sorted = [...this.projects()].sort(
      (a, b) => new Date(b.last_updated).getTime() - new Date(a.last_updated).getTime()
    );
    return sorted.slice(0, 10);
  });

  goToSection(sectionId: string) {
    this.activeTab = sectionId as 'journey' | 'resume' | 'projects';
    setTimeout(() => {
      document.querySelector('app-experience-section')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  }

  goToCard(cardId: string) {
    setTimeout(() => {
      const el = document.querySelector(`[data-card-id="${CSS.escape(cardId)}"]`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('card-highlight');
        setTimeout(() => el.classList.remove('card-highlight'), 2000);
      }
    }, 100);
  }
}
