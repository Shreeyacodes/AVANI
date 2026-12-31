# Import libraries 
import os 
import json 
import tarfile 
import numpy as np 
import rasterio 
from oauthlib.oauth2 import BackendApplicationClient 
from requests_oauthlib import OAuth2Session 
import logging 
import argparse 
import sys 
 
# Configure logging 
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s') 
 
# Configuration 
CLIENT_ID = '<your_client_ID>' 
CLIENT_SECRET = '<your_client_secret>' 
TOKEN_URL = 'https://identity.dataspace.copernicus.eu/auth/realms/CDSE/protocol/openid-connect/token' 
PROCESS_URL = 'https://sh.dataspace.copernicus.eu/api/v1/process' 
TAR_FILE = 'retrieved_files.tar' 
EXTRACT_PATH = 'retrieved_files' 
TIF_FILE = os.path.join(EXTRACT_PATH, 'default.tif') 
JSON_FILE = 'ndvi_statistics.json' 
POLYGON_COORDINATES = [ 
    [13.431473, 45.843278], 
    [13.407070, 45.901024], 
    [13.374575, 45.944087], 
    [13.401089, 45.984709], 
    [13.480989, 46.000895], 
    [13.524993, 45.966807], 
    [13.572922, 45.916585], 
    [13.499877, 45.885294], 
    [13.431473, 45.843278], 
] 

# Defaults which can be overridden by --config
DEFAULT_FROM = "2020-06-20T00:00:00Z" 
DEFAULT_TO = "2020-06-20T23:59:59Z" 

def load_config_from_args(): 
    parser = argparse.ArgumentParser(description="Sentinel-3 NDVI Processor") 
    parser.add_argument('--config', type=str, help='Path to JSON config containing coordinates and timeRange') 
    args, _ = parser.parse_known_args() 
    if not args.config: 
        return None 
    try: 
        with open(args.config, 'r') as f: 
            cfg = json.load(f) 
            return cfg 
    except Exception as e: 
        logging.error("Failed to read config file %s: %s", args.config, e) 
        return None 
 
# OAuth2 session 
def get_oauth_session(client_id: str, client_secret: str) -> None: 
    """ 
    Create and return an OAuth2 session for accessing the Sentinel Hub API. 
 
    Parameters: 
        client_id (str): The client ID for the OAuth2 application. 
        client_secret (str): The client secret for the OAuth2 application. 
 
    Returns: 
        None: If an error occurs during the OAuth2 session creation. 
        oauth (OAuth2Session): An authenticated OAuth2 session object for making API requests. 
         
    Raises: 
        Exception: If there is an error during the OAuth2 session creation or token fetching. 
 
    Note: 
        This function uses the requests_oauthlib library to create the OAuth2 session. 
        It logs any errors that occur during the session creation using the logging module. 
    """ 
    try: 
        client = BackendApplicationClient(client_id=client_id) 
        oauth = OAuth2Session(client=client) 
        oauth.fetch_token(token_url=TOKEN_URL, client_secret=client_secret, include_client_id=True) 
        return oauth 
    except Exception as e: 
        logging.error("Error obtaining OAuth2 session: %s", e) 
        raise 
 
# Request data from Sentinel Hub API 
def request_data(oauth, request_payload) -> bool: 
    try: 
        # Validate request payload before sending
        if not validate_request_payload(request_payload):
            logging.error("Invalid request payload")
            return False
            
        # Send request to Sentinel Hub API
        logging.info("Sending request to Sentinel Hub API...")
        response = oauth.post(PROCESS_URL, json=request_payload, headers={"Accept": "application/tar"}) 
        
        # Check response status code
        if response.status_code == 200: 
            # Validate response content
            if len(response.content) == 0:
                logging.error("Received empty response from Sentinel Hub API")
                return False
                
            # Save response content to file
            with open(TAR_FILE, "wb") as f: 
                f.write(response.content) 
            logging.info("Data successfully retrieved and saved to %s", TAR_FILE) 
            return True 
        elif response.status_code == 401 or response.status_code == 403:
            logging.error("Authentication error: %s. Check your CLIENT_ID and CLIENT_SECRET.", response.status_code)
            return False
        elif response.status_code == 429:
            logging.error("Rate limit exceeded. Please try again later.")
            return False
        else: 
            logging.error("Request failed with status code %s: %s", response.status_code, response.text) 
            return False 
    except Exception as e: 
        logging.error("Error during data request: %s", e) 
        return False 
 
# Extract TAR file 
def extract_tar_file(tar_path : str, extract_to : str) -> None: 
    try: 
        with tarfile.open(tar_path) as tar: 
            tar.extractall(path=extract_to) 
        logging.info("Files extracted to %s", extract_to) 
    except Exception as e: 
        logging.error("Error extracting TAR file: %s", e) 
        raise 
 
