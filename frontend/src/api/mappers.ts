import type {
  AboutContent,
  ContactContent,
  ContentStatus,
  EngineeringNote,
  ExperienceEntry,
  ManagedContent,
  PortfolioContent,
  Project,
  ResumeContent,
  SiteSettingsContent,
  SkillGroupContent,
  SocialLink,
} from "../types"

function asString(value: unknown, fallback = ""): string {
  if (value == null) return fallback
  return String(value)
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.map((item) => String(item))
}

function mapVisibility(value: unknown): Project["visibility"] {
  const raw = asString(value, "public")
  if (raw === "professional_confidential" || raw === "professional-confidential") {
    return "professional-confidential"
  }
  if (raw === "anonymous_client" || raw === "anonymous-client") {
    return "anonymous-client"
  }
  return "public"
}

function mapLifecycleStatus(value: unknown): string {
  const raw = asString(value, "completed")
  return raw.replace(/_/g, "-")
}

function mapEmploymentType(value: unknown): ExperienceEntry["type"] {
  const raw = asString(value, "fulltime").toLowerCase()
  if (raw.includes("free")) return "freelance"
  if (raw.includes("contract")) return "contract"
  return "fulltime"
}

function managed<T>(
  id: string,
  data: T,
  order = 0,
  status: ContentStatus = "published",
  updatedAt?: string,
): ManagedContent<T> {
  return {
    id,
    status,
    order,
    updatedAt: updatedAt ?? new Date().toISOString(),
    data,
  }
}

export function mapProject(raw: Record<string, unknown>): Project {
  const technologies = Array.isArray(raw.technologies)
    ? raw.technologies.map((item) => {
        const tech = (item ?? {}) as Record<string, unknown>
        return {
          name: asString(tech.name),
          category: asString(tech.category, "General"),
          usage: tech.usage ? asString(tech.usage) : undefined,
        }
      })
    : []

  const research = Array.isArray(raw.research_decisions)
    ? (raw.research_decisions as Record<string, unknown>[]).map((item) => ({
        problem: asString(item.problem ?? item.title),
        research: asString(item.research ?? item.detail ?? item.summary),
        decision: item.decision ? asString(item.decision) : undefined,
        outcome: item.outcome ? asString(item.outcome) : undefined,
      }))
    : undefined

  const metrics = Array.isArray(raw.metrics)
    ? (raw.metrics as Record<string, unknown>[]).map((item) => ({
        label: asString(item.label ?? item.name),
        value: asString(item.value),
        detail: item.detail ? asString(item.detail) : undefined,
      }))
    : undefined

  const architecture = Array.isArray(raw.architecture)
    ? raw.architecture.map((layer) => {
        if (typeof layer === "string") return layer
        if (layer && typeof layer === "object") {
          const row = layer as Record<string, unknown>
          return asString(row.name ?? row.label ?? row.layer)
        }
        return String(layer)
      })
    : []

  return {
    id: asString(raw.id ?? raw.slug),
    slug: asString(raw.slug),
    name: asString(raw.title ?? raw.name),
    type: (asString(raw.project_type ?? raw.type, "personal") as Project["type"]) ||
      "personal",
    visibility: mapVisibility(raw.visibility),
    category: asStringArray(raw.categories ?? raw.category),
    role: asString(raw.role),
    duration: asString(raw.duration),
    status: mapLifecycleStatus(raw.lifecycle_status ?? raw.status),
    shortDescription: asString(raw.short_description ?? raw.shortDescription),
    overview: asString(raw.overview),
    problem: asString(raw.problem_statement ?? raw.problem),
    contributions: asStringArray(raw.contributions),
    technologies,
    architecture,
    tags: asStringArray(raw.tags),
    industry: raw.industry ? asString(raw.industry) : undefined,
    github: raw.github_url ? asString(raw.github_url) : asString(raw.github || ""),
    demo: raw.demo_url ? asString(raw.demo_url) : asString(raw.demo || ""),
    docs: raw.documentation_url
      ? asString(raw.documentation_url)
      : asString(raw.docs || ""),
    research,
    metrics,
  }
}

export function mapExperience(raw: Record<string, unknown>): ExperienceEntry {
  return {
    id: asString(raw.id),
    role: asString(raw.role),
    company: asString(raw.company),
    duration: asString(raw.duration),
    type: mapEmploymentType(raw.employment_type ?? raw.type),
    technologies: asStringArray(raw.technologies),
    responsibilities: asStringArray(raw.responsibilities),
    highlights: asStringArray(raw.achievements ?? raw.highlights),
    startDate: asString(raw.start_date ?? raw.startDate).slice(0, 10),
    endDate: raw.end_date || raw.endDate ? asString(raw.end_date ?? raw.endDate).slice(0, 10) : "",
    isCurrent: Boolean(raw.is_current ?? raw.isCurrent),
  }
}

