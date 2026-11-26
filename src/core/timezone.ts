export interface LocalDateTimeParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

const pad = (n: number) => String(n).padStart(2, "0");
const utcFromParts = (p: LocalDateTimeParts) => Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);

export const browserTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

export function localPartsAt(ms: number, timeZone: string): LocalDateTimeParts {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(ms);
  const get = (kind: Intl.DateTimeFormatPartTypes) => Number(parts.find((p) => p.type === kind)?.value);
  return { year: get("year"), month: get("month"), day: get("day"), hour: get("hour"), minute: get("minute"), second: get("second") };
}

export function localDateTimeAt(ms: number, timeZone: string): string {
  const p = localPartsAt(ms, timeZone);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}`;
}

// Convert a wall-clock datetime to an instant using the IANA timezone rules, including DST.
export function localDateTimeToEpoch(value: string, timeZone: string): number {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
  if (!match) return NaN;
  const desired: LocalDateTimeParts = {
    year: Number(match[1]), month: Number(match[2]), day: Number(match[3]),
    hour: Number(match[4]), minute: Number(match[5]), second: 0,
  };
  const target = utcFromParts(desired);
  let guess = target;
  for (let i = 0; i < 4; i++) {
    const actual = utcFromParts(localPartsAt(guess, timeZone));
    const delta = target - actual;
    if (!delta) break;
    guess += delta;
  }
  return guess;
}

export function localDateKey(ms: number, timeZone: string): string {
  const p = localPartsAt(ms, timeZone);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

export function nextLocalHour(nowMs: number, timeZone: string): number {
  const p = localPartsAt(nowMs, timeZone);
  const next = new Date(Date.UTC(p.year, p.month - 1, p.day, p.hour + 1));
  return localDateTimeToEpoch(
    `${next.getUTCFullYear()}-${pad(next.getUTCMonth() + 1)}-${pad(next.getUTCDate())}T${pad(next.getUTCHours())}:00`,
    timeZone,
  );
}

export function timezoneOffsetMinutesAt(ms: number, timeZone: string): number {
  const p = localPartsAt(ms, timeZone);
  const roundedMs = Math.floor(ms / 1000) * 1000;
  return Math.round((utcFromParts(p) - roundedMs) / 60_000);
}

export function resumeAtLocalClock(arriveMs: number, minuteOfDay: number, minStayMs: number, timeZone: string): number {
  const earliest = arriveMs + minStayMs;
  const p = localPartsAt(earliest, timeZone);
  const localDate = Date.UTC(p.year, p.month - 1, p.day);
  const candidateFor = (dateMs: number) => {
    const date = new Date(dateMs);
    const wall = `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}T${pad(Math.floor(minuteOfDay / 60))}:${pad(minuteOfDay % 60)}`;
    return localDateTimeToEpoch(wall, timeZone);
  };
  const candidate = candidateFor(localDate);
  return candidate >= earliest ? candidate : candidateFor(localDate + 86_400_000);
}
