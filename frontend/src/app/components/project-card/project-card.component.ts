import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

export interface Project {
  name: string;
  description: string | null;
  url: string;
  stars: number;
  last_updated: string;
  commits: number;
}

@Component({
  selector: 'app-project-card',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './project-card.component.html',
  styleUrl: './project-card.component.css' 
})
export class ProjectCardComponent {
  @Input({ required: true }) project!: Project;

    openProject() {
        window.open(this.project.url, '_blank');
    }

    formatDate(dateString: string) {
        const date = new Date(dateString);
        const today = new Date();

        // Normalize times to midnight for accurate day comparison
        const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());

        const diffInMs = t.getTime() - d.getTime();
        const diffInDays = diffInMs / (1000 * 60 * 60 * 24);

        if (diffInDays === 0) {
            return "Today";
        }

        if (diffInDays === 1) {
            return "Yesterday";
        }

        return date.toLocaleDateString("en-US", {
            year: "numeric",
            month: "long"
        });
    }
}