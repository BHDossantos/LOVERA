import { ImageResponse } from "next/og";

/**
 * The icon an iPhone uses when someone adds Lovera to their home screen. Without it iOS shows a
 * blurry screenshot of the page. Same colours as icon.tsx and the share image.
 */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#221a1d",
          color: "#f0a8b8",
          fontSize: 120,
          fontWeight: 700,
        }}
      >
        L
      </div>
    ),
    size,
  );
}
