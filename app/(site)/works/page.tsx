import type { Metadata } from "next"
import { Works } from "./works"

export const metadata: Metadata = { title: "Works — Trung Vo", description: "Selected product design work by Trung Vo." }

export const dynamic = "force-dynamic"

export default function Page() {
  return <Works carousel />
}
