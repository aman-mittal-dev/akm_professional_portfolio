export interface ContentChange {
  action: "created" | "updated" | "deleted"
  label: string
  at: number
}

const STORAGE_KEY = "portfolio-content-event"
const CHANNEL = "portfolio-content"

export function publishContentChange(
  action: ContentChange["action"],
  label: string,
) {
  const payload: ContentChange = { action, label, at: Date.now() }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  } catch {
    // Private mode can block storage. The channel below still notifies this browser.
  }
  try {
    const channel = new BroadcastChannel(CHANNEL)
    channel.postMessage(payload)
    channel.close()
  } catch {
    // BroadcastChannel is unavailable in older browsers.
  }
}

export function subscribeContentChange(handler: (change: ContentChange) => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return
    try {
      handler(JSON.parse(event.newValue) as ContentChange)
    } catch {
      // Ignore malformed storage values.
    }
  }
  window.addEventListener("storage", onStorage)

  let channel: BroadcastChannel | null = null
  try {
    channel = new BroadcastChannel(CHANNEL)
    channel.onmessage = (event: MessageEvent<ContentChange>) => {
      if (event.data?.label) handler(event.data)
    }
  } catch {
    channel = null
  }

  return () => {
    window.removeEventListener("storage", onStorage)
    channel?.close()
  }
}
