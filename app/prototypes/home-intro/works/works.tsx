import { getStudies } from "@/lib/study-server"
import { SelectedWork } from "./selected-work"

// Case studies live under Works; side projects to play with live under Playground.
const CASES = ["watsonx", "zeme-redesign", "agentic"] // current work first
const PLAY = ["portfolio", "hush", "lookbook"]

export async function Works({ carousel, playground }: { carousel?: boolean; playground?: boolean }) {
  const studies = await getStudies()
  const picked = (playground ? PLAY : CASES).flatMap((slug) => studies.filter((study) => study.slug === slug))
  const work = picked.flatMap((study) => {
    const cover = study.nodes.flatMap((node) => (node.type === "image" ? [node.src, node.srcB] : [])).find((src): src is string => Boolean(src))
    if (!cover) return []
    const tags = [study.product, study.status, study.role ?? "Product Designer"].filter(Boolean)
    return [{ slug: study.slug, name: study.product, year: study.year, role: study.role ?? "Product Designer", status: study.status, tags, cover, nodes: study.nodes, metrics: study.metrics?.slice(0, 3) ?? [] }]
  })
  return <SelectedWork work={work} carousel={carousel} playground={playground} />
}
