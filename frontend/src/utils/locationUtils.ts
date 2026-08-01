export interface LocationInfo {
  latitude?: number | null;
  longitude?: number | null;
  accuracy?: number | null;
  source?: string;
  city?: string | null;
  region?: string | null;
  country?: string | null;
  displayName?: string | null;
  capturedAt?: string | Date;
}

/**
 * Reverse geocode latitude and longitude to human-readable address / location name
 */
export async function reverseGeocodeCoordinates(
  latitude: number,
  longitude: number
): Promise<{
  city?: string;
  region?: string;
  country?: string;
  displayName?: string;
}> {
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
    );
    if (res.ok) {
      const data = await res.json();
      const city = data.locality || data.city || "";
      const region = data.principalSubdivision || "";
      const country = data.countryName || "";
      const parts = Array.from(new Set([city, region, country].filter(Boolean)));
      const displayName = parts.length > 0 ? parts.join(", ") : undefined;
      return { city, region, country, displayName };
    }
  } catch (err) {
    console.warn("Reverse geocode BigDataCloud error:", err);
  }

  try {
    const res2 = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
    );
    if (res2.ok) {
      const data2 = await res2.json();
      const addr = data2.address || {};
      const city = addr.city || addr.town || addr.village || addr.suburb || addr.county || "";
      const region = addr.state || addr.region || "";
      const country = addr.country || "";
      const parts = Array.from(new Set([city, region, country].filter(Boolean)));
      const displayName = parts.length > 0 ? parts.join(", ") : data2.display_name;
      return { city, region, country, displayName };
    }
  } catch (err2) {
    console.warn("Reverse geocode Nominatim error:", err2);
  }

  return {};
}

/**
 * Format full location string displaying both place name / address and coordinates
 */
export function formatFullLocationDisplay(
  capturedLocation?: LocationInfo | null,
  location?: LocationInfo | null
): string {
  const cap = capturedLocation;
  const loc = location;

  const lat = cap?.latitude != null ? cap.latitude : loc?.latitude != null ? loc.latitude : null;
  const lng = cap?.longitude != null ? cap.longitude : loc?.longitude != null ? loc.longitude : null;

  const city = cap?.city || loc?.city || "";
  const region = cap?.region || loc?.region || "";
  const country = cap?.country || loc?.country || "";
  const dispName = cap?.displayName || loc?.displayName || "";

  let placeName = dispName;
  if (!placeName) {
    const parts = Array.from(new Set([city, region, country].filter((p) => p && p !== "Unknown")));
    placeName = parts.join(", ");
  }

  const coordsStr =
    lat != null && lng != null
      ? `${Number(lat).toFixed(4)}, ${Number(lng).toFixed(4)}`
      : "";

  if (placeName && coordsStr) {
    return `${placeName} (${coordsStr})`;
  } else if (placeName) {
    return placeName;
  } else if (coordsStr) {
    return `Lat/Long: ${coordsStr}`;
  }

  return "Location Recorded";
}
