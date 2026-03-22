import { Component, Input, signal, computed, inject, ViewEncapsulation } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { marked } from 'marked';
import { Experience } from '../../models/types';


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
  lightboxOpen = signal(false);

  openLightbox(event: MouseEvent) {
    event.stopPropagation();
    this.lightboxOpen.set(true);
  }

  closeLightbox() {
    this.lightboxOpen.set(false);
  }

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
