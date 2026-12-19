import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { fetchPortfolioContent } from "../api/portfolio"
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
  refresh: () => Promise<void>
  updateItem: (
    collection: CollectionKey,
    id: string,
    data: Record<string, unknown>,
    status?: ContentStatus,
  ) => void
  addItem: (collection: CollectionKey, item: ManagedContent<never>) => void
  deleteItem: (collection: CollectionKey, id: string) => void
  moveItem: (collection: CollectionKey, id: string, direction: -1 | 1) => void
  updateSingleton: (
    key: SingletonKey,
    data: Record<string, unknown>,
    status?: ContentStatus,
  ) => void
}

const ContentContext = createContext<ContentContextValue | null>(null)

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<PortfolioContent>(() =>
    structuredClone(mockPortfolioContent),
  )
  const [status, setStatus] = useState<ApiStatus>("idle")
  const [lastMessage, setLastMessage] = useState("")
  const [source, setSource] = useState<"api" | "mock">("mock")
  const { push } = useNotifications()

  const refresh = useCallback(async () => {
    setStatus("loading")
    const result = await fetchPortfolioContent()
    if (result.data) {
      setContent(result.data)
      setSource(result.ok ? "api" : "mock")
      setStatus(result.ok ? "success" : "error")
      setLastMessage(result.message)
      push({
        type: result.ok ? "success" : "warning",
        title: result.ok ? "Content loaded" : "Using local fallback",
        message: result.message,
        statusCode: result.status,
      })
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
  }, [push])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const value = useMemo<ContentContextValue>(
    () => ({
      content,
      status,
      lastMessage,
      source,
      refresh,
      updateItem(collection, id, data, nextStatus) {
        setContent((current) => {
          const list = current[
            collection
          ] as unknown as ManagedContent<Record<string, unknown>>[]
          return {
            ...current,
            [collection]: list.map((item) =>
              item.id === id
                ? {
                    ...item,
                    status: nextStatus ?? item.status,
                    updatedAt: new Date().toISOString(),
                    data: { ...item.data, ...data },
                  }
                : item,
            ),
          } as PortfolioContent
        })
      },
      addItem(collection, item) {
        setContent(
          (current) =>
            ({
              ...current,
              [collection]: [
                ...(current[collection] as ManagedContent<unknown>[]),
                item,
              ],
            }) as PortfolioContent,
        )
      },
      deleteItem(collection, id) {
        setContent(
          (current) =>
            ({
              ...current,
              [collection]: (current[collection] as ManagedContent<unknown>[])
                .filter((item) => item.id !== id)
                .map((item, order) => ({ ...item, order })),
            }) as PortfolioContent,
        )
      },
      moveItem(collection, id, direction) {
        setContent((current) => {
          const list = [...(current[collection] as ManagedContent<unknown>[])]
          const index = list.findIndex((item) => item.id === id)
          const target = index + direction
          if (index < 0 || target < 0 || target >= list.length) return current
          ;[list[index], list[target]] = [list[target], list[index]]
          return {
            ...current,
            [collection]: list.map((item, order) => ({ ...item, order })),
          } as PortfolioContent
        })
      },
      updateSingleton(key, data, nextStatus) {
        setContent(
          (current) =>
            ({
              ...current,
              [key]: {
                ...current[key],
                status: nextStatus ?? current[key].status,
                updatedAt: new Date().toISOString(),
                data: { ...current[key].data, ...data },
              },
            }) as PortfolioContent,
        )
      },
    }),
    [content, status, lastMessage, source, refresh],
  )

  return (
    <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
  )
}

export function useContent() {
  const context = useContext(ContentContext)
  if (!context)
    throw new Error("useContent must be used inside ContentProvider")
  return context
}
