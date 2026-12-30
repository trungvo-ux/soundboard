import type { Metadata } from "next"
import Image from "next/image"
import { Entries } from "./entries"
import { PullPhoto } from "./photo"
import { Shambles } from "./shambles"
import "./about.css"

export const metadata: Metadata = { title: "About — Trung Vo" }

const SECTIONS = [
  {
    title: "Experience",
    rows: [
      { name: "IBM", note: "Product Designer", when: "Present", href: "https://www.ibm.com" },
      { name: "Zeme", note: "Founding Designer", when: "2025-2026", href: "https://textzeme.com" },
      { name: "Pillarbiome", note: "Designer", when: "2025-2025", href: "https://www.pillarbiome.com" },
    ],
  },
  {
    title: "Recognition",
    rows: [
      { name: "Techcrunch", note: "Featured Pillarbiome", when: "2025", href: "https://techcrunch.com/2025/12/28/the-33-top-health-and-wellness-startups-from-disrupt-startup-battlefield/" },
      { name: "Amazon Music", note: "Awarded for best visuals", when: "2025", href: "https://begin.berkeley.edu/event/designberkeley-designathon" },
    ],
  },
]

export default function About() {
  return (
    <main id="main-content" tabIndex={-1} className="about-proto">
      <PullPhoto />
      <h1>Trung Vo<span>Product Designer</span></h1>
      <section aria-labelledby="About">
        <h2 id="About">About</h2>
        <div className="about-copy">
          <p>I’m a product designer in San Jose, CA. For the past two years, design has been both my work and my favorite creative outlet.</p>
          <p>At <span className="about-ibm" tabIndex={0}>IBM<span aria-hidden="true"><Image src="/uploads/ibmlogo-muw9ra5j.png" alt="" fill sizes="160px" /></span></span>, I design systems for watsonx.data that help teams query, visualize, and act on complex data.</p>
        </div>
      </section>
      <Entries sections={SECTIONS} />
      <Shambles />
    </main>
  )
}
