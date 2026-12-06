export type ChapterId =
  | 'arrakis'
  | 'sanctuary'
  | 'sietch'
  | 'ornithopter'
  | 'eclipse'
  | 'horizon';

export type DuneTransitionKind =
  | 'sandstorm'
  | 'monolith-iris'
  | 'ornithopter-blades'
  | 'wormsign-wave'
  | 'solar-eclipse'
  | 'spice-tunnel';

export interface SceneConfig {
  id: ChapterId;
  chapter: string;
  roman: string;
  title: string;
  subtitle: string;
  navLabel: string;
  image: string;
  imageAlt: string;
  transitionType: DuneTransitionKind;
}

export interface ProfileData {
  name: string;
  role: string;
  heroEyebrow: string;
  heroTitleTop: string;
  heroTitleBottom: string;
  heroSubtitle: string;
  ctaLabel: string;
  photo: string;
  photoAlt: string;
  location: string;
  availability: string;
  headline: string;
  biography: string[];
  focusAreas: string[];
  editorialNote: string;
}

export interface ExperienceStop {
  id: string;
  mark: string;
  accentColor: string;
  chapterLabel: string;
  discipline: string;
  company: string;
  position: string;
  period: string;
  summary: string;
  highlights: string[];
  technologies: string[];
}

export interface ExperienceData {
  eyebrow: string;
  routeTitle: string;
  stops: ExperienceStop[];
}

export interface ProjectItem {
  id: string;
  code: string;
  title: string;
  tagline: string;
  year: string;
  category: string;
  description: string;
  architectureNote: string;
  technologies: string[];
  screenshot: string;
  screenshotAlt: string;
  githubUrl: string;
  liveUrl: string;
}

export interface ProjectsData {
  heading: string;
  subheading: string;
  items: ProjectItem[];
}

export interface SkillCategory {
  id: string;
  name: string;
  duneNote: string;
  description: string;
  items: string[];
}

export interface SkillsData {
  heading: string;
  subheading: string;
  categories: SkillCategory[];
}

export interface ContactData {
  heading: string;
  subheading: string;
  email: string;
  phone: string;
  location: string;
  githubUrl: string;
  githubHandle: string;
  linkedinUrl: string;
  linkedinHandle: string;
  cvFilename: string;
  cvLabel: string;
  copyright: string;
}
