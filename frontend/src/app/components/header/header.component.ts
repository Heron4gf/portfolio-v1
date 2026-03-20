import { Component, HostListener, signal } from '@angular/core';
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
  title = signal('Portfolio');
  isLeaving = false;
  isEntering = false;

  downloadCV() {
    const link = document.createElement('a');
    link.href = '/assets/cv/ALDO_GIAMBUZZI_CV.pdf';
    link.download = 'ALDO_GIAMBUZZI_CV.pdf';
    link.click();
  }

  @HostListener('window:scroll')
  onScroll() {
    const threshold = window.innerHeight / 2;
    const scrolled = window.scrollY > threshold;
    const newTitle = scrolled ? 'Aldo Giambuzzi' : 'Portfolio';

    if (newTitle !== this.title() && !this.isLeaving && !this.isEntering) {
      this.isLeaving = true;
      
      setTimeout(() => {
        this.title.set(newTitle);
        this.isLeaving = false;
        this.isEntering = true;
        
        setTimeout(() => {
          this.isEntering = false;
        }, 20);
      }, 300);
    }
  }
}