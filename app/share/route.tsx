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
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          color: "#ff875b",
          fontSize: 34,
        }}
      >
        <svg width="321" height="116" viewBox="201 296 1082 391">
          <path
            fill="#ff4d12"
            d="M355 296L787 297L740 407L725 416L465 560L396 591L455 589H671L631 687H201L242 586L260 574L425 478L505 428L592 394H314ZM823 297H948L885 447L1089 297H1283L1004 496L1172 687H985L852 537L791 687H666Z"
          />
        </svg>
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
