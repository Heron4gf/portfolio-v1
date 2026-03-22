import { Component, Input, signal, computed, inject, ViewEncapsulation } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { marked, Renderer } from 'marked';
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
  lightboxImage = signal('');

  parsedDescription = computed(() => {
    const renderer = new Renderer();
    renderer.image = ({ href, title, text }: { href: string; title: string | null; text: string }) => {
      return `<img src="${href}" alt="${text}" title="${title || ''}" class="markdown-image cursor-zoom-in" onclick="this.dispatchEvent(new CustomEvent('openLightbox', {bubbles: true, detail: {src: '${href}', alt: '${text}'}}))" />`;
    };
    
    const rawHtml = marked.parse(this.experience().description || '', { renderer }) as string;
    return this.sanitizer.bypassSecurityTrustHtml(rawHtml);
  });

  @Input() set data(value: Experience) {
    this.experience.set(value);
  }

  toggleExpand() {
    this.isExpanded.update(expanded => !expanded);
  }

  openLightbox(src: string) {
    this.lightboxImage.set(src);
    this.lightboxOpen.set(true);
  }

  closeLightbox() {
    this.lightboxOpen.set(false);
    this.lightboxImage.set('');
  }
}