# Calculate NDVI statistics 
def calculate_ndvi_statistics(tif_file : str) -> dict: 
 
    try: 
        with rasterio.open(tif_file) as src: 
            raster_data = src.read(1) / 10000  # Read the first band and divide by 10000 
            ndvi_mean = float(np.mean(raster_data)) 
            ndvi_min = float(np.min(raster_data)) 
            ndvi_max = float(np.max(raster_data)) 
            return {"mean_ndvi": ndvi_mean, "min_ndvi": ndvi_min, "max_ndvi": ndvi_max} 
    except Exception as e: 
        logging.error("Error calculating NDVI statistics: %s", e) 
        raise 
 
# Save statistics to JSON file 
def save_to_json(data: dict, json_file: str) -> None: 
    try: 
        with open(json_file, 'w') as f: 
            json.dump(data, f, indent=4) 
        logging.info("NDVI statistics exported to %s", json_file) 
    except Exception as e: 
        logging.error("Error saving JSON file: %s", e) 
        raise 
 
# Validate request payload
def validate_request_payload(payload) -> bool:
    """Validate the request payload before sending to the API.
    
    Parameters:
        payload (dict): The request payload to validate.
        
    Returns:
        bool: True if the payload is valid, False otherwise.
    """
    try:
        # Check if required fields are present
        if 'input' not in payload:
            logging.error("Missing 'input' field in request payload")
            return False
            
        if 'output' not in payload:
            logging.error("Missing 'output' field in request payload")
            return False
            
        if 'evalscript' not in payload:
            logging.error("Missing 'evalscript' field in request payload")
            return False
            
        # Check if input field has required subfields
        input_field = payload['input']
        if 'bounds' not in input_field or 'data' not in input_field:
            logging.error("Missing required subfields in 'input' field")
            return False
            
        # Check if data array is not empty
        if not input_field['data'] or len(input_field['data']) == 0:
            logging.error("Empty 'data' array in request payload")
            return False
            
        return True
    except Exception as e:
        logging.error("Error validating request payload: %s", e)
        return False

def main() -> None: 
    try: 
        # Load optional overrides from --config
        cfg = load_config_from_args() 

        coordinates_override = None 
        from_override = None 
        to_override = None 
        if cfg: 
            # coordinates expected as [[lng, lat], ...]
            coords = cfg.get('coordinates') 
            if isinstance(coords, list) and all(isinstance(p, list) and len(p) == 2 for p in coords): 
                coordinates_override = coords 
            # timeRange expected as { from, to }
            tr = cfg.get('timeRange') 
            if isinstance(tr, dict): 
                from_override = tr.get('from') 
                to_override = tr.get('to') 

        # Validate configuration
        if CLIENT_ID == '<your_client_ID>' or CLIENT_SECRET == '<your_client_secret>':
            logging.error("Please set your CLIENT_ID and CLIENT_SECRET before running the script")
            sys.exit(1)
            
        # Create OAuth2 session
        logging.info("Creating OAuth2 session...")
        oauth = get_oauth_session(CLIENT_ID, CLIENT_SECRET) 
 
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
 
        request_payload = { 
            "input": { 
                "bounds": { 
                    "properties": {"crs": "http://www.opengis.net/def/crs/EPSG/0/4326"}, 
                    "geometry": { 
                        "type": "Polygon", 
                        "coordinates": [ 
                          coordinates_override if coordinates_override else POLYGON_COORDINATES 
                        ], 
                    }, 
                }, 
                "data": [ 
                    { 
                        "type": "sentinel-3-slstr", 
                        "dataFilter": { 
                            "timeRange": { 
                                "from": from_override if from_override else DEFAULT_FROM, 
                                "to": to_override if to_override else DEFAULT_TO, 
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
        
        # Create output directory if it doesn't exist
        os.makedirs(EXTRACT_PATH, exist_ok=True)
        
        # Request data from Sentinel Hub
        if request_data(oauth, request_payload):
            # Check if TAR file exists and is not empty
            if not os.path.exists(TAR_FILE) or os.path.getsize(TAR_FILE) == 0:
                logging.error("TAR file does not exist or is empty")
                sys.exit(2)
                
            # Extract the TAR file
            logging.info("Extracting TAR file...")
            extract_tar_file(TAR_FILE, EXTRACT_PATH)
            
            # Check if TIF file exists
            if not os.path.exists(TIF_FILE):
                logging.error("TIF file not found in extracted data: %s", TIF_FILE)
                sys.exit(3)
                
            # Calculate NDVI statistics
            logging.info("Calculating NDVI statistics...")
            statistics = calculate_ndvi_statistics(TIF_FILE)
            
            # Save statistics to JSON
            save_to_json(statistics, JSON_FILE)
            
            logging.info("NDVI processing completed successfully")
            logging.info("NDVI Statistics: %s", statistics)
        else:
            logging.error("Failed to retrieve data from Sentinel Hub")
            sys.exit(4)
    
    except Exception as e:
        logging.error("An error occurred during processing: %s", e)

if __name__ == "__main__":
    main()