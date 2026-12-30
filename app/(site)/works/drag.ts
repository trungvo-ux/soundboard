const SLOP = 5 // px before a press counts as a drag rather than a click

// Mouse grab-and-throw for a scroller. Touch and trackpads already scroll natively, so they're left alone.
export function drag(scroller: HTMLElement, axis: "x" | "y", { grab, release }: { grab?: () => void; release: (velocity: number) => void }) {
  let start = 0
  let last = 0
  let time = 0
  let velocity = 0 // scroll px per ms
  let dragging = false

  const move = (event: PointerEvent) => {
    const at = axis === "x" ? event.clientX : event.clientY
    if (!dragging) {
      if (Math.abs(at - start) < SLOP) return
      dragging = true
      scroller.dataset.dragging = ""
      grab?.()
    }
    const delta = last - at
    velocity = delta / Math.max(1, event.timeStamp - time)
    last = at
    time = event.timeStamp
    scroller.scrollBy(axis === "x" ? { left: delta, behavior: "instant" } : { top: delta, behavior: "instant" })
  }

  const swallow = (event: Event) => { event.preventDefault(); event.stopPropagation() }

  const up = (event: PointerEvent) => {
    window.removeEventListener("pointermove", move)
    window.removeEventListener("pointerup", up)
    window.removeEventListener("pointercancel", up)
    if (!dragging) return
    delete scroller.dataset.dragging
    // The click that follows a drag must not open a card or press a button.
    window.addEventListener("click", swallow, { capture: true, once: true })
    setTimeout(() => window.removeEventListener("click", swallow, { capture: true }))
    release(event.timeStamp - time > 80 ? 0 : velocity) // held still before letting go: no throw
  }

  const down = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return
    start = last = axis === "x" ? event.clientX : event.clientY
    time = event.timeStamp
    velocity = 0
    dragging = false
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
  }

  const native = (event: Event) => event.preventDefault() // no ghost-image drag
  scroller.addEventListener("pointerdown", down)
  scroller.addEventListener("dragstart", native)
  return () => {
    scroller.removeEventListener("pointerdown", down)
    scroller.removeEventListener("dragstart", native)
    window.removeEventListener("pointermove", move)
    window.removeEventListener("pointerup", up)
    window.removeEventListener("pointercancel", up)
  }
}
