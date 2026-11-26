import type { LatLon } from "../core/geo";
import { browserTimeZone } from "../core/timezone";
import { getJson } from "./http";

const BASE = "https://api.open-meteo.com/v1/forecast";
const cache = new Map<string, string>();
const keyOf = (p: LatLon) => `${p.lat.toFixed(3)},${p.lon.toFixed(3)}`;

interface TimezoneResponse {
  timezone?: string;
}

// Open-Meteo resolves each coordinate to an IANA timezone. Cache by rounded forecast coordinate.
export async function fetchTimezones(points: LatLon[]): Promise<string[]> {
  if (!points.length) return [];
  const keys = points.map(keyOf);
  const missing = [...new Set(points.filter((_, i) => !cache.has(keys[i])).map(keyOf))];
  if (missing.length) {
    const locations = missing.map((k) => k.split(",").map(Number));
    const url =
      `${BASE}?latitude=${locations.map(([lat]) => lat).join(",")}` +
      `&longitude=${locations.map(([, lon]) => lon).join(",")}` +
      "&current=temperature_2m&timezone=auto&timeformat=unixtime";
    try {
      const data = await getJson<TimezoneResponse | TimezoneResponse[]>(url);
      const items = Array.isArray(data) ? data : [data];
      items.forEach((item, i) => {
        if (item.timezone) cache.set(missing[i], item.timezone);
      });
    } catch {
      // If the resolver is offline, keep the planner usable with the device timezone.
    }
  }
  const fallback = browserTimeZone();
  return keys.map((key) => cache.get(key) ?? fallback);
}
