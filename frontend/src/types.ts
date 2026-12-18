export interface Technology {
  name: string
  category: string
  usage?: string
}

export interface ProjectMetric {
  label: string
  before: string
  after: string
}

export interface ResearchDecision {
  problem: string
  research: string
  options: string[]
  tradeoffs: string
  decision: string
  result?: string
}

export type ProjectType = "personal" | "professional" | "client"

export type ProjectVisibility = "public" | "professional-confidential" | "anonymous-client"

export interface Project {
  id: string
  name: string
  type: ProjectType
  visibility: ProjectVisibility
  category: string[]
  role: string
  duration: string
  status: "completed" | "in-progress" | "maintained"
  shortDescription: string
  overview: string
  problem: string
  contributions: string[]
  technologies: Technology[]
  architecture: string[]
  research?: ResearchDecision[]
  metrics?: ProjectMetric[]
  github?: string
  demo?: string
  docs?: string
  industry?: string
  tags: string[]
}

export interface ExperienceEntry {
  id: string
  role: string
  company: string
  duration: string
  type: "fulltime" | "freelance" | "contract"
  technologies: string[]
  responsibilities: string[]
  highlights: string[]
}

export interface SkillGroup {
  category: string
  skills: { name: string; detail?: string }[]
}

export interface EngineeringNote {
  id: string
  title: string
  category: string
  summary: string
  technologies: string[]
  date: string
  readTime: string
}

export type ContentStatus = "draft" | "published" | "unpublished"

export interface ManagedContent<T> {
  id: string
  status: ContentStatus
  order: number
  updatedAt: string
  data: T
}

export interface AboutContent {
  eyebrow: string
  heading: string
  whoIAm: string
  howIWork: string
  interests: string[]
  profileRows: { label: string; value: string }[]
}

export interface SocialLink {
  id: string
  label: string
  value: string
  url: string
}

export interface ResumeContent {
  title: string
  fileName: string
  url: string
  summary: string
}

export interface ContactContent {
  heading: string
  intro: string
  availabilityLabel: string
  availabilityText: string
  email: string
}

export interface SiteSettings {
  siteName: string
  role: string
  heroEyebrow: string
  heroHeading: string
  heroAccent: string
  heroSummary: string
  heroDetail: string
  coreStack: string[]
  footerBlurb: string
  seoTitle: string
  seoDescription: string
  accentColor: string
}

export interface SkillGroupContent extends SkillGroup {
  id: string
}

export interface PortfolioContent {
  projects: ManagedContent<Project>[]
  experiences: ManagedContent<ExperienceEntry>[]
  skills: ManagedContent<SkillGroupContent>[]
  notes: ManagedContent<EngineeringNote>[]
  socialLinks: ManagedContent<SocialLink>[]
  about: ManagedContent<AboutContent>
  resume: ManagedContent<ResumeContent>
  contact: ManagedContent<ContactContent>
  settings: ManagedContent<SiteSettings>
}
