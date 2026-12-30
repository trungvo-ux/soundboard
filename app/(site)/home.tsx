"use client"

import { useEffect, useState } from "react"
import { HomeExperience } from "@/components/home-experience"
import { NameFlight } from "@/app/(site)/name-flight"
import { introPlayed, skipIntro } from "./played"
import { Trace } from "./trace"

export function Home() {
  const [first] = useState(() => !introPlayed())
  useEffect(skipIntro, [])
  return (
    <div className="intro-home" data-return={!first || undefined}>
      <h1 className="intro-name intro-name-side">Trung Vo<span>Product Designer</span><span>IBM</span></h1>
      <p className="intro-name intro-name-top" aria-hidden="true">Trung Vo<span>Product Designer</span><span>IBM</span></p>
      <HomeExperience outlineFirst={first} revealDelay={first ? 2300 : 0} />
      <NameFlight />
      {first ? <Trace /> : null}
    </div>
  )
}
