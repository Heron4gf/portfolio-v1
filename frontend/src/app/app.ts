import { Component, signal, effect, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TimelineCardComponent, Experience } from './components/timeline-card/timeline-card.component';
import { ChatbotComponent } from './components/chatbot/chatbot.component';
import Lenis from 'lenis';

interface YearGroup {
  year: string;
  experiences: Experience[];
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatButtonModule,
    TimelineCardComponent,
    ChatbotComponent
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class App {
  private platformId = inject(PLATFORM_ID);
  private lenis: Lenis | null = null;
  
  yearGroups = signal<YearGroup[]>([
    {
      year: '2025',
      experiences: [
        {
          id: '1',
          title: 'Senior Full-Stack Developer',
          company: 'Tech Innovation Corp',
          period: 'Jan 2025 - Present',
          description: 'Leading a team of developers in building scalable web applications using Angular, Node.js, and cloud technologies. Driving technical decisions and mentoring junior team members.\n\n**Key Achievements:**\n- Architected and developed microservices serving 1M+ users with 99.9% uptime\n- Mentored team of 5 junior developers and established coding standards\n- Reduced application load time by 40% through performance optimization\n- Implemented CI/CD pipelines reducing deployment time by 60%',
          technologies: ['Angular', 'Node.js', 'AWS', 'Docker', 'Kubernetes', 'PostgreSQL'],
          icon: 'rocket_launch'
        },
        {
          id: '2',
          title: 'Tech Lead',
          company: 'AI Solutions Lab',
          period: 'Mar 2025 - Present',
          description: 'Leading technical initiatives and driving innovation across multiple AI-powered projects.\n\n**Key Achievements:**\n- Implemented AI-powered features using machine learning models\n- Established DevOps practices reducing deployment time by 60%\n- Spearheaded migration to modern cloud infrastructure\n- Reduced infrastructure costs by 30% through optimization',
          technologies: ['Python', 'TensorFlow', 'Azure', 'GitHub Actions', 'Redis'],
          icon: 'psychology'
        }
      ]
    },
    {
      year: '2024',
      experiences: [
        {
          id: '3',
          title: 'Full-Stack Developer',
          company: 'StartupX',
          period: 'Jun 2024 - Dec 2024',
          description: 'Developed full-stack applications from concept to deployment in a fast-paced startup environment.\n\n- Built RESTful APIs serving 100K+ daily requests\n- Implemented real-time features using WebSocket\n- Created responsive UI components with 95% test coverage\n- Launched 3 major features serving 50K+ users',
          technologies: ['React', 'TypeScript', 'PostgreSQL', 'Redis', 'GraphQL'],
          icon: 'code'
        },
        {
          id: '4',
          title: 'Frontend Lead',
          company: 'Digital Design Agency',
          period: 'Jan 2024 - May 2024',
          description: 'Led the frontend team in creating stunning user interfaces for enterprise clients.\n\n- Delivered 12+ projects with 100% client satisfaction\n- Optimized performance achieving 90+ Lighthouse scores\n- Implemented complex animations and transitions\n- Reduced bundle size by 50% through code splitting',
          technologies: ['Vue.js', 'GSAP', 'Three.js', 'Tailwind CSS', 'Nuxt'],
          icon: 'palette'
        }
      ]
    },
    {
      year: '2023',
      experiences: [
        {
          id: '5',
          title: 'Full-Stack Developer',
          company: 'WebTech Solutions',
          period: 'Mar 2023 - Dec 2023',
          description: 'Full-stack development with focus on modern JavaScript frameworks and cloud-native applications.\n\n- Developed and maintained 8+ production applications\n- Implemented microservices architecture for scalability\n- Integrated third-party APIs for payment and analytics\n- Wrote comprehensive documentation and technical guides',
          technologies: ['Node.js', 'Express', 'MongoDB', 'React', 'AWS'],
          icon: 'web'
        },
        {
          id: '6',
          title: 'Junior Developer',
          company: 'Tech Start Inc',
          period: 'Aug 2022 - Feb 2023',
          description: 'Started professional journey building web applications and learning industry best practices.\n\n- Contributed to 5+ production applications\n- Learned agile methodologies and team collaboration\n- Built responsive websites using HTML, CSS, JavaScript\n- Participated in code reviews and learned best practices',
          technologies: ['JavaScript', 'HTML', 'CSS', 'PHP', 'MySQL'],
          icon: 'school'
        }
      ]
    },
    {
      year: '2022',
      experiences: [
        {
          id: '7',
          title: 'Intern Developer',
          company: 'Code Factory',
          period: 'Jan 2022 - Jul 2022',
          description: 'Internship focused on learning web development fundamentals and contributing to small projects.\n\n- Built 3 portfolio websites for local businesses\n- Learned version control with Git\n- Participated in team meetings and agile ceremonies\n- Earned certifications in HTML, CSS, and JavaScript',
          technologies: ['HTML', 'CSS', 'JavaScript', 'WordPress'],
          icon: 'work'
        }
      ]
    }
  ]);

  constructor() {
    effect(() => {
      if (isPlatformBrowser(this.platformId)) {
        this.initLenis();
      }
    });
  }

  private initLenis() {
    this.lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
    });

    const raf = (time: number) => {
      this.lenis?.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }

  downloadCV() {
    const link = document.createElement('a');
    link.href = 'data:application/pdf;base64,JVBERi0xLjQKMSAwIG9iago8PC9UeXBlL0NhdGFsb2cvUGFnZXMgMiAwIFI+PgplbmRvYmoKMiAwIG9iago8PC9UeXBlL1BhZ2VzL0tpZHNbMyAwIFJdL0NvdW50IDE+PgplbmRvYmoKMyAwIG9iago8PC9UeXBlL1BhZ2UvUGFyZW50IDIgMCBSL01lZGlhQm94Ww';
    link.download = 'My_CV.pdf';
    link.click();
  }
}