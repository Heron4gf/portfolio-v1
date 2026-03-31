import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-hero-section',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <section class="hero" #hero>
      <div class="hero-content">
        <img 
          src="/assets/images/profile.jpg" 
          alt="Aldo Giambuzzi"
          class="avatar"
        />
        <h1 class="hero-title">
          <span class="title-line">
            CS student & AI developer.<br>
            Building scalable AI solutions.
          </span>
        </h1>
        <p class="hero-description">
          Aldo Giambuzzi
        </p>
        
        <div class="scroll-indicator" #scrollIndicator>
          <mat-icon class="bounce-arrow">keyboard_arrow_down</mat-icon>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .avatar {
      width: 120px;
      height: 120px;
      border-radius: 50%;
      object-fit: cover;
      margin: 0 auto 32px;
      display: block;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
      border: 1px solid #eaeaea;
    }

    .hero {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 120px 24px;
      position: relative;
    }

    .hero-content {
      text-align: center;
      max-width: 800px;
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 100%;
    }

    .hero-title {
      font-family: 'Space Grotesk', sans-serif;
      font-weight: 800;
      font-size: 1.5rem;
      margin-bottom: 24px;
      letter-spacing: -0.02em;
    }

    .title-line {
      display: block;
      font-size: clamp(2rem, 5vw + 1rem, 3rem);
      line-height: 1.1;
      color: #1a1a1a;
      width: 100%;
    }

    .hero-description {
      font-size: 1.6rem;
      max-width: 500px;
      margin: 0 auto;
      line-height: 1.6;
      color: #525252;
    }

    .scroll-indicator {
      margin-top: 80px;
      display: flex;
      justify-content: center;
    }

    .bounce-arrow {
      animation: bounce 2s infinite;
      color: #a3a3a3;
    }

    @keyframes bounce {
      0%, 20%, 50%, 80%, 100% {
        transform: translateY(0);
      }
      40% {
        transform: translateY(-10px);
      }
      60% {
        transform: translateY(-5px);
      }
    }

    @media (max-width: 768px) {
      .hero {
        padding: 80px 16px;
      }
      .avatar {
        width: 100px;
        height: 100px;
        margin-bottom: 24px;
      }
      .title-line {
        font-size: clamp(1.75rem, 8vw, 2.25rem);
      }
      .hero-title {
        font-size: 1.25rem;
      }
      .hero-description {
        font-size: 1.125rem;
      }
      .scroll-indicator {
        margin-top: 50px;
      }
    }
  `]
})
export class HeroSectionComponent {}