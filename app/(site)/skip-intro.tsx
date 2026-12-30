"use client"

import { useEffect } from "react"
import { skipIntro } from "./played"

// For pages outside the shell, like the 404.
export function SkipIntro() {
  useEffect(skipIntro, [])
  return null
}
