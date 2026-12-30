"use client"

import { useEffect, useState } from "react"

type Row = { name: string; note: string; when: string; href?: string }
type Spot = { name: string; top: number; height: number; glide: boolean; on: boolean }

// One highlight for every row: it glides between them and fades out once you leave the list.
export function Entries({ sections }: { sections: { title: string; rows: Row[] }[] }) {
  const [spot, setSpot] = useState<Spot | null>(null)

  useEffect(() => {
    const clear = () => setSpot(null) // the rows move on resize
    window.addEventListener("resize", clear)
    return () => window.removeEventListener("resize", clear)
  }, [])

  const move = (name: string, row: HTMLElement) => {
    // Measured from the page column: the sections animate, so offsetTop would be relative to them.
    const top = row.getBoundingClientRect().top - row.closest("main")!.getBoundingClientRect().top
    setSpot((last) => ({ name, top, height: row.offsetHeight, glide: last?.on ?? false, on: true }))
  }

  // Keep the last position while it fades, so it does not jump.
  const leave = () => setSpot((last) => last && { ...last, on: false })

  return (
    <>
      <span
        className="about-highlight"
        aria-hidden="true"
        data-on={spot?.on ?? false}
        data-glide={spot?.glide}
        style={spot ? { transform: `translateY(${spot.top}px)`, height: spot.height } : undefined}
      />
      <div className="about-entries" onBlur={({ currentTarget, relatedTarget }) => { if (!currentTarget.contains(relatedTarget)) leave() }}>
      {sections.map(({ title, rows }) => (
        <section key={title} aria-labelledby={title}>
          <h2 id={title}>{title}</h2>
          <ul onPointerLeave={leave}>
            {rows.map(({ name, note, when, href }) => {
              const Target = href ? "a" : "div"
              return (
              <li
                key={name}
                data-active={spot?.on === true && spot.name === name}
                onPointerEnter={({ currentTarget }) => move(name, currentTarget)}
                // Keyboard only: a clicked link keeps focus and would relight with no cursor there.
                onFocus={({ currentTarget, target }) => { if (target.matches(":focus-visible")) move(name, currentTarget) }}
              >
                <Target {...(href && { href, target: "_blank", rel: "noreferrer" })}>
                <span>
                  <span className="sr-only">{name}</span>
                  <span className="about-roll" aria-hidden="true">
                    {Array.from(name, (letter, i) => <span key={i} style={{ transitionDelay: `${i * 18}ms` }}>{letter}</span>)}
                  </span>
                  <small>{note}</small>
                </span>
                <span>{when}</span>
                </Target>
              </li>
              )
            })}
          </ul>
        </section>
      ))}
      </div>
    </>
  )
}
