import { Component, Input, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { marked } from 'marked';
import { ResumeItem, ResumeSubsectionData } from '../../models/types';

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
  expandedState: Record<string, boolean> = {};

  constructor(private sanitizer: DomSanitizer) {}

  toggleExpand(title: string) {
    this.expandedState[title] = !this.expandedState[title];
  }

  parseMarkdown(content: string | undefined): SafeHtml {
    if (!content) {
      return '';
    }
    const html = marked.parse(content, { async: false }) as string;
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }
}