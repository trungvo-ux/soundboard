"use client"

import { useEffect, useRef, useState } from "react"

const PIECES = ".about-pull, h1, section"
const SNAP = 48 // px from home that counts as back in place
const GRAVITY = 2600 // px/s²
const SIZE = 1 // loose pieces keep their full size

type Body = { piece: HTMLElement; cx: number; cy: number; w: number; h: number; x: number; y: number; vx: number; vy: number; turn: number; spin: number }

// Half the width and height of a tilted box.
const reach = ({ w, h, turn }: Body) => [(Math.abs(Math.cos(turn)) * w + Math.abs(Math.sin(turn)) * h) / 2, (Math.abs(Math.sin(turn)) * w + Math.abs(Math.cos(turn)) * h) / 2]

const draw = ({ piece, x, y, turn }: Body) => { piece.style.transform = `translate(${x}px, ${y}px) rotate(${turn}rad) scale(${SIZE})` }

// One tick of gravity. Lowest pieces go first, so the ones above can land on them. Returns whether anything moved.
function step(bodies: Body[], held: Body | null, dt: number) {
  const settled: Body[] = []
  let moving = false
  for (const body of [...bodies].sort((a, b) => b.cy + b.y - (a.cy + a.y))) {
    if (body === held) continue
    const before = [body.x, body.y, body.turn]
    body.vy += GRAVITY * dt
    body.x += body.vx * dt
    body.y += body.vy * dt
    body.turn += body.spin * dt
    const [hw, hh] = reach(body)
    const left = Math.min(hw + 8, window.innerWidth / 2)
    const right = Math.max(window.innerWidth - hw - 8, window.innerWidth / 2)
    if (body.cx + body.x < left || body.cx + body.x > right) {
      body.x = Math.min(right, Math.max(left, body.cx + body.x)) - body.cx
      body.vx *= -0.5
    }
    let floor = window.innerHeight - 8
    for (const under of settled) {
      const [uw, uh] = reach(under)
      if (Math.abs(under.cx + under.x - body.cx - body.x) < hw + uw - 24) floor = Math.min(floor, under.cy + under.y - uh)
    }
    floor = Math.max(floor, hh * 2 + 8) // a tall pile overlaps rather than leaving the screen
    if (body.cy + body.y + hh >= floor) {
      body.y = floor - hh - body.cy
      const hard = body.vy > 200
      body.vy = hard ? -body.vy * 0.28 : 0
      body.vx *= hard ? 0.7 : 0.85
      body.spin *= hard ? 0.4 : 0
      // Ease down to a slight lean, the way a sheet settles.
      const lean = Math.max(-0.07, Math.min(0.07, body.turn))
      body.turn += (lean - body.turn) * Math.min(1, dt * 10)
    }
    settled.push(body)
    if (Math.abs(body.x - before[0]) + Math.abs(body.y - before[1]) > 0.2 || Math.abs(body.turn - before[2]) > 0.002) moving = true
  }
  return moving
}

