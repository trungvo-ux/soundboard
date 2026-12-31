"use client"

import { useEffect, useEffectEvent, useRef, useState } from "react"
import { flushSync } from "react-dom"
import Image from "next/image"
import { ArrowLeft, ArrowRight, X } from "lucide-react"
import { curve } from "./curve"
import { drag } from "./drag"
import { Reel } from "./reel"

// Cards that play a recording. The still sits underneath as the poster and is what grows into the case study.
const CARD_VIDEOS: Record<string, { video: string; still: string }> = { "/uploads/ibmlogo-muw9ra5j.png": { video: "/videos/gpu-acceleration.mp4", still: "/videos/gpu-acceleration-still.jpg" }, "/uploads/agents-muxbn6ut.png": { video: "/videos/linkedin-video.mp4", still: "/videos/linkedin-video-still.jpg" } }
import "./selected-work.css"
import type { StudyNode } from "@/lib/study"

type Work = { slug: string; name: string; year: string; role: string; status: string; tags: string[]; cover: string; nodes: StudyNode[]; metrics: { name: string; kpi: string }[] }

const EASE = "cubic-bezier(0.32, 0.72, 0, 1)"
// The card grows into the page while its picture blurs away into white. Only then does the case study appear,
// so nothing is ever seen through anything else. Closing plays it backwards.
const PAGE = [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 1 }]
const morph = (panel: HTMLElement, card: HTMLElement, timing: KeyframeAnimationOptions) => {
  const image = card.querySelector("img")!
  const box = card.getBoundingClientRect()
  const grow = card.matches(":hover") ? 0.0175 : 0 // start from the size the hover left it at
  const from = { left: `${box.left - box.width * grow}px`, top: `${box.top - box.height * grow}px`, width: `${box.width * (1 + grow * 2)}px`, height: `${box.height * (1 + grow * 2)}px`, borderRadius: "16px" }
  const full = { left: "0px", top: "0px", width: `${window.innerWidth}px`, height: `${window.innerHeight}px`, borderRadius: "0px" }
  const cover = document.createElement("div") // solid white; the picture inside it fades to that white
  const picture = document.createElement("img")
  picture.src = image.currentSrc || image.src
  picture.alt = ""
  cover.className = "case-cover"
  cover.append(picture)
  panel.append(cover)
  const growth = cover.animate([from, full], { ...timing, easing: EASE })
  picture.animate([
    { filter: "blur(0px)", opacity: 1 },
    { filter: "blur(32px)", opacity: 0.7, offset: 0.4 },
    { filter: "blur(48px)", opacity: 0 },
  ], timing)
  const page = panel.animate(PAGE, { ...timing, pseudoElement: "::backdrop" })
  return growth.finished.then(() => () => { cover.remove(); page.cancel() })
}
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

