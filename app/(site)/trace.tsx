"use client"

import { useEffect, useRef } from "react"

// Draws the blueprint as strokes, measured from the existing cells so it lines up with the board.
export function Trace() {
  const night = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const blueprint = document.querySelector<HTMLElement>(".home-soundboard-blueprint")
    if (!blueprint || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const ns = "http://www.w3.org/2000/svg"
    const svg = document.createElementNS(ns, "svg")
    svg.setAttribute("class", "intro-trace")
    const rect = (x: number, y: number, width: number, height: number, rx: number, delay: number) => {
      const shape = document.createElementNS(ns, "rect")
      Object.entries({ x, y, width, height, rx, pathLength: 1 }).forEach(([k, v]) => shape.setAttribute(k, String(v)))
      shape.style.animationDelay = `${delay}ms`
      svg.append(shape)
    }
    const draw = () => {
      svg.replaceChildren()
      const grid = blueprint.firstElementChild as HTMLElement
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
    night.current?.setAttribute("data-run", "") // drain starts on the same clock as the trace
    const observer = new ResizeObserver(draw)
    observer.observe(blueprint)
    return () => { observer.disconnect(); svg.remove() }
  }, [])

  return <div ref={night} className="intro-night" aria-hidden="true" />
}
