# Example usage of the Sentinel-3 NDVI Processor

import os
import json
from sentinel3_ndvi_processor import get_oauth_session, request_data, extract_tar_file, calculate_ndvi_statistics, save_to_json

# Configuration
CLIENT_ID = '<your_client_ID>'  # Replace with your actual client ID
CLIENT_SECRET = '<your_client_secret>'  # Replace with your actual client secret
TOKEN_URL = 'https://identity.dataspace.copernicus.eu/auth/realms/CDSE/protocol/openid-connect/token'
PROCESS_URL = 'https://sh.dataspace.copernicus.eu/api/v1/process'
TAR_FILE = 'example_output.tar'
EXTRACT_PATH = 'example_output'
TIF_FILE = os.path.join(EXTRACT_PATH, 'default.tif')
JSON_FILE = 'example_ndvi_statistics.json'

# Example: San Francisco Bay Area coordinates
SF_BAY_COORDINATES = [
    [-122.51, 37.74],
    [-122.51, 37.85],
    [-122.35, 37.85],
    [-122.35, 37.74],
    [-122.51, 37.74]
]

def run_example():
    print("Starting Sentinel-3 NDVI analysis for San Francisco Bay Area")
    
    # Create output directory
    os.makedirs(EXTRACT_PATH, exist_ok=True)
    
    try:
        # Get OAuth session
        print("Authenticating with Copernicus Data Space Ecosystem...")
        oauth = get_oauth_session(CLIENT_ID, CLIENT_SECRET)
        
        # Create evalscript
        evalscript = """
        //VERSION=3
        function setup() {
            return {
                input: [
                    {
                        bands: ["S2", "S3"],
                    },
                ],
                output: [
                    {
                        id: "default",
                        bands: 1,
                        sampleType: "INT16",
                    },
                    {
                        id: "ndvi_image",
                        bands: 3,
                        sampleType: "AUTO",
                    },
                ],
            }
        }

        function evaluatePixel(sample) {
            let NDVI = index(sample.S3, sample.S2)
            const viz = ColorGradientVisualizer.createWhiteGreen(-0.1, 1.0)
            return {
                default: [NDVI * 10000],
                ndvi_image: viz.process(NDVI),
            }
        }
        """
        
        # Create request payload
        request_payload = {
            "input": {
                "bounds": {
                    "properties": {"crs": "http://www.opengis.net/def/crs/EPSG/0/4326"},
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": [
                            SF_BAY_COORDINATES
                        ],
                    },
                },
                "data": [
                    {
                        "type": "sentinel-3-slstr",
                        "dataFilter": {
                            "timeRange": {
                                "from": "2023-06-01T00:00:00Z",
                                "to": "2023-06-10T23:59:59Z",
                            },
                            "orbitDirection": "DESCENDING",
                        },
                    }
                ],
            },
            "output": {
                "width": 512,
                "height": 512,
                "responses": [
                    {
                        "identifier": "default",
                        "format": {
                            "type": "image/tiff"
                        }
                    },
                    {
                        "identifier": "ndvi_image",
                        "format": {
                            "type": "image/png"
                        }
                    }
                ]
            },
            "evalscript": evalscript
        }
        
        # Request data
        print("Requesting data from Sentinel Hub...")
        if request_data(oauth, request_payload):
            # Extract data
            print("Extracting data...")
            extract_tar_file(TAR_FILE, EXTRACT_PATH)
            
            # Calculate statistics
            print("Calculating NDVI statistics...")
            statistics = calculate_ndvi_statistics(TIF_FILE)
            
            # Save statistics
            save_to_json(statistics, JSON_FILE)
            
            print(f"\nAnalysis complete! Results saved to {JSON_FILE}")
            print(f"NDVI Statistics: {json.dumps(statistics, indent=2)}")
            print(f"\nOutput files:")
            print(f"- NDVI GeoTIFF: {TIF_FILE}")
            print(f"- NDVI Visualization: {os.path.join(EXTRACT_PATH, 'ndvi_image.png')}")
        else:
            print("Failed to retrieve data from Sentinel Hub")
    
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    run_example()