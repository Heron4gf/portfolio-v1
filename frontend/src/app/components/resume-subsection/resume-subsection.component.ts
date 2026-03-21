import { Component, Input, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { marked } from 'marked';

export interface ResumeItem {
  title: string;
  organization: string;
  period: string;
  description: string;
  tags?: string[];
  image?: string;
  icon?: string;
}

export interface ResumeSubsectionData {
  title: string;
  icon: string;
  items: ResumeItem[];
}

@Component({
  selector: 'app-resume-subsection',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatCardModule],
  templateUrl: './resume-subsection.component.html',
  styleUrls: ['./resume-subsection.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class ResumeSubsectionComponent {
  @Input() data!: ResumeSubsectionData;
  @Input() accentColor: string = '#333';
  expandedState: Record<string, boolean> = {};

  constructor(private sanitizer: DomSanitizer) {}

  toggleExpand(title: string) {
    this.expandedState[title] = !this.expandedState[title];
  }

  parseMarkdown(content: string): SafeHtml {
    const html = marked.parse(content, { async: false }) as string;
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }
}
