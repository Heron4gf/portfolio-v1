import { Component, signal, output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { HttpClient } from '@angular/common/http';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

export interface ToolCall {
  name: string;
  args: Record<string, string>;
}

export interface NavigationCommand {
  type: 'go_to_section' | 'go_to_card';
  payload: string;
}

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
  navigationCommand = output<NavigationCommand>();

  formatBoldText(text: string | null): SafeHtml {
    if (!text) return '';
    // Convert **text** to <strong>text</strong>
    const converted = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    return this.sanitizer.bypassSecurityTrustHtml(converted);
  }

  onSend() {
    const text = this.queryText.trim();
    if (!text || this.isLoading()) return;

    // 1. Clear input and set states immediately for snappy UX
    this.queryText = '';
    this.isLoading.set(true);
    
    // 2. Force the popup to hide so it can re-animate when the new response arrives
    this.response.set(null);

    // 3. Fire the request
    this.http.post<{ response: string; tool_calls: ToolCall[] }>(
      '/api/v1/generate',
      { query: text }
    ).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.response.set(res.response);

        // Process tool calls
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
    // Simply nulling the signal destroys the DOM element via @if
    this.response.set(null);
  }
}
