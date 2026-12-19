import { useMemo, useState, type FormEvent } from "react"
import { useContent } from "../context/ContentContext"
import type {
  ContentStatus,
  EngineeringNote,
  ExperienceEntry,
  ManagedContent,
  Project,
  SkillGroupContent,
  SocialLink,
} from "../types"
import Icon, { type IconName } from "./Icon"

type ViewKey = "overview" | "projects" | "skills" | "experiences" | "notes" | "about" | "resume" | "socialLinks" | "contact" | "media" | "settings"
type CollectionKey = "projects" | "skills" | "experiences" | "notes" | "socialLinks"

interface FieldDefinition {
  key: string
  label: string
  type?: "text" | "textarea" | "select" | "list"
  options?: { label: string; value: string }[]
  required?: boolean
  hint?: string
}

const navigation: {
  key: ViewKey
  label: string
  icon: IconName
  group?: string
}[] = [
  { key: "overview", label: "Overview", icon: "dashboard" },
  { key: "projects", label: "Projects", icon: "projects", group: "Content" },
  { key: "skills", label: "Skills", icon: "skills" },
  { key: "experiences", label: "Experience", icon: "experience" },
  { key: "notes", label: "Engineering notes", icon: "notes" },
  { key: "about", label: "About", icon: "about" },
  { key: "resume", label: "Resume", icon: "resume" },
  { key: "socialLinks", label: "Social links", icon: "links" },
  { key: "contact", label: "Contact info", icon: "about" },
  { key: "media", label: "Media library", icon: "file" },
  {
    key: "settings",
    label: "Site settings",
    icon: "settings",
    group: "Configuration",
  },
]

const collectionMeta: Record<CollectionKey, {
  title: string
  description: string
  singular: string
  icon: IconName
}> = {
  projects: {
    title: "Projects",
    description: "Manage portfolio case studies, visibility, and publishing.",
    singular: "project",
    icon: "projects",
  },
  skills: {
    title: "Skills",
    description: "Organize technical capabilities into reusable groups.",
    singular: "skill group",
    icon: "skills",
  },
  experiences: {
    title: "Professional experience",
    description: "Maintain roles, responsibilities, and highlights.",
    singular: "experience",
    icon: "experience",
  },
  notes: {
    title: "Research & engineering notes",
    description: "Draft and publish technical writing summaries.",
    singular: "note",
    icon: "notes",
  },
  socialLinks: {
    title: "Social links",
    description: "Control the professional links shown across the portfolio.",
    singular: "social link",
    icon: "links",
  },
}

const fields: Record<CollectionKey, FieldDefinition[]> = {
  projects: [
    { key: "name", label: "Project name", required: true },
    {
      key: "shortDescription",
      label: "Short description",
      type: "textarea",
      required: true,
    },
    { key: "role", label: "Role", required: true },
    { key: "duration", label: "Duration" },
    {
      key: "type",
      label: "Classification",
      type: "select",
      options: [
        { label: "Personal project", value: "personal" },
        { label: "Professional experience", value: "professional" },
        { label: "Client project", value: "client" },
      ],
    },
    {
      key: "visibility",
      label: "Visibility",
      type: "select",
      options: [
        { label: "Public", value: "public" },
        {
          label: "Professional — confidential",
          value: "professional-confidential",
        },
        { label: "Anonymous client", value: "anonymous-client" },
      ],
    },
    {
      key: "category",
      label: "Categories",
      type: "list",
      hint: "Comma-separated",
    },
    { key: "tags", label: "Tags", type: "list", hint: "Comma-separated" },
  ],
  skills: [
    { key: "category", label: "Group name", required: true },
    {
      key: "skillNames",
      label: "Skills",
      type: "list",
      hint: "Comma-separated skill names",
    },
  ],
  experiences: [
    { key: "role", label: "Role", required: true },
    { key: "company", label: "Company", required: true },
    { key: "duration", label: "Duration", required: true },
    {
      key: "type",
      label: "Engagement",
      type: "select",
      options: [
        { label: "Full-time", value: "fulltime" },
        { label: "Freelance", value: "freelance" },
        { label: "Contract", value: "contract" },
      ],
    },
    { key: "technologies", label: "Technologies", type: "list" },
    {
      key: "responsibilities",
      label: "Responsibilities",
      type: "textarea",
      hint: "One item per line",
    },
  ],
  notes: [
    { key: "title", label: "Title", required: true },
    { key: "summary", label: "Summary", type: "textarea", required: true },
    { key: "category", label: "Category", required: true },
    { key: "technologies", label: "Technologies", type: "list" },
    { key: "date", label: "Publication date", hint: "YYYY-MM" },
    { key: "readTime", label: "Read time" },
  ],
  socialLinks: [
    { key: "label", label: "Platform", required: true },
    { key: "value", label: "Display value", required: true },
    { key: "url", label: "URL", required: true },
  ],
}

