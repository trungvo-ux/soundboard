"use client"

import { useEffect, useRef, useState } from "react"
import { playIntroSound } from "./intro-sound"

// Draws the blueprint as strokes, measured from the existing cells so it lines up with the board.
export function Trace() {
  const night = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState<"night" | "drain" | "day" | "gone">("night")
  // Leave the light strips up long enough for Safari to read them.
  useEffect(() => {
    if (stage !== "day") return
    const timer = window.setTimeout(() => setStage("gone"), 300)
    return () => window.clearTimeout(timer)
  }, [stage])
  useEffect(() => {
    const blueprint = document.querySelector<HTMLElement>(".home-soundboard-blueprint")
    if (!blueprint || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const ns = "http://www.w3.org/2000/svg"
    const svg = document.createElementNS(ns, "svg")
    svg.setAttribute("class", "intro-trace")
    let count = 0
    // Reuses the shapes on a resize, so lines move into place without starting their animation over.
    const rect = (x: number, y: number, width: number, height: number, rx: number, delay: number) => {
      const shape = svg.children[count++] ?? svg.appendChild(document.createElementNS(ns, "rect"))
      Object.entries({ x, y, width, height, rx, pathLength: 1 }).forEach(([k, v]) => shape.setAttribute(k, String(v)))
      ;(shape as SVGRectElement).style.animationDelay = `${delay}ms`
    }
    // Graph paper behind the board, spaced so its heavy lines run through the gaps between the keys.
    const page = blueprint.closest<HTMLElement>(".home-page")!
    const graph = document.createElementNS(ns, "svg")
    graph.setAttribute("class", "intro-graph")
    graph.setAttribute("aria-hidden", "true")
    const [minor, major] = ["minor", "major"].map((weight) => {
      const path = graph.appendChild(document.createElementNS(ns, "path"))
      path.dataset.weight = weight
      return path
    })
    const scale = Number(getComputedStyle(blueprint).scale) || 1
    const rule = (grid: HTMLElement) => {
      const pads = grid.querySelectorAll<HTMLElement>(".home-blueprint-pad")
      const stepX = ((pads[1].offsetLeft - pads[0].offsetLeft) * scale) / 4
      const stepY = ((pads[4].offsetTop - pads[0].offsetTop) * scale) / 4
      if (stepX <= 0 || stepY <= 0) return
      // The board draws in the middle of the screen: between two columns, but halfway down a row.
      const x = page.offsetWidth / 2
      const y = window.innerHeight / 2
      const lines = { minor: "", major: "" }
      for (let i = -Math.ceil(x / stepX); i * stepX <= x; i++) lines[i % 4 ? "minor" : "major"] += `M${x + i * stepX} 0V${page.offsetHeight}`
      for (let i = -Math.ceil(y / stepY); y + i * stepY <= page.offsetHeight; i++) lines[(i + 2) % 4 ? "minor" : "major"] += `M0 ${y + i * stepY}H${page.offsetWidth}`
      minor.setAttribute("d", lines.minor)
      major.setAttribute("d", lines.major)
    }
    const draw = () => {
      count = 0
      const grid = blueprint.firstElementChild as HTMLElement
      rule(grid)
      rect(0.5, 0.5, blueprint.offsetWidth - 1, blueprint.offsetHeight - 1, 14, 0)
      rect(grid.offsetLeft, grid.offsetTop, grid.offsetWidth, grid.offsetHeight, 5, 80)
      grid.querySelectorAll<HTMLElement>(":scope > span").forEach((cell, index) => {
        const delay = 180 + index * 30
        rect(cell.offsetLeft, cell.offsetTop, cell.offsetWidth, cell.offsetHeight, 5, delay)
        const dot = cell.firstElementChild as HTMLElement | null
        if (dot) rect(cell.offsetLeft + 1 + dot.offsetLeft, cell.offsetTop + 1 + dot.offsetTop, dot.offsetWidth, dot.offsetHeight, Math.min(dot.offsetWidth, dot.offsetHeight) / 2, delay + 80)
      })
    }
    draw()
    blueprint.append(svg)
    page.prepend(graph)
    const silence = playIntroSound(page)
    night.current?.setAttribute("data-run", "") // drain starts on the same clock as the trace
    const observer = new ResizeObserver(draw)
    observer.observe(blueprint)
    observer.observe(page)
    return () => { observer.disconnect(); svg.remove(); graph.remove(); silence() }
  }, [])

  if (stage === "gone") return null
  const top = stage === "night" ? "dark" : "light"
  const bottom = stage === "day" ? "light" : "dark"
  // iPhone browsers tint their bars from the fixed element at each screen edge: its plain background, blending ignored.
  // They only look again when one is added or removed, so the keys swap in a new strip as the dark drains past.
  return (
    <>
      <div ref={night} className="intro-night" aria-hidden="true" onAnimationStart={() => setStage("drain")} onAnimationEnd={() => setStage("day")} />
      <div key={`top-${top}`} className="edge-strip" data-edge="top" data-tone={top} aria-hidden="true" />
      <div key={`bottom-${bottom}`} className="edge-strip" data-edge="bottom" data-tone={bottom} aria-hidden="true" />
    </>
  )
}
