import type {
  ApiResult,
  ContentStatus,
  ManagedContent,
  PortfolioContent,
} from "../types"
import { apiRequest, unwrapList } from "./client"
import {
  buildPortfolioContent,
  mapAbout,
  mapExperience,
  mapNote,
  mapProject,
  mapSettings,
  mapSkillGroup,
  mapSocialLink,
  publicationStatus,
} from "./mappers"
import { mockPortfolioContent } from "../data/mockContent"

type CollectionKey = "projects" | "skills" | "experiences" | "notes" | "socialLinks"
type SingletonKey = "about" | "resume" | "contact" | "settings"

const collectionPath: Record<CollectionKey, string> = {
  projects: "/admin/projects/",
  skills: "/admin/skill-groups/",
  experiences: "/admin/experience/",
  notes: "/admin/notes/",
  socialLinks: "/admin/social-links/",
}

async function fetchEvery(path: string): Promise<ApiResult<Record<string, unknown>[]>> {
  const collected: Record<string, unknown>[] = []
  let next: string | null = `${path}?page_size=100`
  let status = 200
  let message = "Loaded"

  for (let page = 0; page < 20 && next; page += 1) {
    const result = await apiRequest<unknown>(next)
    status = result.status
    message = result.message
    if (!result.ok) {
      return { ok: false, status, message, data: null, errors: result.errors }
    }
    collected.push(...unwrapList<Record<string, unknown>>(result.data))
    const body = result.data as { next?: string | null } | null
    if (!body?.next) break
    next = toApiPath(body.next)
  }

  return { ok: true, status, message, data: collected }
}

function toApiPath(nextUrl: string) {
  try {
    const url = new URL(nextUrl, window.location.origin)
    const marker = "/api/v1"
    const index = url.pathname.indexOf(marker)
    const relative = index >= 0 ? url.pathname.slice(index + marker.length) : url.pathname
    return `${relative}${url.search}`
  } catch {
    return null
  }
}

function rows(result: ApiResult<Record<string, unknown>[]>) {
  return result.ok && result.data ? result.data : []
}

export async function fetchStudioContent(): Promise<ApiResult<PortfolioContent>> {
  const [projects, experiences, skills, notes, links, about, settings] = await Promise.all([
    fetchEvery("/admin/projects/"),
    fetchEvery("/admin/experience/"),
    fetchEvery("/admin/skill-groups/"),
    fetchEvery("/admin/notes/"),
    fetchEvery("/admin/social-links/"),
    apiRequest<Record<string, unknown>>("/admin/about/"),
    apiRequest<Record<string, unknown>>("/admin/site-settings/"),
  ])

  const failed = [projects, experiences, skills, notes, links, about, settings].filter(
    (result) => !result.ok,
  )
  if (failed.length === [projects, experiences, skills, notes, links, about, settings].length) {
    return {
      ok: false,
      status: failed[0]?.status ?? 0,
      message: failed[0]?.message ?? "Could not load admin content",
      data: null,
    }
  }

  const aboutData = about.ok && about.data ? about.data : null
  const settingsData = settings.ok && settings.data ? settings.data : null
  const content = buildPortfolioContent({
    projects: rows(projects),
    experiences: rows(experiences),
    skills: rows(skills),
    notes: rows(notes),
    site: {
      about: aboutData,
      settings: settingsData,
      social_links: rows(links),
    },
    fallback: mockPortfolioContent,
    loaded: {
      projects: projects.ok,
      experiences: experiences.ok,
      skills: skills.ok,
      notes: notes.ok,
      site: about.ok || settings.ok || links.ok,
    },
  })

  return {
    ok: failed.length === 0,
    status: failed[0]?.status ?? 200,
    message:
      failed.length === 0
        ? "Studio content loaded from the database"
        : `Loaded with partial admin data (${failed.length} request(s) failed)`,
    data: content,
  }
}

function asRecord(data: Record<string, unknown>) {
  return data
}

function dateOrNull(value: unknown) {
  const raw = String(value ?? "")
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10)
  if (/^\d{4}-\d{2}$/.test(raw)) return `${raw}-01`
  return null
}

