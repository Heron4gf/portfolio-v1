import { Component, Input, signal, computed, inject, ViewEncapsulation } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { marked } from 'marked';

export interface Experience {
  id: string;
  title: string;
  organization: string;
  period: string;
  description: string;
  tags: string[];
  icon?: string;
  image?: string;   // ← add this
  type?: string;
  year?: number;
}


@Component({
  selector: 'app-timeline-card',
  standalone: true,
  imports: [MatCardModule, MatIconModule, MatButtonModule],
  encapsulation: ViewEncapsulation.None,
  templateUrl: './timeline-card.component.html',
  styleUrls: ['./timeline-card.component.css']
})
export class TimelineCardComponent {
  private sanitizer = inject(DomSanitizer);

  experience = signal<Experience>({
    id: '',
    title: '',
    organization: '',
    period: '',
    description: '',
    tags: [],
    icon: 'work'
  });

  isExpanded = signal(false);

  parsedDescription = computed(() => {
    const rawHtml = marked.parse(this.experience().description || '') as string;
    return this.sanitizer.bypassSecurityTrustHtml(rawHtml);
  });

  @Input() set data(value: Experience) {
    this.experience.set(value);
  }

  toggleExpand() {
    this.isExpanded.update(expanded => !expanded);
  }
}
