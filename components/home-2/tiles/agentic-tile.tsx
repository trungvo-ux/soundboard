"use client"

import { Bubble, Notification, Phone, Stage, Thread, type Act } from "../kit"
import "./tiles.css"

// Zeme Agentic Search: a renter texts what they want, the agent answers with a
// listing, then keeps working and pings when a new match lands.
type S = { asked: boolean; typing: boolean; reply: boolean; card: boolean; ping: boolean }
const initial: S = { asked: false, typing: false, reply: false, card: false, ping: false }
const poster: S = { asked: true, typing: false, reply: true, card: true, ping: true }

async function script(a: Act<S>) {
  await a.wait(900)
  await a.set({ asked: true })
  await a.wait(700)
  await a.set({ typing: true })
  await a.wait(1300)
  await a.set({ typing: false, reply: true })
  await a.wait(600)
  await a.set({ card: true })
  await a.wait(1800)
  await a.set({ ping: true })
  await a.wait(3200)
}

export function AgenticTile() {
  return (
    <Stage
      width={664}
      height={300}
      compact={{ below: 520, width: 343, height: 360 }}
      initial={initial}
      poster={poster}
      script={script}
      play="once"
      className="t-agentic"
    >
      {(s) => (
        <div className="t-agentic-wrap">
          <Phone width={250} className="t-agentic-phone">
            <Thread>
              {s.asked && <Bubble from="me">2BR under $4k near the L</Bubble>}
              {(s.typing || s.reply) && (
                <Bubble from="them" typing={s.typing}>
                  Found 3 that fit. This one is $3,850 in Bushwick.
                </Bubble>
              )}
              <div className="t-listing" data-on={s.card || undefined}>
                <span className="t-listing-img" />
                <span className="t-listing-price">$3,850</span>
                <span className="t-listing-meta">2 bd · 1 ba · Bushwick</span>
              </div>
            </Thread>
            {s.ping && <Notification banner title="Zeme" body="New 2BR match near the L, $3,700" time="now" />}
          </Phone>
        </div>
      )}
    </Stage>
  )
}