function collectionBody(
  collection: CollectionKey,
  data: Record<string, unknown>,
  status: ContentStatus,
  order: number,
) {
  if (collection === "projects") {
    const lifecycle = String(data.status ?? "in-progress").replace(/-/g, "_")
    const visibility = String(data.visibility ?? "public").replace(/-/g, "_")
    return {
      title: data.name ?? "",
      short_description: data.shortDescription ?? "",
      role: data.role ?? "",
      duration: data.duration ?? "",
      project_type: data.type ?? "personal",
      visibility,
      lifecycle_status: lifecycle,
      categories: data.category ?? [],
      tags: data.tags ?? [],
      publication_status: status,
      display_order: order,
      overview: data.overview ?? "",
      problem_statement: data.problem ?? "",
      contributions: data.contributions ?? [],
      architecture: Array.isArray(data.architecture) ? data.architecture : [],
    }
  }
  if (collection === "skills") {
    const skills = Array.isArray(data.skills) ? data.skills : []
    return {
      name: data.category ?? "",
      description: "",
      publication_status: status,
      display_order: order,
      is_active: true,
      skills: skills.map((skill, index) => {
        const row = (skill ?? {}) as Record<string, unknown>
        return {
          name: row.name ?? "",
          description: row.detail ?? "",
          display_order: index,
          is_active: true,
        }
      }),
    }
  }
  if (collection === "experiences") {
    const type = String(data.type ?? "fulltime")
    const current = Boolean(data.isCurrent)
    return {
      role: data.role ?? "",
      company: data.company ?? "",
      employment_type: type === "fulltime" ? "full_time" : type,
      start_date: dateOrNull(data.startDate),
      end_date: current ? null : dateOrNull(data.endDate),
      is_current: current,
      responsibilities: data.responsibilities ?? [],
      achievements: data.highlights ?? [],
      technologies: data.technologies ?? [],
      publication_status: status,
      display_order: order,
      visibility: "public",
    }
  }
  if (collection === "notes") {
    return {
      title: data.title ?? "",
      category: data.category ?? "",
      summary: data.summary ?? "",
      technologies: data.technologies ?? [],
      read_time: data.readTime ?? "",
      body: data.body ?? "",
      publication_status: status,
      published_at: dateOrNull(data.date),
      display_order: order,
    }
  }
  return {
    label: data.label ?? "",
    value: data.value ?? "",
    url: data.url ?? "",
    publication_status: status,
    display_order: order,
  }
}

function singular(collection: CollectionKey) {
  if (collection === "projects") return "Project"
  if (collection === "skills") return "Skill group"
  if (collection === "experiences") return "Experience"
  if (collection === "notes") return "Engineering note"
  return "Social link"
}

export async function createCollectionItem(
  collection: CollectionKey,
  item: ManagedContent<Record<string, unknown>>,
) {
  const data = asRecord(item.data)
  return apiRequest(collectionPath[collection], {
    method: "POST",
    body: JSON.stringify(
      collectionBody(collection, data, item.status, item.order),
    ),
    notify: {
      title: `${singular(collection)} created`,
      message: `${labelOf(collection, data)} was saved to the database as ${item.status}.`,
    },
  })
}

export async function updateCollectionItem(
  collection: CollectionKey,
  id: string,
  data: Record<string, unknown>,
  status: ContentStatus,
  order: number,
) {
  return apiRequest(`${collectionPath[collection]}${id}/`, {
    method: "PATCH",
    body: JSON.stringify(collectionBody(collection, data, status, order)),
    notify: {
      title: `${singular(collection)} updated`,
      message: `${labelOf(collection, data)} was saved to the database as ${status}.`,
    },
  })
}

export async function deleteCollectionItem(
  collection: CollectionKey,
  id: string,
  label: string,
) {
  return apiRequest(`${collectionPath[collection]}${id}/`, {
    method: "DELETE",
    notify: {
      title: `${singular(collection)} deleted`,
      message: `${label} was removed from the database.`,
    },
  })
}

