import { ImageResponse } from "next/og";

// Link preview image (Telegram, WhatsApp, LinkedIn, Facebook...). Uses the brown theme colors.
export const alt = "HADU Electro-Mechanical Engineering";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "linear-gradient(135deg, rgb(59 36 22) 0%, rgb(92 56 32) 100%)",
          color: "white",
          fontFamily: "sans-serif"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <svg width="96" height="96" viewBox="0 0 64 64">
            <rect width="64" height="64" rx="10" fill="#FFFFFF" fillOpacity="0.12" />
            <path d="M13 47V17h8v11h12V17h8v30h-8V35H21v12h-8Z" fill="#FFFFFF" />
            <path d="M45 14 33 34h9l-5 16 15-23h-9l2-13Z" fill="rgb(217 119 6)" />
          </svg>
          <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: 2 }}>HADU ENGINEERING</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 26, fontWeight: 700, color: "rgb(245 158 11)", letterSpacing: 4, textTransform: "uppercase" }}>
            Engineering, supply & installation
          </div>
          <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1.1, maxWidth: 980 }}>Professional Electro-Mechanical Solutions in Ethiopia</div>
        </div>
        <div style={{ fontSize: 26, color: "rgb(255 255 255 / 0.8)" }}>Supply · Installation · Tender-ready documentation · Addis Ababa</div>
      </div>
    ),
    size
  );
}
