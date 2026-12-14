import { ImageResponse } from "next/og";
import { profile } from "@/content/portfolio";
export const dynamic = "force-static";
export function GET() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        background:
          "radial-gradient(circle at 98% 112%, #ff4d12, #461605 32%, #0c0908 63%)",
        color: "white",
        padding: 82,
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", color: "#ff875b", fontSize: 34 }}>
        KOTA, RAJASTHAN, INDIA
      </div>
      <div
        style={{
          display: "flex",
          fontWeight: 700,
          fontSize: 112,
          letterSpacing: -6,
        }}
      >
        {profile.name}
      </div>
      <div style={{ display: "flex", fontSize: 42 }}>
        Full Stack Development &amp; AI Automation
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
