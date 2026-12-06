import { Component, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { RichPipe } from './rich.pipe';
import { ToolCall } from './types';

interface Jump {
  id: string;
  label: string;
}

@Component({
  selector: 'app-ask',
  imports: [FormsModule, RichPipe],
  template: `
    <form class="ask-form" (submit)="$event.preventDefault(); send(query)">
      <label class="visually-hidden" for="ask-input">Ask the AI assistant about me</label>
      <input
        id="ask-input"
        type="text"
        name="query"
        [(ngModel)]="query"
        placeholder="Ask anything about my work…"
        autocomplete="off"
        maxlength="300"
      />
      <button type="submit" [disabled]="!query.trim() || loading()">Ask</button>
    </form>

    @if (!answer() && !loading()) {
      <p class="ask-hint">
        Try:
        @for (s of suggestions; track s; let last = $last) {
          <button type="button" class="text-button" (click)="send(s)">{{ s }}</button>{{ last ? '' : ' · ' }}
        }
      </p>
    }

    <div class="ask-answer" aria-live="polite">
      @if (loading()) {
        <p class="muted">Thinking…</p>
      } @else if (answer()) {
        <p class="asked">“{{ asked() }}”</p>
        <p [innerHTML]="answer() | rich"></p>
        @if (jumps().length) {
          <p class="jumps">
            Jump to:
            @for (j of jumps(); track j.id; let last = $last) {
              <button type="button" class="text-button" (click)="jump.emit(j.id)">{{ j.label }}</button>{{ last ? '' : ' · ' }}
            }
          </p>
        }
        <button type="button" class="text-button muted" (click)="reset()">Clear answer</button>
      }
    </div>
  `,
})
export class AskComponent {
  private http = inject(HttpClient);

  /** Turns an entry or section id into a readable label. */
  labelFor = input.required<(id: string) => string | null>();
  email = input<string>('');

  jump = output<string>();
  filter = output<string>();

  readonly suggestions = [
    'What is he working on now?',
    'What has he built with RAG?',
    'How do I contact him?',
  ];

  query = '';
  loading = signal(false);
  asked = signal('');
  answer = signal('');
  jumps = signal<Jump[]>([]);

  send(text: string) {
    const q = text.trim();
    if (!q || this.loading()) return;

    this.query = '';
    this.asked.set(q);
    this.answer.set('');
    this.jumps.set([]);
    this.loading.set(true);

    this.http
      .post<{ response: string; tool_calls: ToolCall[] }>('/api/v1/generate', { query: q })
      .subscribe({
        next: (res) => {
          this.loading.set(false);
          this.answer.set(res.response || 'I don’t have an answer for that one.');
          this.handleTools(res.tool_calls ?? []);
        },
        error: () => {
          this.loading.set(false);
          const mail = this.email() ? ` You can email me at ${this.email()}.` : '';
          this.answer.set(`Sorry, the assistant isn’t available right now.${mail}`);
        },
      });
  }

  reset() {
    this.answer.set('');
    this.jumps.set([]);
  }

  private handleTools(calls: ToolCall[]) {
    const jumps: Jump[] = [];
    for (const tc of calls) {
      if (tc.name === 'filter_by_skill' && tc.args['skill']) {
        this.filter.emit(tc.args['skill']);
        continue;
      }
      const id = tc.name === 'go_to_card' ? tc.args['card_id'] : tc.args['section_id'];
      const label = id ? this.labelFor()(id) : null;
      if (id && label && !jumps.some((j) => j.id === id)) jumps.push({ id, label });
    }
    this.jumps.set(jumps);
  }
}
