"use client"

import { useEffect, useRef } from "react"

const INTERACTIVE_SELECTOR = [
  "a[href]",
  "button",
  "input",
  "textarea",
  "select",
  "summary",
  "[contenteditable='true']",
  "[role='button']",
  "[role='link']",
  "[role='checkbox']",
  "[role='radio']",
  "[role='switch']",
  "[role='tab']",
  "[role='menuitem']",
  "[data-click-sound]",
].join(",")

// Phones, upright or sideways: no click sound, it makes taps feel slow. iPad and desktop keep it.
export const PHONE = "(pointer: coarse) and (max-width: 700px), (pointer: coarse) and (orientation: landscape) and (max-height: 520px)"

export function ClickSound() {
  const audioRef = useRef<HTMLAudioElement>(null)

  useEffect(() => {
    const phone = window.matchMedia(PHONE)
    // Phones never play the file, so only fetch it ahead elsewhere.
    if (!phone.matches && audioRef.current) audioRef.current.preload = "auto"

    function playClick(event: MouseEvent) {
      if (phone.matches) return
      if (!(event.target instanceof Element)) return

      const interactive = event.target.closest(INTERACTIVE_SELECTOR)
      if (!interactive || interactive.getAttribute("aria-disabled") === "true") {
        return
      }
      if (interactive.closest("[data-soundboard]")) return

      // Photo cards opt in as a whole, but their upload label dispatches a
      // second click to the hidden file input. Let that input own the sound so
      // a single user gesture never produces a doubled click.
      if (
        interactive.getAttribute("data-click-sound") === "photo-card" &&
        event.target.closest("label, input")
      ) {
        return
      }

      const audio = audioRef.current
      if (!audio) return

      audio.pause()
      audio.currentTime = 0
      audio.volume = 0.45
      void audio.play().catch(() => undefined)
    }

    document.addEventListener("click", playClick)
    return () => document.removeEventListener("click", playClick)
  }, [])

  return (
    <audio
      ref={audioRef}
      src="/audio/bubble.mp3"
      preload="none"
      aria-hidden="true"
    />
  )
}
