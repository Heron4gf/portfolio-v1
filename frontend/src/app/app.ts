import { Component, signal, effect, inject, PLATFORM_ID, OnInit } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TimelineCardComponent } from './components/timeline-card/timeline-card.component';
import { ChatbotComponent } from './components/chatbot/chatbot.component';
import { environment } from '../environments/environment';
import { MatMenuModule } from '@angular/material/menu';
import Lenis from 'lenis';

export interface JourneyEntry {
  id: string;
  year: number;
  title: string;
  organization: string;
  period: string;
  type: string;
  description: string;
  tags: string[];
  link?: string;
  icon?: string;
}

export interface YearGroup {
  year: string;
  experiences: JourneyEntry[];
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule, TimelineCardComponent, MatMenuModule, ChatbotComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class App implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private http = inject(HttpClient);
  private lenis: Lenis | null = null;

  yearGroups = signal<YearGroup[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  constructor() {
    effect(() => {
      if (isPlatformBrowser(this.platformId)) {
        this.initLenis();
      }
    });
  }

  async ngOnInit() {
    try {
      const entries = await firstValueFrom(
        this.http.get<JourneyEntry[]>(`${environment.apiUrl}/journey`)
      );
      const grouped = entries.reduce((acc, entry) => {
        const year = String(entry.year);
        acc[year] = acc[year] ? [...acc[year], entry] : [entry];
        return acc;
      }, {} as Record<string, JourneyEntry[]>);

      this.yearGroups.set(
        Object.entries(grouped)
          .sort(([a], [b]) => Number(b) - Number(a))
          .map(([year, experiences]) => ({ year, experiences }))
      );
    } catch (e) {
      this.error.set('Failed to load journey data.');
    } finally {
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

  downloadCV() {
    const link = document.createElement('a');
    link.href = '/assets/cv/ALDO_GIAMBUZZI_CV.pdf';
    link.download = 'ALDO_GIAMBUZZI_CV.pdf';
    link.click();
  }

  async copyMarkdown() {
    try {
      const response = await fetch('/assets/cv/ALDO_GIAMBUZZI_CV.md');
      if (!response.ok) throw new Error('Markdown file not found');
      
      const text = await response.text();
      await navigator.clipboard.writeText(text);
      alert('Markdown CV copied to clipboard!'); // You can replace this with a nicer toast/snackbar later!
    } catch (err) {
      console.error('Failed to copy markdown:', err);
      alert('Could not find or copy cv.md. Make sure it is in your public folder!');
    }
  }
}
