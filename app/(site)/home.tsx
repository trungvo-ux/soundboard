"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { HomeExperience } from "@/components/home-experience"
import { NameFlight } from "@/app/(site)/name-flight"
import { introPlayed, skipIntro } from "./played"
import { Trace } from "./trace"

export function Home() {
  const [first, setFirst] = useState(() => !introPlayed())
  const [late, setLate] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  // Until this runs, intro.css clears the dark by itself after a few seconds. If it already has, skip the intro.
  useLayoutEffect(() => {
    const rescue = root.current!.querySelector(".intro-night")?.getAnimations()[0]
    const cleared = Number(rescue?.currentTime ?? 0) >= Number(rescue?.effect?.getTiming().delay ?? Infinity)
    root.current!.dataset.live = ""
    if (!cleared) return
    setLate(true)
    setFirst(false)
  }, [])
  useEffect(skipIntro, [])
  return (
    <div ref={root} className="intro-home" data-return={!first || undefined} data-late={late || undefined}>
      <h1 className="intro-name intro-name-side">Trung Vo<span>Product Designer</span><span>IBM</span></h1>
      <p className="intro-name intro-name-top" aria-hidden="true">Trung Vo<span>Product Designer</span><span>IBM</span></p>
      <HomeExperience outlineFirst={first} revealDelay={first ? 2300 : 0} />
      <NameFlight />
      {first ? <Trace /> : null}
    </div>
  )
}
