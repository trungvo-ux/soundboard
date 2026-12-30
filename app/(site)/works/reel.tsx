"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import type { StudyNode } from "@/lib/study"
import { drag } from "./drag"

type Section = { title: string; copy: string[]; images: { src: string; alt: string }[] }

// Pictures that have a recording; its first frame stands in until it plays.
const VIDEOS: Record<string, { video: string; still: string }> = { "/uploads/gpu-acceleration-muxehcj8.jpg": { video: "/videos/gpu-acceleration.mp4", still: "/videos/gpu-acceleration-still.jpg" }, "/uploads/agents-muxbn6ut.png": { video: "/videos/linkedin-video.mp4", still: "/videos/linkedin-video-still.jpg" } }
const COPIES = 5 // enough that even a one-picture study can loop

// Studies run picture, then its write-up. A text block closes the section its pictures opened.
function toSections(nodes: StudyNode[]) {
  const sections: Section[] = []
  let images: Section["images"] = []
  for (const node of nodes) {
    if (node.type === "image") {
      for (const src of [node.src, node.srcB]) if (src) images.push({ src, alt: node.alt ?? "" })
    } else if (node.title || !sections.length || images.length) {
      sections.push({ title: node.title ?? "", copy: [node.copy], images })
      images = []
    } else sections[sections.length - 1].copy.push(node.copy)
  }
  if (images.length) sections.push({ title: "", copy: [], images })
  return sections
}

// A case study as an endless vertical reel: with a "Read more" button on each picture.
export function Reel({ nodes }: { nodes: StudyNode[] }) {
  const sections = useMemo(() => toSections(nodes).filter((section) => section.images.length), [nodes])
  const reel = useRef<HTMLDivElement>(null)
  // By picture, so every looped copy opens together and the copies stay the same.
  const [open, setOpen] = useState<string | null>(null)

  useEffect(() => {
    const list = reel.current
    const panel = list?.closest("dialog")
    if (!list || !panel || !sections.length) return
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
  }, [sections])

  return (
      <article className="case-content">
        <div ref={reel} className="case-reel">
          {Array.from({ length: COPIES }, (_, copy) => sections.map((section, index) => (
            <section key={`${copy}-${index}`} aria-hidden={copy !== 2 || undefined}>
              {section.images.map((image) => {
                const title = section.title || "The story"
                const shown = open === image.src
                return (
                  <figure className="case-shot" key={image.src}>
                    {VIDEOS[image.src] ? (
                      <video src={VIDEOS[image.src].video} poster={VIDEOS[image.src].still} aria-label={copy === 2 ? image.alt : undefined} muted loop playsInline autoPlay={!window.matchMedia("(prefers-reduced-motion: reduce)").matches} />
                    ) : (
                      <Image src={image.src} alt={copy === 2 ? image.alt : ""} width={1600} height={900} sizes="(max-width: 760px) 100vw, 1100px" loading="eager" />
                    )}
                    {section.copy.length ? (
                      // Stays mounted so it can fade out as well as in.
                      <div className="case-story" data-open={shown || undefined}>
                        <div>
                          {section.title ? <h3>{section.title}</h3> : null}
                          {section.copy.map((text) => <p key={text}>{text}</p>)}
                        </div>
                      </div>
                    ) : null}
                    {section.copy.length ? (
                      <button type="button" className="case-more" tabIndex={copy === 2 ? 0 : -1} aria-expanded={shown} aria-label={shown ? `Close: ${title}` : `Read more: ${title}`} onClick={() => setOpen(shown ? null : image.src)}>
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
