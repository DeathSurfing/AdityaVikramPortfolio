import { profile } from "@/data/profile"
import { pageMetadata } from "@/lib/seo"
import IdentityFooter from "@/components/identity/IdentityFooter"
import ResumeClient from "./ResumeClient"

export const metadata = pageMetadata({
  title: "Resume",
  description: `${profile.name}'s resume: ${profile.title}. View it in the browser or download the PDF.`,
  path: "/resume",
})

export default function ResumePage() {
  return (
    <>
      <main id="main" tabIndex={-1} className="page-main">
        <ResumeClient />
      </main>
      <IdentityFooter />
    </>
  )
}
