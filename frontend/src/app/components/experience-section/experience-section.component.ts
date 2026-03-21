import { Component, inject, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TimelineCardComponent } from '../timeline-card/timeline-card.component';
import { ResumeSubsectionComponent, ResumeSubsectionData } from '../resume-subsection/resume-subsection.component';
import { ProjectCardComponent } from '../project-card/project-card.component';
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
}
