import type { PortfolioContent } from "../types"

const now = new Date().toISOString()

export const mockPortfolioContent: PortfolioContent = {
  projects: [
    {
      id: "proj-1",
      status: "published",
      order: 0,
      updatedAt: now,
      data: {
        id: "proj-1",
        name: "Order Processing API",
        type: "professional",
        visibility: "public",
        category: ["APIs", "Database"],
        role: "Backend Developer",
        duration: "6 months",
        status: "completed",
        shortDescription:
          "High-throughput REST API for order intake, validation, and fulfillment events.",
        overview:
          "Designed and shipped a Django REST service that accepts orders, validates inventory, and emits fulfillment events to a message queue.",
        problem:
          "Legacy order intake was synchronous and blocked under peak load, with no clear ownership of validation rules.",
        contributions: [
          "Modeled domain entities and published OpenAPI contracts",
          "Introduced idempotent write paths and structured error responses",
          "Added integration tests against a real PostgreSQL schema",
        ],
        technologies: [
          { name: "Django", category: "Backend", usage: "API and domain layer" },
          { name: "PostgreSQL", category: "Database", usage: "Primary store" },
          { name: "Redis", category: "Infrastructure", usage: "Cache and rate limits" },
        ],
        architecture: ["Client", "API Gateway", "Django services", "PostgreSQL", "Queue"],
        tags: ["Django", "APIs", "Database", "Performance Optimization"],
        industry: "E-commerce",
        github: "https://github.com/example/order-api",
        demo: "",
        docs: "",
        research: [
          {
            problem: "Duplicate order submissions under retries",
            research: "Compared client-generated keys vs server-side dedupe windows",
            decision: "Require Idempotency-Key on POST /orders",
            outcome: "Eliminated duplicate charges in load tests",
          },
        ],
        metrics: [
          { label: "p95 latency", value: "85 ms", detail: "Under 500 rps" },
          { label: "Error rate", value: "< 0.2%", detail: "After rollout" },
        ],
      },
    },
    {
      id: "proj-2",
      status: "published",
      order: 1,
      updatedAt: now,
      data: {
        id: "proj-2",
        name: "Auth Service",
        type: "personal",
        visibility: "public",
        category: ["Authentication", "APIs"],
        role: "Solo engineer",
        duration: "3 months",
        status: "maintained",
        shortDescription:
          "Session-based authentication service with CSRF protection and password policies.",
        overview:
          "Built a focused auth API for portfolio admin access using Django sessions and hardened cookies.",
        problem:
          "Needed a private admin surface without standing up a full OAuth stack.",
        contributions: [
          "Session login/logout and CSRF endpoints",
          "Password change flow with validation",
          "CORS allowlist for the Vite frontend origin",
        ],
        technologies: [
          { name: "Django", category: "Backend" },
          { name: "DRF", category: "Backend" },
        ],
        architecture: ["Browser", "API", "Session store", "PostgreSQL"],
        tags: ["Authentication", "Django", "Security"],
        github: "https://github.com/example/auth-service",
      },
    },
  ],
  experiences: [
    {
      id: "exp-1",
      status: "published",
      order: 0,
      updatedAt: now,
      data: {
        id: "exp-1",
        role: "Backend Developer",
        company: "Example Systems",
        duration: "Jan 2023 — Present",
        type: "fulltime",
        technologies: ["Python", "Django", "PostgreSQL", "Redis"],
        responsibilities: [
          "Own REST API design and delivery for core product surfaces",
          "Review data models and migration safety",
          "Partner with frontend on contract stability",
        ],
        highlights: [
          "Reduced p95 latency on checkout endpoints by 40%",
          "Introduced structured logging and request IDs across services",
        ],
      },
    },
  ],
  skills: [
    {
      id: "skill-1",
      status: "published",
      order: 0,
      updatedAt: now,
      data: {
        id: "skill-1",
        category: "Backend",
        skills: [
          { name: "Python", detail: "Primary language for services and tooling" },
          { name: "Django / DRF", detail: "APIs, auth, admin, and ORM patterns" },
          { name: "PostgreSQL", detail: "Schema design, indexes, and migrations" },
        ],
      },
    },
    {
      id: "skill-2",
      status: "published",
      order: 1,
      updatedAt: now,
      data: {
        id: "skill-2",
        category: "API Development",
        skills: [
          { name: "REST design", detail: "Versioning, status codes, and error shapes" },
          { name: "OpenAPI", detail: "Contract-first documentation" },
        ],
      },
    },
  ],
  notes: [
    {
      id: "note-1",
      status: "published",
      order: 0,
      updatedAt: now,
      data: {
        id: "note-1",
        title: "Idempotent write endpoints",
        category: "API Design",
        summary:
          "How to accept retries safely with Idempotency-Key headers and stored request outcomes.",
        technologies: ["Django", "PostgreSQL"],
        date: "2025-06",
        readTime: "6 min",
      },
    },
    {
      id: "note-2",
      status: "published",
      order: 1,
      updatedAt: now,
      data: {
        id: "note-2",
        title: "Session cookies for SPA admins",
        category: "Authentication",
        summary:
          "Why SameSite, CSRF, and origin allowlists matter when a Vite app talks to Django.",
        technologies: ["Django", "React"],
        date: "2025-04",
        readTime: "5 min",
      },
    },
  ],
  socialLinks: [
    {
      id: "social-1",
      status: "published",
      order: 0,
      updatedAt: now,
      data: {
        id: "social-1",
        label: "GitHub",
        value: "github.com/example",
        url: "https://github.com/example",
      },
    },
    {
      id: "social-2",
      status: "published",
      order: 1,
      updatedAt: now,
      data: {
        id: "social-2",
        label: "LinkedIn",
        value: "linkedin.com/in/example",
        url: "https://linkedin.com/in/example",
      },
    },
  ],
  about: {
    id: "about",
    status: "published",
    order: 0,
    updatedAt: now,
    data: {
      eyebrow: "About",
      heading: "Backend-focused engineer who ships clear APIs",
      whoIAm:
        "I build backend systems with an emphasis on readable models, predictable APIs, and operational clarity.",
      howIWork:
        "I start from the data model and the public contract, then iterate with tests and measured performance work.",
      interests: [
        "API design and versioning",
        "Database performance",
        "Authentication and session security",
      ],
      profileRows: [
        { label: "Focus", value: "Backend · APIs · Data" },
        { label: "Stack", value: "Python, Django, PostgreSQL" },
        { label: "Based in", value: "Remote" },
      ],
    },
  },
  resume: {
    id: "resume",
    status: "published",
    order: 0,
    updatedAt: now,
    data: {
      title: "Resume",
      summary: "Backend developer resume",
      filename: "resume.pdf",
      url: "",
    },
  },
  contact: {
    id: "contact",
    status: "published",
    order: 0,
    updatedAt: now,
    data: {
      heading: "Let's work together",
      intro: "Open to backend roles, API work, and focused consulting engagements.",
      email: "hello@example.com",
      availabilityLabel: "Availability",
      availabilityText: "Open to new opportunities",
    },
  },
  settings: {
    id: "settings",
    status: "published",
    order: 0,
    updatedAt: now,
    data: {
      siteName: "Portfolio",
      role: "Backend Developer",
      heroEyebrow: "Backend Engineer",
      heroHeading: "I design and ship reliable APIs",
      heroAccent: "with clear contracts",
      heroSummary:
        "Portfolio of backend systems, case studies, and engineering notes.",
      heroDetail: "Python · Django · PostgreSQL · REST",
      coreStack: ["Python", "Django", "PostgreSQL", "Redis"],
      footerBlurb: "Built as a full-stack portfolio with a React frontend and Django API.",
      seoTitle: "Backend Developer Portfolio",
      seoDescription: "Projects, experience, and engineering notes.",
      accentColor: "#38bdf8",
    },
  },
}
