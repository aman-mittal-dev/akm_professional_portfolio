import { apiRequest, setCsrfToken } from "./client"

export interface Operator {
  authenticated: boolean
  username: string
  is_staff: boolean
}

export async function ensureCsrf() {
  const result = await apiRequest<{ csrfToken?: string }>("/auth/csrf/")
  if (result.data?.csrfToken) setCsrfToken(result.data.csrfToken)
  return result
}

export async function fetchSession(): Promise<Operator | null> {
  await ensureCsrf()
  const result = await apiRequest<Operator>("/auth/session/")
  if (!result.ok || !result.data?.authenticated || !result.data.is_staff) return null
  return result.data
}

export async function login(username: string, password: string) {
  await ensureCsrf()
  return apiRequest<Operator>("/auth/login/", {
    method: "POST",
    body: JSON.stringify({ username, password }),
    notify: {
      title: "Signed in",
      message: "Admin session started. Edits will be saved to the database.",
    },
  })
}

export async function logout() {
  return apiRequest<{ detail?: string }>("/auth/logout/", {
    method: "POST",
    notify: {
      title: "Signed out",
      message: "The admin session has ended.",
    },
  })
}
