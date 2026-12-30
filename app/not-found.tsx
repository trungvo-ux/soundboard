import Link from "next/link"
import { SkipIntro } from "./(site)/skip-intro"

export default function NotFound() {
  return (
    <main id="main-content" className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
      <SkipIntro />
      <h1 className="text-[clamp(8rem,32vw,24rem)] leading-none font-semibold tracking-tighter">404</h1>
      <p className="text-lg text-balance text-muted-foreground">Surprised that my portfolio has a 404 page?</p>
      <Link
        href="/"
        className="inline-flex min-h-11 items-center rounded-full bg-foreground px-6 text-sm font-medium text-background transition-transform duration-150 ease-out active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground motion-reduce:transition-none"
      >
        Back home
      </Link>
    </main>
  )
}
