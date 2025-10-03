import { useMemo, useState } from "react";
import { MapPin, Layers, Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type MapLayer = "aqi" | "satellite";
type AQIStatus = "good" | "moderate" | "unhealthy-sensitive" | "unhealthy";

type Location = {
  id: number;
  name: string;
  lat: number;
  lng: number;
  aqi: number;
  status: AQIStatus;
};

const NYC_BOUNDS = {
  minLat: 40.4774,
  maxLat: 40.9176,
  minLon: -74.2591,
  maxLon: -73.7004,
} as const;

const MAP_LAYER_BACKGROUND: Record<MapLayer, string> = {
  aqi: "bg-gradient-to-br from-emerald-100 via-amber-100 to-rose-100 dark:from-emerald-950/40 dark:via-amber-950/30 dark:to-rose-950/40",
  satellite: "bg-gradient-to-br from-slate-200 via-slate-500/30 to-slate-900 dark:from-slate-900 dark:via-indigo-950/40 dark:to-black",
};

const MAP_LAYER_PREVIEW_BACKGROUND: Record<MapLayer, string> = {
  aqi: "bg-gradient-to-br from-emerald-100 via-amber-100 to-rose-100 dark:from-emerald-950/40 dark:via-amber-950/30 dark:to-rose-950/40",
  satellite: "bg-gradient-to-br from-slate-200 via-slate-500/30 to-slate-900 dark:from-slate-900 dark:via-indigo-950/40 dark:to-black",
};

const MAP_LAYER_OVERLAY: Record<MapLayer, string> = {
  aqi: "bg-gradient-to-br from-green-400/30 via-yellow-200/25 to-rose-500/25",
  satellite: "bg-slate-900/35 backdrop-blur-sm",
};

const MAP_LAYER_BORDER: Record<MapLayer, string> = {
  aqi: "border-emerald-500/70",
  satellite: "border-indigo-400/70",
};

const LAYER_LABEL: Record<MapLayer, string> = {
  aqi: "AQI Heatmap",
  satellite: "Satellite View",
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const projectCoordinate = (lat: number, lon: number) => ({
  left: ((lon + 130) / 60) * 100,
  top: ((50 - lat) / 25) * 100,
});

const InteractiveMap = () => {
  const [mapLayer, setMapLayer] = useState<MapLayer>("aqi");

  const locations = useMemo<Location[]>(
    () => [
      { id: 1, name: "Washington, DC", lat: 38.9, lng: -77.0, aqi: 85, status: "moderate" },
      { id: 2, name: "New York, NY", lat: 40.7, lng: -74.0, aqi: 72, status: "moderate" },
      { id: 3, name: "Los Angeles, CA", lat: 34.0, lng: -118.2, aqi: 105, status: "unhealthy-sensitive" },
      { id: 4, name: "Chicago, IL", lat: 41.9, lng: -87.6, aqi: 45, status: "good" },
      { id: 5, name: "Houston, TX", lat: 29.8, lng: -95.4, aqi: 92, status: "moderate" },
      { id: 6, name: "Phoenix, AZ", lat: 33.4, lng: -112.1, aqi: 118, status: "unhealthy-sensitive" },
    ],
    [],
  );

  const [selectedLocation, setSelectedLocation] = useState<Location | null>(() => {
    const nycLocation = locations.find((location) => location.name.includes("New York"));
    return nycLocation ?? null;
  });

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

  const getAQILabel = (aqi: number) => {
    if (aqi <= 50) return "Good";
    if (aqi <= 100) return "Moderate";
    if (aqi <= 150) return "Unhealthy for Sensitive";
    return "Unhealthy";
  };

  const nycProjected = useMemo(() => {
    const topLeft = projectCoordinate(NYC_BOUNDS.maxLat, NYC_BOUNDS.minLon);
    const bottomRight = projectCoordinate(NYC_BOUNDS.minLat, NYC_BOUNDS.maxLon);

    const maxWidth = Math.max(100 - topLeft.left, 3);
    const maxHeight = Math.max(100 - topLeft.top, 3);

    const rawWidth = bottomRight.left - topLeft.left;
    const rawHeight = bottomRight.top - topLeft.top;

    const width = clamp(rawWidth, 3, maxWidth);
    const height = clamp(rawHeight, 3, maxHeight);

    return {
      top: clamp(topLeft.top, 0, 100 - height),
      left: clamp(topLeft.left, 0, 100 - width),
      width,
      height,
    };
  }, []);

  const renderNYCPreview = (variant: MapLayer) => (
    <div
      className={`relative h-full w-full overflow-hidden transition-colors duration-500 ${MAP_LAYER_PREVIEW_BACKGROUND[variant]}`}
    >
      <div className="absolute inset-0 bg-[url('/placeholder.svg')] bg-cover bg-center opacity-20 dark:opacity-10" />
      <div
        className={`pointer-events-none absolute rounded-lg border-2 ${MAP_LAYER_BORDER[variant]} transition-all duration-500`}
        style={{
          left: `${nycProjected.left}%`,
          top: `${nycProjected.top}%`,
          width: `${nycProjected.width}%`,
          height: `${nycProjected.height}%`,
        }}
      >
        <div className={`absolute inset-0 rounded-lg ${MAP_LAYER_OVERLAY[variant]}`} />
      </div>
      <div className="absolute bottom-4 left-4 right-4 rounded-lg border bg-background/95 px-4 py-3 text-xs shadow">
        <p className="font-semibold">NYC Bounds ({LAYER_LABEL[variant]})</p>
        <p>Latitude: {NYC_BOUNDS.minLat.toFixed(4)} – {NYC_BOUNDS.maxLat.toFixed(4)}</p>
        <p>Longitude: {NYC_BOUNDS.minLon.toFixed(4)} – {NYC_BOUNDS.maxLon.toFixed(4)}</p>
      </div>
    </div>
  );

  const currentLayerLabel = LAYER_LABEL[mapLayer];

  return (
    <section id="map" className="py-12 bg-muted/20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold mb-2">Live Air Quality Map</h2>
          <p className="text-muted-foreground">Interactive map showing real-time AQI data across North America</p>
        </div>

        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3 space-y-6">
              <Card className="h-[600px] relative overflow-hidden">
                <CardHeader className="absolute top-4 left-4 z-10 bg-background/95 backdrop-blur rounded-lg border">
                  <div className="flex items-center space-x-2">
                    <Button size="sm" variant={mapLayer === "aqi" ? "default" : "outline"} onClick={() => setMapLayer("aqi")}>
                      <Layers className="h-4 w-4 mr-1" />
                      AQI
                    </Button>
                    <Button size="sm" variant={mapLayer === "satellite" ? "default" : "outline"} onClick={() => setMapLayer("satellite")}>
                      Satellite
                    </Button>
                  </div>
                </CardHeader>

                <CardContent className="p-0 h-full">
                  <div
                    className={`relative w-full h-full overflow-hidden transition-colors duration-500 ${MAP_LAYER_BACKGROUND[mapLayer]}`}
                    role="img"
                    aria-label={`New York City ${currentLayerLabel}`}
                  >
                    <div className="absolute inset-0 bg-[url('/placeholder.svg')] bg-cover bg-center opacity-20 dark:opacity-10" />

                    <div
                      className={`pointer-events-none absolute rounded-lg border-2 ${MAP_LAYER_BORDER[mapLayer]} transition-all duration-500`}
                      style={{
                        left: `${nycProjected.left}%`,
                        top: `${nycProjected.top}%`,
                        width: `${nycProjected.width}%`,
                        height: `${nycProjected.height}%`,
                      }}
                    >
                      <div className={`absolute inset-0 rounded-lg ${MAP_LAYER_OVERLAY[mapLayer]}`} />
                      <div className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded border bg-background/95 px-2 py-1 text-xs font-semibold shadow">
                        New York City {currentLayerLabel}
                      </div>
                      <div className="pointer-events-none absolute bottom-2 left-2 right-2 rounded border bg-background/90 px-2 py-1 text-[10px] leading-relaxed shadow">
                        <p>Latitude: {NYC_BOUNDS.minLat.toFixed(4)} – {NYC_BOUNDS.maxLat.toFixed(4)}</p>
                        <p>Longitude: {NYC_BOUNDS.minLon.toFixed(4)} – {NYC_BOUNDS.maxLon.toFixed(4)}</p>
                      </div>
                    </div>

                    {locations.map((location) => (
                      <div
                        key={location.id}
                        className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer"
                        style={{
                          left: `${((location.lng + 130) / 60) * 100}%`,
                          top: `${((50 - location.lat) / 25) * 100}%`,
                        }}
                        onClick={() => setSelectedLocation(location)}
                      >
                        <div className={`w-6 h-6 rounded-full ${getAQIColor(location.aqi)} border-2 border-white shadow-lg animate-pulse`} />
                        <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs font-medium bg-background/95 px-2 py-1 rounded border whitespace-nowrap">
                          {location.aqi}
                        </div>
                      </div>
                    ))}

                    <div className="absolute bottom-4 right-4 bg-background/95 backdrop-blur rounded-lg border p-3 space-y-1 text-xs">
                      <h4 className="text-sm font-semibold">AQI Scale</h4>
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-aqi-good rounded-full" />
                        <span>0-50 Good</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-aqi-moderate rounded-full" />
                        <span>51-100 Moderate</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-aqi-unhealthy-sensitive rounded-full" />
                        <span>101-150 Unhealthy*</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-aqi-unhealthy rounded-full" />
                        <span>151+ Unhealthy</span>
                      </div>
                      <p className="text-[10px] text-muted-foreground">Layer: {currentLayerLabel}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(["aqi", "satellite"] as const).map((variant) => (
                  <Card key={variant} className="h-72 overflow-hidden">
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
                        <h3 className="font-semibold flex items-center space-x-2">
                          <MapPin className="h-4 w-4" />
                          <span>{selectedLocation.name}</span>
                        </h3>
                        <div className="mt-2">
                          <div className={`text-3xl font-bold ${getAQITextColor(selectedLocation.aqi)}`}>
                            {selectedLocation.aqi}
                          </div>
                          <Badge variant="secondary" className={`mt-1 ${getAQIBadgeClass(selectedLocation.aqi)}`}>
                            {getAQILabel(selectedLocation.aqi)}
                          </Badge>
                        </div>
                      </div>

                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Latitude:</span>
                          <span>{selectedLocation.lat.toFixed(2)}°</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Longitude:</span>
                          <span>{selectedLocation.lng.toFixed(2)}°</span>
                        </div>
                        <div className="flex justify-between">
                          <span>PM2.5:</span>
                          <span>24.1 μg/m³</span>
                        </div>
                        <div className="flex justify-between">
                          <span>O₃:</span>
                          <span>65 ppb</span>
                        </div>
                        <div className="flex justify-between">
                          <span>NO₂:</span>
                          <span>38 ppb</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t">
                        <p className="text-xs text-muted-foreground">
                          Data visualized using NASA TEMPO satellite bounds and local monitoring stations for New York City.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">Click on a location marker to view details</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Data Sources</CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-2">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-nasa-blue rounded-full" />
                    <span>NASA TEMPO Satellite</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    <span>Ground Monitoring Stations</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-orange-500 rounded-full" />
                    <span>Weather Data Integration</span>
                  </div>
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
