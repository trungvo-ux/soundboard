import type { ReactNode } from "react"
import Link from "next/link"
import { AgenticTile } from "./tiles/agentic-tile"
import { RedesignTile } from "./tiles/redesign-tile"
import { LookbookTile } from "./tiles/lookbook-tile"
import { WatsonxTile } from "./tiles/watsonx-tile"
import { WidePanel } from "./wide-panel"
import "./home-2.css"

function Tile({ slug, title, area, children }: { slug: string; title: string; area: string; children: ReactNode }) {
  return (
    <Link href={`/study/${slug}`} className="h2-tile" data-area={area}>
      <WidePanel>{children}</WidePanel>
      <span className="h2-caption">{title}</span>
    </Link>
  )
}

export function Home2() {
  return (
    <main id="main-content" tabIndex={-1} className="h2-page">
      <h1 className="h2-title">Trung is a design engineer at IBM</h1>
      <div className="h2-grid">
        <Tile slug="agentic" title="Agentic search" area="a"><AgenticTile /></Tile>
        <Tile slug="zeme-redesign" title="Zeme redesign" area="b"><RedesignTile /></Tile>
        <Tile slug="lookbook" title="Lookbook" area="c"><LookbookTile /></Tile>
        <Tile slug="watsonx" title="watsonx.data" area="d"><WatsonxTile /></Tile>
      </div>
    </main>
  )
}
