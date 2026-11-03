import { ImageResponse } from "next/og";

export const alt = "Tenify — property condition reports for UAE rentals";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Default branded Open Graph image (1200×630). */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(145deg, #0B1F33 0%, #12324F 48%, #1E8A68 100%)",
          color: "#ffffff",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 36,
            fontWeight: 800,
            letterSpacing: "-0.02em",
          }}
        >
          Tenify
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              display: "flex",
              fontSize: 58,
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
              maxWidth: 900,
            }}
          >
            Property condition reports for UAE rentals
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 26,
              fontWeight: 500,
              opacity: 0.9,
              maxWidth: 760,
            }}
          >
            Room-by-room checklists, photos and a shareable PDF. Free on iPhone
            until the end of 2026.
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
