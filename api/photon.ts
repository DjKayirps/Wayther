const PHOTON_ORIGIN = "https://photon.komoot.io";
const PHOTON_USER_AGENT = "DjK Wayther (https://wayther-five.vercel.app/)";
// Stay below Vercel's default 10-second function duration.
const TIMEOUT_MS = 8_000;

function jsonError(message: string, status: number): Response {
  return Response.json({ error: message }, { status });
}

function coordinate(value: string | null, min: number, max: number): number | null {
  if (value === null || value.trim() === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= min && parsed <= max ? parsed : null;
}

export async function GET(request: Request): Promise<Response> {
  const requestUrl = new URL(request.url);
  const requestOrigin = request.headers.get("origin");
  if (requestOrigin && requestOrigin !== requestUrl.origin) {
    return jsonError("Cross-origin requests are not allowed.", 403);
  }

  const params = requestUrl.searchParams;
  const kind = params.get("kind");
  if (kind !== "search" && kind !== "reverse") return jsonError("Unknown Photon request.", 400);

  const language = params.get("lang");
  if (language !== "en" && language !== "ne") return jsonError("Unsupported language.", 400);

  const upstreamUrl = new URL(kind === "search" ? "/api/" : "/reverse", PHOTON_ORIGIN);
  upstreamUrl.searchParams.set("lang", language);

  if (kind === "search") {
    const query = params.get("q")?.trim() ?? "";
    if (query.length < 3 || query.length > 160) return jsonError("Search query must be 3 to 160 characters.", 400);
    upstreamUrl.searchParams.set("q", query);
    upstreamUrl.searchParams.set("limit", "5");

    const latValue = params.get("lat");
    const lonValue = params.get("lon");
    if ((latValue === null) !== (lonValue === null)) return jsonError("Both latitude and longitude are required.", 400);
    if (latValue !== null && lonValue !== null) {
      const lat = coordinate(latValue, -90, 90);
      const lon = coordinate(lonValue, -180, 180);
      if (lat === null || lon === null) return jsonError("Invalid search coordinates.", 400);
      upstreamUrl.searchParams.set("lat", String(lat));
      upstreamUrl.searchParams.set("lon", String(lon));
    }
  } else {
    const lat = coordinate(params.get("lat"), -90, 90);
    const lon = coordinate(params.get("lon"), -180, 180);
    if (lat === null || lon === null) return jsonError("Valid latitude and longitude are required.", 400);
    upstreamUrl.searchParams.set("lat", String(lat));
    upstreamUrl.searchParams.set("lon", String(lon));
    upstreamUrl.searchParams.set("limit", "1");
    upstreamUrl.searchParams.set("radius", "10");
  }

  try {
    const upstream = await fetch(upstreamUrl, {
      headers: {
        accept: "application/geo+json, application/json",
        "user-agent": PHOTON_USER_AGENT,
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const headers = new Headers({ "content-type": upstream.headers.get("content-type") ?? "application/json" });
    if (upstream.ok) headers.set("cache-control", "public, s-maxage=60, stale-while-revalidate=300");
    return new Response(upstream.body, { status: upstream.status, headers });
  } catch {
    return jsonError("Photon is temporarily unavailable.", 502);
  }
}
