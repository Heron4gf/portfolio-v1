import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { App } from './app';
import { Profile } from './types';

const entry = (id: string, skills: string[] = []) => ({ id, title: id.toUpperCase(), skills });

const profile: Profile = {
  name: 'Test Person',
  headline: 'I make complex things simple.',
  intro: 'Intro',
  location: 'Olten',
  email: 'a@b.c',
  links: [],
  now: ['Doing **things**'],
  filters: ['Python', 'RAG'],
  experience: [entry('job', ['Python', 'RAG'])],
  projects: [entry('proj', ['Python']), entry('other', ['Java'])],
  highlights: [entry('award')],
  education: [entry('degree')],
  more: [],
};

describe('App', () => {
  let http: HttpTestingController;

  async function render() {
    const fixture = TestBed.createComponent(App);
    http.expectOne('/api/v1/profile').flush(profile);
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    history.replaceState(null, '', '/');
  });

  it('shows name, headline and bold text from the profile', async () => {
    const el: HTMLElement = (await render()).nativeElement;
    expect(el.querySelector('h1')?.textContent).toContain('Test Person');
    expect(el.querySelector('.headline')?.textContent).toContain('complex things simple');
    expect(el.querySelector('.now strong')?.textContent).toBe('things');
  });

  it('filters entries by skill, case-insensitively, and hides empty sections', async () => {
    const fixture = await render();
    const app = fixture.componentInstance;

    app.setFilter('python');
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(app.filter()).toBe('Python');
    expect(app.shownCount()).toBe(2);
    expect(el.querySelector('#other')).toBeNull();
    expect(el.querySelector('#education')).toBeNull();
    expect(location.search).toBe('?skill=Python');

    app.setFilter('Python'); // clicking the active chip clears it
    fixture.detectChanges();
    expect(app.filter()).toBeNull();
    expect(el.querySelector('#education')).not.toBeNull();
  });

  it('counts how many entries use each chip skill', async () => {
    const app = (await render()).componentInstance;
    expect(app.chips()).toEqual([
      { name: 'Python', count: 2 },
      { name: 'RAG', count: 1 },
    ]);
  });
});
