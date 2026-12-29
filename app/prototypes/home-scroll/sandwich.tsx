"use client"

// Throwaway prototype: the home screen is the front of a "sandwich"; scrolling
// shrinks it to the bottom and four case studies come out from behind it.
import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef } from "react"
import { PortfolioNav } from "@/components/portfolio-nav"
import { Soundboard } from "@/components/soundboard"
import "./sandwich.css"

type Card = { slug: string; name: string; year: string; src: string }

const DOCK_SCALE = 0.3
const clamp = (value: number) => Math.min(1, Math.max(0, value))
const easeOut = (value: number) => 1 - (1 - value) ** 3

export function Sandwich({ studies }: { studies: Card[] }) {
  const track = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const cards = useRef<HTMLUListElement>(null)
  const home = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const update = () => {
      const scroller = track.current, view = stage.current, list = cards.current, shell = home.current
      if (!scroller || !view || !list || !shell) return

      const progress = clamp(window.scrollY / (scroller.offsetHeight - view.offsetHeight))
      const dock = easeOut(clamp(progress / 0.7))
      const height = view.clientHeight
      const scale = 1 - (1 - DOCK_SCALE) * dock

      shell.style.transform = `scale(${scale})`
      list.style.bottom = `${height * DOCK_SCALE + 24}px`

      // Each card starts behind the shrinking page, wherever it currently is.
      const fromX = view.clientWidth / 2
      const fromY = height - (height * scale) / 2
      Array.from(list.children as HTMLCollectionOf<HTMLElement>).forEach((card, index) => {
        const t = clamp((progress - 0.3 - index * 0.05) / 0.45)
        const e = easeOut(t)
        const x = (fromX - (list.offsetLeft + card.offsetLeft + card.offsetWidth / 2)) * (1 - e)
        const y = (fromY - (list.offsetTop + card.offsetTop + card.offsetHeight / 2)) * (1 - e)
        card.style.transform = `translate(${x}px, ${y}px) scale(${0.3 + 0.7 * e})`
        card.style.opacity = String(clamp(t * 3))
      })

      list.inert = progress < 0.6
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [])

  return (
    <div className="sandwich">
      <main ref={track} className="sandwich-track">
        <div ref={stage} className="sandwich-stage">
          <div ref={home} className="sandwich-page">
            <PortfolioNav active="home" />
            <div className="sandwich-board"><Soundboard /></div>
            <div className="sandwich-copy">
              <h1>Trung is a Product Designer at IBM</h1>
              <p>Scroll to see the work</p>
            </div>
          </div>
          <ul ref={cards} className="sandwich-cards" aria-label="Case studies">
            {studies.map((study, index) => (
              <li key={study.slug}>
                <Link href={`/study/${study.slug}`}>
                  <span className="sandwich-module">
                    <span className="sandwich-display"><span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span><span>{study.year}</span></span>
                    <span className="sandwich-cover"><Image src={study.src} alt="" fill sizes="(max-width: 700px) 45vw, 260px" /></span>
                    <span className="sandwich-name">{study.name}</span>
                    <span className="sandwich-knob" aria-hidden="true"><i /></span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  )
}
