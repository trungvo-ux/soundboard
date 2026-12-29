import type { Metadata } from "next"
import { getStudies } from "@/lib/study-server"
import { Sandwich } from "./sandwich"

export const metadata: Metadata = { title: "Prototype: home scroll", robots: { index: false } }
export const dynamic = "force-dynamic"

export default async function Page() {
  const studies = (await getStudies()).flatMap((study) => {
    const src = study.nodes.find((node) => node.type === "image")?.src
    return src ? [{ slug: study.slug, name: study.product, year: study.year, src }] : []
  })
  return <Sandwich studies={studies.slice(0, 4)} />
}
