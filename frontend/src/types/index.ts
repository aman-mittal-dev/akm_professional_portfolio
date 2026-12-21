export type ContentStatus = "draft" | "published" | "unpublished"

export interface ManagedContent<T> {
  id: string
  status: ContentStatus
  order: number
  updatedAt: string
  data: T
}

export interface ProjectTechnology {
  name: string
  category: string
  usage?: string
}

export interface ResearchDecision {
  problem: string
  research: string
  decision?: string
  outcome?: string
}

export interface ProjectMetric {
  label: string
  value: string
  detail?: string
}

export interface Project {
  id: string
  name: string
  type: "personal" | "professional" | "client"
  visibility: "public" | "professional-confidential" | "anonymous-client"
  category: string[]
  role: string
  duration: string
  status: string
  shortDescription: string
  overview: string
  problem: string
  contributions: string[]
  technologies: ProjectTechnology[]
  architecture: string[]
  tags: string[]
  industry?: string
  github?: string
  demo?: string
  docs?: string
  research?: ResearchDecision[]
  metrics?: ProjectMetric[]
  slug?: string
}

export interface SkillItem {
  name: string
  detail?: string
}

export interface SkillGroupContent {
  id: string
  category: string
  skills: SkillItem[]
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
  startDate?: string
  endDate?: string
  isCurrent?: boolean
}

export interface EngineeringNote {
  id: string
  title: string
  category: string
  summary: string
  technologies: string[]
  date: string
  readTime: string
  slug?: string
  body?: string
}

export interface SocialLink {
  id: string
  label: string
  value: string
  url: string
}

export interface ProfileRow {
  label: string
  value: string
}

export interface AboutContent {
  eyebrow: string
  heading: string
  whoIAm: string
  howIWork: string
  interests: string[]
  profileRows: ProfileRow[]
}

export interface ContactContent {
  heading: string
  intro: string
  email: string
  availabilityLabel?: string
  availabilityText?: string
}

export interface ResumeContent {
  title: string
  summary: string
  filename?: string
  url?: string
}

export interface SiteSettingsContent {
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
  profilePhotoUrl?: string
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
  settings: ManagedContent<SiteSettingsContent>
}

export type ApiStatus = "idle" | "loading" | "success" | "error"

export interface ApiResult<T> {
  ok: boolean
  status: number
  message: string
  data: T | null
  errors?: Record<string, string[]>
}

export interface NotificationItem {
  id: string
  type: "success" | "error" | "info" | "warning"
  title: string
  message: string
  statusCode?: number
  createdAt: number
}
