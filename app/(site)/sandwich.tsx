"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { EdgeStrips } from "./edge-strips"
import { skipIntro } from "./played"
import "./sandwich.css"

const PHONES = "(max-width: 700px), (orientation: portrait) and (max-width: 1024px), (orientation: landscape) and (max-height: 520px)" // dropdown menu; keep in step with sandwich.css
const links = [["Home", "/"], ["Works", "/works"], ["Playground", "/playground"], ["About", "/about"]]
// The dot swings out past the longest label and settles, so it never crosses the pages in between.
function hop(dot: HTMLElement, menu: HTMLElement, from: { x: number; y: number }, to: { x: number; y: number }) {
  const edge = Math.max(...Array.from(menu.querySelectorAll<HTMLElement>(":scope > a"), (a) => a.offsetLeft + a.offsetWidth))
  const out = Math.min(edge + 36, menu.clientWidth - 12)
  const bend = 2 * out - (from.x + to.x) / 2 // control point that puts the middle of the curve at `out`
  const at = (x: number, y: number, offset: number) => ({ transform: `translate(${x}px, ${y}px)`, offset })
  const arc = Array.from({ length: 13 }, (_, i) => {
    const t = i / 12
    const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
    return at((1 - e) ** 2 * from.x + 2 * (1 - e) * e * bend + e * e * to.x, from.y + (to.y - from.y) * e, t)
  })
  dot.animate(arc, { duration: 550 })
}

export function Sandwich({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [fit, setFit] = useState<{ side: number; scale: number } | null>(null)
  const button = useRef<HTMLButtonElement>(null)
  const router = useRouter()
  const pathname = usePathname()
  const [picked, setPicked] = useState<string | null>(null)
  const current = picked ?? pathname
  const menu = useRef<HTMLElement>(null)
  const dot = useRef<HTMLSpanElement>(null)
  const push = useRef<number>(undefined)
  const seat = useRef<string | null>(null) // where the dot sat while the menu was open
  const close = () => {
    window.clearTimeout(push.current)
    setPicked(null)
    setOpen(false)
    button.current?.focus()
  }

  // Desktop: the dot slides to the chosen page first, then the page changes. Phones go straight there.
  const go = (event: React.MouseEvent, href: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    if (href === pathname) return close()
    window.clearTimeout(push.current)
    setPicked(href)
    const wait = window.matchMedia(`${PHONES}, (prefers-reduced-motion: reduce)`).matches ? 0 : 450
    push.current = window.setTimeout(() => router.push(href), wait)
  }

  // Landed on another page first: Home fades in instead of playing the intro.
  useEffect(() => { if (pathname !== "/") skipIntro() }, [pathname])

  // Hold the menu a beat on the new page (not on phones), then ease it away.
  useEffect(() => {
    if (!picked || pathname !== picked) return
    const timer = window.setTimeout(() => {
      setPicked(null)
      setOpen(false)
      button.current?.focus()
    }, window.matchMedia(PHONES).matches ? 0 : 350)
    return () => window.clearTimeout(timer)
  }, [picked, pathname])

  useEffect(() => {
    const place = () => {
      const link = menu.current?.querySelector<HTMLElement>(`:scope > a[href="${current}"]`)
      if (!dot.current) return
      dot.current.hidden = !link
      // Same stagger step as its link, so the two arrive together.
      if (link) dot.current.style.setProperty("--i", String(Array.from(menu.current!.querySelectorAll(":scope > a")).indexOf(link)))
      if (!link) return
      const from = new DOMMatrix(getComputedStyle(dot.current).transform) // mid-flight position counts
      const x = link.offsetLeft + link.offsetWidth + 10
      const y = link.offsetTop + link.offsetHeight / 2 - 4
      dot.current.style.transform = `translate(${x}px, ${y}px)`
      const moved = open && seat.current !== null && seat.current !== current
      seat.current = open ? current : null
      if (moved && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) hop(dot.current, menu.current!, { x: from.m41, y: from.m42 }, { x, y })
    }
    place()
    window.addEventListener("resize", place)
    return () => window.removeEventListener("resize", place)
  }, [current, open, fit])

  // Desktop: sandwich. Phones: the menu covers the screen and the page stays put.
  useEffect(() => {
    if (!open) return
    const measure = () => {
      if (window.matchMedia(PHONES).matches) return setFit(null)
      const side = menu.current?.offsetWidth ?? 240
      const board = document.querySelector<HTMLElement>(".sandwich-page .home-soundboard-reveal")
      // About is a column that already fits the height: it keeps its size unless the card is narrower than it.
      const column = document.querySelector<HTMLElement>(".sandwich-page .about-proto")
      // Full-width pages (Works, Playground) fill the card edge to edge; only the board needs breathing room.
      const width = (window.innerWidth - side - (board || column ? 36 : 12)) / ((board ?? column)?.offsetWidth || window.innerWidth)
      // Under 1440 the name moves above the board (name.css), so it needs that room too, or short screens cut it off.
      const name = window.innerWidth < 1440 ? document.querySelector<HTMLElement>(".sandwich-page .intro-name-top")?.offsetHeight ?? 0 : 0
      const height = board ? (window.innerHeight - 48) / (board.offsetHeight + (name && 2 * (name + 16))) : 1
      setFit({ side, scale: Math.min(1, width, height) })
    }
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close()
    measure()
    window.addEventListener("resize", measure)
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener("resize", measure)
      window.removeEventListener("keydown", onKey)
    }
  }, [open])

  return (
    <div className="sandwich" data-open={open}>
      <button ref={button} type="button" className="sandwich-button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="sandwich-menu" onClick={() => open ? close() : setOpen(true)}>
        <span className="sandwich-label" aria-hidden="true">Menu</span>
        <span className="sandwich-icon" aria-hidden="true"><i /><i /><i /></span>
      </button>
      <div className="sandwich-page" style={open ? { clipPath: fit ? `inset(12px ${fit.side}px 12px 12px round 16px)` : "inset(100% 12px 0px 12px round 16px)" } : undefined}>
        <div className="sandwich-content" inert={open} style={open ? { transform: fit ? `translateX(${(12 - fit.side) / 2}px) scale(${fit.scale})` : "scale(0.9)" } : undefined}>{children}</div>
        {open ? <button type="button" className="sandwich-scrim" tabIndex={-1} aria-hidden="true" onClick={close} /> : null}
      </div>
      <nav ref={menu} id="sandwich-menu" className="sandwich-menu" aria-label="Primary navigation" inert={!open}>
        {links.map(([label, href], index) => href === "/playground" ? (
          // Not ready yet: a link without an href, so it keeps the menu's look and stagger but goes nowhere.
          <a key={href} role="link" aria-disabled="true" style={{ "--i": index } as React.CSSProperties}>{label}<span className="sandwich-badge">Coming soon</span></a>
        ) : (
          <Link key={href} href={href} onClick={(event) => go(event, href)} aria-current={href === current ? "page" : undefined} style={{ "--i": index } as React.CSSProperties}>{label}</Link>
        ))}
        <span ref={dot} className="sandwich-dot" aria-hidden="true" />
        <div className="sandwich-footer">
          <a href="https://www.linkedin.com/in/trung--vo" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href="mailto:hello@trung.xyz">Email</a>
          <a href="https://x.com/trungvo23" target="_blank" rel="noopener noreferrer">X</a>
        </div>
      </nav>
      <EdgeStrips open={open} phones={PHONES} />
    </div>
  )
}
