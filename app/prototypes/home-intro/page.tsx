import type { Metadata } from "next"
import { HomeExperience } from "@/components/home-experience"
import { NameFlight } from "./name-flight"
import "./name.css"

export const metadata: Metadata = { title: "Prototype: home intro", robots: { index: false } }

export default function Page() {
  return (
    <>
      <h1 className="intro-name intro-name-side">Trung Vo<span>Product Designer</span><span>IBM</span></h1>
      {/* The same name above the board: shown when the menu is open or there's no room beside it. */}
      <p className="intro-name intro-name-top" aria-hidden="true">Trung Vo<span>Product Designer</span><span>IBM</span></p>
      <HomeExperience outlineFirst />
      <NameFlight />
    </>
  )
}
