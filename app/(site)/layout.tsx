import { PageShell } from "@/components/page-shell"
import { Sandwich } from "./sandwich"

// The menu shell lives in the layout so it survives page changes.
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <PageShell>
      <Sandwich>{children}</Sandwich>
    </PageShell>
  )
}
