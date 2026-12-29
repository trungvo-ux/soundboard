"use client"

import { Stage, type Act } from "../kit"
import "./tiles.css"

// watsonx.data GPU acceleration: the same Presto query on CPU and on GPU; the GPU run finishes first.
type S = { cpu: number; gpu: number }
const initial: S = { cpu: 0, gpu: 0 }
const poster: S = { cpu: 62, gpu: 100 }

async function script(a: Act<S>) {
  await a.wait(900)
  for (let t = 1; t <= 20; t++) {
    await a.put({ cpu: Math.min(100, t * 3.1), gpu: Math.min(100, t * 12) })
    await a.wait(90)
  }
  await a.wait(3600)
}

export function WatsonxTile() {
  return (
    <Stage width={460} height={300} compact={{ below: 520, width: 343, height: 360 }} initial={initial} poster={poster} script={script} play="once" className="t-watsonx">
      {(s) => (
        <div className="t-race">
          <span className="t-race-q">SELECT … FROM orders</span>
          {([["CPU", s.cpu], ["GPU", s.gpu]] as const).map(([label, v]) => (
            <div className="t-lane" key={label}>
              <span className="t-lane-label">{label}</span>
              <span className="t-lane-track"><i style={{ width: `${v}%` }} data-gpu={label === "GPU" || undefined} /></span>
              <span className="t-lane-done" data-on={v >= 100 || undefined}>Done</span>
            </div>
          ))}
        </div>
      )}
    </Stage>
  )
}
