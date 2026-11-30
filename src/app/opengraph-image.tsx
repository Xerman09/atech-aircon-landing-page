import { ImageResponse } from "next/og";

export const alt = "ATech Aircon: run your aircon business from booking to payment";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "#0F294A", color: "#FFFFFF" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 36, fontWeight: 600 }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: "#38BDF8", display: "flex" }} />
          ATech Aircon
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.05, maxWidth: 900 }}>Run your aircon business from booking to payment</div>
          <div style={{ fontSize: 30, color: "#CBD5E1" }}>Bookings, service history, invoicing and collections for Philippine aircon shops</div>
        </div>
      </div>
    ),
    size,
  );
}
