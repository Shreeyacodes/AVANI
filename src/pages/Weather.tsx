import Navigation from "@/components/Navigation";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import WeatherWidget from "@/components/WeatherWidget";
import { useState } from "react";
import { Database, Wifi, Satellite, Eye, RefreshCw, MapPin, Sun, CloudRain, Wind, Thermometer } from "lucide-react";

const Weather = () => {
  const [widgetKey, setWidgetKey] = useState(0);

  const refreshAll = () => setWidgetKey((k) => k + 1);

  return (
    <div className="min-h-screen bg-background">
      <SEO title="Weather" description="Real-time weather and satellite imagery insights." />
      <Navigation />
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Weather Monitoring</h1>
            <p className="text-muted-foreground">Real-time weather data and satellite imagery for your farm</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={refreshAll} className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-md hover:opacity-95">
              <RefreshCw className="h-4 w-4" />
              <span>Refresh Data</span>
            </button>
            <div className="hidden sm:flex items-center gap-2 border rounded-md px-3 py-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4 text-primary" />
              <span>Pick a location below</span>
            </div>
          </div>
        </div>

        {/* Data sources banner */}
        <div className="rounded-xl border bg-gradient-to-r from-indigo-50 to-purple-50 p-6">
          <div className="flex items-center gap-2 mb-3">
            <Database className="h-5 w-5 text-indigo-600" />
            <h3 className="font-semibold text-indigo-900">Real-time Data Sources</h3>
          </div>
          <div className="grid gap-4 md:grid-cols-4 text-sm">
            <div className="flex items-center gap-2"><Wifi className="h-4 w-4 text-indigo-600" /><div><div className="font-medium text-indigo-800">Weather API</div><div className="text-indigo-700">Open-Meteo</div></div></div>
            <div className="flex items-center gap-2"><Satellite className="h-4 w-4 text-indigo-600" /><div><div className="font-medium text-indigo-800">Satellite</div><div className="text-indigo-700">Landsat 8 & Sentinel-2</div></div></div>
            <div className="flex items-center gap-2"><Eye className="h-4 w-4 text-indigo-600" /><div><div className="font-medium text-indigo-800">Resolution</div><div className="text-indigo-700">10m per pixel</div></div></div>
            <div className="flex items-center gap-2"><RefreshCw className="h-4 w-4 text-indigo-600" /><div><div className="font-medium text-indigo-800">Updated</div><div className="text-indigo-700">On request</div></div></div>
          </div>
        </div>

        {/* Current + 7-day widget */}
        <div key={widgetKey}>
          <WeatherWidget />
        </div>

        {/* Insights placeholders to match visual richness */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-xl border p-6 bg-card">
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2"><Sun className="h-5 w-5 text-yellow-500" /> AI Weather Insights</h3>
            <div className="space-y-3 text-sm">
              <div className="p-3 rounded-lg border bg-yellow-50 text-yellow-800">High UV expected tomorrow. Prefer morning/late evening field work.</div>
              <div className="p-3 rounded-lg border bg-blue-50 text-blue-800">60% chance of rain mid-week. Delay irrigation and spraying.</div>
              <div className="p-3 rounded-lg border bg-green-50 text-green-800">Optimal spray window over weekend: low wind and moderate temps.</div>
            </div>
          </div>
          <div className="rounded-xl border p-6 bg-card">
            <h3 className="text-xl font-semibold mb-4">Key Conditions</h3>
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="p-4 rounded border"><Thermometer className="h-6 w-6 mx-auto text-red-500 mb-2" /><div className="text-sm text-muted-foreground">Surface Temp</div><div className="font-semibold">—</div></div>
              <div className="p-4 rounded border"><Wind className="h-6 w-6 mx-auto text-primary mb-2" /><div className="text-sm text-muted-foreground">Wind (10m)</div><div className="font-semibold">—</div></div>
              <div className="p-4 rounded border"><CloudRain className="h-6 w-6 mx-auto text-blue-500 mb-2" /><div className="text-sm text-muted-foreground">Precipitation</div><div className="font-semibold">—</div></div>
              <div className="p-4 rounded border"><Sun className="h-6 w-6 mx-auto text-yellow-500 mb-2" /><div className="text-sm text-muted-foreground">UV Index</div><div className="font-semibold">—</div></div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Weather;