function createDefaults(
  collection: CollectionKey,
  id: string,
): Record<string, unknown> {
  if (collection === "projects")
    return {
      id,
      name: "",
      type: "personal",
      visibility: "public",
      category: [],
      role: "Backend Developer",
      duration: "",
      status: "in-progress",
      shortDescription: "",
      overview: "",
      problem: "",
      contributions: [],
      technologies: [],
      architecture: [],
      tags: [],
    } satisfies Project
  if (collection === "skills")
    return { id, category: "", skills: [] } satisfies SkillGroupContent
  if (collection === "experiences")
    return {
      id,
      role: "",
      company: "",
      duration: "",
      type: "fulltime",
      technologies: [],
      responsibilities: [],
      highlights: [],
    } satisfies ExperienceEntry
  if (collection === "notes")
    return {
      id,
      title: "",
      category: "Backend",
      summary: "",
      technologies: [],
      date: "2025-02",
      readTime: "5 min",
    } satisfies EngineeringNote
  return { id, label: "", value: "", url: "https://" } satisfies SocialLink
}

function getTitle(collection: CollectionKey, data: Record<string, unknown>) {
  return String(
    data.name ??
      data.title ??
      data.category ??
      data.role ??
      data.label ??
      "Untitled",
  )
}

function getSubtitle(collection: CollectionKey, data: Record<string, unknown>) {
  if (collection === "projects") return String(data.shortDescription ?? "")
  if (collection === "skills")
    return `${(data.skills as unknown[] | undefined)?.length ?? 0} skills`
  if (collection === "experiences")
    return `${data.company ?? ""} · ${data.duration ?? ""}`
  if (collection === "notes") return String(data.category ?? "")
  return String(data.value ?? "")
}

export default function AdminApp() {
  const [entered, setEntered] = useState(false)
  if (!entered) return <AdminLogin onEnter={() => setEntered(true)} />
  return <AdminShell onExit={() => setEntered(false)} />
}

function AdminLogin({ onEnter }: { onEnter: () => void }) {
  const [email, setEmail] = useState("admin@portfolio.local")
  const [password, setPassword] = useState("prototype")

  const submit = (event: FormEvent) => {
    event.preventDefault()
    onEnter()
  }

  return (
    <main className="admin-login">
      <div className="admin-login-glow" />
      <section className="admin-login-card">
        <a className="admin-brand" href="/">
          <span className="admin-brand-mark">AM</span>
          <span>
            <strong>Portfolio</strong>
            <small>Content studio</small>
          </span>
        </a>
        <div className="admin-login-heading">
          <span className="admin-kicker">Private workspace</span>
          <h1>Welcome back</h1>
          <p>
            Manage the content and presentation of your developer portfolio.
          </p>
        </div>
        <div className="prototype-notice">
          <Icon name="clock" size={17} />
          <p>
            <strong>Frontend prototype</strong>
            <span>
              This screen does not authenticate. Changes are temporary and reset
              on refresh.
            </span>
          </p>
        </div>
        <form onSubmit={submit} className="admin-form-stack">
          <FormControl label="Email address">
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              type="email"
            />
          </FormControl>
          <FormControl label="Password">
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
            />
          </FormControl>
          <button className="admin-primary wide" type="submit">
            Enter prototype <Icon name="external" size={16} />
          </button>
        </form>
        <a className="back-to-site" href="/">
          View public portfolio
        </a>
      </section>
    </main>
  )
}