// Knocks the page into pieces that fall and pile up; drag each one home. A dashed slot shows where the held piece goes.
export function Shambles() {
  const [broken, setBroken] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const slot = useRef<HTMLSpanElement>(null)
  const stop = useRef<() => void>(null)

  const start = () => {
    const main = button.current!.closest("main")!
    const pieces = [...main.querySelectorAll<HTMLElement>(PIECES)]
    // The entrance animation holds transform, so it has to go before anything can move.
    for (const child of main.children as HTMLCollectionOf<HTMLElement>) child.style.animation = "none"
    main.dataset.shambles = "true"
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const lanes = window.innerWidth > 700 ? 3 : 2
    let bodies: Body[] = pieces.map((piece, i) => {
      const home = piece.getBoundingClientRect()
      piece.dataset.loose = "true"
      // A knock: a hop and some spin, thrown toward its own lane so they land apart.
      const cx = home.left + home.width / 2
      const lane = (window.innerWidth * ((i % lanes) + 0.3 + Math.random() * 0.4)) / lanes
      const spin = (Math.random() - 0.5) * 4
      return { piece, cx, cy: home.top + home.height / 2, w: piece.offsetWidth * SIZE, h: piece.offsetHeight * SIZE, x: 0, y: 0, vx: (lane - cx) / 0.6, vy: -200 - Math.random() * 500, turn: 0, spin }
    })

    let held: { body: Body; x: number; y: number; at: number } | null = null
    let frame = 0
    let last = 0
    const tick = (now: number) => {
      const moving = step(bodies, held?.body ?? null, Math.min(0.032, (now - last) / 1000))
      last = now
      bodies.forEach(draw)
      frame = moving || held ? requestAnimationFrame(tick) : 0
    }
    const wake = () => {
      if (calm) {
        // Reduced motion: work out where everything lands and put it there.
        for (let i = 0; i < 300; i++) step(bodies, held?.body ?? null, 0.016)
        bodies.forEach(draw)
      } else if (!frame) {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }

    const down = (event: PointerEvent) => {
      const piece = (event.target as HTMLElement).closest<HTMLElement>("[data-loose]")
      const body = bodies.find((other) => other.piece === piece)
      if (!body) return
      event.preventDefault()
      body.piece.setPointerCapture(event.pointerId)
      held = { body, x: event.clientX - body.x, y: event.clientY - body.y, at: event.timeStamp }
      body.piece.dataset.held = "true"
      Object.assign(body, { vx: 0, vy: 0, spin: 0, turn: 0 })
      const page = main.getBoundingClientRect()
      const { offsetWidth: width, offsetHeight: height } = body.piece
      Object.assign(slot.current!.style, { display: "block", left: `${body.cx - width / 2 - page.left}px`, top: `${body.cy - height / 2 - page.top}px`, width: `${width}px`, height: `${height}px` })
      draw(body)
      wake()
    }
    const move = (event: PointerEvent) => {
      if (!held) return
      const { body } = held
      const x = event.clientX - held.x
      const y = event.clientY - held.y
      // Remember how fast it was going, so letting go throws it.
      const dt = Math.max(0.008, (event.timeStamp - held.at) / 1000)
      body.vx = Math.max(-1500, Math.min(1500, (x - body.x) / dt))
      body.vy = Math.max(-1500, Math.min(1500, (y - body.y) / dt))
      held.at = event.timeStamp
      body.x = x
      body.y = y
      draw(body)
    }
    const up = (event: PointerEvent) => {
      if (!held) return
      const { body, at } = held
      held = null
      delete body.piece.dataset.held
      slot.current!.style.display = ""
      if (event.timeStamp - at > 80) body.vx = body.vy = 0 // held still, then let go: it just drops
      if (Math.hypot(body.x, body.y) > SNAP) return wake()
      delete body.piece.dataset.loose
      body.piece.style.transform = ""
      bodies = bodies.filter((other) => other !== body)
      if (!bodies.length) stop.current?.()
      else wake()
    }

    const events = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up } as const
    for (const [name, handler] of Object.entries(events)) main.addEventListener(name, handler as EventListener)
    const end = () => {
      cancelAnimationFrame(frame)
      for (const [name, handler] of Object.entries(events)) main.removeEventListener(name, handler as EventListener)
      window.removeEventListener("resize", end)
      for (const piece of pieces) {
        delete piece.dataset.loose
        delete piece.dataset.held
        piece.style.transform = ""
      }
      slot.current?.removeAttribute("style")
      delete main.dataset.shambles
      stop.current = null
      setBroken(false)
    }
    window.addEventListener("resize", end)
    stop.current = end
    setBroken(true)
    wake()
  }

  useEffect(() => () => stop.current?.(), [])

  return (
    <>
      <span ref={slot} className="about-slot" aria-hidden="true" />
      <button ref={button} type="button" className="about-shambles" onClick={() => (stop.current ? stop.current() : start())}>
        {broken ? "Put it back" : "Shambles"}
      </button>
    </>
  )
}
