import type { LatLon } from "../core/geo";
import { t, u } from "../i18n";

export const formatKm = (m: number) => u.dist(m); // km or miles

export function formatDuration(s: number) {
  const min = Math.round(s / 60);
  const h = Math.floor(min / 60);
  return t.duration(h, min % 60);
}

const formats = new Map<string, Intl.DateTimeFormat>();
function localFormat(kind: "dateTime" | "clock" | "day", timeZone?: string) {
  const key = `${kind}|${timeZone ?? ""}`;
  let f = formats.get(key);
  if (!f) {
    const options: Intl.DateTimeFormatOptions =
      kind === "dateTime"
        ? { day: "numeric", month: "short", weekday: "short", hour: "2-digit", minute: "2-digit" }
        : kind === "clock"
          ? { hour: "2-digit", minute: "2-digit" }
          : { day: "numeric", month: "short", weekday: "short" };
    f = new Intl.DateTimeFormat(t.locale, { ...options, ...(timeZone ? { timeZone } : {}) });
    formats.set(key, f);
  }
  return f;
}

export const formatTime = (ms: number, timeZone?: string) => localFormat("dateTime", timeZone).format(ms);
export const formatClock = (ms: number, timeZone?: string) => localFormat("clock", timeZone).format(ms);
export const formatDay = (ms: number, timeZone?: string) => localFormat("day", timeZone).format(ms);

export const formatCoord = (p: LatLon) => `${p.lat.toFixed(5)}, ${p.lon.toFixed(5)}`;
