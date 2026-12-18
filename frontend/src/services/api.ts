const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(
    /\/$/,
    "",
  ) ?? ""

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown
}

export class ApiClient {
  constructor(private readonly baseUrl: string) {}

  async request<T,>(path: string, options: ApiRequestOptions = {}): Promise<T> {
    if (!this.baseUrl) {
      throw new Error(
        "VITE_API_BASE_URL is not configured. The app is currently using local mock state.",
      )
    }

    const response = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      body:
        options.body === undefined ? undefined : JSON.stringify(options.body),
    })

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`)
    }

    return response.json() as Promise<T>
  }

  list<T,>(resource: string) {
    return this.request<T[]>(`/${resource}`)
  }

  create<T,>(resource: string, data: unknown) {
    return this.request<T>(`/${resource}`, { method: "POST", body: data })
  }

  update<T,>(resource: string, id: string, data: unknown) {
    return this.request<T>(`/${resource}/${id}`, {
      method: "PATCH",
      body: data,
    })
  }

  remove(resource: string, id: string) {
    return this.request<void>(`/${resource}/${id}`, { method: "DELETE" })
  }

  reorder(resource: string, orderedIds: string[]) {
    return this.request<void>(`/${resource}/reorder`, {
      method: "PATCH",
      body: { orderedIds },
    })
  }
}

export const apiClient = new ApiClient(API_BASE_URL)