export function SelectedWork({ work, carousel = false, playground = false }: { work: Work[]; carousel?: boolean; playground?: boolean }) {
  const track = useRef<HTMLUListElement>(null)
  const [active, setActive] = useState(0)
  const [shown, setShown] = useState(0) // the caption lags: the old title leaves before the new one arrives
  useEffect(() => {
    if (shown === active) return
    const timer = setTimeout(() => setShown(active), 150) // --duration-quick
    return () => clearTimeout(timer)
  }, [active, shown])
  const center = (index: number, behavior: ScrollBehavior = "smooth") => {
    const card = track.current?.children[index] as HTMLElement | undefined
    if (card) track.current!.scrollTo({ left: card.offsetLeft + card.offsetWidth / 2 - track.current!.clientWidth / 2, behavior })
  }

  // Cards turn and shrink as they leave the middle; a mouse wheel steps one card at a time.
  useEffect(() => {
    const list = track.current
    if (!carousel || !list) return
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let locked = 0
    const paint = () => {
      let nearest = 0
      let best = Infinity
      Array.from(list.children as HTMLCollectionOf<HTMLElement>).forEach((card, index) => {
        const offset = (card.offsetLeft + card.offsetWidth / 2 - list.scrollLeft - list.clientWidth / 2) / list.clientWidth
        if (Math.abs(offset) < best) { best = Math.abs(offset); nearest = index }
        const d = Math.max(-1, Math.min(1, offset))
        // On the wrapper, not the li: scroll snapping would centre the turned, shrunken shape instead of the card.
        ;(card.firstElementChild as HTMLElement).style.transform = still ? "" : `perspective(1000px) rotateY(${d * -28}deg) scale(${1 - Math.abs(d) * 0.18})`
      })
      setActive(nearest)
    }
    const wheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
      event.preventDefault()
      if (Date.now() < locked || Math.abs(event.deltaY) < 8) return
      locked = Date.now() + 450
      const step = list.children.length > 1 ? (list.children[1] as HTMLElement).offsetLeft - (list.children[0] as HTMLElement).offsetLeft : list.clientWidth
      list.scrollBy({ left: Math.sign(event.deltaY) * step, behavior: "smooth" })
    }
    const frame = requestAnimationFrame(paint)
    list.addEventListener("scroll", paint, { passive: true })
    list.addEventListener("wheel", wheel, { passive: false })
    window.addEventListener("resize", paint)
    return () => {
      cancelAnimationFrame(frame)
      list.removeEventListener("scroll", paint)
      list.removeEventListener("wheel", wheel)
      window.removeEventListener("resize", paint)
    }
  }, [carousel])

  useEffect(() => {
    const list = track.current
    if (carousel && list && !still()) return curve(list)
  }, [carousel])

  // Grab the carousel with the mouse; letting go settles on the card the throw was heading for.
  useEffect(() => {
    const list = track.current
    if (!carousel || !list) return
    let timer: ReturnType<typeof setTimeout>
    const settle = () => { list.style.scrollSnapType = "" }
    const stop = drag(list, "x", {
      grab: () => { clearTimeout(timer); list.style.scrollSnapType = "none" },
      release: (velocity) => {
        const reach = (list.children[0] as HTMLElement).offsetWidth * 0.6 // a hard throw still moves one card past the drag
        const middle = list.scrollLeft + list.clientWidth / 2 + Math.max(-reach, Math.min(reach, velocity * 200))
        const gaps = Array.from(list.children as HTMLCollectionOf<HTMLElement>, (card) => Math.abs(card.offsetLeft + card.offsetWidth / 2 - middle))
        const card = list.children[gaps.indexOf(Math.min(...gaps))] as HTMLElement
        list.scrollTo({ left: card.offsetLeft + card.offsetWidth / 2 - list.clientWidth / 2, behavior: still() ? "instant" : "smooth" })
        timer = setTimeout(settle, 600) // snapping back on mid-glide would jump
      },
    })
    return () => { stop(); clearTimeout(timer); settle() }
  }, [carousel])

  const dialog = useRef<HTMLDialogElement>(null)
  const cards = useRef<(HTMLButtonElement | null)[]>([])
  const [picked, setPicked] = useState<number | null>(null)
  const item = picked === null ? null : work[picked]

  // Each case study has its own address, so Back closes it and it can be shared.
  const address = (index: number | null) => {
    const url = new URL(window.location.href)
    if (index === null) url.searchParams.delete("case")
    else url.searchParams.set("case", work[index].slug)
    return url
  }

  const show = (index: number, grow = true) => {
    flushSync(() => setPicked(index))
    const panel = dialog.current!
    delete panel.dataset.paged
    panel.showModal()
    panel.scrollTop = 0
    const card = cards.current[index]
    if (grow && card && !still()) void morph(panel, card, { duration: 400, fill: "both" }).then((done) => done())
  }

  const open = (index: number) => {
    window.history.pushState({ caseOpened: true }, "", address(index)) // marks that Back leads to the carousel
    show(index)
  }

  // Previous/next from inside the case study; the carousel follows so close shrinks into the right card.
  const page = (index: number) => {
    const panel = dialog.current!
    if (!work[index] || panel.dataset.leaving !== undefined) return
    const forward = index > picked!
    const swap = () => {
      delete panel.dataset.leaving
      if (panel.dataset.closing !== undefined || !panel.open) return // closed before the new page came in
      window.history.replaceState(window.history.state, "", address(index))
      panel.dataset.paged = forward ? "next" : "prev"
      flushSync(() => setPicked(index))
      panel.scrollTop = 0
      if (carousel) center(index, "instant")
      else cards.current[index]?.scrollIntoView({ block: "center", behavior: "instant" })
    }
    if (still()) return swap()
    // The old page leaves the opposite way before the new one comes in.
    panel.dataset.leaving = ""
    const exits = Array.from(panel.querySelectorAll(".case-content, .case-title"), (part) =>
      part.animate({ opacity: 0, filter: "blur(3px)", translate: `${forward ? -30 : 30}px 0` }, { duration: 150, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }))
    exits[0].finished.then(swap, swap)
  }

  // `back`: the address already changed, because the visitor pressed Back.
  const close = (back = false) => {
    const panel = dialog.current!
    if (!panel.open || panel.dataset.closing !== undefined) return
    if (!back) {
      if (window.history.state?.caseOpened) window.history.back()
      else window.history.replaceState(null, "", address(null)) // arrived by link: no carousel to go back to
    }
    if (carousel && picked !== null) center(picked, "instant") // an address opened mid-entrance can leave it on another card
    const card = picked === null ? null : cards.current[picked]
    const finish = () => {
      panel.close()
      setPicked(null) // the next visit starts fresh
    }
    if (!card || still()) return finish()
    panel.dataset.closing = ""
    void morph(panel, card, { duration: 400, delay: 150, direction: "reverse", fill: "both" }).then((done) => {
      finish()
      done()
      delete panel.dataset.closing
    })
  }

  const again = useRef(false)
  // Follow the address: Back closes, Forward reopens, and a shared link opens its case study.
  const follow = useEffectEvent((arriving: boolean) => {
    const slug = new URLSearchParams(window.location.search).get("case")
    const index = work.findIndex((entry) => entry.slug === slug)
    again.current = false
    if (index < 0) return close(true)
    if (dialog.current!.open) {
      again.current = dialog.current!.dataset.closing !== undefined // Forward pressed mid-close: reopen once it lands
      return
    }
    if (carousel) center(index, "instant")
    show(index, !arriving)
  })
  useEffect(() => {
    const frame = requestAnimationFrame(() => follow(true))
    const pop = () => follow(false)
    window.addEventListener("popstate", pop)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("popstate", pop)
    }
  }, [])
  useEffect(() => {
    if (picked !== null) return
    const frame = requestAnimationFrame(() => { if (again.current) follow(false) })
    return () => cancelAnimationFrame(frame)
  }, [picked])

  return (
    <main id="main-content" tabIndex={-1} className="work" data-carousel={carousel || undefined} data-grid={playground || undefined}>
      <h1>{playground ? "Playground" : "Selected work"}</h1>
      <ul ref={track}>
        {work.map((entry, index) => (
          <li key={entry.slug}>
            <div>
              <button ref={(node) => { cards.current[index] = node }} type="button" className="work-card" aria-label={playground ? `Open ${entry.name}` : `Open ${entry.name} case study`} onClick={() => (carousel && index !== active ? center(index) : open(index))}>
                <Image src={CARD_VIDEOS[entry.cover]?.still ?? entry.cover} alt="" fill sizes="(max-width: 760px) 100vw, 90vh" loading={carousel ? "eager" : "lazy"} />
                {CARD_VIDEOS[entry.cover] ? <video src={CARD_VIDEOS[entry.cover].video} muted loop playsInline ref={(video) => { if (video && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) void video.play().catch(() => {}) }} /> : null}
                <span className="work-tags">{entry.tags.map((tag) => <span key={tag}>{tag}</span>)}</span>
              </button>
            </div>
          </li>
        ))}
        {/* The rest of the 3x3, waiting for more experiments. */}
        {playground ? Array.from({ length: Math.max(0, 9 - work.length) }, (_, index) => <li key={`empty-${index}`} className="work-empty" aria-hidden="true" />) : null}
      </ul>
      {carousel && work[shown] ? <p key={shown} className="work-caption" data-exit={shown !== active || undefined} aria-live="polite">{work[shown].name}<span>{work[shown].year}</span></p> : null}
      {carousel && work.length > 1 ? (
        <nav className="work-dots" aria-label="Projects" style={{ "--at": active } as React.CSSProperties}>
          {work.map((entry, index) => <button key={entry.slug} type="button" aria-label={`Show ${entry.name}`} aria-current={index === active || undefined} onClick={() => center(index)} />)}
        </nav>
      ) : null}

      <dialog ref={dialog} className="case" aria-label={item ? `${item.name} case study` : "Case study"} onCancel={(event) => { event.preventDefault(); close() }}>
        {item ? (
          <>
            <button type="button" className="case-close" aria-label="Close case study" onClick={() => close()}><X size={18} aria-hidden="true" /></button>
            <header className="case-title" key={`title-${item.slug}`}>
              <h2>{item.name}</h2>
            </header>
            <Reel key={item.slug} nodes={item.nodes} />
            <nav className="case-island" aria-label={playground ? "Projects" : "Case studies"}>
              <button type="button" aria-label="Previous case study" aria-disabled={picked === 0} onClick={() => page(picked! - 1)}><ArrowLeft size={18} aria-hidden="true" /></button>
              <button type="button" aria-label="Next case study" aria-disabled={picked === work.length - 1} onClick={() => page(picked! + 1)}><ArrowRight size={18} aria-hidden="true" /></button>
            </nav>
          </>
        ) : null}
      </dialog>
    </main>
  )
}
