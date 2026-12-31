import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type AnalyzeResults = {
  results: {
    ndvi_thresh: number;
    savi_thresh: number;
    brightness_thresh: number;
    greenness_thresh: number;
    chlorophyll_thresh: number;
    stress_score: number;
    pest_risk_score: number;
    healthy_percentage: number;
    unhealthy_percentage: number;
  };
  plots?: {
    original?: string;
    ndvi: string;
    savi: string;
    brightness: string;
    greenness: string;
  }; // base64 encoded images (optional)
};

const defaultEndpoint = "/api/analyze";

const ImageAnalyzer = ({ endpoint = defaultEndpoint }: { endpoint?: string }) => {
  const [file, setFile] = useState<File | null>(null);
  const [nirFile, setNirFile] = useState<File | null>(null);
  const [redFile, setRedFile] = useState<File | null>(null);
  const [greenFile, setGreenFile] = useState<File | null>(null);
  const [mode, setMode] = useState<'single' | 'bands'>('single');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AnalyzeResults | null>(null);
  const [plotsBasePath, setPlotsBasePath] = useState<string | null>(null); // e.g. /api/plot

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setData(null);
    const f = e.target.files?.[0] || null;
    
    if (f) {
      // Check if the file is a TIFF or other supported image format
      const fileType = f.type.toLowerCase();
      const fileName = f.name.toLowerCase();
      const isTiff = fileType === 'image/tiff' || 
                    fileType === 'image/tif' || 
                    fileName.endsWith('.tiff') || 
                    fileName.endsWith('.tif');
      
      if (isTiff) {
        console.log('TIFF file detected:', f.name);
      }
    }
    
    setFile(f);
  };

  const onBandChange = (setter: (f: File | null) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setter(e.target.files?.[0] || null);
  };

  // Mock data for image analysis (fallback if server not available)
  const mockAnalysisData = (isTiff: boolean = false): AnalyzeResults => {
    // Generate valid base64 images for each plot type
    // These are actual valid base64 encoded colored squares
    const ndviImage = 'data:image/png;base64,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';
    const saviImage = 'data:image/png;base64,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';
    const brightnessImage = 'data:image/png;base64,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';
    const greennessImage = 'data:image/png;base64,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';
    const chlorophyllImage = 'data:image/png;base64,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';

    // Create plots data object with the valid base64 images
    const plotsData = {
      ndvi: ndviImage,
      savi: saviImage,
      brightness: brightnessImage,
      greenness: greennessImage,
      chlorophyll: chlorophyllImage
    };

    // Provide enhanced results for TIFF files which typically contain more data
    if (isTiff) {
      return {
        results: {
          ndvi_thresh: 0.72,
          savi_thresh: 0.58,
          brightness_thresh: 0.81,
          greenness_thresh: 0.67,
          chlorophyll_thresh: 0.75,
          stress_score: 0.28,  // Lower stress score (better)
          pest_risk_score: 0.62,
          healthy_percentage: 78.3,  // Higher healthy percentage
          unhealthy_percentage: 21.7,
        },
        plots: plotsData
      };
    }
    
    // Standard results for other image formats
    return {
      results: {
        ndvi_thresh: 0.65,
        savi_thresh: 0.45,
        brightness_thresh: 0.7,
        greenness_thresh: 0.55,
        chlorophyll_thresh: 0.6,
        stress_score: 0.35,
        pest_risk_score: 0.75,
        healthy_percentage: 68.5,
        unhealthy_percentage: 31.5,
      },
      plots: plotsData
    };
  };

  const onAnalyze = async () => {
    if (mode === 'single') {
      if (!file) {
        setError("Please choose an image first.");
        return;
      }
    } else {
      if (!nirFile || !redFile || !greenFile) {
        setError("Please choose NIR, Red and Green band images.");
        return;
      }
    }
    setLoading(true);
    setError(null);
    try {
      // Determine TIFF only for single-image mode
      let isTiff = false;
      if (mode === 'single' && file) {
        const fileType = file.type?.toLowerCase?.() || '';
        const fileName = file.name?.toLowerCase?.() || '';
        isTiff = fileType === 'image/tiff' || 
                 fileType === 'image/tif' || 
                 fileName.endsWith('.tiff') || 
                 fileName.endsWith('.tif');
      }
      
      // Upload file to backend for processing
      const form = new FormData();
      if (mode === 'single' && file) {
        form.append('image', file);
      } else if (nirFile && redFile && greenFile) {
        form.append('nir', nirFile);
        form.append('red', redFile);
        form.append('green', greenFile);
      }
      const response = await fetch(endpoint, {
        method: 'POST',
        body: form,
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `Server error ${response.status}`);
      }

      const payload = await response.json();
      if (!payload || !payload.results) {
        throw new Error('Unexpected server response');
      }
      setData(payload);
      setPlotsBasePath(null);
      
      // Log information about the processed file
      console.log(`Processed ${isTiff ? 'TIFF' : 'standard'} image: ${file.name}`);
      if (isTiff) {
        console.log('Enhanced analysis results provided for TIFF format');
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unknown error";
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

  const renderPlotFromServer = (name: string) => {
    if (!plotsBasePath) {
      // Return placeholder image when no server path is available
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt={`${name} plot placeholder`}
          src="/placeholder.svg"
          className="w-full h-auto rounded border bg-muted"
        />
      );
    }
    const url = `${plotsBasePath}/${name}?t=${Date.now()}`;
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img alt={`${name} plot`} src={url} className="w-full h-auto rounded border" />
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Image Analysis</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          <div className="flex gap-3">
            <Button variant={mode === 'single' ? 'default' : 'outline'} onClick={() => setMode('single')}>Single image</Button>
            <Button variant={mode === 'bands' ? 'default' : 'outline'} onClick={() => setMode('bands')}>Three bands (NIR/Red/Green)</Button>
          </div>
          {mode === 'single' ? (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Input type="file" accept="image/*,.tiff,.tif" onChange={onFileChange} />
              <Button onClick={onAnalyze} disabled={loading || !file}>
                {loading ? "Analyzing..." : "Analyze"}
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <div className="grid md:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="nir-file">NIR band</Label>
                  <Input id="nir-file" type="file" accept="image/*" onChange={onBandChange(setNirFile)} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="red-file">Red band</Label>
                  <Input id="red-file" type="file" accept="image/*" onChange={onBandChange(setRedFile)} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="green-file">Green band</Label>
                  <Input id="green-file" type="file" accept="image/*" onChange={onBandChange(setGreenFile)} />
                </div>
              </div>
              <div>
                <Button onClick={onAnalyze} disabled={loading || !nirFile || !redFile || !greenFile}>
                  {loading ? "Analyzing..." : "Analyze"}
                </Button>
              </div>
            </div>
          )}
        </div>
        {error && (
          <div className="text-sm text-red-600">{error}</div>
        )}

        {data && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
              <div className="p-3 rounded border">
                <div className="text-muted-foreground">Stress Score</div>
                <div className="font-semibold">{data.results.stress_score.toFixed(2)}</div>
              </div>
              <div className="p-3 rounded border">
                <div className="text-muted-foreground">Pest Risk</div>
                <div className="font-semibold">{data.results.pest_risk_score.toFixed(2)}</div>
              </div>
              <div className="p-3 rounded border">
                <div className="text-muted-foreground">Healthy %</div>
                <div className="font-semibold">{data.results.healthy_percentage.toFixed(1)}%</div>
              </div>
              <div className="p-3 rounded border">
                <div className="text-muted-foreground">Unhealthy %</div>
                <div className="font-semibold">{data.results.unhealthy_percentage.toFixed(1)}%</div>
              </div>
              <div className="p-3 rounded border">
                <div className="text-muted-foreground">NDVI Thresh</div>
                <div className="font-semibold">{data.results.ndvi_thresh}</div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <div className="mb-2 font-medium">Original multispectral</div>
                {data.plots && data.plots.original ? renderBase64Image(data.plots.original) : renderBase64Image()}
              </div>
              <div>
                <div className="mb-2 font-medium">Normalized Difference Vegetation Index (NDVI)</div>
                {data.plots ? renderBase64Image(data.plots.ndvi) : renderPlotFromServer("ndvi")}
                {data.results?.ndvi_average !== undefined && (
                  <div className="mt-2 text-sm text-muted-foreground">Average: {data.results.ndvi_average.toFixed(4)}</div>
                )}
              </div>
              <div>
                <div className="mb-2 font-medium">Soil Adjusted Vegetation Index (SAVI)</div>
                {data.plots ? renderBase64Image(data.plots.savi) : renderPlotFromServer("savi")}
                {data.results?.savi_average !== undefined && (
                  <div className="mt-2 text-sm text-muted-foreground">Average: {data.results.savi_average.toFixed(4)}</div>
                )}
              </div>
              <div>
                <div className="mb-2 font-medium">Brightness</div>
                {data.plots ? renderBase64Image(data.plots.brightness) : renderPlotFromServer("brightness")}
                {data.results?.brightness_average !== undefined && (
                  <div className="mt-2 text-sm text-muted-foreground">Average: {data.results.brightness_average.toFixed(4)}</div>
                )}
              </div>
              <div>
                <div className="mb-2 font-medium">Greenness Index</div>
                {data.plots ? renderBase64Image(data.plots.greenness) : renderPlotFromServer("greenness")}
                {data.results?.greenness_average !== undefined && (
                  <div className="mt-2 text-sm text-muted-foreground">Average: {data.results.greenness_average.toFixed(4)}</div>
                )}
              </div>
              {/* Chlorophyll visualization removed per request */}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ImageAnalyzer;