function AdminShell({ onExit }: { onExit: () => void }) {
  const [view, setView] = useState<ViewKey>("overview")
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const currentLabel =
    navigation.find((item) => item.key === view)?.label ?? "Overview"

  const navigate = (next: ViewKey) => {
    setView(next)
    setSidebarOpen(false)
  }

  return (
    <div className="admin-app">
      <aside className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="admin-sidebar-head">
          <a className="admin-brand" href="/">
            <span className="admin-brand-mark">AM</span>
            <span>
              <strong>Portfolio</strong>
              <small>Content studio</small>
            </span>
          </a>
          <button
            className="icon-button mobile-only"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <Icon name="close" />
          </button>
        </div>
        <nav className="admin-navigation">
          {navigation.map((item, index) => (
            <div key={item.key}>
              {(item.group || index === 0) && (
                <span className="admin-nav-group">
                  {item.group ?? "Workspace"}
                </span>
              )}
              <button
                className={view === item.key ? "active" : ""}
                onClick={() => navigate(item.key)}
              >
                <Icon name={item.icon} size={17} />
                <span>{item.label}</span>
              </button>
            </div>
          ))}
        </nav>
        <div className="admin-sidebar-foot">
          <div className="admin-profile">
            <span>AM</span>
            <p>
              <strong>Aman Kumar Mittal</strong>
              <small>Site administrator</small>
            </p>
          </div>
          <button
            className="icon-button"
            onClick={onExit}
            title="Exit prototype"
          >
            <Icon name="logout" />
          </button>
        </div>
      </aside>
      {sidebarOpen && (
        <button
          className="sidebar-scrim"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
        />
      )}
      <div className="admin-main">
        <header className="admin-topbar">
          <div className="topbar-title">
            <button
              className="icon-button mobile-only"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Icon name="menu" />
            </button>
            <div>
              <span>Content studio</span>
              <strong>{currentLabel}</strong>
            </div>
          </div>
          <div className="topbar-actions">
            <span className="local-pill">
              <span /> Local mock state
            </span>
            <a className="admin-secondary" href="/" target="_blank">
              View site <Icon name="external" size={15} />
            </a>
          </div>
        </header>
        <div className="admin-content">
          {view === "overview" && <Overview onNavigate={navigate} />}
          {([
            "projects",
            "skills",
            "experiences",
            "notes",
            "socialLinks",
          ] as ViewKey[]).includes(view) && (
            <CollectionManager collection={view as CollectionKey} />
          )}
          {view === "about" && <SingletonEditor type="about" />}
          {view === "resume" && <SingletonEditor type="resume" />}
          {view === "contact" && <SingletonEditor type="contact" />}
          {view === "media" && <MediaManager />}
          {view === "settings" && <SingletonEditor type="settings" />}
        </div>
      </div>
    </div>
  )
}

