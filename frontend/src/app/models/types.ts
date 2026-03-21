/**
 * Shared type definitions for the portfolio application.
 * These types are used across multiple components and services.
 */

export interface Experience {
  id: string;
  title: string;
  organization: string;
  period: string;
  year?: number;
  description: string;
  tags?: string[];
  icon?: string;
  image?: string;
  type?: string;
}

export interface Project {
  name: string;
  description: string | null;
  url: string;
  stars: number;
  last_updated: string;
  commits: number;
  featured?: boolean;
  tags?: string[];
}

export interface ResumeItem {
  id?: string;
  title: string;
  organization: string;
  period?: string;
  description?: string;
  tags?: string[];
  image?: string;
  icon?: string;
}

export interface ResumeData {
  work_experience: ResumeItem[];
  studies: ResumeItem[];
  certifications: ResumeItem[];
}

export interface YearGroup {
  year: string;
  experiences: Experience[];
}

export interface ToolCall {
  name: string;
  args: Record<string, string>;
}

export interface NavigationCommand {
  type: 'go_to_section' | 'go_to_card';
  payload: string;
}

export interface ResumeSubsectionData {
  title: string;
  icon: string;
  items: ResumeItem[];
}
