import { PortfolioNav } from "@/components/portfolio-nav"
import { EmailContact } from "@/components/email-contact"
import type { Metadata } from "next"
import { notFound } from "next/navigation"

export const metadata: Metadata = { title: "Inquiries — Trung Vo" }

export default function Email() {
  notFound() // Hidden for now; delete this line to bring the page back.
  return <div className="home-page">
    <PortfolioNav active="email" />
    <EmailContact />
  </div>
}
