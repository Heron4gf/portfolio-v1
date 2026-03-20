import { Component, signal, effect, inject, PLATFORM_ID, OnInit } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';
import { TimelineCardComponent, Experience } from './components/timeline-card/timeline-card.component';
import { ChatbotComponent } from './components/chatbot/chatbot.component';
import { HeaderComponent } from './components/header/header.component';
import { FooterComponent } from './components/footer/footer.component';
import { ResumeSubsectionComponent, ResumeSubsectionData } from './components/resume-subsection/resume-subsection.component';
import { ProjectCardComponent, Project } from './components/project-card/project-card.component';
import { environment } from '../environments/environment';
import Lenis from 'lenis';


export interface YearGroup {
  year: string;
  experiences: Experience[];
}

export interface ResumeData {
  work_experience: any[];
  studies: any[];
  certifications: any[];
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    TimelineCardComponent,
    ChatbotComponent,
    HeaderComponent,
    FooterComponent,
    ResumeSubsectionComponent,
    ProjectCardComponent
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class App implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private http = inject(HttpClient);
  private lenis: Lenis | null = null;

  // Tab state
  activeTab: 'journey' | 'resume' | 'projects' = 'journey';

  // Journey data
  yearGroups = signal<YearGroup[]>([]);

  // Resume data
  resumeData = signal<ResumeData | null>(null);

  // Projects data
  projects = signal<Project[]>([]);

  loading = signal(true);
  error = signal<string | null>(null);

  // Resume subsections computed from resumeData
  resumeSubsections = (): ResumeSubsectionData[] => {
    const data = this.resumeData();
    if (!data) return [];
    return [
      {
        title: 'Work Experience',
        icon: 'work',
        items: data.work_experience || []
      },
      {
        title: 'Studies',
        icon: 'school',
        items: data.studies || []
      },
      {
        title: 'Certifications',
        icon: 'workspace_premium',
        items: data.certifications || []
      }
    ];
  };

  constructor() {
    effect(() => {
      if (isPlatformBrowser(this.platformId)) {
        this.initLenis();
      }
    });
  }

  async ngOnInit() {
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

      // UI can now render
      this.loading.set(false);

      // 🔥 Load projects in the background (slow)
      this.http.get<Project[]>(`${environment.apiUrl}/projects`)
        .subscribe({
          next: (projectsData) => this.projects.set(projectsData),
          error: () => console.error("Failed to load projects")
        });

    } catch (e) {
      this.error.set('Failed to load data.');
      console.error('Error loading data:', e);
      this.loading.set(false);
    }
  }

  private initLenis() {
    this.lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
    });
    const raf = (time: number) => { this.lenis?.raf(time); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
}
