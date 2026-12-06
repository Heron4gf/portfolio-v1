import { Component, Injector, afterNextRender, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { NgTemplateOutlet } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { environment } from '../environments/environment';
import { AskComponent } from './ask.component';
import { RichPipe } from './rich.pipe';
import { Entry, Profile, SECTIONS, SectionId } from './types';

const SECTION_LABELS: Record<SectionId, string> = {
  experience: 'Experience',
  projects: 'Projects',
  highlights: 'Highlights',
  education: 'Education',
};

@Component({
  selector: 'app-root',
  imports: [AskComponent, RichPipe, NgTemplateOutlet],
  templateUrl: './app.html',
})
export class App {
  private http = inject(HttpClient);
  private injector = inject(Injector);

  readonly sections = SECTIONS;
  readonly sectionLabels = SECTION_LABELS;
  readonly year = new Date().getFullYear();

  profile = signal<Profile | null>(null);
  failed = signal(false);
  filter = signal<string | null>(null);
  flashId = signal<string | null>(null);
  theme = signal<'light' | 'dark'>(document.documentElement.dataset['theme'] === 'light' ? 'light' : 'dark');

  private allEntries = computed(() => {
    const p = this.profile();
    return p ? SECTIONS.flatMap((s) => p[s] ?? []) : [];
  });

  /** Every skill used on the page, keyed by lower case, with its display spelling and count. */
  private skillIndex = computed(() => {
    const index = new Map<string, { name: string; count: number }>();
    for (const e of this.allEntries()) {
      for (const s of e.skills ?? []) {
        const key = s.toLowerCase();
        const hit = index.get(key);
        if (hit) hit.count++;
        else index.set(key, { name: s, count: 1 });
      }
    }
    return index;
  });

  chips = computed(() => {
    const index = this.skillIndex();
    const names = [...(this.profile()?.filters ?? [])];
    const active = this.filter();
    if (active && !names.some((n) => n.toLowerCase() === active.toLowerCase())) names.push(active);
    return names.map((n) => ({ name: index.get(n.toLowerCase())?.name ?? n, count: index.get(n.toLowerCase())?.count ?? 0 }));
  });

  visible = computed(() => {
    const p = this.profile();
    const result = {} as Record<SectionId, Entry[]>;
    for (const s of SECTIONS) result[s] = (p?.[s] ?? []).filter((e) => this.matches(e));
    return result;
  });

  shownCount = computed(() => SECTIONS.reduce((n, s) => n + this.visible()[s].length, 0));

  /** Passed to the assistant so it can label its "Jump to" links. */
  labelFor = (id: string): string | null => {
    if ((SECTIONS as readonly string[]).includes(id)) return SECTION_LABELS[id as SectionId];
    return this.allEntries().find((e) => e.id === id)?.title ?? null;
  };

  constructor() {
    const fromUrl = new URLSearchParams(location.search).get('skill');
    if (fromUrl) this.filter.set(fromUrl);
    this.load();
  }

  async load() {
    this.failed.set(false);
    try {
      this.profile.set(await firstValueFrom(this.http.get<Profile>(`${environment.apiUrl}/profile`)));
    } catch {
      this.failed.set(true);
    }
  }

  isActive(skill: string) {
    return this.filter()?.toLowerCase() === skill.toLowerCase();
  }

  matches(e: Entry) {
    const f = this.filter();
    return !f || (e.skills ?? []).some((s) => s.toLowerCase() === f.toLowerCase());
  }

  setFilter(skill: string | null, scrollToFilters = false) {
    const display = skill ? (this.skillIndex().get(skill.toLowerCase())?.name ?? skill) : null;
    this.filter.set(display && !this.isActive(display) ? display : null);

    const url = new URL(location.href);
    if (this.filter()) url.searchParams.set('skill', this.filter()!);
    else url.searchParams.delete('skill');
    history.replaceState(null, '', url);

    if (scrollToFilters) {
      afterNextRender(() => {
        const bar = document.getElementById('filters');
        if (bar && bar.getBoundingClientRect().top < 0) bar.scrollIntoView({ behavior: this.scrollBehavior() });
      }, { injector: this.injector });
    }
  }

  jumpTo(id: string) {
    const entry = this.allEntries().find((e) => e.id === id);
    const isSection = (SECTIONS as readonly string[]).includes(id);
    if ((entry && !this.matches(entry)) || (isSection && this.filter())) this.setFilter(null);

    afterNextRender(() => {
      const el = document.getElementById(id);
      if (!el) return;
      el.scrollIntoView({ behavior: this.scrollBehavior(), block: isSection ? 'start' : 'center' });
      el.focus({ preventScroll: true });
      if (entry) {
        this.flashId.set(id);
        setTimeout(() => this.flashId() === id && this.flashId.set(null), 2000);
      }
    }, { injector: this.injector });
  }

  toggleTheme() {
    const next = this.theme() === 'dark' ? 'light' : 'dark';
    this.theme.set(next);
    document.documentElement.dataset['theme'] = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Private mode: the choice just won't persist.
    }
  }

  private scrollBehavior(): ScrollBehavior {
    return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }
}
