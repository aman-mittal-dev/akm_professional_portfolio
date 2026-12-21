import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import {
  createCollectionItem,
  deleteCollectionItem,
  fetchStudioContent,
  reorderCollection,
  saveSingleton,
  updateCollectionItem,
} from "../api/admin"
import { fetchPortfolioContent, fetchRevision } from "../api/portfolio"
import { publishContentChange, subscribeContentChange } from "../contentEvents"
import { mockPortfolioContent } from "../data/mockContent"
import type {
  ApiStatus,
  ContentStatus,
  ManagedContent,
  PortfolioContent,
} from "../types"
import { useNotifications } from "./NotificationContext"

type CollectionKey = "projects" | "experiences" | "skills" | "notes" | "socialLinks"
type SingletonKey = "about" | "resume" | "contact" | "settings"

interface ContentContextValue {
  content: PortfolioContent
  status: ApiStatus
  lastMessage: string
  source: "api" | "mock"
  ready: boolean
  refresh: () => Promise<void>
  refreshStudio: () => Promise<boolean>
  updateItem: (
    collection: CollectionKey,
    id: string,
    data: Record<string, unknown>,
    status?: ContentStatus,
  ) => Promise<boolean>
  addItem: (collection: CollectionKey, item: ManagedContent<never>) => Promise<boolean>
  deleteItem: (collection: CollectionKey, id: string) => Promise<boolean>
  moveItem: (collection: CollectionKey, id: string, direction: -1 | 1) => Promise<boolean>
  updateSingleton: (
    key: SingletonKey,
    data: Record<string, unknown>,
    status?: ContentStatus,
  ) => Promise<boolean>
}

const ContentContext = createContext<ContentContextValue | null>(null)

function itemLabel(data: Record<string, unknown>) {
  return String(data.name ?? data.title ?? data.category ?? data.role ?? data.label ?? "Item")
}

