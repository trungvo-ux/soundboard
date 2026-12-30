"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import { DetailAction } from "@/components/study-story"
import type { StudyNode, StudyTextNode } from "@/lib/study"
import { drag } from "./drag"

type Section = { blocks: StudyTextNode[]; images: { src: string; alt: string }[] }

// Pictures that have a recording; its first frame stands in until it plays.
const VIDEOS: Record<string, { video: string; still: string }> = { "/uploads/gpu-acceleration-muxehcj8.jpg": { video: "/videos/gpu-acceleration.mp4", still: "/videos/gpu-acceleration-still.jpg" }, "/uploads/agents-muxbn6ut.png": { video: "/videos/linkedin-video.mp4", still: "/videos/linkedin-video-still.jpg" } }
const COPIES = 5 // enough that even a one-picture study can loop
// Fingers get one plain pass, top to bottom. The loop works by moving scrollTop mid-scroll, which iOS can't do
// during a flick: the page leaps, the momentum dies and the pictures go blank.
const touch = () => window.matchMedia("(pointer: coarse)").matches

// Studies run picture, then its write-up. Text with no new picture above it joins the section before.
function toSections(nodes: StudyNode[]) {
  const sections: Section[] = []
  let images: Section["images"] = []
  for (const node of nodes) {
    if (node.type === "image") {
      for (const src of [node.src, node.srcB]) if (src) images.push({ src, alt: node.alt ?? "" })
    } else if (images.length || !sections.length) {
      sections.push({ blocks: [node], images })
      images = []
    } else sections[sections.length - 1].blocks.push(node)
  }
  if (images.length) sections.push({ blocks: [], images })
  return sections
}

// A case study as a vertical reel (endless with a mouse, a single pass on touch): with a "Read more" button on each picture.
export function Reel({ nodes }: { nodes: StudyNode[] }) {
  const sections = useMemo(() => toSections(nodes).filter((section) => section.images.length), [nodes])
  const reel = useRef<HTMLDivElement>(null)
  const [copies] = useState(() => (touch() ? 1 : COPIES)) // only ever rendered in the browser, once a card is opened
  const main = Math.floor(copies / 2) // the copy that is read out and tabbed through
  // By picture, so every looped copy opens together and the copies stay the same.
  const [open, setOpen] = useState<string | null>(null)

  useEffect(() => {
    const list = reel.current
    const panel = list?.closest("dialog")
    if (!list || !panel || !sections.length || copies === 1) return
    const block = (index: number) => list.children[index] as HTMLElement
    const span = () => block(sections.length).offsetTop - block(0).offsetTop
    let ready = false
    const scroll = () => {
      const height = span()
      if (!ready || !height) return
      // Stay in the middle copy; every copy looks the same, so the jump is invisible.
      if (panel.scrollTop < height * 1.5) panel.scrollTop += height
      else if (panel.scrollTop > height * 2.5) panel.scrollTop -= height
    }
    // The dialog has no size until it is shown.
    const observer = new ResizeObserver(() => {
      if (!span()) return
      if (!ready) {
        // Open with the video dead centre (it is what the Works cover plays), else the first picture.
        const first = list.querySelector("video")?.closest("figure") ?? list.querySelector("figure")!
        const top = first.getBoundingClientRect().top - panel.getBoundingClientRect().top + panel.scrollTop
        panel.scrollTop = span() * 2 + top - (panel.clientHeight - first.offsetHeight) / 2
        ready = true
      }
      scroll()
    })
    observer.observe(list)
    panel.addEventListener("scroll", scroll, { passive: true })
    // Grab and throw with the mouse; the glide stops as soon as the wheel or a new press takes over.
    let frame = 0
    const halt = () => cancelAnimationFrame(frame)
    const stop = drag(panel, "y", {
      release: (velocity) => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
        let before = performance.now()
        const glide = (now: number) => {
          const elapsed = Math.max(0, Math.min(now - before, 32))
          before = now
          panel.scrollBy({ top: velocity * elapsed, behavior: "instant" })
          velocity *= 0.95 ** (elapsed / 16)
          if (Math.abs(velocity) > 0.02) frame = requestAnimationFrame(glide)
        }
        frame = requestAnimationFrame(glide)
      },
    })
    panel.addEventListener("pointerdown", halt)
    panel.addEventListener("wheel", halt, { passive: true })
    return () => {
      stop()
      halt()
      panel.removeEventListener("pointerdown", halt)
      panel.removeEventListener("wheel", halt)
      observer.disconnect()
      panel.removeEventListener("scroll", scroll)
    }
  }, [sections, copies])

  return (
      <article className="case-content">
        <div ref={reel} className="case-reel">
          {Array.from({ length: copies }, (_, copy) => sections.map((section, index) => (
            <section key={`${copy}-${index}`} aria-hidden={copy !== main || undefined}>
              {section.images.map((image) => {
                const title = section.blocks[0]?.title || "The story"
                const shown = open === image.src
                return (
                  <figure className="case-shot" key={image.src}>
                    {VIDEOS[image.src] ? (
                      <video src={VIDEOS[image.src].video} poster={VIDEOS[image.src].still} aria-label={copy === main ? image.alt : undefined} muted loop playsInline autoPlay={!window.matchMedia("(prefers-reduced-motion: reduce)").matches} />
                    ) : (
                      <Image src={image.src} alt={copy === main ? image.alt : ""} width={1600} height={900} sizes="(max-width: 760px) 100vw, 1100px" loading="eager" />
                    )}
                    {section.blocks.length ? (
                      // Stays mounted so it can fade out as well as in.
                      <div className="case-story" data-open={shown || undefined}>
                        <div>
                          {section.blocks.map((block) => (
                            <div className="case-block" key={block.id}>
                              {block.title ? <h3>{block.title}</h3> : null}
                              <p>{block.copy}</p>
                              {block.action ? <DetailAction action={block.action} /> : null}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : null}
                    {section.blocks.length ? (
                      <button type="button" className="case-more" tabIndex={copy === main ? 0 : -1} aria-expanded={shown} aria-label={shown ? `Close: ${title}` : `Read more: ${title}`} onClick={() => setOpen(shown ? null : image.src)}>
                        <span key={String(shown)}>{shown ? "Close" : "Read more"}</span>
                      </button>
                    ) : null}
                  </figure>
                )
              })}
            </section>
          )))}
        </div>
      </article>
  )
}
