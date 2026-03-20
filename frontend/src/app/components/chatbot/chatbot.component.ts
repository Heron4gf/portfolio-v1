import { Component, signal, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';

export interface ScrollToSectionArgs {
  year: string;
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

  queryText = '';
  isLoading = signal(false);
  response = signal<string | null>(null);
  scrollTarget = output<string>(); // emits a year string

  onSend() {
    const text = this.queryText.trim();
    if (!text || this.isLoading()) return;

    // 1. Clear input and set states immediately for snappy UX
    this.queryText = '';
    this.isLoading.set(true);
    
    // 2. Force the popup to hide so it can re-animate when the new response arrives
    this.response.set(null);

    // 3. Fire the request
    this.http.post<{ response: string; tool_call?: { name: string; args: ScrollToSectionArgs } }>(
      '/api/v1/generate',
      { query: text }
    ).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.response.set(res.response); // This triggers the @if to reveal the popup again
        
        if (res.tool_call?.name === 'scroll_to_section') {
          this.scrollTarget.emit(res.tool_call.args.year);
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
