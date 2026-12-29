"use client"

import { Count, Stage, type Act } from "../kit"
import "./tiles.css"

// Zeme redesign: two results from the study, rolling in.
type S = { onboarded: number; completion: number }
const initial: S = { onboarded: 0, completion: 0 }
const poster: S = { onboarded: 54, completion: 30 }

async function script(a: Act<S>) {
  await a.wait(700)
  await a.set({ onboarded: 54 })
  await a.wait(900)
  await a.set({ completion: 30 })
  await a.wait(3600)
}

export function RedesignTile() {
  return (
    <Stage width={256} height={300} compact={{ below: 520, width: 343, height: 360 }} initial={initial} poster={poster} script={script} play="once" className="t-redesign">
      {(s) => (
        <div className="t-stat">
          <span className="t-stat-lead">Onboarded without friction</span>
          <Count className="t-stat-num" value={s.onboarded} format={(n) => `${Math.round(n)}%`} />
          <span className="t-stat-lead">Application completion</span>
          <Count className="t-stat-num t-stat-num--sm" value={s.completion} format={(n) => `+${Math.round(n)}%`} />
        </div>
      )}
    </Stage>
  )
}
