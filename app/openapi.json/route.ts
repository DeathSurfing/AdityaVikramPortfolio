import { apiEndpoints, apiTags } from "@/data/api"
import { profile } from "@/data/profile"

export const dynamic = "force-static"

function errorResponse(description: string) {
  return {
    description,
    content: {
      "application/json": { schema: { $ref: "#/components/schemas/Error" } },
    },
  }
}

// OpenAPI 3.1 document for the read-only JSON API. Generated from
// data/api.ts, so adding an endpoint there updates the spec, the API catalog,
// and the homepage Link headers together.
//
export function GET() {
  const paths: Record<string, Record<string, unknown>> = {}

  for (const endpoint of apiEndpoints) {
    const parameters = [
      ...(endpoint.pathParams ?? []).map((param) => ({
        name: param.name,
        in: "path",
        required: true,
        description: param.description,
        schema: { type: "string" },
      })),
      ...(endpoint.params ?? []).map((param) => ({
        name: param.name,
        in: "query",
        required: param.required ?? false,
        description: param.description,
        schema: { type: param.type },
      })),
    ]

    paths[endpoint.path] = {
      [endpoint.method]: {
        summary: endpoint.summary,
        description: endpoint.description,
        tags: [endpoint.tag],
        ...(parameters.length > 0 ? { parameters } : {}),
        responses: {
          "200": {
            description: "Successful response as JSON.",
            ...(endpoint.path === "/api/contributions" && {
              headers: {
                "X-Contributions-Fetched-At": { schema: { type: "string", format: "date-time" } },
                "X-Contributions-Stale": { schema: { type: "string", enum: ["0", "1"] } },
              },
            }),
            content: {
              "application/json": {
                schema: {
                  $ref: `#/components/schemas/${responseSchema(endpoint.path)}`,
                },
              },
            },
          },
          ...(endpoint.path === "/api/projects/{slug}" && {
            "404": errorResponse("No project with that slug."),
          }),
          ...(endpoint.path === "/api/contributions" && {
            "404": errorResponse("GitHub profile not found."),
            "429": {
              ...errorResponse("Rate limited. 10 requests per 30 seconds per IP."),
              headers: {
                "Retry-After": { description: "Seconds until retry.", schema: { type: "integer" } },
              },
            },
            "502": errorResponse("Invalid response from the activity service."),
            "503": errorResponse("Activity service unavailable or rate limited."),
            "504": errorResponse("Activity service timed out."),
          }),
        },
      },
    }
  }

  return Response.json({
    openapi: "3.1.0",
    info: {
      title: `${profile.name} API`,
      version: "1.1.0",
      summary:
        "Read-only JSON endpoints for the profile, projects, and work history published at adityavikram.dev.",
      description: `Machine-readable access to the same canonical data that renders ${profile.url}. All endpoints are public, read-only, and need no authentication.`,
      contact: {
        name: profile.name,
        url: profile.url,
        email: profile.email,
      },
      license: { name: "MIT" },
    },
    servers: [{ url: profile.url, description: "Production" }],
    tags: apiTags,
    paths,
    components: {
      schemas: {
        Error: {
          type: "object",
          required: ["code", "error"],
          properties: {
            code: { type: "string" },
            error: { type: "string" },
            requestId: { type: "string" },
          },
        },
        Source: {
          type: "object",
          required: ["label", "url"],
          properties: {
            label: { type: "string" },
            url: { type: "string", format: "uri" },
          },
        },
        Claim: {
          type: "object",
          required: ["claim", "sources"],
          properties: {
            claim: { type: "string" },
            sources: { type: "array", items: { $ref: "#/components/schemas/Source" } },
          },
        },
        Project: {
          type: "object",
          required: ["slug", "name", "description", "status", "type", "technologies", "contribution", "collaboration", "author", "url", "links", "claims"],
          properties: {
            slug: { type: "string" },
            name: { type: "string" },
            description: { type: "string" },
            status: { type: "string", enum: ["live", "live-beta", "in-development", "complete", "archived"] },
            type: { type: "string", enum: ["open-source", "product", "research"] },
            technologies: { type: "array", items: { type: "string" } },
            live: { type: "string" },
            repository: { type: "string", format: "uri" },
            registry: { type: "string", format: "uri" },
            dataset: { type: "string", format: "uri" },
            modelCard: { type: "string", format: "uri" },
            links: { type: "object", properties: { website: { type: "string", format: "uri" }, repository: { type: "string", format: "uri" }, registry: { type: "string", format: "uri" }, dataset: { type: "string", format: "uri" }, modelCard: { type: "string", format: "uri" }, writeup: { type: "string", format: "uri" } } },
            image: { type: "string" },
            contribution: { type: "string" },
            collaboration: { type: "string", enum: ["solo", "collaborative", "unspecified"] },
            highlights: { type: "array", items: { type: "string" } },
            claims: { type: "array", items: { $ref: "#/components/schemas/Claim" } },
            author: { type: "object", properties: { name: { type: "string" }, url: { type: "string", format: "uri" } } },
            url: { type: "string", format: "uri" },
          },
        },
        Education: {
          type: "object",
          required: ["institution", "field", "startDate", "endDate", "status"],
          properties: {
            institution: { type: "string" }, field: { type: "string" },
            startDate: { type: "string" }, endDate: { type: "string" },
            status: { type: "string", enum: ["in-progress", "completed"] },
          },
        },
        Certification: {
          type: "object",
          required: ["name", "issuer", "dateAwarded"],
          properties: { name: { type: "string" }, issuer: { type: "string" }, dateAwarded: { type: "string", pattern: "^\\d{4}-\\d{2}$", description: "Year and month, YYYY-MM." } },
        },
        ProfileResponse: {
          type: "object",
          required: ["name", "projects", "experience", "education", "certifications"],
          properties: {
            name: { type: "string" }, projects: { type: "array", items: { $ref: "#/components/schemas/Project" } },
            experience: { type: "array", items: { type: "object" } },
            education: { type: "array", items: { $ref: "#/components/schemas/Education" } },
            certifications: { type: "array", items: { $ref: "#/components/schemas/Certification" } },
          },
        },
        ProjectsResponse: {
          type: "object", required: ["count", "url", "projects"],
          properties: { count: { type: "integer" }, url: { type: "string", format: "uri" }, projects: { type: "array", items: { $ref: "#/components/schemas/Project" } } },
        },
        ProjectResponse: { allOf: [{ $ref: "#/components/schemas/Project" }, { type: "object", properties: { markdownUrl: { type: "string", format: "uri" }, jsonLd: { type: "object" } } }] },
        EducationResponse: {
          type: "object", required: ["education", "certifications"],
          properties: { education: { type: "array", items: { $ref: "#/components/schemas/Education" } }, certifications: { type: "array", items: { $ref: "#/components/schemas/Certification" } } },
        },
        ExperienceResponse: { type: "object", properties: { url: { type: "string", format: "uri" }, count: { type: "integer" }, experience: { type: "array", items: { type: "object" } }, metrics: { type: "array", items: { type: "object" } } } },
        ActivityResponse: { type: "object" },
      },
    },
    externalDocs: {
      description: "Site, including markdown representations of every page",
      url: profile.url,
    },
  })
}

function responseSchema(path: string): string {
  if (path === "/api/profile") return "ProfileResponse"
  if (path === "/api/projects") return "ProjectsResponse"
  if (path === "/api/projects/{slug}") return "ProjectResponse"
  if (path === "/api/experience") return "ExperienceResponse"
  if (path === "/api/education") return "EducationResponse"
  return "ActivityResponse"
}
