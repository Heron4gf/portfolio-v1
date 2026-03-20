import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

export interface ResumeItem {
  title: string;
  organization: string;
  period: string;
  description: string;
  tags?: string[];
}

export interface ResumeSubsectionData {
  title: string;
  icon: string;
  items: ResumeItem[];
}

@Component({
  selector: 'app-resume-subsection',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './resume-subsection.component.html',
  styleUrls: ['./resume-subsection.component.css']
})
export class ResumeSubsectionComponent {
  @Input() data!: ResumeSubsectionData;
  @Input() accentColor: string = '#333';
}
