import type { ApiResult } from "../types"

const DEFAULT_BASE =
  (import.meta as ImportMeta & { env?: Record<string, string> }).env
    ?.VITE_API_BASE_URL ?? "http://127.0.0.1:8000/api/v1"

export type ApiEventHandler = (event: {
  method: string
  path: string
  status: number
  message: string
  ok: boolean
  data?: unknown
}) => void

let onApiEvent: ApiEventHandler | null = null

export function setApiEventHandler(handler: ApiEventHandler | null) {
  onApiEvent = handler
}

export function getApiBaseUrl() {
  return DEFAULT_BASE.replace(/\/$/, "")
}

function extractMessage(
  payload: unknown,
  status: number,
  fallback: string,
): string {
  if (payload && typeof payload === "object") {
    const body = payload as Record<string, unknown>
    if (typeof body.detail === "string") return body.detail
    if (typeof body.message === "string") return body.message
    if (Array.isArray(body.non_field_errors) && body.non_field_errors[0]) {
      return String(body.non_field_errors[0])
    }
    const fieldError = Object.entries(body).find(
      ([, value]) => Array.isArray(value) && value.length > 0,
    )
    if (fieldError) {
      return `${fieldError[0]}: ${String((fieldError[1] as unknown[])[0])}`
    }
  }
  if (status >= 500) return "Server error. Please try again shortly."
  if (status === 404) return "Resource not found."
  if (status === 403) return "You do not have permission for this action."
  if (status === 401) return "Authentication required."
  if (status === 0) return "Could not reach the API. Is the backend running?"
  return fallback
}

function extractErrors(payload: unknown): Record<string, string[]> | undefined {
  if (!payload || typeof payload !== "object") return undefined
  const errors: Record<string, string[]> = {}
  for (const [key, value] of Object.entries(payload as Record<string, unknown>)) {
    if (key === "detail" || key === "message") continue
    if (Array.isArray(value)) {
      errors[key] = value.map(String)
    } else if (typeof value === "string") {
      errors[key] = [value]
    }
  }
  return Object.keys(errors).length ? errors : undefined
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResult<T>> {
  const method = (options.method ?? "GET").toUpperCase()
  const url = `${getApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`

  const headers = new Headers(options.headers)
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }
  headers.set("Accept", "application/json")

  let status = 0
  let payload: unknown = null

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      credentials: "include",
    })
    status = response.status
    const text = await response.text()
    if (text) {
      try {
        payload = JSON.parse(text)
      } catch {
        payload = text
      }
    }

    const ok = response.ok
    const message = extractMessage(
      payload,
      status,
      ok ? "Request succeeded" : "Request failed",
    )
    const result: ApiResult<T> = {
      ok,
      status,
      message,
      data: ok ? (payload as T) : null,
      errors: ok ? undefined : extractErrors(payload),
    }

    onApiEvent?.({
      method,
      path,
      status,
      message,
      ok,
      data: payload,
    })

    return result
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Network error while contacting the API"
    const result: ApiResult<T> = {
      ok: false,
      status: 0,
      message,
      data: null,
    }
    onApiEvent?.({
      method,
      path,
      status: 0,
      message,
      ok: false,
    })
    return result
  }
}

export function unwrapList<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[]
  if (payload && typeof payload === "object") {
    const body = payload as { results?: T[] }
    if (Array.isArray(body.results)) return body.results
  }
  return []
}