function Overview({ onNavigate }: { onNavigate: (view: ViewKey) => void }) {
  const { content } = useContent()
  const all = [
    ...content.projects,
    ...content.skills,
    ...content.experiences,
    ...content.notes,
    ...content.socialLinks,
  ]
  const stats = [
    {
      label: "Published items",
      value: all.filter((item) => item.status === "published").length,
      detail: "Visible on portfolio",
      icon: "check" as IconName,
    },
    {
      label: "Drafts",
      value: all.filter((item) => item.status === "draft").length,
      detail: "Waiting for review",
      icon: "file" as IconName,
    },
    {
      label: "Projects",
      value: content.projects.length,
      detail: "Across all categories",
      icon: "projects" as IconName,
    },
    {
      label: "Engineering notes",
      value: content.notes.length,
      detail: "Technical articles",
      icon: "notes" as IconName,
    },
  ]
  const recent = [...content.projects, ...content.notes, ...content.experiences]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 5)

  return (
    <>
      <PageHeading
        eyebrow="Workspace overview"
        title="Good morning, Alex."
        description="Here’s a clear view of your portfolio content and publishing workflow."
      />
      <div className="stat-grid">
        {stats.map((stat) => (
          <article className="stat-card" key={stat.label}>
            <span className="stat-icon">
              <Icon name={stat.icon} />
            </span>
            <p>{stat.label}</p>
            <strong>{stat.value}</strong>
            <small>{stat.detail}</small>
          </article>
        ))}
      </div>
      <div className="overview-grid">
        <section className="admin-panel">
          <PanelHeading
            title="Recently updated"
            detail="Latest changes in this local session"
          />
          <div className="recent-list">
            {recent.map((item) => {
              const data = item.data as unknown as Record<string, unknown>
              const title = String(
                data.name ?? data.title ?? data.role ?? "Content item",
              )
              return (
                <div className="recent-row" key={item.id}>
                  <span className="recent-icon">
                    <Icon
                      name={
                        data.name
                          ? "projects"
                          : data.role
                            ? "experience"
                            : "notes"
                      }
                      size={16}
                    />
                  </span>
                  <p>
                    <strong>{title}</strong>
                    <small>Edited in mock content</small>
                  </p>
                  <StatusBadge status={item.status} />
                </div>
              )
            })}
          </div>
        </section>
        <section className="admin-panel">
          <PanelHeading
            title="Quick actions"
            detail="Jump into common content tasks"
          />
          <div className="quick-actions">
            <button onClick={() => onNavigate("projects")}>
              <span>
                <Icon name="plus" />
              </span>
              <p>
                <strong>Add a project</strong>
                <small>Create a new case study</small>
              </p>
              <Icon name="external" size={15} />
            </button>
            <button onClick={() => onNavigate("notes")}>
              <span>
                <Icon name="edit" />
              </span>
              <p>
                <strong>Write a note</strong>
                <small>Start a technical draft</small>
              </p>
              <Icon name="external" size={15} />
            </button>
            <button onClick={() => onNavigate("settings")}>
              <span>
                <Icon name="settings" />
              </span>
              <p>
                <strong>Site settings</strong>
                <small>Update identity and SEO</small>
              </p>
              <Icon name="external" size={15} />
            </button>
          </div>
        </section>
      </div>
      <section className="admin-panel prototype-panel">
        <div>
          <span className="panel-accent">API-connected architecture</span>
          <h3>Ready for your custom backend</h3>
          <p>
            The UI currently reads from API-backed public content plus temporary studio
            state. The service layer is configured through{" "}
            <code>VITE_API_BASE_URL</code> for future integration.
          </p>
        </div>
        <span className="api-route">/api/v1/content</span>
      </section>
    </>
  )
}

