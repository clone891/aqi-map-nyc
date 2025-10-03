import { useMemo, useState } from "react";
import { MapPin, Layers, Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type MapLayer = "aqi" | "satellite";

type AQIReading = {
  ground: number;
  satellite: number;
};

type Location = {
  id: number;
  name: string;
  borough: string;
  lat: number;
  lng: number;
  readings: AQIReading;
  pm25: number;
  o3: number;
  so3: number;
  no2: number;
};

const NYC_BOUNDS = {
  minLat: 40.4774,
  maxLat: 40.9176,
  minLon: -74.2591,
  maxLon: -73.7004,
} as const;

const LAYER_LABEL: Record<MapLayer, string> = {
  aqi: "AQI Heatmap",
  satellite: "Satellite View",
};

const LAYER_DESCRIPTION: Record<MapLayer, string> = {
  aqi: "City sensor AQI readings mapped across the five boroughs.",
  satellite: "NASA TEMPO satellite derived AQI readings for the same bounds.",
};

const MAP_THEME = {
  aqi: {
    background: "bg-gradient-to-br from-emerald-100 via-amber-100 to-rose-100 dark:from-emerald-950/40 dark:via-amber-900/30 dark:to-rose-950/40",
    grid: "bg-[linear-gradient(rgba(15,23,42,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,0.08)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgb(255 255 255 / 0.08)_1px,transparent_1px)] bg-[size:60px_60px]",
    overlay: "bg-gradient-to-br from-green-500/25 via-yellow-400/15 to-rose-500/25",
    border: "border-emerald-500/70",
    pulse: "animate-pulse",
  },
  satellite: {
    background: "bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900",
    grid: "bg-[linear-gradient(rgba(148,163,184,0.18)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.18)_1px,transparent_1px)] bg-[size:60px_60px]",
    overlay: "bg-[radial-gradient(circle_at_top,rgba(148,163,184,0.35),transparent_60%)]",
    border: "border-indigo-400/70",
    pulse: "",
  },
} as const;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const projectCoordinate = (lat: number, lon: number) => {
  const latRatio = (lat - NYC_BOUNDS.minLat) / (NYC_BOUNDS.maxLat - NYC_BOUNDS.minLat);
  const lonRatio = (lon - NYC_BOUNDS.minLon) / (NYC_BOUNDS.maxLon - NYC_BOUNDS.minLon);

  return {
    left: clamp(lonRatio * 100, 0, 100),
    top: clamp((1 - latRatio) * 100, 0, 100),
  };
};

const getAQIValue = (location: Location, layer: MapLayer) =>
  layer === "aqi" ? location.readings.ground : location.readings.satellite;

const getAQILabel = (aqi: number) => {
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Moderate";
  if (aqi <= 150) return "Unhealthy for Sensitive";
  return "Unhealthy";
};

const getAQIColor = (aqi: number) => {
  if (aqi <= 50) return "bg-aqi-good";
  if (aqi <= 100) return "bg-aqi-moderate";
  if (aqi <= 150) return "bg-aqi-unhealthy-sensitive";
  return "bg-aqi-unhealthy";
};

const getAQITextColor = (aqi: number) => {
  if (aqi <= 50) return "text-aqi-good";
  if (aqi <= 100) return "text-aqi-moderate";
  if (aqi <= 150) return "text-aqi-unhealthy-sensitive";
  return "text-aqi-unhealthy";
};

const getAQIBadgeClass = (aqi: number) => {
  if (aqi <= 50) return "bg-aqi-good/20 text-aqi-good";
  if (aqi <= 100) return "bg-aqi-moderate/20 text-aqi-moderate";
  if (aqi <= 150) return "bg-aqi-unhealthy-sensitive/20 text-aqi-unhealthy-sensitive";
  return "bg-aqi-unhealthy/20 text-aqi-unhealthy";
};

const InteractiveMap = () => {
  const locations = useMemo<Location[]>(
    () => [
      {
        id: 1,
        name: "Midtown Manhattan",
        borough: "Manhattan",
        lat: 40.7549,
        lng: -73.9840,
        readings: { ground: 68, satellite: 74 },
        pm25: 17.6,
        o3: 63,
        so3: 9,
        no2: 42,
      },
      {
        id: 2,
        name: "Williamsburg",
        borough: "Brooklyn",
        lat: 40.7081,
        lng: -73.9571,
        readings: { ground: 72, satellite: 77 },
        pm25: 19.3,
        o3: 59,
        so3: 11,
        no2: 38,
      },
      {
        id: 3,
        name: "Long Island City",
        borough: "Queens",
        lat: 40.7447,
        lng: -73.9485,
        readings: { ground: 64, satellite: 70 },
        pm25: 16.1,
        o3: 57,
        so3: 8,
        no2: 33,
      },
      {
        id: 4,
        name: "South Bronx",
        borough: "Bronx",
        lat: 40.8171,
        lng: -73.9229,
        readings: { ground: 78, satellite: 82 },
        pm25: 22.4,
        o3: 61,
        so3: 13,
        no2: 46,
      },
      {
        id: 5,
        name: "St. George",
        borough: "Staten Island",
        lat: 40.6437,
        lng: -74.0730,
        readings: { ground: 58, satellite: 64 },
        pm25: 14.9,
        o3: 54,
        so3: 7,
        no2: 28,
      },
      {
        id: 6,
        name: "JFK Airport",
        borough: "Queens",
        lat: 40.6413,
        lng: -73.7781,
        readings: { ground: 70, satellite: 76 },
        pm25: 20.1,
        o3: 60,
        so3: 10,
        no2: 41,
      },
    ],
    [],
  );

  const [mapLayer, setMapLayer] = useState<MapLayer>("aqi");
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(locations[0] ?? null);

  const currentLayerLabel = LAYER_LABEL[mapLayer];

  const renderNYCPreview = (variant: MapLayer) => (
    <div className={`relative h-full w-full overflow-hidden ${MAP_THEME[variant].background}`}>
      <div className={`absolute inset-0 pointer-events-none ${MAP_THEME[variant].grid}`} />
      <div
        className={`absolute inset-[8%] rounded-3xl border ${MAP_THEME[variant].border} ${MAP_THEME[variant].overlay} pointer-events-none`}
      />
      {locations.map((location) => {
        const { left, top } = projectCoordinate(location.lat, location.lng);
        const value = getAQIValue(location, variant);

        return (
          <div
            key={`${variant}-preview-${location.id}`}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${left}%`, top: `${top}%` }}
          >
            <div
              className={`mx-auto h-4 w-4 rounded-full border border-white/70 shadow-sm ${getAQIColor(value)} ${MAP_THEME[variant].pulse}`}
            />
            <div className="mt-1 rounded bg-background/90 px-1 text-[10px] font-medium shadow">
              {Math.round(value)}
            </div>
          </div>
        );
      })}
      <div className="absolute bottom-3 left-3 right-3 rounded-lg border bg-background/90 px-3 py-2 text-[10px] leading-relaxed shadow">
        <p className="font-semibold">NYC Bounds ({LAYER_LABEL[variant]})</p>
        <p>Lat: {NYC_BOUNDS.minLat.toFixed(4)} – {NYC_BOUNDS.maxLat.toFixed(4)}</p>
        <p>Lon: {NYC_BOUNDS.minLon.toFixed(4)} – {NYC_BOUNDS.maxLon.toFixed(4)}</p>
      </div>
    </div>
  );

  return (
    <section id="map" className="py-12 bg-muted/20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold mb-2">Live Air Quality Map</h2>
          <p className="text-muted-foreground">Dual-layer visualization of New York City across satellite and sensor AQI data</p>
        </div>

        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3 space-y-6">
              <Card className="relative h-[600px] overflow-hidden">
                <CardHeader className="absolute top-4 left-4 z-10 bg-background/95 backdrop-blur rounded-lg border shadow">
                  <div className="flex items-center space-x-2">
                    <Button size="sm" variant={mapLayer === "aqi" ? "default" : "outline"} onClick={() => setMapLayer("aqi")}>
                      <Layers className="h-4 w-4 mr-1" />
                      AQI View
                    </Button>
                    <Button
                      size="sm"
                      variant={mapLayer === "satellite" ? "default" : "outline"}
                      onClick={() => setMapLayer("satellite")}
                    >
                      Satellite View
                    </Button>
                  </div>
                  <p className="mt-3 max-w-xs text-xs text-muted-foreground">{LAYER_DESCRIPTION[mapLayer]}</p>
                </CardHeader>

                <CardContent className="p-0 h-full">
                  <div
                    className={`relative flex h-full w-full overflow-hidden transition-colors duration-500 ${MAP_THEME[mapLayer].background}`}
                    role="img"
                    aria-label={`New York City ${currentLayerLabel}`}
                  >
                    <div className={`absolute inset-0 pointer-events-none ${MAP_THEME[mapLayer].grid}`} />
                    <div
                      className={`pointer-events-none absolute inset-[6%] rounded-[32px] border ${MAP_THEME[mapLayer].border} ${MAP_THEME[mapLayer].overlay}`}
                    />

                    {locations.map((location) => {
                      const { left, top } = projectCoordinate(location.lat, location.lng);
                      const value = getAQIValue(location, mapLayer);
                      const selected = selectedLocation?.id === location.id;

                      return (
                        <button
                          type="button"
                          key={`marker-${location.id}`}
                          className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
                          style={{ left: `${left}%`, top: `${top}%` }}
                          onClick={() => setSelectedLocation(location)}
                        >
                          <span
                            className={`block h-6 w-6 rounded-full border-2 border-white shadow-lg ${getAQIColor(value)} ${
                              selected ? "ring-4 ring-white/50" : ""
                            } ${MAP_THEME[mapLayer].pulse}`}
                          />
                          <span className="absolute left-1/2 top-8 -translate-x-1/2 whitespace-nowrap rounded bg-background/95 px-2 py-1 text-xs font-semibold shadow">
                            {Math.round(value)}
                          </span>
                          <span className="pointer-events-none absolute left-1/2 -top-7 -translate-x-1/2 rounded bg-background/80 px-2 py-1 text-[10px] font-medium shadow">
                            {location.borough}
                          </span>
                        </button>
                      );
                    })}

                    <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-background/95 px-4 py-3 text-xs shadow">
                      <div>
                        <h4 className="text-sm font-semibold">NYC Bounding Box</h4>
                        <p>Latitude: {NYC_BOUNDS.minLat.toFixed(4)} – {NYC_BOUNDS.maxLat.toFixed(4)}</p>
                        <p>Longitude: {NYC_BOUNDS.minLon.toFixed(4)} – {NYC_BOUNDS.maxLon.toFixed(4)}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-muted-foreground">Layer: {currentLayerLabel}</p>
                        <div className="flex items-center space-x-2 text-[11px]">
                          <span className="inline-flex items-center space-x-1">
                            <span className="h-3 w-3 rounded-full bg-aqi-good" />
                            <span>0-50 Good</span>
                          </span>
                          <span className="inline-flex items-center space-x-1">
                            <span className="h-3 w-3 rounded-full bg-aqi-moderate" />
                            <span>51-100 Moderate</span>
                          </span>
                          <span className="inline-flex items-center space-x-1">
                            <span className="h-3 w-3 rounded-full bg-aqi-unhealthy-sensitive" />
                            <span>101-150 Unhealthy*</span>
                          </span>
                          <span className="inline-flex items-center space-x-1">
                            <span className="h-3 w-3 rounded-full bg-aqi-unhealthy" />
                            <span>151+ Unhealthy</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(["aqi", "satellite"] as const).map((variant) => (
                  <Card key={variant} className="h-80 overflow-hidden">
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between text-base">
                        <span>New York City {LAYER_LABEL[variant]}</span>
                        <Badge variant="outline" className="uppercase tracking-wide">
                          {variant}
                        </Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="h-full p-0">{renderNYCPreview(variant)}</CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Info className="h-5 w-5" />
                    <span>Location Details</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {selectedLocation ? (
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-semibold text-lg">{selectedLocation.name}</h3>
                        <p className="text-sm text-muted-foreground">{selectedLocation.borough}</p>
                      </div>
                      <div className="grid grid-cols-1 gap-3 text-sm">
                        <div className="rounded-lg border bg-background/80 p-3">
                          <div className="flex items-center justify-between">
                            <span>Ground AQI</span>
                            <span className={`text-xl font-bold ${getAQITextColor(selectedLocation.readings.ground)}`}>
                              {selectedLocation.readings.ground}
                            </span>
                          </div>
                          <Badge variant="secondary" className={`mt-2 ${getAQIBadgeClass(selectedLocation.readings.ground)}`}>
                            {getAQILabel(selectedLocation.readings.ground)}
                          </Badge>
                        </div>
                        <div className="rounded-lg border bg-background/80 p-3">
                          <div className="flex items-center justify-between">
                            <span>Satellite AQI</span>
                            <span className={`text-xl font-bold ${getAQITextColor(selectedLocation.readings.satellite)}`}>
                              {selectedLocation.readings.satellite}
                            </span>
                          </div>
                          <Badge variant="secondary" className={`mt-2 ${getAQIBadgeClass(selectedLocation.readings.satellite)}`}>
                            {getAQILabel(selectedLocation.readings.satellite)}
                          </Badge>
                        </div>
                      </div>
                      <div className="space-y-2 rounded-lg border bg-background/60 p-3 text-sm">
                        <div className="flex justify-between">
                          <span>Latitude</span>
                          <span>{selectedLocation.lat.toFixed(4)}°</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Longitude</span>
                          <span>{selectedLocation.lng.toFixed(4)}°</span>
                        </div>
                        <div className="flex justify-between">
                          <span>PM2.5</span>
                          <span>{selectedLocation.pm25.toFixed(1)} μg/m³</span>
                        </div>
                        <div className="flex justify-between">
                          <span>O₃</span>
                          <span>{selectedLocation.o3.toFixed(0)} ppb</span>
                        </div>
                        <div className="flex justify-between">
                          <span>SO₃</span>
                          <span>{selectedLocation.so3.toFixed(0)} ppb</span>
                        </div>
                        <div className="flex justify-between">
                          <span>NO₂</span>
                          <span>{selectedLocation.no2.toFixed(0)} ppb</span>
                        </div>
                      </div>
                      <div className="rounded-lg border bg-background/60 p-3 text-xs text-muted-foreground">
                        Sensor layer combines NYC DEP ground monitors, while satellite layer captures NASA TEMPO swath bounded to latitude {NYC_BOUNDS.minLat.toFixed(4)}–{NYC_BOUNDS.maxLat.toFixed(4)} and longitude {NYC_BOUNDS.minLon.toFixed(4)}–{NYC_BOUNDS.maxLon.toFixed(4)}.
                      </div>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">Select a marker on the map to view borough-level air quality metrics.</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Data Sources</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-nasa-blue rounded-full" />
                    <span>NASA TEMPO Satellite Passes</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    <span>NYC DEP Ground Monitors</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-orange-500 rounded-full" />
                    <span>EPA Emission Inventories</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Coordinates constrained to the official New York City boundary and visualized for both AQI and satellite layers.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default InteractiveMap;