export function mapSkillGroup(raw: Record<string, unknown>): SkillGroupContent {
  const skills = Array.isArray(raw.skills)
    ? (raw.skills as Record<string, unknown>[]).map((skill) => ({
        name: asString(skill.name),
        detail: asString(skill.description ?? skill.detail ?? skill.proficiency),
      }))
    : []

  return {
    id: asString(raw.id),
    category: asString(raw.name ?? raw.category),
    skills,
  }
}

export function mapNote(raw: Record<string, unknown>): EngineeringNote {
  const published = asString(raw.published_at ?? raw.date)
  const date =
    published.length >= 7 ? published.slice(0, 7) : published || "2025-01"
  return {
    id: asString(raw.id),
    title: asString(raw.title),
    category: asString(raw.category, "Backend"),
    summary: asString(raw.summary),
    technologies: asStringArray(raw.technologies),
    date,
    readTime: asString(raw.read_time ?? raw.readTime, "5 min"),
    slug: asString(raw.slug),
    body: raw.body ? asString(raw.body) : undefined,
  }
}

export function mapSocialLink(raw: Record<string, unknown>): SocialLink {
  return {
    id: asString(raw.id),
    label: asString(raw.label ?? raw.platform ?? raw.name),
    value: asString(raw.value ?? raw.display_value ?? raw.url),
    url: asString(raw.url),
  }
}

export function mapAbout(raw: Record<string, unknown> | null): AboutContent {
  if (!raw) {
    return {
      eyebrow: "About",
      heading: "",
      whoIAm: "",
      howIWork: "",
      interests: [],
      profileRows: [],
    }
  }
  const profileRows = Array.isArray(raw.profile_rows)
    ? (raw.profile_rows as Record<string, unknown>[]).map((row) => ({
        label: asString(row.label),
        value: asString(row.value),
      }))
    : Array.isArray(raw.profileRows)
      ? (raw.profileRows as ProfileRowLike[])
      : []

  return {
    eyebrow: asString(raw.eyebrow, "About"),
    heading: asString(raw.heading),
    whoIAm: asString(raw.who_i_am ?? raw.whoIAm),
    howIWork: asString(raw.how_i_work ?? raw.howIWork),
    interests: asStringArray(raw.interests),
    profileRows,
  }
}

type ProfileRowLike = { label: string; value: string }

export function mapSettings(raw: Record<string, unknown> | null): {
  settings: SiteSettingsContent
  contact: ContactContent
  resume: ResumeContent
} {
  if (!raw) {
    return {
      settings: {
        siteName: "Portfolio",
        role: "Backend Developer",
        heroEyebrow: "",
        heroHeading: "",
        heroAccent: "",
        heroSummary: "",
        heroDetail: "",
        coreStack: [],
        footerBlurb: "",
        seoTitle: "",
        seoDescription: "",
        accentColor: "#38bdf8",
      },
      contact: {
        heading: "Contact",
        intro: "",
        email: "",
      },
      resume: {
        title: "Resume",
        summary: "",
      },
    }
  }

  return {
    settings: {
      siteName: asString(raw.site_name ?? raw.siteName, "Portfolio"),
      role: asString(raw.role, "Backend Developer"),
      heroEyebrow: asString(raw.hero_eyebrow ?? raw.heroEyebrow),
      heroHeading: asString(raw.hero_heading ?? raw.heroHeading),
      heroAccent: asString(raw.hero_accent ?? raw.heroAccent),
      heroSummary: asString(raw.hero_summary ?? raw.heroSummary),
      heroDetail: asString(raw.hero_detail ?? raw.heroDetail),
      coreStack: asStringArray(raw.core_stack ?? raw.coreStack),
      footerBlurb: asString(raw.footer_blurb ?? raw.footerBlurb),
      seoTitle: asString(raw.seo_title ?? raw.seoTitle),
      seoDescription: asString(raw.seo_description ?? raw.seoDescription),
      accentColor: asString(raw.accent_color ?? raw.accentColor, "#38bdf8"),
      profilePhotoUrl: raw.profile_photo_url
        ? asString(raw.profile_photo_url)
        : undefined,
    },
    contact: {
      heading: asString(raw.contact_heading ?? raw.contactHeading, "Contact"),
      intro: asString(raw.contact_intro ?? raw.contactIntro),
      email: asString(raw.contact_email ?? raw.contactEmail),
      availabilityLabel: asString(
        raw.availability_label ?? raw.availabilityLabel,
        "Availability",
      ),
      availabilityText: asString(
        raw.availability_text ?? raw.availabilityText,
      ),
    },
    resume: {
      title: asString(raw.resume_title ?? raw.resumeTitle, "Resume"),
      summary: asString(raw.resume_summary ?? raw.resumeSummary),
      filename: asString(raw.resume_filename ?? raw.resumeFilename),
      url: asString(raw.resume_url ?? raw.resumeUrl),
    },
  }
}

