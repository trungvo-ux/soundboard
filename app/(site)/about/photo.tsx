"use client"

import Image from "next/image"
import { useRef, type PointerEvent } from "react"

const REACH = 90 // px: the farthest the photo can be pulled

// Grab the photo and pull: it stretches toward you, resists more the farther you go, and snaps back.
export function PullPhoto() {
  const grab = useRef<{ x: number; y: number } | null>(null)

  const pose = (img: HTMLElement, dx: number, dy: number, lift: number) => {
    const distance = Math.hypot(dx, dy)
    const pulled = (REACH * distance) / (distance + REACH)
    const k = distance ? pulled / distance : 0
    const angle = Math.atan2(dy, dx)
    const stretch = pulled / REACH
    img.style.transform = `translate(${dx * k}px, ${dy * k}px) rotate(${angle}rad) scale(${lift + 0.35 * stretch}, ${lift - 0.18 * stretch}) rotate(${-angle}rad)`
  }

  const down = ({ currentTarget: img, clientX, clientY, pointerId }: PointerEvent<HTMLImageElement>) => {
    img.setPointerCapture(pointerId)
    // Grabbed mid-snap: carry on from where it is, undoing the resistance to find the matching pull.
    const { m41, m42 } = new DOMMatrix(getComputedStyle(img).transform)
    const pulled = Math.min(Math.hypot(m41, m42), REACH - 1)
    const raw = REACH / (REACH - pulled)
    grab.current = { x: clientX - m41 * raw, y: clientY - m42 * raw }
    img.dataset.held = "true"
    pose(img, m41 * raw, m42 * raw, 1.06)
  }

  const move = ({ currentTarget: img, clientX, clientY }: PointerEvent<HTMLImageElement>) => {
    if (grab.current) pose(img, clientX - grab.current.x, clientY - grab.current.y, 1.06)
  }

  const release = ({ currentTarget: img }: PointerEvent<HTMLImageElement>) => {
    if (!grab.current) return
    grab.current = null
    delete img.dataset.held
    img.style.transform = ""
  }

  return (
    <span className="about-pull">
      <Image className="about-photo" src="/images/about-photo.png" alt="Trung Vo" width={82} height={82} priority draggable={false}
        onPointerDown={down} onPointerMove={move} onPointerUp={release} onPointerCancel={release} />
    </span>
  )
}
