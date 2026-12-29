import type { Metadata, Viewport } from "next"
import { Home2 } from "@/components/home-2/home-2"

export const metadata: Metadata = { title: "Trung Vo — Home 2" }

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
}

export default function Home2Page() {
  return <Home2 />
}
