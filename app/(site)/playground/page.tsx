import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Works } from "../works/works"

export const metadata: Metadata = { title: "Playground — Trung Vo", description: "Side projects and experiments by Trung Vo." }

export const dynamic = "force-dynamic"

export default function Page() {
  notFound() // Hidden for now; delete this line to bring the page back.
  return <Works playground />
}
