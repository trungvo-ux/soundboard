"use client"

import { useEffect, useRef, useState } from "react"

type Tone = "dark" | "light" | null

// Phone menu: iPhone browsers tint their bars from a fixed strip at each screen edge (see trace.tsx), and only look
// again when one is added or removed. So each edge gets a strip as the page's edge passes it, then drops the light one.
export function EdgeStrips({ open, phones }: { open: boolean; phones: string }) {
  const [top, setTop] = useState<Tone>(null)
  const [bottom, setBottom] = useState<Tone>(null)
  const used = useRef(false)
  useEffect(() => {
    if (open) used.current = window.matchMedia(phones).matches
    if (!used.current) return
    // The page slides down off the screen and back up. It covers all but the last few pixels in 500 of its 750ms.
    const far = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 500
    const at = (ms: number, run: () => void) => window.setTimeout(run, ms)
    const timers = open
      ? [at(0, () => setTop("dark")), at(far, () => setBottom("dark"))]
      : [at(0, () => setBottom("light")), at(150, () => setBottom(null)), at(far, () => setTop("light")), at(far + 150, () => setTop(null))]
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [open, phones])
  return (
    <>
      {top ? <div key={`top-${top}`} className="edge-strip" data-edge="top" data-tone={top} aria-hidden="true" /> : null}
      {bottom ? <div key={`bottom-${bottom}`} className="edge-strip" data-edge="bottom" data-tone={bottom} aria-hidden="true" /> : null}
    </>
  )
}
