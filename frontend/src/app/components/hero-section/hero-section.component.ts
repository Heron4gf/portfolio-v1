import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-hero-section',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <section class="hero" #hero>
      <div class="hero-content">
        <div class="hero-text">
          <h1 class="hero-title">
            <span class="title-line text-gray-800">Aldo Giambuzzi</span>
          </h1>
          <p class="hero-description text-gray-500">
            Builder. CS student & AI developer. <br>Pragmatic, direct, and focused on writing lean code.
          </p>
        </div>
        
        <div class="scroll-indicator" #scrollIndicator>
          <mat-icon class="bounce-arrow">keyboard_arrow_down</mat-icon>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .hero {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 120px 24px;
      position: relative;
    }

    .hero-content {
      text-align: center;
      max-width: 900px;
    }

    .hero-title {
      font-family: 'Space Grotesk', sans-serif;
      font-weight: 700;
      margin-bottom: 24px;
    }

    .title-line {
      display: block;
      font-size: clamp(2.5rem, 8vw, 6rem);
      line-height: 1.1;
    }

    .hero-description {
      font-size: 1.125rem;
      max-width: 600px;
      margin: 0 auto;
      line-height: 1.7;
    }

    .scroll-indicator {
      margin-top: 60px;
      display: flex;
      justify-content: center;
    }

    @media (max-width: 768px) {
      .hero {
        padding: 100px 16px;
      }
    }
  `]
})
export class HeroSectionComponent {}
