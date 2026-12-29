"use client"

import { useSyncExternalStore, type ReactNode } from "react"

const query = "(min-width: 640px)"
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(query)
  mq.addEventListener("change", cb)
  return () => mq.removeEventListener("change", cb)
}

/** Keeps the Stage's wide design on desktop, where tile shapes are fixed by aspect ratio; mobile falls back to compact. */
export function WidePanel({ children }: { children: ReactNode }) {
  const wide = useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false)
  return <div className="h2-panel" aria-hidden="true" data-ss-wide={wide ? "" : undefined}>{children}</div>
}
