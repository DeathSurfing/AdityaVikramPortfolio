import { profile } from "@/data/profile"
import { pageMetadata } from "@/lib/seo"
import ResumeClient from "./ResumeClient"

export const metadata = pageMetadata({
  title: "Resume",
  description: `${profile.name}'s resume: ${profile.title}. View it in the browser or download the PDF.`,
  path: "/resume",
  alternates: {},
})

export default function ResumePage() {
  return <ResumeClient />
}
