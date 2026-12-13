import { ImageResponse } from "next/og";

/**
 * The tab and bookmark icon, drawn in the brand's colours (globals.css: --ink-surface,
 * --action-on-dark) so it needs no image file. favicon.ico stays for old browsers.
 */
export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 8,
          background: "#221a1d",
          color: "#f0a8b8",
          fontSize: 24,
          fontWeight: 700,
        }}
      >
        L
      </div>
    ),
    size,
  );
}
