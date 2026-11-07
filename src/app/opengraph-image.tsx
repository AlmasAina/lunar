import { ImageResponse } from "next/og";

export const alt = "Janlunar Industries — Industrial Manufacturing & Custom Workwear";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0e0f12", padding: 72, color: "white" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <svg width="96" height="96" viewBox="0 0 64 64">
            <path d="M17 3.5h30L62 32 47 60.5H17L2 32z" fill="#1d1e22" />
            <path d="M19.2 8h25.6L57.6 32 44.8 56H19.2L6.4 32z" fill="none" stroke="#F26B1D" strokeWidth="2" />
            <path d="M37.5 14.5h7.5v22l-7.5 3z" fill="#F26B1D" />
            <path d="M16 34.5a14 14 0 0 0 28 0h-3.5a11 11 0 0 1-21 0z" fill="#F26B1D" />
          </svg>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 54, fontWeight: 900, letterSpacing: 4, display: "flex" }}>JAN<span style={{ color: "#F26B1D" }}>LUNAR</span></div>
            <div style={{ fontSize: 22, letterSpacing: 14, color: "#a9abb4" }}>INDUSTRIES</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.1 }}>Engineered for industry.</div>
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.1, color: "#F26B1D" }}>Branded for your business.</div>
          <div style={{ marginTop: 24, fontSize: 28, color: "#a9abb4" }}>Custom workwear · Safety equipment · Engineered components · Bulk B2B supply</div>
        </div>
        <div style={{ height: 12, width: "100%", background: "repeating-linear-gradient(135deg,#F26B1D 0 20px,#0e0f12 20px 40px)" }} />
      </div>
    ),
    size,
  );
}
