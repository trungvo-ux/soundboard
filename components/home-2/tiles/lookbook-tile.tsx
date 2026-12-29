"use client"

import { Bar, Collapse, Stage, type Act } from "../kit"
import "./tiles.css"

// Lookbook: an agent asks the MCP for design references and gets ranked picks back.
const PICKS = [
  { n: 1, source: "Mobbin" },
  { n: 2, source: "Godly" },
  { n: 3, source: "Awwwards" },
]
type S = { asked: boolean; shown: number }
const initial: S = { asked: false, shown: 0 }
const poster: S = { asked: true, shown: PICKS.length }

async function script(a: Act<S>) {
  await a.wait(800)
  await a.set({ asked: true })
  await a.wait(900)
  for (let i = 1; i <= PICKS.length; i++) {
    await a.set({ shown: i })
    await a.wait(450)
  }
  await a.wait(3400)
}

export function LookbookTile() {
  return (
    <Stage width={460} height={300} compact={{ below: 520, width: 343, height: 360 }} initial={initial} poster={poster} script={script} play="once" className="t-lookbook">
      {(s) => (
        <div className="t-chat">
          <Collapse open={s.asked} reveal="drop" from="below">
            <span className="t-chat-q">find me a fintech dashboard</span>
          </Collapse>
          <div className="t-picks">
            {PICKS.map((p, i) => (
              <div className="t-pick" data-on={s.shown > i || undefined} key={p.n}>
                <span className="t-pick-img"><Bar w="60%" h={6} tone={2} /><Bar w="40%" h={6} tone={1} /></span>
                <span className="t-pick-meta">{p.n} · {p.source}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Stage>
  )
}
