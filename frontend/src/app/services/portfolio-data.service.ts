import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Experience } from '../components/timeline-card/timeline-card.component';
import { Project } from '../components/project-card/project-card.component';

export interface ResumeData {
  work_experience: any[];
  studies: any[];
  certifications: any[];
}

export interface YearGroup {
  year: string;
  experiences: Experience[];
}

@Injectable({
  providedIn: 'root'
})
export class PortfolioDataService {
  private http = inject(HttpClient);

  // Signals for data
  readonly yearGroups = signal<YearGroup[]>([]);
  readonly resumeData = signal<ResumeData | null>(null);
  readonly projects = signal<Project[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly projectsLoading = signal(false);

  async loadInitialData(): Promise<void> {
    try {
      // Load Journey + Resume first (fast)
      const [journeyData, resumeResponse] = await Promise.all([
        firstValueFrom(this.http.get<Experience[]>(`${environment.apiUrl}/journey`)),
        firstValueFrom(this.http.get<ResumeData>(`${environment.apiUrl}/resume`))
      ]);

      // Process journey
      const grouped = journeyData.reduce((acc, entry) => {
        const year = String(entry.year);
        acc[year] = acc[year] ? [...acc[year], entry] : [entry];
        return acc;
      }, {} as Record<string, Experience[]>);

      this.yearGroups.set(
        Object.entries(grouped)
          .sort(([a], [b]) => Number(b) - Number(a))
          .map(([year, experiences]) => ({ year, experiences }))
      );

      // Set resume
      this.resumeData.set(resumeResponse);
      this.loading.set(false);

      // Load projects in the background (slow)
      this.loadProjects();

    } catch (e) {
      this.error.set('Failed to load data.');
      console.error('Error loading data:', e);
      this.loading.set(false);
    }
  }

  loadProjects(): void {
    this.projectsLoading.set(true);
    this.http.get<Project[]>(`${environment.apiUrl}/projects`)
      .subscribe({
        next: (projectsData) => {
          this.projects.set(projectsData);
          this.projectsLoading.set(false);
        },
        error: () => {
          console.error("Failed to load projects");
          this.projectsLoading.set(false);
        }
      });
  }
}
