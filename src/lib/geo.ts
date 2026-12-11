import { ApiError, getJson, type RequestOptions } from "./api";

/** Address parts the API matched to the PSGC lists; null where it could not match. */
export interface LocatedAddress {
  province: string | null;
  city: string | null;
  barangay: string | null;
  /** Postal code from OpenStreetMap, used only when we have none on file. */
  postal_code: string | null;
}

export class LocationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LocationError";
  }
}

const POSITION_MESSAGES: Record<number, string> = {
  1: "Location access is blocked. Allow it in your browser settings, or choose your address from the lists.",
  2: "We could not find your location. Choose your address from the lists.",
  3: "Finding your location took too long. Try again, or choose your address from the lists.",
};

/** Asks the browser for the device's position once (no tracking). */
export function currentPosition(geo: Geolocation | undefined = typeof navigator !== "undefined" ? navigator.geolocation : undefined): Promise<{ lat: number; lng: number }> {
  if (!geo) {
    return Promise.reject(new LocationError("This browser cannot share your location. Choose your address from the lists."));
  }
  return new Promise((resolve, reject) => {
    geo.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => reject(new LocationError(POSITION_MESSAGES[err.code] ?? POSITION_MESSAGES[2])),
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 },
    );
  });
}

/** Looks up the address at a point through our API (which asks OpenStreetMap and matches PSGC names). */
export async function reverseGeocode(lat: number, lng: number, opts: RequestOptions = {}): Promise<LocatedAddress> {
  try {
    const { data } = await getJson<LocatedAddress>("/public/geo/reverse", { lat: lat.toFixed(5), lng: lng.toFixed(5) }, opts);
    return data;
  } catch (err) {
    if (err instanceof ApiError) {
      throw new LocationError(err.fields.location ?? err.message);
    }
    throw err;
  }
}
