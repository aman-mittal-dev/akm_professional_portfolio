import { mockPortfolioContent } from "../data/mockContent"
import type { ApiResult, PortfolioContent } from "../types"
import { apiRequest, unwrapList } from "./client"
import { buildPortfolioContent } from "./mappers"

export async function fetchRevision(): Promise<
  ApiResult<{ revision: string; updated_at?: string | null; message?: string }>
> {
  return apiRequest("/revision/")
}

export async function fetchHealth(): Promise<
  ApiResult<{ status: string; database?: string }>
> {
  return apiRequest("/health/")
}

export async function fetchPortfolioContent(): Promise<
  ApiResult<PortfolioContent>
> {
  const [projects, experiences, skills, notes, site] = await Promise.all([
    apiRequest<unknown>("/projects/"),
    apiRequest<unknown>("/experience/"),
    apiRequest<unknown>("/skills/"),
    apiRequest<unknown>("/notes/"),
    apiRequest<{
      about: Record<string, unknown> | null
      settings: Record<string, unknown> | null
      social_links: Record<string, unknown>[]
    }>("/site/"),
  ])

  const anyOk =
    projects.ok || experiences.ok || skills.ok || notes.ok || site.ok

  if (!anyOk) {
    return {
      ok: false,
      status: projects.status || site.status || 0,
      message:
        projects.message ||
        site.message ||
        "Unable to load portfolio data from the API",
      data: structuredClone(mockPortfolioContent),
    }
  }

  const content = buildPortfolioContent({
    projects: projects.ok
      ? (unwrapList(projects.data) as Record<string, unknown>[])
      : [],
    experiences: experiences.ok
      ? (unwrapList(experiences.data) as Record<string, unknown>[])
      : [],
    skills: skills.ok
      ? (unwrapList(skills.data) as Record<string, unknown>[])
      : [],
    notes: notes.ok
      ? (unwrapList(notes.data) as Record<string, unknown>[])
      : [],
    site: site.ok && site.data ? site.data : null,
    fallback: mockPortfolioContent,
    loaded: {
      projects: projects.ok,
      experiences: experiences.ok,
      skills: skills.ok,
      notes: notes.ok,
      site: site.ok,
    },
  })

  const failed = [projects, experiences, skills, notes, site].filter(
    (result) => !result.ok,
  )
  const message =
    failed.length === 0
      ? "Portfolio content loaded from API"
      : `Loaded with partial API data (${failed.length} endpoint(s) unavailable)`

  return {
    ok: true,
    status: 200,
    message,
    data: content,
  }
}

export interface ContactPayload {
  name: string
  email: string
  subject?: string
  message: string
}

export async function submitContactMessage(
  payload: ContactPayload,
): Promise<ApiResult<Record<string, unknown>>> {
  return apiRequest("/contact/", {
    method: "POST",
    body: JSON.stringify({
      name: payload.name,
      email: payload.email,
      subject: payload.subject || "Portfolio contact",
      message: payload.message,
    }),
  })
}
