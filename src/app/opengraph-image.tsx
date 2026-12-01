import { ImageResponse } from "next/og";

export const alt = "ATech Aircon: Aircon Servicing Directory & Shop Operations Platform";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#0F294A",
          color: "#FFFFFF",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 38, fontWeight: 700 }}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="64" height="64" fill="none">
            <rect width="40" height="40" rx="10" fill="#173863" />
            <rect
              x="0.75"
              y="0.75"
              width="38.5"
              height="38.5"
              rx="9.25"
              stroke="#38BDF8"
              strokeOpacity="0.35"
              strokeWidth="1.5"
            />
            <path d="M17.4 8.5H22.6L32 31.5H26.9L20 13.8L13.1 31.5H8L17.4 8.5Z" fill="#FFFFFF" />
            <path d="M16.9 21.8H20V23.7H16.1L16.9 21.8Z" fill="#0284C7" />
            <path d="M20 21.8H23.1L23.9 23.7H20V21.8Z" fill="#38BDF8" />
            <path d="M15.6 25.1H20V27H14.9L15.6 25.1Z" fill="#0284C7" />
            <path d="M20 25.1H24.4L25.1 27H20V25.1Z" fill="#38BDF8" />
            <path d="M14.3 28.4H20V30.3H13.6L14.3 28.4Z" fill="#0284C7" />
            <path d="M20 28.4H25.7L26.4 30.3H20V28.4Z" fill="#38BDF8" />
          </svg>
          <span>ATech Aircon</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.08, maxWidth: 940 }}>
            Book trusted aircon care. Or run your entire shop here.
          </div>
          <div style={{ fontSize: 30, color: "#CBD5E1" }}>
            Directory, booking storefront, unit PMS history, map dispatch, peso invoicing and AR reports
          </div>
        </div>
      </div>
    ),
    size,
  );
}