export function publicationStatus(value: unknown): ContentStatus {
  const raw = asString(value, "published")
  if (raw === "draft" || raw === "unpublished" || raw === "published") return raw
  return "published"
}

export function buildPortfolioContent(parts: {
  projects: Record<string, unknown>[]
  experiences: Record<string, unknown>[]
  skills: Record<string, unknown>[]
  notes: Record<string, unknown>[]
  site: {
    about: Record<string, unknown> | null
    settings: Record<string, unknown> | null
    social_links: Record<string, unknown>[]
  } | null
  fallback: PortfolioContent
  /** When a section came from the API, an empty list stays empty. */
  loaded?: {
    projects?: boolean
    experiences?: boolean
    skills?: boolean
    notes?: boolean
    site?: boolean
  }
}): PortfolioContent {
  const site = parts.site
  const mappedSettings = mapSettings(site?.settings ?? null)
  const aboutData = mapAbout(site?.about ?? null)
  const loaded = parts.loaded ?? {}
  const choose = <T,>(fromApi: boolean | undefined, items: T[], fallback: T[]) =>
    fromApi ? items : items.length ? items : fallback

  const socialLinks = (site?.social_links ?? []).map((item, index) => {
    const data = mapSocialLink(item)
    return managed(
      data.id || `social-${index}`,
      data,
      Number(item.display_order ?? index),
      publicationStatus(item.publication_status),
      asString(item.updated_at),
    )
  })

  const projects = parts.projects.map((item, index) => {
    const data = mapProject(item)
    return managed(
      data.id || `project-${index}`,
      data,
      Number(item.display_order ?? index),
      publicationStatus(item.publication_status),
      asString(item.updated_at),
    )
  })

  const experiences = parts.experiences.map((item, index) => {
    const data = mapExperience(item)
    return managed(
      data.id || `exp-${index}`,
      data,
      Number(item.display_order ?? index),
      publicationStatus(item.publication_status),
      asString(item.updated_at),
    )
  })

  const skills = parts.skills.map((item, index) => {
    const data = mapSkillGroup(item)
    return managed(
      data.id || `skill-${index}`,
      data,
      Number(item.display_order ?? index),
      publicationStatus(item.publication_status),
      asString(item.updated_at),
    )
  })

  const notes = parts.notes.map((item, index) => {
    const data = mapNote(item)
    return managed(
      data.id || `note-${index}`,
      data,
      Number(item.display_order ?? index),
      publicationStatus(item.publication_status),
      asString(item.updated_at),
    )
  })

  const siteStatus = publicationStatus(site?.settings?.publication_status)
  const aboutStatus = publicationStatus(site?.about?.publication_status)

  return {
    projects: choose(loaded.projects, projects, parts.fallback.projects),
    experiences: choose(loaded.experiences, experiences, parts.fallback.experiences),
    skills: choose(loaded.skills, skills, parts.fallback.skills),
    notes: choose(loaded.notes, notes, parts.fallback.notes),
    socialLinks: choose(loaded.site, socialLinks, parts.fallback.socialLinks),
    about: site?.about
      ? managed("about", aboutData, 0, aboutStatus, asString(site.about.updated_at))
      : parts.fallback.about,
    contact: site?.settings
      ? managed(
          "contact",
          mappedSettings.contact,
          0,
          siteStatus,
          asString(site.settings.updated_at),
        )
      : parts.fallback.contact,
    resume: site?.settings
      ? managed(
          "resume",
          mappedSettings.resume,
          0,
          siteStatus,
          asString(site.settings.updated_at),
        )
      : parts.fallback.resume,
    settings: site?.settings
      ? managed(
          "settings",
          mappedSettings.settings,
          0,
          siteStatus,
          asString(site.settings.updated_at),
        )
      : parts.fallback.settings,
  }
}
