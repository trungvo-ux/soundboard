"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import { Play, X } from "lucide-react"
import "./playground.css"

// Throwaway: the Playground overlay, Hush first. Hush is served from its own export (launch config "hush"),
// so none of its files are copied into this repo.
const HUSH = "http://localhost:4173/"

export default function Page() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false) // the frame only exists while open, so closing silences it

  return (
    <main className="play">
      <button type="button" className="play-card" aria-label="Try Hush" onClick={() => { setOpen(true); dialog.current?.showModal() }}>
        <Image src="/uploads/hush-muxnjlwq.jpg" alt="" fill sizes="(max-width: 700px) 100vw, 640px" />
        <span><Play size={16} aria-hidden="true" />Try Hush</span>
      </button>
      <dialog ref={dialog} className="play-overlay" aria-labelledby="play-title" onClose={() => setOpen(false)}>
        <button type="button" className="play-close" aria-label="Close" onClick={() => dialog.current?.close()}><X size={18} aria-hidden="true" /></button>
        <section>
          <p className="play-kicker">Hush for Mac</p>
          <h2 id="play-title">Focus, one click from your menu bar.</h2>
          <p>Hush plays calm ambient sound while you work, without another window to manage.</p>
          <dl>
            <dt>One dial</dt><dd>Play, pause and set the volume.</dd>
            <dt>Four sounds</dt><dd>Rain, ocean, white noise and fire.</dd>
            <dt>No gaps</dt><dd>Sounds crossfade when you switch.</dd>
          </dl>
          <p className="play-hint">Try it: turn the dial, then pick a sound.</p>
        </section>
        {open ? <iframe src={HUSH} title="Hush, ambient sound" allow="autoplay" /> : null}
      </dialog>
    </main>
  )
}
