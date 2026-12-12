# DjK Wayther

DjK Wayther is a weather-aware trip planner for motorcycles, cars, bicycles, and walking journeys. It follows a route from start to finish, matching forecast data to the estimated arrival time at each location instead of presenting one forecast for the entire trip.

Live: https://wayther-five.vercel.app/

## Core capabilities

- **Journey construction:** Choose motorcycle, car, bicycle, or walking travel, search places through Photon, and calculate routes with OSRM profiles. Valhalla provides another option for trips that need to bypass motorways, toll roads, or ferries. Add intermediate stops, move waypoints on the map, schedule breaks, or plan several travel days with overnight locations.
- **Arrival estimates:** Produce a stop-by-stop schedule using travel-mode speeds or estimates derived from road type. References and step speeds help classify roads, and planned breaks are included in the timing.
- **Route weather:** Retrieve Open-Meteo forecasts at roughly quarter-hour intervals, limiting the route to 30 weather points. Three-decimal coordinates preserve enough location detail to account for elevation. Display a terrain height graph, an optional 31-member GFS ensemble, and RainViewer radar.
- **Hazard evaluation:** Apply vehicle-specific trigger levels for rain, thunderstorms, snow, frozen surfaces, fog, strong gusts, crosswinds, wind chill, heat, standing water, darkness, and glare. Air and road temperatures are considered for ice, while NOAA solar calculations help identify low-light and direct-sun exposure.
- **Trip guidance:** Compare route risk with a time-weighted score, identify favourable starts within a 24-hour or 7-day window, recommend clothing and rest breaks, and highlight changes from a previous forecast check.
- **Live navigation:** Track position with GPS and update ETA calculations as pace changes. Warn about newly appearing or worsening conditions, offer rerouting away from the current route, optionally monitor approximate fuel range for motor vehicles, prevent the screen from sleeping, and adjust sunlight contrast.
- **Client experience:** Render the interface with MapLibre and Stadia vector tiles, with OpenStreetMap as a fallback. Install the PWA for offline use, send links containing the complete itinerary, switch between English and Nepali, use metric or imperial units, and choose a light or dark theme.

## Local development

You will need Node.js 22 or newer.

```sh
npm install
npm run dev
npm run typecheck
npm run build
npm run test
```

`npm run dev` starts the local Vite server. `npm run typecheck` checks TypeScript without emitting files, while `npm run build` creates the production bundle in `dist/`.

## Source map

```text
src/config/    Shared limits, vehicle presets, and configurable defaults
src/core/      Framework-independent TypeScript for geometry, timing, samples,
               hazard analysis, and recommendations
src/services/  External API integrations and caching for Photon, OSRM, Valhalla,
               and Open-Meteo
src/i18n/      English and Nepali copy and unit formatting
src/styles/    CSS organized by interface area
src/ui/        Map components and trip-planning state
public/        PWA manifest, icons, and offline service worker
```

## Known limitations

- The app depends on public OSRM demo, FOSSGIS, Photon, Open-Meteo, and Stadia services, so usage must remain modest.
- The motorcycle mode currently follows OSRM's car routing profile. Alternative routes are available only for trips containing two stops.
- Timing assumes steady road-type speeds and does not include live traffic.
- Weather and risk are evaluated at spaced samples. A brief shower or isolated hazard can occur between consecutive points and go undetected. Hazard thresholds are custom values, apart from the wind chill calculation.
- Live tracking has only been exercised with a simulated GPS source. Browser background location behaviour is not dependable.
- Shared links store the itinerary but not forecast snapshots. The receiving browser downloads fresh weather after opening the link.

