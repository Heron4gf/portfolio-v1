import { Component, Input, signal, computed, inject, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { DomSanitizer } from '@angular/platform-browser';
import { marked } from 'marked';

export interface Project {
  name: string;
  featured?: boolean;
  description: string | null;
  url: string;
  stars: number;
  last_updated: string;
  commits: number;
  tags?: string[];
}

@Component({
  selector: 'app-project-card',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatCardModule],
  encapsulation: ViewEncapsulation.None,
  templateUrl: './project-card.component.html',
  styleUrls: ['./project-card.component.css']
})
export class ProjectCardComponent {
  private sanitizer = inject(DomSanitizer);
  @Input({ required: true }) project!: Project;

  fullscreenImage = signal<string | null>(null);
  isExpanded = signal(false);

  parsedDescription = computed(() => {
    if (!this.project?.description) return null;
    const rawHtml = marked.parse(this.project.description) as string;
    return this.sanitizer.bypassSecurityTrustHtml(rawHtml);
  });

  toggleExpand() {
    this.isExpanded.update(expanded => !expanded);
  }

  handleCardClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (target.tagName.toLowerCase() === 'img') {
      this.fullscreenImage.set((target as HTMLImageElement).src);
      event.stopPropagation();
    } else if (!target.closest('button')) {
      this.toggleExpand();
    }
  }

  closeFullscreen(event: Event) {
    event.stopPropagation();
    this.fullscreenImage.set(null);
  }

  openProject(event: Event) {
    event.stopPropagation();
    window.open(this.project.url, '_blank');
  }

  formatDate(dateString: string) {
    const date = new Date(dateString);
    const today = new Date();
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const diffInMs = t.getTime() - d.getTime();
    const diffInDays = diffInMs / (1000 * 60 * 60 * 24);

    if (diffInDays === 0) return "Today";
    if (diffInDays === 1) return "Yesterday";
    return date.toLocaleDateString("en-US", { year: "numeric", month: "long" });
  }
}