import { readFile } from "node:fs/promises"
import path from "node:path"
import type { ExplorationItem, Study, StudyLibrary } from "./study"
import { fixtureLibrary, UI_DATASETS, type UiDataset } from "./study-fixtures"

/**
 * Filesystem access for the study content, kept apart from lib/study.ts
 * so the studio — a client component — can import the types and helpers
 * without Next trying to bundle `node:fs` for the browser.
 */
export const STUDIES_PATH = path.join(process.cwd(), "content", "studies.json")

export async function getStudyLibrary({ fixtures = true }: { fixtures?: boolean } = {}): Promise<StudyLibrary> {
  const raw = await readFile(STUDIES_PATH, "utf8")
  const library = JSON.parse(raw) as Partial<StudyLibrary>
  const demo = {
    studies: library.studies ?? [],
    exploration: library.exploration ?? [],
  }
  // Dev-only break-ui switch: the "ui-data" cookie picks a fixture dataset.
  if (!fixtures || process.env.NODE_ENV !== "development") return demo
  let dataset: UiDataset | undefined
  try {
    const { cookies } = await import("next/headers")
    dataset = (await cookies()).get("ui-data")?.value as UiDataset | undefined
  } catch {
    return demo // No request scope (generateStaticParams, build).
  }
  return dataset && UI_DATASETS.includes(dataset) ? fixtureLibrary(dataset, demo) : demo
}

export async function getStudies(): Promise<Study[]> {
  return (await getStudyLibrary()).studies
}

export async function getExploration(): Promise<ExplorationItem[]> {
  return (await getStudyLibrary()).exploration
}

export async function getStudy(slug: string): Promise<Study | undefined> {
  return (await getStudies()).find((study) => study.slug === slug)
}
