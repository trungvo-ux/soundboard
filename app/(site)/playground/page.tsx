import type { Metadata } from "next"
import { Works } from "../works/works"

export const metadata: Metadata = { title: "Playground — Trung Vo", description: "Side projects and experiments by Trung Vo." }

export const dynamic = "force-dynamic"

export default function Page() {
  return <Works playground />
}
