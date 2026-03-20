import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [MatIconModule, MatButtonModule, MatMenuModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent {
  downloadCV() {
    const link = document.createElement('a');
    link.href = '/assets/cv/ALDO_GIAMBUZZI_CV.pdf';
    link.download = 'ALDO_GIAMBUZZI_CV.pdf';
    link.click();
  }

  async copyMarkdown() {
    try {
      const response = await fetch('/cv.md');
      if (!response.ok) return;
      
      const text = await response.text();
      await navigator.clipboard.writeText(text);
    } catch (err) {
      console.error(err);
    }
  }
}
