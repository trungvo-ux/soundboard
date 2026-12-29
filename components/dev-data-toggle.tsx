"use client"

import { useEffect, useState } from "react"
import { UI_DATASETS, type UiDataset } from "@/lib/study-fixtures"

const LABELS: Record<UiDataset, string> = { demo: "Demo data", worst: "Worst case", empty: "Empty", one: "One" }

// Dev-only break-ui switch. Swaps the study fixture at getStudyLibrary() via a cookie;
// ?data= in the URL keeps the choice across reloads and shareable links.
export function DevDataToggle() {
  const [active, setActive] = useState<UiDataset>("demo")

  useEffect(() => {
    const fromUrl = new URLSearchParams(location.search).get("data") as UiDataset | null
    const fromCookie = document.cookie.match(/(?:^|; )ui-data=([^;]+)/)?.[1] as UiDataset | undefined
    const wanted = fromUrl && UI_DATASETS.includes(fromUrl) ? fromUrl : fromCookie ?? "demo"
    const frame = requestAnimationFrame(() => setActive(wanted))
    if (wanted !== fromCookie) {
      document.cookie = `ui-data=${wanted}; path=/; SameSite=Lax`
      location.reload()
    }
    return () => cancelAnimationFrame(frame)
  }, [])

  function choose(next: UiDataset) {
    document.cookie = `ui-data=${next}; path=/; SameSite=Lax`
    const url = new URL(location.href)
    if (next === "demo") url.searchParams.delete("data")
    else url.searchParams.set("data", next)
    location.replace(url)
  }

  return <div role="radiogroup" aria-label="Study data" style={{ position: "fixed", bottom: 16, left: "50%", translate: "-50% 0", zIndex: 2147483000, display: "flex", gap: 2, padding: 3, borderRadius: 999, background: "#e5e5e5", font: "500 12px/1 system-ui, sans-serif" }}>
    {UI_DATASETS.map((key) => <button key={key} type="button" role="radio" aria-checked={active === key} onClick={() => choose(key)}
      style={{ padding: "6px 10px", border: 0, borderRadius: 999, background: active === key ? "#fff" : "transparent", color: active === key ? "#111" : "#666", font: "inherit", cursor: "pointer", boxShadow: active === key ? "0 1px 2px rgb(0 0 0 / 15%)" : "none" }}>{LABELS[key]}</button>)}
  </div>
}
