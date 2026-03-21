import { Component, inject, PLATFORM_ID, OnInit, computed, ViewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ChatbotComponent, NavigationCommand } from './components/chatbot/chatbot.component';
import { HeaderComponent } from './components/header/header.component';
import { FooterComponent } from './components/footer/footer.component';
import { HeroSectionComponent } from './components/hero-section/hero-section.component';
import { ExperienceSectionComponent } from './components/experience-section/experience-section.component';
import { PortfolioDataService } from './services/portfolio-data.service';
import { ResumeSubsectionData } from './components/resume-subsection/resume-subsection.component';
import Lenis from 'lenis';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    ChatbotComponent,
    HeaderComponent,
    FooterComponent,
    HeroSectionComponent,
    ExperienceSectionComponent
  ],
  template: `
    <div class="portfolio-container">
      <div class="fixed-background"></div>
      
      <main class="main-content">
        <app-header></app-header>
        <app-hero-section></app-hero-section>
        <app-experience-section #experienceSection [resumeSubsections]="resumeSubsections"></app-experience-section>
        <app-chatbot (navigationCommand)="onNavigationCommand($event)"></app-chatbot>
      </main>

      <app-footer></app-footer>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
    }

    .fixed-background {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 50%, #f1f3f4 100%);
      pointer-events: none;
      z-index: -1;
    }

    .portfolio-container {
      min-height: 100vh;
      background: #f8f9fa;
    }

    .main-content {
      position: relative;
      padding-bottom: 40px;
    }
  `]
})
export class App implements OnInit {
  @ViewChild('experienceSection') experienceSection!: ExperienceSectionComponent;
  
  private platformId = inject(PLATFORM_ID);
  dataService = inject(PortfolioDataService);
  private lenis: Lenis | null = null;

  // Resume subsections as computed signal
  resumeSubsections = computed<ResumeSubsectionData[]>(() => {
    const data = this.dataService.resumeData();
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
  });

  onNavigationCommand(cmd: NavigationCommand) {
    if (cmd.type === 'go_to_section') {
      this.experienceSection.goToSection(cmd.payload);
    } else if (cmd.type === 'go_to_card') {
      this.experienceSection.goToCard(cmd.payload);
    }
  }

  constructor() {
    // Lenis will be initialized in ngOnInit
  }

  async ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.initLenis();
    }
    await this.dataService.loadInitialData();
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
