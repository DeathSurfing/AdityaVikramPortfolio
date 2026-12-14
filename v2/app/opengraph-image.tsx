import { ImageResponse } from "next/og"

import { profile } from "@/data/profile"

export const runtime = "edge"
export const alt = `${profile.name}, ${profile.title}`
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default async function OGImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "flex-start",
          backgroundColor: "#0f2a20",
          color: "#eef0e6",
          padding: "80px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 28,
            fontWeight: 600,
            color: "#e4b45a",
            marginBottom: 24,
          }}
        >
          {profile.title}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 76,
            fontWeight: 900,
            lineHeight: 1,
            letterSpacing: "-0.03em",
            marginBottom: 16,
          }}
        >
          {profile.name}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 32,
            color: "#a6baad",
            maxWidth: 900,
          }}
        >
          The model, the service, and the machine it runs on
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 40,
            fontSize: 24,
            fontWeight: 700,
            color: "#0f2a20",
            backgroundColor: "#e4b45a",
            borderRadius: 4,
            padding: "12px 28px",
          }}
        >
          adityavikram.dev
        </div>
      </div>
    ),
    { ...size }
  )
}
