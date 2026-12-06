export interface Link {
  label: string;
  url: string;
}

export interface Entry {
  id: string;
  title: string;
  org?: string;
  place?: string;
  period?: string;
  summary?: string;
  points?: string[];
  skills?: string[];
  link?: string;
}

export const SECTIONS = ['experience', 'projects', 'highlights', 'education'] as const;
export type SectionId = (typeof SECTIONS)[number];

export interface Profile {
  name: string;
  headline: string;
  intro: string;
  location: string;
  email: string;
  photo?: string;
  links: Link[];
  now: string[];
  filters: string[];
  experience: Entry[];
  projects: Entry[];
  highlights: Entry[];
  education: Entry[];
  more: { label: string; value: string }[];
}

export interface ToolCall {
  name: 'go_to_section' | 'go_to_card' | 'filter_by_skill' | string;
  args: Record<string, string>;
}
