import { PHONE } from "@/components/click-sound"

// Times are ms from the start of the intro; keep in step with trace.tsx and intro.css.
const DRAIN = 1500
const scale = [0, 2, 4, 7, 9] // major pentatonic, so the run climbs without a sour note

function envelope(context: BaseAudioContext, out: AudioNode, at: number, peak: number, attack: number, length: number) {
  const gain = context.createGain()
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(peak, at + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
  gain.connect(out)
  return gain
}

function tone(context: BaseAudioContext, out: AudioNode, at: number, type: OscillatorType, from: number, to: number, peak: number, length: number) {
  const source = context.createOscillator()
  source.type = type
  source.frequency.setValueAtTime(from, at)
  source.frequency.exponentialRampToValueAtTime(to, at + length)
  source.connect(envelope(context, out, at, peak, 0.004, length))
  source.start(at)
  source.stop(at + length)
}

function noise(context: BaseAudioContext, out: AudioNode, at: number, from: number, to: number, peak: number, attack: number, length: number) {
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * length), context.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  const source = context.createBufferSource()
  source.buffer = buffer
  const filter = context.createBiquadFilter()
  filter.type = "bandpass"
  filter.Q.value = 0.9
  filter.frequency.setValueAtTime(from, at)
  filter.frequency.exponentialRampToValueAtTime(to, at + length)
  source.connect(filter).connect(envelope(context, out, at, peak, attack, length))
  source.start(at)
}

// Queues every sound still ahead of `elapsed`, so sound allowed partway through joins in time.
function scheduleIntro(context: AudioContext, master: AudioNode, elapsed: number) {
  const cue = (ms: number, sound: (at: number) => void) => { if (ms >= elapsed) sound(context.currentTime + (ms - elapsed) / 1000) }

  // Drawing: a soft tick for every second cell as its outline starts, climbing the scale.
  for (let i = 0; i < 10; i++) {
    const pitch = 523.25 * 2 ** ((scale[i % 5] + 12 * Math.floor(i / 5)) / 12)
    cue(180 + i * 60, (at) => {
      tone(context, master, at, "sine", pitch, pitch, 0.24, 0.11)
      noise(context, master, at, 5200, 3800, 0.1, 0.002, 0.03)
    })
  }
  // The dark drains down the screen: air falling with it.
  cue(DRAIN, (at) => noise(context, master, at, 2600, 220, 0.7, 0.36, 0.75))
}

// The board lands: a low thock with a key click on top.
function land(context: AudioContext, master: AudioNode) {
  const at = context.currentTime
  tone(context, master, at, "sine", 190, 70, 0.7, 0.2)
  tone(context, master, at, "triangle", 1046.5, 1046.5, 0.12, 0.28)
  noise(context, master, at, 2400, 1200, 0.3, 0.002, 0.04)
}

// Browsers block sound until the visitor has interacted with the site (Chrome relaxes this for frequent visitors).
// Blocked means silence, and a click or key during the intro brings in the sounds that are left.
export function playIntroSound(page: HTMLElement) {
  if (document.hidden || window.matchMedia(PHONE).matches) return () => {}
  const start = performance.now()
  const context = new AudioContext()
  const master = context.createGain()
  master.gain.value = 0.5
  master.connect(context.destination)
  let timer = 0
  let scheduled = false
  const begin = () => {
    if (scheduled || context.state !== "running") return
    scheduled = true
    scheduleIntro(context, master, performance.now() - start)
  }
  const unlock = () => { if (context.state === "suspended") void context.resume().catch(() => undefined) }
  const events = ["pointerdown", "pointerup", "keydown"]
  // Waits for the reveal itself, so a slow computer never hears the board land before it does.
  const reveal = new MutationObserver(() => {
    if (page.dataset.intro !== "done") return
    reveal.disconnect()
    if (context.state === "running") land(context, master)
    timer = window.setTimeout(stop, 700)
  })
  const hide = () => { if (document.hidden) stop() } // switched tab partway: no sound from the background
  const stop = () => {
    window.clearTimeout(timer)
    reveal.disconnect()
    context.removeEventListener("statechange", begin)
    document.removeEventListener("visibilitychange", hide)
    events.forEach((name) => window.removeEventListener(name, unlock))
    if (context.state !== "closed") void context.close()
  }
  reveal.observe(page, { attributeFilter: ["data-intro"] })
  context.addEventListener("statechange", begin)
  document.addEventListener("visibilitychange", hide)
  events.forEach((name) => window.addEventListener(name, unlock))
  begin()
  return stop
}