function CollectionManager({ collection }: { collection: CollectionKey }) {
  const { content, addItem, updateItem, deleteItem, moveItem } = useContent()
  const list = content[
    collection
  ] as unknown as ManagedContent<Record<string, unknown>>[]
  const meta = collectionMeta[collection]
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<"all" | ContentStatus>("all")
  const [editing, setEditing] =
    useState<ManagedContent<Record<string, unknown>> | "new" | null>(null)
  const [preview, setPreview] =
    useState<ManagedContent<Record<string, unknown>> | null>(null)
  const [deleting, setDeleting] =
    useState<ManagedContent<Record<string, unknown>> | null>(null)
  const filtered = useMemo(
    () =>
      list.filter((item) => {
        const matchesStatus = filter === "all" || item.status === filter
        const haystack = JSON.stringify(item.data).toLowerCase()
        return matchesStatus && haystack.includes(search.toLowerCase())
      }),
    [list, filter, search],
  )

  const save = (data: Record<string, unknown>, status: ContentStatus) => {
    if (editing === "new") {
      const id = `${collection}-${Date.now()}`
      const base = createDefaults(collection, id)
      addItem(collection, {
        id,
        status,
        order: list.length,
        updatedAt: new Date().toISOString(),
        data: { ...base, ...data },
      } as ManagedContent<never>)
    } else if (editing) {
      updateItem(collection, editing.id, data, status)
    }
    setEditing(null)
  }

  return (
    <>
      <div className="page-heading-row">
        <PageHeading
          eyebrow="Content management"
          title={meta.title}
          description={meta.description}
        />
        <button className="admin-primary" onClick={() => setEditing("new")}>
          <Icon name="plus" size={16} /> Add {meta.singular}
        </button>
      </div>
      <div className="table-tools">
        <label className="admin-search">
          <Icon name="search" size={16} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={`Search ${meta.title.toLowerCase()}...`}
          />
        </label>
        <div className="status-filters">
          {(["all", "published", "draft", "unpublished"] as const).map(
            (status) => (
              <button
                key={status}
                className={filter === status ? "active" : ""}
                onClick={() => setFilter(status)}
              >
                {status[0].toUpperCase() + status.slice(1)}
              </button>
            ),
          )}
        </div>
      </div>
      <section className="admin-panel content-table-wrap">
        <div className="content-table">
          <div className="table-row table-head">
            <span>Content</span>
            <span>Status</span>
            <span>Updated</span>
            <span>Order</span>
            <span>Actions</span>
          </div>
          {filtered.map((item, index) => (
            <div className="table-row" key={item.id}>
              <div className="table-identity">
                <span className="table-icon">
                  <Icon name={meta.icon} size={17} />
                </span>
                <p>
                  <strong>{getTitle(collection, item.data)}</strong>
                  <small>{getSubtitle(collection, item.data)}</small>
                </p>
              </div>
              <StatusBadge status={item.status} />
              <span className="table-date">
                {new Date(item.updatedAt).toLocaleDateString("en", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
              <div className="reorder-actions">
                <button
                  disabled={index === 0}
                  onClick={() => moveItem(collection, item.id, -1)}
                  aria-label="Move up"
                >
                  <Icon name="arrowUp" size={15} />
                </button>
                <button
                  disabled={index === filtered.length - 1}
                  onClick={() => moveItem(collection, item.id, 1)}
                  aria-label="Move down"
                >
                  <Icon name="arrowDown" size={15} />
                </button>
              </div>
              <div className="row-actions">
                <button onClick={() => setPreview(item)} title="Preview">
                  <Icon name="eye" size={16} />
                </button>
                <button onClick={() => setEditing(item)} title="Edit">
                  <Icon name="edit" size={16} />
                </button>
                <button
                  className="danger"
                  onClick={() => setDeleting(item)}
                  title="Delete"
                >
                  <Icon name="trash" size={16} />
                </button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="empty-state">
              <Icon name="search" />
              <strong>No content found</strong>
              <p>Try another search or status filter.</p>
            </div>
          )}
        </div>
      </section>
      {editing && (
        <ContentEditor
          collection={collection}
          item={editing}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      )}
      {preview && (
        <PreviewDrawer
          collection={collection}
          item={preview}
          onClose={() => setPreview(null)}
          onEdit={() => {
            setEditing(preview)
            setPreview(null)
          }}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title={`Delete “${getTitle(collection, deleting.data)}”?`}
          description="This removes the item from temporary local state. Refreshing the browser restores the original mock data."
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            deleteItem(collection, deleting.id)
            setDeleting(null)
          }}
        />
      )}
    </>
  )
}

function ContentEditor({
  collection,
  item,
  onClose,
  onSave,
}: {
  collection: CollectionKey
  item: ManagedContent<Record<string, unknown>> | "new"
  onClose: () => void
  onSave: (data: Record<string, unknown>, status: ContentStatus) => void
}) {
  const initial =
    item === "new" ? createDefaults(collection, "preview") : item.data
  const initialStatus = item === "new" ? "draft" : item.status
  const [form, setForm] = useState<Record<string, unknown>>(() => {
    const value = { ...initial }
    if (collection === "skills")
      value.skillNames = (initial.skills as { name: string }[] ?? []).map(
        (skill) => skill.name,
      )
    return value
  })
  const [status, setStatus] = useState<ContentStatus>(initialStatus)

  const setValue = (field: FieldDefinition, raw: string) => {
    let value: unknown = raw
    if (field.type === "list")
      value = raw
        .split(",")
        .map((entry) => entry.trim())
        .filter(Boolean)
    if (field.key === "responsibilities")
      value = raw
        .split("\n")
        .map((entry) => entry.trim())
        .filter(Boolean)
    setForm((current) => ({ ...current, [field.key]: value }))
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const output = { ...form }
    if (collection === "skills") {
      output.skills = (output.skillNames as string[] ?? []).map((name) => ({
        name,
        detail: "Practical project experience",
      }))
      delete output.skillNames
    }
    onSave(output, status)
  }

  return (
    <div className="admin-modal-layer">
      <button
        className="modal-scrim"
        onClick={onClose}
        aria-label="Close editor"
      />
      <form className="editor-modal" onSubmit={submit}>
        <div className="editor-head">
          <div>
            <span className="admin-kicker">
              {item === "new" ? "New content" : "Edit content"}
            </span>
            <h2>
              {item === "new"
                ? `Add ${collectionMeta[collection].singular}`
                : getTitle(collection, item.data)}
            </h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        <div className="editor-body">
          <div className="prototype-inline">
            <Icon name="clock" size={16} />
            <span>
              Changes are held in local memory only and will reset when this
              page refreshes.
            </span>
          </div>
          <div className="editor-fields">
            {fields[collection].map((field) => (
              <FormControl
                key={field.key}
                label={field.label}
                hint={field.hint}
              >
                {field.type === "textarea" ? (
                  <textarea
                    value={
                      Array.isArray(form[field.key])
                        ? (form[field.key] as string[]).join("\n")
                        : String(form[field.key] ?? "")
                    }
                    onChange={(event) => setValue(field, event.target.value)}
                    required={field.required}
                    rows={4}
                  />
                ) : field.type === "select" ? (
                  <select
                    value={String(form[field.key] ?? "")}
                    onChange={(event) => setValue(field, event.target.value)}
                  >
                    {field.options?.map((option) => (
                      <option value={option.value} key={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    value={
                      Array.isArray(form[field.key])
                        ? (form[field.key] as string[]).join(", ")
                        : String(form[field.key] ?? "")
                    }
                    onChange={(event) => setValue(field, event.target.value)}
                    required={field.required}
                  />
                )}
              </FormControl>
            ))}
            <FormControl label="Publishing status">
              <select
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as ContentStatus)
                }
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="unpublished">Unpublished</option>
              </select>
            </FormControl>
          </div>
        </div>
        <div className="editor-foot">
          <button type="button" className="admin-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="admin-primary">
            {status === "published" ? "Publish changes" : "Save as draft"}{" "}
            <Icon name="check" size={16} />
          </button>
        </div>
      </form>
    </div>
  )
}

function PreviewDrawer({
  collection,
  item,
  onClose,
  onEdit,
}: {
  collection: CollectionKey
  item: ManagedContent<Record<string, unknown>>
  onClose: () => void
  onEdit: () => void
}) {
  return (
    <div className="admin-modal-layer">
      <button
        className="modal-scrim"
        onClick={onClose}
        aria-label="Close preview"
      />
      <aside className="preview-drawer">
        <div className="editor-head">
          <div>
            <span className="admin-kicker">Content preview</span>
            <h2>Review before publishing</h2>
          </div>
          <button className="icon-button" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        <div className="preview-canvas">
          <div className="preview-browser">
            <span />
            <span />
            <span />
            <small>public portfolio preview</small>
          </div>
          <article className="portfolio-preview">
            <span className="section-label">
              {collectionMeta[collection].singular}
            </span>
            <h3>{getTitle(collection, item.data)}</h3>
            <p>
              {getSubtitle(collection, item.data) ||
                "This content will appear in the relevant public portfolio section."}
            </p>
            <div className="preview-meta">
              <StatusBadge status={item.status} />
              <span>Position {item.order + 1}</span>
            </div>
          </article>
          <div className="preview-data">
            <span>Structured content</span>
            <pre>{JSON.stringify(item.data, null, 2)}</pre>
          </div>
        </div>
        <div className="editor-foot">
          <button className="admin-secondary" onClick={onClose}>
            Close
          </button>
          <button className="admin-primary" onClick={onEdit}>
            <Icon name="edit" size={15} /> Edit content
          </button>
        </div>
      </aside>
    </div>
  )
}

function SingletonEditor({
  type,
}: {
  type: "about" | "resume" | "contact" | "settings"
}) {
  const { content, updateSingleton } = useContent()
  const item = content[type]
  const [form, setForm] = useState<Record<string, unknown>>(() => ({
    ...item.data,
  }))
  const [saved, setSaved] = useState(false)
  const definitions: Record<typeof type, FieldDefinition[]> = {
    about: [
      { key: "eyebrow", label: "Section label" },
      { key: "heading", label: "Heading", required: true },
      { key: "whoIAm", label: "Who I am", type: "textarea" },
      { key: "howIWork", label: "How I work", type: "textarea" },
      {
        key: "interests",
        label: "Interests",
        type: "list",
        hint: "Comma-separated",
      },
    ],
    resume: [
      { key: "title", label: "Resume title" },
      { key: "fileName", label: "File name" },
      { key: "url", label: "Public file path" },
      { key: "summary", label: "Summary", type: "textarea" },
    ],
    contact: [
      { key: "heading", label: "Section heading" },
      { key: "intro", label: "Introduction", type: "textarea" },
      { key: "availabilityLabel", label: "Availability label" },
      {
        key: "availabilityText",
        label: "Availability detail",
        type: "textarea",
      },
      { key: "email", label: "Contact email" },
    ],
    settings: [
      { key: "siteName", label: "Display name" },
      { key: "role", label: "Professional title" },
      { key: "heroEyebrow", label: "Hero eyebrow" },
      { key: "heroHeading", label: "Hero heading" },
      { key: "heroAccent", label: "Hero accent line" },
      { key: "heroSummary", label: "Hero summary", type: "textarea" },
      { key: "heroDetail", label: "Hero supporting text", type: "textarea" },
      { key: "coreStack", label: "Core stack", type: "list" },
      { key: "footerBlurb", label: "Footer description", type: "textarea" },
      { key: "seoTitle", label: "SEO title" },
      { key: "seoDescription", label: "SEO description", type: "textarea" },
      { key: "accentColor", label: "Accent color" },
    ],
  }
  const labels = {
    about: [
      "About & introduction",
      "Shape your profile narrative and areas of focus.",
    ],
    resume: [
      "Resume",
      "Manage the resume metadata and downloadable file reference.",
    ],
    contact: [
      "Contact information",
      "Manage your public email, availability, and contact section copy.",
    ],
    settings: [
      "Site settings",
      "Control portfolio identity, hero content, theme, and SEO metadata.",
    ],
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    updateSingleton(type, form, "published")
    setSaved(true)
    window.setTimeout(() => setSaved(false), 1800)
  }

  return (
    <>
      <PageHeading
        eyebrow="Portfolio configuration"
        title={labels[type][0]}
        description={labels[type][1]}
      />
      <form className="admin-panel singleton-editor" onSubmit={submit}>
        <PanelHeading
          title="Published content"
          detail="Updates are reflected in the public preview during this session"
        />
        {type === "resume" && (
          <div className="file-drop">
            <span>
              <Icon name="resume" />
            </span>
            <p>
              <strong>{String(form.fileName ?? "")}</strong>
              <small>
                Frontend file reference · Replace when backend media storage is
                connected
              </small>
            </p>
            <button type="button" className="admin-secondary">
              Choose file
            </button>
          </div>
        )}
        <div className="singleton-grid">
          {definitions[type].map((field) => (
            <FormControl key={field.key} label={field.label} hint={field.hint}>
              {field.type === "textarea" ? (
                <textarea
                  rows={4}
                  value={String(form[field.key] ?? "")}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      [field.key]: event.target.value,
                    }))
                  }
                />
              ) : (
                <input
                  value={
                    Array.isArray(form[field.key])
                      ? (form[field.key] as string[]).join(", ")
                      : String(form[field.key] ?? "")
                  }
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      [field.key]:
                        field.type === "list"
                          ? event.target.value
                              .split(",")
                              .map((value) => value.trim())
                              .filter(Boolean)
                          : event.target.value,
                    }))
                  }
                />
              )}
            </FormControl>
          ))}
        </div>
        <div className="singleton-actions">
          <span>
            {saved ? (
              <>
                <Icon name="check" size={15} /> Updated in local state
              </>
            ) : (
              "Changes are temporary until a backend is connected."
            )}
          </span>
          <button className="admin-primary" type="submit">
            Publish changes <Icon name="check" size={16} />
          </button>
        </div>
      </form>
    </>
  )
}

