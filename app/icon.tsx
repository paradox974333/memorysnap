import { ImageResponse } from "next/og";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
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
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 80,
            left: 60,
            width: 200,
            height: 56,
            background: "rgba(255,255,255,0.45)",
            transform: "rotate(-12deg)",
            borderRadius: 4,
          }}
        />
        <div
          style={{
            background: "#fffbff",
            border: "10px solid #1d1b20",
            boxShadow: "20px 20px 0 0 #00696b",
            padding: "40px 60px",
            transform: "rotate(-3deg)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "sans-serif",
            fontSize: 240,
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
