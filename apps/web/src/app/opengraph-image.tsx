import { ImageResponse } from "next/og";

/**
 * The picture chat apps and social networks show when someone shares a Lovera link. Without it a
 * shared link previews as bare text, which is most of how the pilot is promoted. Colours are the
 * brand's own (globals.css: --ink-surface, --ink-inverse, --action-on-dark).
 */
export const alt = "Lovera: a matchmaker, not a feed. Verified introductions and evenings for singles in Rome.";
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
          justifyContent: "center",
          padding: "80px",
          background: "#221a1d",
          color: "#fbf8f4",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, fontWeight: 700, letterSpacing: 6, color: "#f0a8b8" }}>
          LOVERA · ROME
        </div>
        <div style={{ display: "flex", marginTop: 28, fontSize: 84, fontWeight: 700, lineHeight: 1.05 }}>
          A matchmaker, not a feed.
        </div>
        <div style={{ display: "flex", marginTop: 32, fontSize: 36, opacity: 0.8 }}>
          Verified introductions and small evenings for singles.
        </div>
      </div>
    ),
    size,
  );
}
