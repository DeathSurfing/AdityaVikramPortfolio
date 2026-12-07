import { profile } from "@/data/profile"
import { projectApiRecord, projects } from "@/data/projects"

export const dynamic = "force-static"

export function GET() {
  return Response.json({
    count: projects.length,
    url: `${profile.url}/projects`,
    projects: projects.map(projectApiRecord),
  })
}