function MediaManager() {
  const [files, setFiles] = useState([
    {
      id: "profile",
      name: "profile-photo.jpg",
      type: "Image",
      size: "420 KB",
      path: "/profile-photo.jpg",
    },
    {
      id: "resume",
      name: "alex-morgan-backend-resume.pdf",
      type: "Document",
      size: "186 KB",
      path: "/resume.pdf",
    },
  ])
  const [deleting, setDeleting] = useState<string | null>(null)
  return (
    <>
      <div className="page-heading-row">
        <PageHeading
          eyebrow="Asset management"
          title="Media library"
          description="Review local image and document references used by the portfolio."
        />
        <label className="admin-primary media-upload">
          <Icon name="plus" size={16} /> Add local asset
          <input
            type="file"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (!file) return
              setFiles((current) => [
                ...current,
                {
                  id: `${Date.now()}`,
                  name: file.name,
                  type: file.type.startsWith("image/") ? "Image" : "Document",
                  size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
                  path: URL.createObjectURL(file),
                },
              ])
              event.target.value = ""
            }}
          />
        </label>
      </div>
      <div className="prototype-inline">
        <Icon name="clock" size={16} />
        <span>
          Selected files use temporary browser object URLs. They are not
          uploaded or persisted.
        </span>
      </div>
      <section className="media-grid">
        {files.map((file) => (
          <article className="media-card" key={file.id}>
            <div className="media-preview">
              {file.type === "Image" ? (
                <img
                  src={file.path}
                  alt=""
                  onError={(event) => {
                    event.currentTarget.style.display = "none"
                  }}
                />
              ) : (
                <Icon name="resume" size={30} />
              )}
            </div>
            <div className="media-info">
              <p>
                <strong>{file.name}</strong>
                <small>
                  {file.type} · {file.size}
                </small>
              </p>
              <div>
                <a href={file.path} target="_blank" title="View">
                  <Icon name="eye" size={15} />
                </a>
                <button onClick={() => setDeleting(file.id)} title="Delete">
                  <Icon name="trash" size={15} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>
      {deleting && (
        <ConfirmDialog
          title="Remove this local asset?"
          description="This only removes the reference from temporary UI state."
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            setFiles((current) =>
              current.filter((file) => file.id !== deleting),
            )
            setDeleting(null)
          }}
        />
      )}
    </>
  )
}

function PageHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description: string
}) {
  return (
    <div className="admin-page-heading">
      <span className="admin-kicker">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  )
}

function PanelHeading({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="panel-heading">
      <div>
        <h3>{title}</h3>
        <p>{detail}</p>
      </div>
    </div>
  )
}

function FormControl({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <label className="admin-control">
      <span>
        {label}
        {hint && <small>{hint}</small>}
      </span>
      {children}
    </label>
  )
}

function StatusBadge({ status }: { status: ContentStatus }) {
  return (
    <span className={`status-badge ${status}`}>
      <i />
      {status}
    </span>
  )
}

function ConfirmDialog({
  title,
  description,
  onCancel,
  onConfirm,
}: {
  title: string
  description: string
  onCancel: () => void
  onConfirm: () => void
}) {
  return (
    <div className="admin-modal-layer">
      <button
        className="modal-scrim"
        onClick={onCancel}
        aria-label="Cancel delete"
      />
      <div className="confirm-dialog">
        <span className="confirm-icon">
          <Icon name="trash" />
        </span>
        <h2>{title}</h2>
        <p>{description}</p>
        <div>
          <button className="admin-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button className="admin-danger" onClick={onConfirm}>
            Delete content
          </button>
        </div>
      </div>
    </div>
  )
}
