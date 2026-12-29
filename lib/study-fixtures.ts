import type { Study, StudyLibrary } from "./study"

/**
 * Dev-only break-ui fixtures. Selected by the `ui-data` cookie in
 * getStudyLibrary() and never read in production.
 *
 * Every value is something the studio CMS would accept: the JSON has no
 * length limits, so these are long-but-believable, not random.
 */
export type UiDataset = "demo" | "worst" | "empty" | "one"
export const UI_DATASETS: UiDataset[] = ["demo", "worst", "empty", "one"]

const worstStudies: Study[] = [
  {
    // Long product, client, status, role, year range; every optional filled; metrics; long action label.
    slug: "northwind-tenant-portal",
    product: "Northwind Industries Holdings Tenant Portal Replatform",
    client: "Northwind Industries Holdings",
    year: "2023 – Present",
    status: "Redesign & Design System Migration",
    statusColor: "#0072f5",
    role: "Founding Product Designer, Design Systems Lead",
    url: "https://tenant-portal.northwind-industries-holdings.example.com/onboarding/brokers?ref=portfolio",
    metrics: [
      { name: "Brokers onboarded without a support ticket", kpi: "1,284" },
      { name: "Application completion", kpi: "+30%" },
      { name: "Rental volume supported across New York City", kpi: "$30.4M" },
    ],
    nodes: [
      { id: "w1", type: "image", wide: true, columns: 2, src: "/uploads/zeme-muxbkz1l.jpg", srcB: "" },
      {
        id: "w2",
        type: "text",
        title: "What we learned from 1,284 broker interviews across all five boroughs",
        copy: "Northwind serves New York City’s rental market through products for renters, brokers, landlords, and property-management teams, each with their own vocabulary and their own idea of what “done” means. I joined as the founding designer with no existing design system, no research repository, and three overlapping legacy portals that had each been built by a different agency. Over eighteen months I established the visual language, the component library, and the product flows for onboarding, applications, and renewals, while running discovery with brokers in Queens and the Bronx and presenting directly to client leadership every other week.",
        action: { kind: "link", label: "Download the macOS beta (Apple silicon & Intel)", value: "https://example.com/northwind.dmg", backgroundColor: "#111111", textColor: "#ffffff", font: "inter", icon: "arrow" },
      },
      { id: "w3", type: "image", wide: true, src: "/uploads/does-not-exist-anymore.jpg", alt: "Broker dashboard" },
      { id: "w4", type: "text", copy: "Captions get long too: this is the application flow after the second round of usability testing with eleven brokers and four property managers, before the renewals work began.", muted: true },
      { id: "w5", type: "image", src: "" },
      { id: "w6", type: "text", title: "Thiết kế ứng dụng Ngân hàng Số — Ðà Nẵng", copy: "Diacritics stack above and below the line: Thiết kế, Ngân hàng, Ðà Nẵng. Clipped line boxes cut them off." },
    ],
  },
  {
    // The one-word study: short name, empty status (badge hidden), no role, no url, no cover image, untitled text.
    slug: "jo",
    product: "Jo",
    year: "2024",
    status: "",
    statusColor: "#0072f5",
    nodes: [{ id: "j1", type: "text", copy: "Short." }],
  },
  {
    // Unbroken string: a URL-shaped product name with no break opportunities.
    slug: "bartholomew",
    product: "bartholomew.fitzgerald@northwind-industries-holdings.example.com",
    year: "2019",
    status: "Internal tool",
    statusColor: "#a33",
    role: "Designer",
    nodes: [
      { id: "b1", type: "image", wide: true, src: "/uploads/frame-85-muxnpb9c.jpg" },
      { id: "b2", type: "text", title: "Aleksandra Wiśniewska-Kowalczyk’s workspace, 1,284 members", copy: "Supercalifragilisticexpialidocious-style compound: Rechtsschutzversicherungsgesellschaften." },
    ],
  },
]

export function fixtureLibrary(dataset: UiDataset, demo: StudyLibrary): StudyLibrary {
  if (dataset === "worst") return { studies: [...worstStudies, ...demo.studies], exploration: demo.exploration }
  if (dataset === "empty") return { studies: [], exploration: [] }
  if (dataset === "one") return { studies: demo.studies.slice(0, 1), exploration: demo.exploration.slice(0, 1) }
  return demo
}