export function ContentProvider({
  children,
  mode = "public",
}: {
  children: ReactNode
  mode?: "public" | "admin"
}) {
  const [content, setContent] = useState<PortfolioContent>(() =>
    structuredClone(mockPortfolioContent),
  )
  const [status, setStatus] = useState<ApiStatus>("idle")
  const [lastMessage, setLastMessage] = useState("")
  const [source, setSource] = useState<"api" | "mock">("mock")
  const [ready, setReady] = useState(mode !== "admin")
  const { push } = useNotifications()
  const revision = useRef<string | null>(null)
  const seenChange = useRef(0)

  const applyPublic = useCallback(
    async (announce?: { title: string; message: string }) => {
      setStatus("loading")
      const result = await fetchPortfolioContent()
      if (result.data) {
        setContent(result.data)
        setSource(result.ok ? "api" : "mock")
        setStatus(result.ok ? "success" : "error")
        setLastMessage(result.message)
        if (announce) {
          push({ type: "info", title: announce.title, message: announce.message })
        }
      } else {
        setSource("mock")
        setStatus("error")
        setLastMessage(result.message)
        push({
          type: "error",
          title: "API unavailable",
          message: result.message,
          statusCode: result.status,
        })
      }
      setReady(true)
    },
    [push],
  )

  const refreshStudio = useCallback(async () => {
    setStatus("loading")
    const result = await fetchStudioContent()
    if (result.data) {
      setContent(result.data)
      setSource("api")
      setStatus(result.ok ? "success" : "error")
      setLastMessage(result.message)
      setReady(true)
      if (!result.ok) {
        push({
          type: "warning",
          title: "Partial studio load",
          message: result.message,
          statusCode: result.status,
        })
      }
      return true
    }
    setStatus("error")
    setLastMessage(result.message)
    setReady(true)
    push({
      type: "error",
      title: "Could not load the studio",
      message: result.message,
      statusCode: result.status,
    })
    return false
  }, [push])

  const refresh = useCallback(async () => {
    if (mode === "admin") {
      await refreshStudio()
      return
    }
    await applyPublic()
  }, [applyPublic, mode, refreshStudio])

  useEffect(() => {
    if (mode === "public") void applyPublic()
  }, [applyPublic, mode])

  useEffect(() => {
    if (mode !== "public") return undefined

    const onChange = (change: { action: string; label: string; at: number }) => {
      if (change.at <= seenChange.current) return
      seenChange.current = change.at
      const verb =
        change.action === "created"
          ? "created"
          : change.action === "deleted"
            ? "deleted"
            : "updated"
      void applyPublic({
        title: "Portfolio updated",
        message: `${change.label} was ${verb}. The public page is showing the latest published content.`,
      })
    }

    const stop = subscribeContentChange(onChange)
    const timer = window.setInterval(() => {
      void fetchRevision().then((result) => {
        const next = result.data?.revision
        if (!result.ok || !next) return
        if (revision.current === null) {
          revision.current = next
          return
        }
        if (revision.current !== next) {
          revision.current = next
          void applyPublic({
            title: "Portfolio updated",
            message: "Published content changed. The page is showing the latest version.",
          })
        }
      })
    }, 15000)

    return () => {
      stop()
      window.clearInterval(timer)
    }
  }, [applyPublic, mode])

  const announce = (action: "created" | "updated" | "deleted", label: string) => {
    publishContentChange(action, label)
  }

  const value = useMemo<ContentContextValue>(
    () => ({
      content,
      status,
      lastMessage,
      source,
      ready,
      refresh,
      refreshStudio,
      async updateItem(collection, id, data, nextStatus) {
        const list = content[collection] as unknown as ManagedContent<Record<string, unknown>>[]
        const current = list.find((item) => item.id === id)
        const statusValue = nextStatus ?? current?.status ?? "draft"
        const result = await updateCollectionItem(
          collection,
          id,
          data,
          statusValue,
          current?.order ?? 0,
        )
        if (!result.ok) return false
        announce("updated", itemLabel(data))
        await refreshStudio()
        return true
      },
      async addItem(collection, item) {
        const result = await createCollectionItem(
          collection,
          item as ManagedContent<Record<string, unknown>>,
        )
        if (!result.ok) return false
        const data = (item as ManagedContent<Record<string, unknown>>).data
        announce("created", itemLabel(data))
        await refreshStudio()
        return true
      },
      async deleteItem(collection, id) {
        const list = content[collection] as unknown as ManagedContent<Record<string, unknown>>[]
        const current = list.find((item) => item.id === id)
        const label = current ? itemLabel(current.data) : "Item"
        const result = await deleteCollectionItem(collection, id, label)
        if (!result.ok) return false
        announce("deleted", label)
        await refreshStudio()
        return true
      },
      async moveItem(collection, id, direction) {
        const list = [...(content[collection] as ManagedContent<unknown>[])]
        const index = list.findIndex((item) => item.id === id)
        const target = index + direction
        if (index < 0 || target < 0 || target >= list.length) return false
        ;[list[index], list[target]] = [list[target], list[index]]
        const result = await reorderCollection(
          collection,
          list.map((item) => item.id),
        )
        if (!result.ok) return false
        announce("updated", "Display order")
        await refreshStudio()
        return true
      },
      async updateSingleton(key, data, nextStatus) {
        const statusValue = nextStatus ?? content[key].status
        const result = await saveSingleton(key, data, statusValue)
        if (!result.ok) return false
        const label =
          key === "about"
            ? "About"
            : key === "contact"
              ? "Contact details"
              : key === "resume"
                ? "Resume"
                : "Site settings"
        announce("updated", label)
        await refreshStudio()
        return true
      },
    }),
    [content, lastMessage, ready, refresh, refreshStudio, source, status],
  )

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
}

export function useContent() {
  const context = useContext(ContentContext)
  if (!context) throw new Error("useContent must be used inside ContentProvider")
  return context
}
