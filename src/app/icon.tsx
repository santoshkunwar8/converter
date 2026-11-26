import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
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
          background: "#5b84ff",
          borderRadius: 14,
        }}
      >
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#0b0c0f" strokeWidth="2.6" strokeLinecap="round">
          <circle cx="11" cy="11" r="6.5" />
          <path d="M15.5 15.5 20 20" />
        </svg>
      </div>
    ),
    { ...size },
  );
}
