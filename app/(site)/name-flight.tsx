"use client"

import { useEffect } from "react"

const DURATION = 750

// Menu open/close on mid-size screens: the name lifts off one spot, arcs gently toward you and lands on the other.
export function NameFlight() {
  useEffect(() => {
    const sandwich = document.querySelector<HTMLElement>(".sandwich")
    const side = document.querySelector<HTMLElement>(".intro-name-side")
    const top = document.querySelector<HTMLElement>(".intro-name-top")
    if (!sandwich || !side || !top) return
    let running: Animation[] = []
    let toggled = -Infinity

    const observer = new MutationObserver(() => {
      // Same range as name.css: under 960 there is no side spot, from 1440 the side name stays.
      if (!window.matchMedia("(min-width: 960px) and (max-width: 1439px) and (prefers-reduced-motion: no-preference)").matches) return
      const open = sandwich.dataset.open === "true"
      const now = performance.now()
      const spammed = now - toggled < DURATION
      toggled = now
      running.forEach((animation) => animation.cancel())
      // Toggled again before the last flight landed: show no name until it settles, then fade into place.
      if (spammed) {
        running = [top, side].map((name) => name.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: 0.75 }], { duration: 1000 }))
        return
      }
      // Layout offsets ignore the card's own movement. The side spot is pulled up half its height by CSS.
      const dx = side.offsetLeft - top.offsetLeft
      const dy = side.offsetTop - side.offsetHeight / 2 - top.offsetTop
      // One low curve from the side spot, up past the board's corner and settling onto the top spot from above.
      const curve = (t: number, a: number, b: number, c: number, d: number) =>
        (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d
      // A curve slows down where it bends, which reads as a stop. So step along it by distance, not by t.
      const path = Array.from({ length: 201 }, (_, i) => ({
        x: curve(i / 200, dx, dx, top.offsetWidth * 0.2, 0),
        y: curve(i / 200, dy, -96, -56, 0),
      }))
      const along = [0]
      for (let i = 1; i < path.length; i++) along.push(along[i - 1] + Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y))
      const frames = Array.from({ length: 61 }, (_, i): Keyframe => {
        const t = i / 60
        const distance = t * along[200]
        const next = Math.max(1, along.findIndex((length) => length >= distance - 0.001))
        const part = (distance - along[next - 1]) / (along[next] - along[next - 1] || 1)
        const x = path[next - 1].x + (path[next].x - path[next - 1].x) * part
        const y = path[next - 1].y + (path[next].y - path[next - 1].y) * part
        const near = Math.sin(Math.PI * t) // 0 at both ends, 1 mid-flight: how close it is to you
        return {
          transform: `translate(${x}px, ${y}px) scale(${1 + 0.1 * near}) rotate(${-2 * near}deg)`,
          textShadow: `0 ${8 * near}px ${14 * near}px rgb(0 0 0 / ${0.12 * near})`,
          opacity: 1,
        }
      })
      const timing = { duration: DURATION, easing: "cubic-bezier(0.4, 0.1, 0.3, 1)" }
      running = [
        top.animate(open ? frames : frames.reverse(), timing),
        side.animate([{ opacity: 0 }, { opacity: 0 }], timing), // one name on screen at a time
      ]
    })
    observer.observe(sandwich, { attributeFilter: ["data-open"] })
    return () => {
      observer.disconnect()
      running.forEach((animation) => animation.cancel())
    }
  }, [])
  return null
}
