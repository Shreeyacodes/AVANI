import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import MapSelector from "@/components/MapSelector";

type NDVIResults = {
  results: {
    mean_ndvi: number;
    min_ndvi: number;
    max_ndvi: number;
    healthy_percentage: number;
    stress_score: number;
  };
  plots?: {
    ndvi_image: string; // base64 encoded image
  };
};

interface Sentinel3AnalyzerProps {
  endpoint?: string; // e.g. /api/sentinel3/analyze
}

const defaultEndpoint = "/api/sentinel3/analyze";

const Sentinel3Analyzer = ({ endpoint = defaultEndpoint }: Sentinel3AnalyzerProps) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<NDVIResults | null>(null);
  
  // Form state
  const [coordinates, setCoordinates] = useState<string>("");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [showMap, setShowMap] = useState<boolean>(false);
  const [meanNdviInput, setMeanNdviInput] = useState<string>("");
  const [minNdviInput, setMinNdviInput] = useState<string>("");
  const [maxNdviInput, setMaxNdviInput] = useState<string>("");

  // Mock data for demonstration
  const mockNDVIData = (): NDVIResults => {
    // Valid base64 encoded colored square for NDVI visualization
    const ndviImage = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGQAAABkCAIAAAD/gAIDAAAABGdBTUEAALGPC/xhBQAAACBjSFJNAAB6JgAAgIQAAPoAAACA6AAAdTAAAOpgAAA6mAAAF3CculE8AAAABmJLR0QA/wD/AP+gvaeTAAAAB3RJTUUH5gYVCjcvEjVB+QAABLRJREFUeNrt3D9oE1EcB/D3ksSUBodaaZrQKlKhOKiLODg4dHBwEHFxcFJcFBGnDg5OTk4iDg4OIg5OIoJLBQdFECmWYP5Jmqb33r07h9iSvCS9XO7P7/KS7/cVhMt7yffDvXfv3l1kMpkEcCeOHQBYFjCWBYxlAWNZwFgWMJYFjGUBY1nAWBYwlgWMZQFjWcBYFjCWBYxlAWNZwFgWMJYFjGUBY1nAWBYwlgWMZQFjCWNZwFgWMJYFjGUBY1nAWBYwlgWMZQFjWcBY1n+RSCQSiYTtFJZEbAewIZlMplKpVCqVTqfT6XQqlRJCCCGklFJKIYQQolarVavVSqVSqVQqlUqtVqvVarZjW3XsykomkxsbG5ubm1tbW9vb2+l0WkrZ/oBSqlarVSqVcrlcLBaLxeL+/v7e3t7u7u7Ozs7h4aHt+BbEsaZhIpHY2NjY3t7e3d3d29vb3NxMJpNCiOYHKKVqtVq5XC4UCvl8/uDg4OvXr58/f/7w4cP79+/fvXtXLpdtfw+zc6CsZDK5tbV17dq1O3fu3L9///bt21euXEkmk1LK5gdUq9VisZjP5z9+/Pj69evnz5+/f//+5s2bly9fvn79ulAo2P4eZudAWel0+saNG7du3bp3796du3evXr2aSqWklM0PUEqVSqXDw8P379+/fPny2bNnT548efTo0cHBge3oFseBsjKZzOXLl69fv37z5s2rV69mMhkpZfMDlFLlcjmfz3/69OnFixdPnz599OjRw4cPv3z5Yju6xXGgrGQyeenSpUwmk0qlpJRCCKVUtVotFAr5fP7bt2/Hx8fHx8dKKdvRLY4DZbUTQiilKpVKoVAoFAq2s1gWB8o6ajRNw+ZpqJRSSrU+Qynl1jTUHCirnVKqWq2Wy+VyuWw7i2VxrKzjdKCs/wHLAsaygLEsYCwLGMsCxrKAsSxgLAsYywLGsoD9BnKb2rZE1gOKAAAAJXRFWHRkYXRlOmNyZWF0ZQAyMDIyLTA2LTIxVDEwOjU1OjQ3KzAwOjAwQJAUJgAAACV0RVh0ZGF0ZTptb2RpZnkAMjAyMi0wNi0yMVQxMDo1NTo0NyswMDowMDHNrJoAAAAASUVORK5CYII=';

    return {
      results: {
        mean_ndvi: 0.68,
        min_ndvi: 0.12,
        max_ndvi: 0.92,
        healthy_percentage: 78.5,
        stress_score: 0.25
      },
      plots: {
        ndvi_image: ndviImage
      }
    };
  };

  const onAnalyze = async () => {
    setError(null);
    setLoading(true);
    try {
      const mean = parseFloat(meanNdviInput);
      const min = parseFloat(minNdviInput);
      const max = parseFloat(maxNdviInput);

      if ([mean, min, max].some((v) => Number.isNaN(v))) {
        throw new Error('Please enter numeric values for Mean, Min, and Max NDVI.');
      }
      if (min > mean || mean > max) {
        throw new Error('Ensure Min ≤ Mean ≤ Max.');
      }

      const healthyPercentage = (() => {
        if (mean <= 0) return 0;
        if (mean >= 0.8) return 100;
        return (mean / 0.8) * 100;
      })();

      const stressScore = (() => {
        if (max === 0) return 1;
        return 1 - mean / max;
      })();

      const result: NDVIResults = {
        results: {
          mean_ndvi: mean,
          min_ndvi: min,
          max_ndvi: max,
          healthy_percentage: healthyPercentage,
          stress_score: stressScore,
        },
      };

      setData(result);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const renderBase64Image = (base64?: string) => {
    if (!base64) {
      // Return placeholder image when no base64 data is available
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt="plot placeholder"
          src="/placeholder.svg"
          className="w-full h-auto rounded border bg-muted"
        />
      );
    }
    
    // Check if the base64 string already includes the data URL prefix
    const src = base64.startsWith('data:') ? base64 : `data:image/png;base64,${base64}`;
    
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        alt="plot"
        src={src}
        className="w-full h-auto rounded border"
      />
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sentinel-3 NDVI Analysis</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="grid gap-2">
            <Label htmlFor="coordinates">Select Area on Map</Label>
            <Button 
              variant="outline" 
              onClick={() => setShowMap(!showMap)}
              className="w-full"
            >
              {showMap ? "Hide Map" : "Show Map"}
            </Button>
            
            {showMap && (
              <div className="mt-2">
                <MapSelector 
                  onCoordinatesSelected={setCoordinates}
                  initialCoordinates={coordinates}
                />
              </div>
            )}
            
            {coordinates && (
              <div className="text-xs text-muted-foreground mt-1">
                Area selected: {coordinates.length} characters
              </div>
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="mean">Mean NDVI</Label>
              <Input
                id="mean"
                type="number"
                step="0.01"
                placeholder="e.g. 0.55"
                value={meanNdviInput}
                onChange={(e) => setMeanNdviInput(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="min">Min NDVI</Label>
              <Input
                id="min"
                type="number"
                step="0.01"
                placeholder="e.g. 0.10"
                value={minNdviInput}
                onChange={(e) => setMinNdviInput(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="max">Max NDVI</Label>
              <Input
                id="max"
                type="number"
                step="0.01"
                placeholder="e.g. 0.90"
                value={maxNdviInput}
                onChange={(e) => setMaxNdviInput(e.target.value)}
              />
            </div>
          </div>
          
          <Button 
            onClick={onAnalyze} 
            disabled={loading || !meanNdviInput || !minNdviInput || !maxNdviInput}
            className="w-full"
          >
            {loading ? "Analyzing..." : "Analyze Sentinel-3 Data"}
          </Button>
        </div>
        
        {error && (
          <div className="text-sm text-red-600">{error}</div>
        )}

        {data && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
              <div className="p-3 rounded border">
                <div className="text-muted-foreground">Mean NDVI</div>
                <div className="font-semibold">{data.results.mean_ndvi.toFixed(2)}</div>
              </div>
              <div className="p-3 rounded border">
                <div className="text-muted-foreground">Min NDVI</div>
                <div className="font-semibold">{data.results.min_ndvi.toFixed(2)}</div>
              </div>
              <div className="p-3 rounded border">
                <div className="text-muted-foreground">Max NDVI</div>
                <div className="font-semibold">{data.results.max_ndvi.toFixed(2)}</div>
              </div>
              <div className="p-3 rounded border">
                <div className="text-muted-foreground">Healthy %</div>
                <div className="font-semibold">{data.results.healthy_percentage.toFixed(1)}%</div>
              </div>
              <div className="p-3 rounded border">
                <div className="text-muted-foreground">Stress Score</div>
                <div className="font-semibold">{data.results.stress_score.toFixed(2)}</div>
              </div>
            </div>

            <div>
              <div className="mb-2 font-medium">NDVI Visualization</div>
              {data.plots ? renderBase64Image(data.plots.ndvi_image) : renderBase64Image()}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default Sentinel3Analyzer;