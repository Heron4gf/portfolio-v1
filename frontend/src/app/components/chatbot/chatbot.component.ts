import { Component, signal, output, inject, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { HttpClient } from '@angular/common/http';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ToolCall, NavigationCommand } from '../../models/types';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, MatButtonModule],
  templateUrl: './chatbot.component.html',
  styleUrls: ['./chatbot.component.css']
})
export class ChatbotComponent {
  private http = inject(HttpClient);
  private sanitizer = inject(DomSanitizer);

  queryText = '';
  isLoading = signal(false);
  response = signal<string | null>(null);
  isVisible = signal(true);
  isInputFocused = signal(false);
  navigationCommand = output<NavigationCommand>();
  
  private lastScrollPosition = 0;

  @HostListener('window:scroll', [])
  onWindowScroll() {
    if (this.isInputFocused()) return;

    const currentScroll = window.scrollY || document.documentElement.scrollTop;
    
    if (currentScroll > this.lastScrollPosition && currentScroll > 50) {
      this.isVisible.set(false);
    } else {
      this.isVisible.set(true);
    }
    
    this.lastScrollPosition = currentScroll;
  }

  formatBoldText(text: string | null): SafeHtml {
    if (!text) return '';
    const converted = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    return this.sanitizer.bypassSecurityTrustHtml(converted);
  }

  onSend() {
    const text = this.queryText.trim();
    if (!text || this.isLoading()) return;

    this.queryText = '';
    this.isLoading.set(true);
    this.response.set(null);

    this.http.post<{ response: string; tool_calls: ToolCall[] }>(
      '/api/v1/generate',
      { query: text }
    ).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.response.set(res.response);

        for (const tc of res.tool_calls ?? []) {
          if (tc.name === 'go_to_section') {
            this.navigationCommand.emit({ type: 'go_to_section', payload: tc.args['section_id'] });
          } else if (tc.name === 'go_to_card') {
            this.navigationCommand.emit({ type: 'go_to_card', payload: tc.args['card_id'] });
          }
        }
      },
      error: () => {
        this.isLoading.set(false);
        this.response.set('Something went wrong. Please try again.');
      }
    });
  }

  closePopup() {
    this.response.set(null);
  }
}