import { useState, useCallback, useRef } from 'react';
import { GoogleMap, LoadScript, Polygon, DrawingManager } from '@react-google-maps/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

interface MapSelectorProps {
  onCoordinatesSelected: (coordinates: string) => void;
  initialCoordinates?: string;
}

const containerStyle = {
  width: '100%',
  height: '400px'
};

// Default center (can be adjusted as needed)
const defaultCenter = {
  lat: 20.5937,
  lng: 78.9629 // Center of India
};

const MapSelector = ({ onCoordinatesSelected, initialCoordinates }: MapSelectorProps) => {
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [drawingManager, setDrawingManager] = useState<google.maps.drawing.DrawingManager | null>(null);
  const [polygon, setPolygon] = useState<google.maps.Polygon | null>(null);
  const [paths, setPaths] = useState<google.maps.LatLngLiteral[]>([]);
  const polygonRef = useRef<google.maps.Polygon | null>(null);
  
  // Parse initial coordinates if provided
  useState(() => {
    if (initialCoordinates) {
      try {
        const coords = JSON.parse(initialCoordinates);
        if (Array.isArray(coords)) {
          const formattedPaths = coords.map(([lng, lat]) => ({ lat, lng }));
          setPaths(formattedPaths);
        }
      } catch (e) {
        console.error('Failed to parse initial coordinates', e);
      }
    }
  });

  const onLoad = useCallback((map: google.maps.Map) => {
    setMap(map);
  }, []);

  const onUnmount = useCallback(() => {
    setMap(null);
  }, []);

  const onDrawingManagerLoad = (drawingManager: google.maps.drawing.DrawingManager) => {
    setDrawingManager(drawingManager);
  };

  const onPolygonComplete = (polygon: google.maps.Polygon) => {
    if (drawingManager) {
      drawingManager.setDrawingMode(null);
    }
    
    // Store the polygon reference
    polygonRef.current = polygon;
    setPolygon(polygon);
    
    // Get polygon paths
    const polygonPaths = polygon.getPath();
    const pathsArray: google.maps.LatLngLiteral[] = [];
    
    for (let i = 0; i < polygonPaths.getLength(); i++) {
      const point = polygonPaths.getAt(i);
      pathsArray.push({ lat: point.lat(), lng: point.lng() });
    }
    
    setPaths(pathsArray);
    
    // Convert to GeoJSON format and pass to parent
    const geoJsonCoords = pathsArray.map(point => [point.lng, point.lat]);
    // Close the polygon by adding the first point at the end
    if (geoJsonCoords.length > 0) {
      geoJsonCoords.push(geoJsonCoords[0]);
    }
    onCoordinatesSelected(JSON.stringify(geoJsonCoords));
    
    // Add listener for path changes
    google.maps.event.addListener(polygon.getPath(), 'set_at', updatePaths);
    google.maps.event.addListener(polygon.getPath(), 'insert_at', updatePaths);
    google.maps.event.addListener(polygon.getPath(), 'remove_at', updatePaths);
  };

  const updatePaths = () => {
    if (!polygonRef.current) return;
    
    const polygonPaths = polygonRef.current.getPath();
    const pathsArray: google.maps.LatLngLiteral[] = [];
    
    for (let i = 0; i < polygonPaths.getLength(); i++) {
      const point = polygonPaths.getAt(i);
      pathsArray.push({ lat: point.lat(), lng: point.lng() });
    }
    
    setPaths(pathsArray);
    
    // Convert to GeoJSON format and pass to parent
    const geoJsonCoords = pathsArray.map(point => [point.lng, point.lat]);
    // Close the polygon by adding the first point at the end
    if (geoJsonCoords.length > 0) {
      geoJsonCoords.push(geoJsonCoords[0]);
    }
    onCoordinatesSelected(JSON.stringify(geoJsonCoords));
  };

  const clearPolygon = () => {
    if (polygon) {
      polygon.setMap(null);
      setPolygon(null);
      polygonRef.current = null;
    }
    setPaths([]);
    onCoordinatesSelected('');
  };

  const startDrawing = () => {
    if (drawingManager) {
      // Clear existing polygon first
      if (polygon) {
        polygon.setMap(null);
        setPolygon(null);
        polygonRef.current = null;
        setPaths([]);
      }
      
      // Set drawing mode to polygon
      drawingManager.setDrawingMode(google.maps.drawing.OverlayType.POLYGON);
    }
  };

  // Check if API key is set or still has the placeholder value
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string;
  const isApiKeyMissing = !apiKey || apiKey === 'YOUR_GOOGLE_MAPS_API_KEY_HERE';

  // If API key is missing, show an alert instead of the map
  if (isApiKeyMissing) {
    return (
      <Card>
        <CardContent className="p-4">
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Google Maps API Key Missing</AlertTitle>
            <AlertDescription>
              <p>Please add your Google Maps API key to the .env file:</p>
              <ol className="list-decimal ml-5 mt-2">
                <li>Open the .env file in the project root</li>
                <li>Replace YOUR_GOOGLE_MAPS_API_KEY_HERE with your actual API key</li>
                <li>Restart the development server</li>
              </ol>
              <p className="mt-2">See README_GOOGLE_MAPS.md for detailed instructions.</p>
            </AlertDescription>
          </Alert>
          
          <div className="bg-muted h-[400px] flex items-center justify-center text-muted-foreground">
            Map will appear here after API key is configured
          </div>
          
          <div className="flex space-x-2 mt-4">
            <Button disabled variant="outline" className="flex-1">
              Draw Area
            </Button>
            <Button disabled variant="outline" className="flex-1">
              Clear
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-4">
        <LoadScript
          googleMapsApiKey={apiKey}
          libraries={['drawing']}
          loadingElement={<div className="h-[400px] flex items-center justify-center bg-muted">Loading Google Maps...</div>}
        >
          <div className="mb-4">
            <GoogleMap
              mapContainerStyle={containerStyle}
              center={defaultCenter}
              zoom={5}
              onLoad={onLoad}
              onUnmount={onUnmount}
            >
              {/* Render existing polygon if paths exist */}
              {paths.length > 0 && (
                <Polygon
                  paths={paths}
                  options={{
                    fillColor: '#3B82F6',
                    fillOpacity: 0.3,
                    strokeColor: '#2563EB',
                    strokeOpacity: 1,
                    strokeWeight: 2,
                  }}
                />
              )}
              
              <DrawingManager
                onLoad={onDrawingManagerLoad}
                onPolygonComplete={onPolygonComplete}
                options={{
                  drawingControl: false,
                  polygonOptions: {
                    fillColor: '#3B82F6',
                    fillOpacity: 0.3,
                    strokeColor: '#2563EB',
                    strokeOpacity: 1,
                    strokeWeight: 2,
                    editable: true,
                    draggable: true,
                  },
                }}
              />
            </GoogleMap>
          </div>
          
          <div className="flex space-x-2">
            <Button onClick={startDrawing} variant="outline" className="flex-1">
              Draw Area
            </Button>
            <Button onClick={clearPolygon} variant="outline" className="flex-1">
              Clear
            </Button>
          </div>
          
          {paths.length > 0 && (
            <div className="mt-2 text-xs text-muted-foreground">
              Selected area: {paths.length} points
            </div>
          )}
        </LoadScript>
      </CardContent>
    </Card>
  );
};

export default MapSelector;