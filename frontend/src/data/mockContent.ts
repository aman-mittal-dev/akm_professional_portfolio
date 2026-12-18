import { engineeringNotes, experiences, projects, skillGroups } from "./index"
import type {
  AboutContent,
  ContactContent,
  ManagedContent,
  PortfolioContent,
  ResumeContent,
  SiteSettings,
  SocialLink,
  SkillGroupContent,
} from "../types"

const updatedAt = "2025-02-18T10:30:00.000Z"

const managed = <T extends { id?: string },>(
  items: T[],
  status: ManagedContent<T>["status"] = "published",
): ManagedContent<T>[] =>
  items.map((data, order) => ({
    id: data.id ?? `item-${order + 1}`,
    status,
    order,
    updatedAt,
    data,
  }))

const about: AboutContent = {
  eyebrow: "About",
  heading: "Engineering-focused backend developer",
  whoIAm:
    "I'm a Python backend developer focused on building reliable, well-structured backend systems. I work primarily with Django, Django REST Framework, and FastAPI to design APIs, model databases, implement authentication, and integrate services.",
  howIWork:
    "I approach backend work methodically — I research the problem before writing code, consider the trade-offs between approaches, and understand why a solution is right before committing to it. I write tested, documented, and maintainable code.",
  interests: [
    "Designing REST APIs with clean resource models",
    "Authentication and authorization architecture",
    "Database schema design and query optimization",
    "Third-party API integrations and webhooks",
    "Backend system architecture",
    "Performance profiling and optimization",
    "Background job processing with Celery",
    "Debugging complex production issues",
  ],
  profileRows: [
    { label: "Role", value: "Python Backend Developer" },
    { label: "Primary Language", value: "Python" },
    { label: "Backend", value: "Django / DRF / FastAPI" },
    { label: "Databases", value: "PostgreSQL / SQL / Redis" },
    { label: "Infrastructure", value: "Docker / AWS / Linux" },
    { label: "API", value: "REST / JWT / OAuth2 / Webhooks" },
  ],
}

const socialLinks: SocialLink[] = [
  {
    id: "github",
    label: "GitHub",
    value: "github.com/alexmorgan-dev",
    url: "https://github.com",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    value: "linkedin.com/in/alexmorgan-dev",
    url: "https://linkedin.com",
  },
  {
    id: "upwork",
    label: "Upwork",
    value: "upwork.com/freelancers/alexmorgan",
    url: "https://upwork.com",
  },
]

const resume: ResumeContent = {
  title: "Python Backend Developer Resume",
  fileName: "alex-morgan-backend-resume.pdf",
  url: "/resume.pdf",
  summary:
    "Backend engineering experience, selected projects, technical skills, and education.",
}

const contact: ContactContent = {
  heading: "Let's build something reliable.",
  intro:
    "Available for backend engineering roles, freelance contracts, and technical consultations.",
  availabilityLabel: "Available for select projects",
  availabilityText:
    "Open to backend engineering roles and focused freelance backend engagements.",
  email: "hello@alexmorgan.dev",
}

const settings: SiteSettings = {
  siteName: "Aman Kumar Mittal",
  role: "Python Backend Developer",
  heroEyebrow: "Available for backend projects",
  heroHeading: "Python Backend",
  heroAccent: "Developer",
  heroSummary:
    "I build reliable backend systems, REST APIs, database-driven applications, integrations, and scalable services using Python.",
  heroDetail:
    "I care about the reasoning behind technical decisions as much as the code itself — from clean schemas and predictable APIs to production reliability.",
  coreStack: [
    "Python",
    "Django",
    "DRF",
    "FastAPI",
    "PostgreSQL",
    "Redis",
    "Celery",
    "REST APIs",
    "Docker",
    "AWS",
  ],
  footerBlurb:
    "Building reliable backend systems with Python. Focused on clean APIs, solid database design, and maintainable code.",
  seoTitle: "Aman Kumar Mittal — Python Backend Developer",
  seoDescription:
    "Portfolio of a Python backend developer specializing in Django, FastAPI, PostgreSQL, and reliable API architecture.",
  accentColor: "#38bdf8",
}

export const mockPortfolioContent: PortfolioContent = {
  projects: managed(projects),
  experiences: managed(experiences),
  skills: managed(
    skillGroups.map(
      (group, index): SkillGroupContent => ({
        ...group,
        id: `skill-${index + 1}`,
      }),
    ),
  ),
  notes: managed(engineeringNotes),
  socialLinks: managed(socialLinks),
  about: { id: "about", status: "published", order: 0, updatedAt, data: about },
  resume: {
    id: "resume",
    status: "published",
    order: 0,
    updatedAt,
    data: resume,
  },
  contact: {
    id: "contact",
    status: "published",
    order: 0,
    updatedAt,
    data: contact,
  },
  settings: {
    id: "settings",
    status: "published",
    order: 0,
    updatedAt,
    data: settings,
  },
}
