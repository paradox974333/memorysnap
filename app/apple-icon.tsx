import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#ec5b13",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            background: "#fffbff",
            border: "5px solid #1d1b20",
            boxShadow: "8px 8px 0 0 #00696b",
            padding: "12px 22px",
            transform: "rotate(-3deg)",
            display: "flex",
            fontSize: 92,
            fontWeight: 900,
            color: "#ec5b13",
            fontStyle: "italic",
            lineHeight: 1,
          }}
        >
          M
        </div>
      </div>
    ),
    size
  );
}
