import { useEffect, useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Sun, Droplets, Thermometer, Wind, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";

type CurrentWeather = {
  temperature_2m: number | null;
  relative_humidity_2m: number | null;
  wind_speed_10m: number | null;
  weather_code: number | null;
};

type DailyForecast = {
  date: string;
  tmin: number | null;
  tmax: number | null;
  code: number | null;
  rainProb?: number | null;
};

const codeToText: Record<number, string> = {
  0: "Clear",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Depositing rime fog",
  51: "Drizzle: light",
  53: "Drizzle: moderate",
  55: "Drizzle: dense",
  61: "Rain: slight",
  63: "Rain: moderate",
  65: "Rain: heavy",
  71: "Snow: slight",
  73: "Snow: moderate",
  75: "Snow: heavy",
  95: "Thunderstorm",
};

export default function WeatherWidget() {
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [current, setCurrent] = useState<CurrentWeather | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [resolvedName, setResolvedName] = useState<string | null>(null);
  const [daily, setDaily] = useState<DailyForecast[]>([]);

  const locationText = useMemo(() => {
    if (!coords) return "Unknown location";
    return `${coords.lat.toFixed(3)}, ${coords.lon.toFixed(3)}`;
  }, [coords]);

  const fetchWeather = async (lat: number, lon: number) => {
    setLoading(true);
    setError(null);
    try {
      const ts = Date.now();
      let url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=7&timezone=auto&models=best_match&timeformat=iso8601&_=${ts}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Weather fetch failed");
      const data = await res.json();
      setCurrent({
        temperature_2m: data?.current?.temperature_2m ?? null,
        relative_humidity_2m: data?.current?.relative_humidity_2m ?? null,
        wind_speed_10m: data?.current?.wind_speed_10m ?? null,
        weather_code: data?.current?.weather_code ?? null,
      });
      let dates: string[] = data?.daily?.time || [];
      let tmax: number[] = data?.daily?.temperature_2m_max || [];
      let tmin: number[] = data?.daily?.temperature_2m_min || [];
      let codes: number[] = data?.daily?.weather_code || [];
      let rain: (number | null)[] = data?.daily?.precipitation_probability_max || [];

      // Fallback if precipitation probability not provided by the selected model
      if (!rain || rain.every((v: any) => v == null)) {
        const altUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=precipitation_sum,rain_sum&forecast_days=7&timezone=auto&_=${ts}`;
        const altRes = await fetch(altUrl);
        if (altRes.ok) {
          const alt = await altRes.json();
          const precip: number[] = alt?.daily?.precipitation_sum || [];
          // Heuristic: map precip mm to probability bucket
          rain = precip.map((mm) => (mm == null ? null : Math.max(0, Math.min(100, Math.round(mm * 10)))));
        }
      }
      const days: DailyForecast[] = dates.map((d: string, i: number) => ({
        date: d,
        tmin: tmin[i] ?? null,
        tmax: tmax[i] ?? null,
        code: codes[i] ?? null,
        rainProb: rain[i] ?? null,
      }));
      setDaily(days);
    } catch (e: any) {
      const msg = e?.message || "Unable to load weather";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Auto-refresh every 5 minutes for the currently selected coords
  useEffect(() => {
    const interval = setInterval(() => {
      if (coords) fetchWeather(coords.lat, coords.lon);
    }, 5 * 60 * 1000);
    return () => { clearInterval(interval); };
  }, [coords?.lat, coords?.lon]);

  const handleSearch = async () => {
    const trimmed = query.trim();
    if (!trimmed) { toast.error("Enter a place or coordinates"); return; }

    // Support "lat,lon" direct coordinate input
    const coordMatch = trimmed.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
    if (coordMatch) {
      const lat = parseFloat(coordMatch[1]);
      const lon = parseFloat(coordMatch[2]);
      setCoords({ lat, lon });
      setResolvedName(null);
      fetchWeather(lat, lon);
      return;
    }

    // Geocode place name via Open-Meteo geocoding API
    try {
      setLoading(true);
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=1&language=en&format=json`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Location search failed");
      const data = await res.json();
      const result = data?.results?.[0];
      if (!result) { toast.error("Location not found"); setLoading(false); return; }
      const lat = result.latitude;
      const lon = result.longitude;
      setCoords({ lat, lon });
      const name = [result.name, result.admin1, result.country].filter(Boolean).join(", ");
      setResolvedName(name || result.name);
      await fetchWeather(lat, lon);
    } catch (e: any) {
      toast.error(e?.message || "Unable to resolve location");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="max-w-4xl mx-auto shadow-medium">
      <CardContent className="p-6">
        <div className="flex flex-col gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Input
              placeholder="Enter city/place or lat,lon (e.g., Pune or 18.5204,73.8567)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1"
            />
            <Button onClick={handleSearch} disabled={loading}>{loading ? "Searching…" : "Search"}</Button>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>{resolvedName || locationText}</span>
            {coords && (
              <Button size="sm" variant="outline" onClick={() => fetchWeather(coords.lat, coords.lon)} disabled={loading}>
                {loading ? "Refreshing…" : "Refresh"}
              </Button>
            )}
          </div>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          <div className="text-center">
            <Sun className="h-10 w-10 text-warning mx-auto mb-3" />
            <div className="text-2xl font-bold text-foreground">{current?.temperature_2m ?? "—"}°C</div>
            <div className="text-muted-foreground">Temperature</div>
          </div>
          <div className="text-center">
            <Droplets className="h-10 w-10 text-accent-foreground mx-auto mb-3" />
            <div className="text-2xl font-bold text-foreground">{current?.relative_humidity_2m ?? "—"}%</div>
            <div className="text-muted-foreground">Humidity</div>
          </div>
          <div className="text-center">
            <Wind className="h-10 w-10 text-primary mx-auto mb-3" />
            <div className="text-2xl font-bold text-foreground">{current?.wind_speed_10m ?? "—"} km/h</div>
            <div className="text-muted-foreground">Wind</div>
          </div>
          <div className="text-center">
            <Thermometer className="h-10 w-10 text-success mx-auto mb-3" />
            <div className="text-2xl font-bold text-foreground">{current?.weather_code != null ? codeToText[current.weather_code] || `Code ${current.weather_code}` : "—"}</div>
            <div className="text-muted-foreground">Condition</div>
          </div>
        </div>
        {error && <div className="mt-4 text-center text-destructive text-sm">{error}</div>}

        {/* 7-day forecast */}
        {daily.length > 0 && (
          <div className="mt-6">
            <div className="text-sm mb-2 text-muted-foreground">7-Day Forecast</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-7 gap-3">
              {daily.map((d, i) => {
                const dayName = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : new Date(d.date).toLocaleDateString(undefined, { weekday: 'short' });
                const label = d.code != null ? (codeToText[d.code] || `Code ${d.code}`) : '—';
                return (
                  <div key={d.date} className="p-4 rounded-lg border text-center hover:bg-muted transition-colors">
                    <div className="font-medium mb-2">{dayName}</div>
                    <div className="text-lg font-semibold">{d.tmax ?? '—'}°</div>
                    <div className="text-sm text-muted-foreground">{d.tmin ?? '—'}°</div>
                    <div className="text-xs text-primary mt-1">{d.rainProb != null ? `${d.rainProb}%` : '—'}</div>
                    <div className="text-xs text-muted-foreground mt-1">{label}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}


