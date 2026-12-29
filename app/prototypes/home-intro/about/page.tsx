import Image from "next/image"
import "./about.css"

type Row = { name: string; note: string; when: string }

const SECTIONS: { title: string; rows: Row[] }[] = [
  {
    title: "Experience",
    rows: [
      { name: "IBM", note: "Product Designer", when: "Present" },
      { name: "Zeme", note: "Founding Designer", when: "2025-2026" },
      { name: "Pillarbiome", note: "Designer", when: "2025-2025" },
    ],
  },
  {
    title: "Recognition",
    rows: [
      { name: "Techcrunch", note: "Featured Pillarbiome", when: "2025" },
      { name: "Amazon Music", note: "Awarded for best visuals", when: "2025" },
    ],
  },
]

export default function About() {
  return (
    <main id="main-content" tabIndex={-1} className="about-proto">
      <Image className="about-photo" src="/images/about-photo.png" alt="Trung Vo" width={82} height={82} priority />
      <h1>Trung Vo<span>Product Designer</span></h1>
      <section aria-labelledby="About">
        <h2 id="About">About</h2>
        <div className="about-copy">
          <p>I’m a product designer in San Jose, CA. For the past two years, design has been both my work and my favorite creative outlet.</p>
          <p>At IBM, I design systems for watsonx.data that help teams query, visualize, and act on complex data.</p>
        </div>
      </section>
      {SECTIONS.map(({ title, rows }) => (
        <section key={title} aria-labelledby={title}>
          <h2 id={title}>{title}</h2>
          <ul>
            {rows.map(({ name, note, when }) => (
              <li key={name}>
                <span>{name}<small>{note}</small></span>
                <span>{when}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  )
}
