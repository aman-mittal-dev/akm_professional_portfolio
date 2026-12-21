import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { setApiEventHandler } from "../api/client"
import type { NotificationItem } from "../types"

interface NotificationContextValue {
  notifications: NotificationItem[]
  push: (item: Omit<NotificationItem, "id" | "createdAt">) => void
  dismiss: (id: string) => void
  clear: () => void
}

const NotificationContext = createContext<NotificationContextValue | null>(null)

function makeId() {
  return `n-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([])

  const dismiss = useCallback((id: string) => {
    setNotifications((current) => current.filter((item) => item.id !== id))
  }, [])

  const push = useCallback(
    (item: Omit<NotificationItem, "id" | "createdAt">) => {
      const entry: NotificationItem = {
        ...item,
        id: makeId(),
        createdAt: Date.now(),
      }
      setNotifications((current) => [entry, ...current].slice(0, 5))
      window.setTimeout(() => dismiss(entry.id), 5500)
    },
    [dismiss],
  )

  const clear = useCallback(() => setNotifications([]), [])

  useEffect(() => {
    setApiEventHandler((event) => {
      // Avoid noisy success toasts on every GET during page load.
      if (event.method === "GET" && event.ok) return
      push({
        type: event.ok ? "success" : "error",
        title:
          event.title ??
          (event.ok
            ? `${event.method} ${event.status}`
            : `API ${event.status || "error"}`),
        message: event.title ? event.message : `${event.path} — ${event.message}`,
        statusCode: event.status,
      })
    })
    return () => setApiEventHandler(null)
  }, [push])

  const value = useMemo(
    () => ({ notifications, push, dismiss, clear }),
    [notifications, push, dismiss, clear],
  )

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <NotificationStack
        items={notifications}
        onDismiss={dismiss}
      />
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const context = useContext(NotificationContext)
  if (!context) {
    throw new Error("useNotifications must be used inside NotificationProvider")
  }
  return context
}

function NotificationStack({
  items,
  onDismiss,
}: {
  items: NotificationItem[]
  onDismiss: (id: string) => void
}) {
  if (!items.length) return null

  return (
    <div
      aria-live="polite"
      style={{
        position: "fixed",
        right: "1rem",
        bottom: "1rem",
        zIndex: 2000,
        display: "flex",
        flexDirection: "column",
        gap: "0.65rem",
        maxWidth: 380,
        width: "calc(100vw - 2rem)",
      }}
    >
      {items.map((item) => {
        const colors = tone(item.type)
        return (
          <div
            key={item.id}
            style={{
              background: "var(--color-card, #0f172a)",
              border: `1px solid ${colors.border}`,
              borderRadius: 10,
              padding: "0.85rem 1rem",
              boxShadow: "0 12px 40px rgba(0,0,0,0.35)",
              color: "var(--color-foreground, #e2e8f0)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "0.75rem",
                alignItems: "flex-start",
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: "JetBrains Mono, monospace",
                    fontSize: "0.68rem",
                    color: colors.text,
                    marginBottom: "0.25rem",
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                  }}
                >
                  {item.title}
                  {item.statusCode != null ? ` · HTTP ${item.statusCode}` : ""}
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: "0.85rem",
                    lineHeight: 1.45,
                    color: "var(--color-muted-foreground, #94a3b8)",
                  }}
                >
                  {item.message}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onDismiss(item.id)}
                aria-label="Dismiss notification"
                style={{
                  background: "transparent",
                  border: "none",
                  color: "var(--color-muted-foreground, #94a3b8)",
                  cursor: "pointer",
                  fontSize: "1rem",
                  lineHeight: 1,
                }}
              >
                ×
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function tone(type: NotificationItem["type"]) {
  switch (type) {
    case "success":
      return { border: "rgba(34, 197, 94, 0.35)", text: "#4ade80" }
    case "error":
      return { border: "rgba(248, 113, 113, 0.4)", text: "#f87171" }
    case "warning":
      return { border: "rgba(251, 191, 36, 0.4)", text: "#fbbf24" }
    default:
      return { border: "rgba(56, 189, 248, 0.35)", text: "#38bdf8" }
  }
}