export async function reorderCollection(collection: CollectionKey, ids: string[]) {
  return apiRequest(`${collectionPath[collection]}reorder/`, {
    method: "PATCH",
    body: JSON.stringify({ orderedIds: ids.map((id) => Number(id)) }),
    notify: {
      title: "Order updated",
      message: `${singular(collection)} order was saved.`,
    },
  })
}

function labelOf(collection: CollectionKey, data: Record<string, unknown>) {
  return String(
    data.name ?? data.title ?? data.category ?? data.role ?? data.label ?? "Item",
  )
}

function singletonBody(key: SingletonKey, data: Record<string, unknown>, status: ContentStatus) {
  if (key === "about") {
    return {
      eyebrow: data.eyebrow ?? "",
      heading: data.heading ?? "",
      who_i_am: data.whoIAm ?? "",
      how_i_work: data.howIWork ?? "",
      interests: data.interests ?? [],
      profile_rows: data.profileRows ?? [],
      publication_status: status,
    }
  }
  if (key === "contact") {
    return {
      contact_heading: data.heading ?? "",
      contact_intro: data.intro ?? "",
      availability_label: data.availabilityLabel ?? "",
      availability_text: data.availabilityText ?? "",
      contact_email: data.email ?? "",
      publication_status: status,
    }
  }
  if (key === "resume") {
    const payload: Record<string, unknown> = {
      resume_title: data.title ?? "",
      resume_summary: data.summary ?? "",
      publication_status: status,
    }
    if (data.resumeAssetId) payload.resume = data.resumeAssetId
    return payload
  }
  return {
    site_name: data.siteName ?? "",
    role: data.role ?? "",
    hero_eyebrow: data.heroEyebrow ?? "",
    hero_heading: data.heroHeading ?? "",
    hero_accent: data.heroAccent ?? "",
    hero_summary: data.heroSummary ?? "",
    hero_detail: data.heroDetail ?? "",
    core_stack: data.coreStack ?? [],
    footer_blurb: data.footerBlurb ?? "",
    seo_title: data.seoTitle ?? "",
    seo_description: data.seoDescription ?? "",
    accent_color: data.accentColor ?? "#38bdf8",
    publication_status: status,
  }
}

export async function saveSingleton(
  key: SingletonKey,
  data: Record<string, unknown>,
  status: ContentStatus,
) {
  const path = key === "about" ? "/admin/about/" : "/admin/site-settings/"
  const title =
    key === "about"
      ? "About updated"
      : key === "contact"
        ? "Contact details updated"
        : key === "resume"
          ? "Resume updated"
          : "Site settings updated"
  return apiRequest(path, {
    method: "PATCH",
    body: JSON.stringify(singletonBody(key, data, status)),
    notify: {
      title,
      message: "Changes were saved to the database and will show on the public portfolio when published.",
    },
  })
}

export interface MediaRecord {
  id: number
  url: string | null
  original_filename: string
  file_type: string
  file_size: number
  uploaded_at: string
}

export async function fetchMedia() {
  return fetchEvery("/admin/media/")
}

export async function uploadMedia(file: File) {
  const body = new FormData()
  body.append("file", file)
  return apiRequest<MediaRecord>("/admin/media/", {
    method: "POST",
    body,
    notify: {
      title: "File uploaded",
      message: `${file.name} was stored in the media library.`,
    },
  })
}

export async function deleteMedia(id: string, name: string) {
  return apiRequest(`/admin/media/${id}/`, {
    method: "DELETE",
    notify: {
      title: "File removed",
      message: `${name} was deleted from the media library.`,
    },
  })
}

export function previewFromRecord(collection: CollectionKey, raw: Record<string, unknown>) {
  if (collection === "projects") return mapProject(raw)
  if (collection === "experiences") return mapExperience(raw)
  if (collection === "skills") return mapSkillGroup(raw)
  if (collection === "notes") return mapNote(raw)
  return mapSocialLink(raw)
}

export { mapAbout, mapSettings, publicationStatus }
