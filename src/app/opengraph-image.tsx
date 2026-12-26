import { ImageResponse } from "next/og";

export const alt = "ResearchNest — From Research Idea to Publication-Ready Work";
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
          position: "relative",
          background: "linear-gradient(135deg, #071522 0%, #0b2238 55%, #0e3b4a 100%)",
          color: "#f9f6ef",
          padding: "72px 80px",
          fontFamily: "Georgia, serif",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -160,
            top: -180,
            width: 640,
            height: 640,
            borderRadius: 999,
            border: "1px solid rgba(154, 211, 207, 0.25)",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: -80,
            top: -60,
            width: 480,
            height: 480,
            borderRadius: 999,
            background: "radial-gradient(circle, rgba(31,143,139,0.45) 0%, rgba(31,143,139,0) 70%)",
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 58,
                height: 58,
                borderRadius: 17,
                background: "linear-gradient(135deg, #17425f, #0a796f)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
              }}
            >
              <div style={{ width: 34, height: 3, background: "#f6f1e7", borderRadius: 4, marginTop: 12 }} />
              <div style={{ width: 34, height: 3, background: "rgba(246,241,231,0.65)", borderRadius: 4, marginTop: 6 }} />
              <div style={{ width: 34, height: 3, background: "rgba(246,241,231,0.35)", borderRadius: 4, marginTop: 6 }} />
              <div
                style={{
                  position: "absolute",
                  top: 12,
                  width: 8,
                  height: 8,
                  borderRadius: 99,
                  background: "#e7b56c",
                }}
              />
            </div>
            <div style={{ fontSize: 38, letterSpacing: -0.5, display: "flex" }}>
              Research<span style={{ fontStyle: "italic", color: "#8fd3d1" }}>Nest</span>
              <span style={{ color: "#e7b56c" }}>.</span>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", maxWidth: 920 }}>
            <div
              style={{
                fontSize: 19,
                letterSpacing: 4,
                textTransform: "uppercase",
                color: "#8fd3d1",
                fontFamily: "Arial, sans-serif",
                fontWeight: 700,
                marginBottom: 26,
              }}
            >
              Academic research support
            </div>
            <div
              style={{
                fontSize: 72,
                lineHeight: 1.08,
                letterSpacing: -2,
                display: "flex",
                flexWrap: "wrap",
                alignItems: "baseline",
                columnGap: 18,
              }}
            >
              <span>From research idea to</span>
              <span style={{ fontStyle: "italic", color: "#9ad3cf" }}>publication-ready work.</span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              gap: 16,
              fontFamily: "Arial, sans-serif",
              fontSize: 21,
              color: "#c6d5e2",
              alignItems: "center",
            }}
          >
            <span>Journal papers</span>
            <span style={{ color: "#e7b56c" }}>·</span>
            <span>Book chapters</span>
            <span style={{ color: "#e7b56c" }}>·</span>
            <span>Conference papers</span>
            <span style={{ color: "#e7b56c" }}>·</span>
            <span>Publication readiness</span>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
