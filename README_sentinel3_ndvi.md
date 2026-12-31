# Sentinel-3 NDVI Processor

This tool processes Sentinel-3 satellite data to calculate Normalized Difference Vegetation Index (NDVI) statistics for a specified geographical area. It uses the Copernicus Data Space Ecosystem API to retrieve satellite imagery, processes the data to calculate NDVI values, and exports the results as both statistics and visualizations.

## Features

- Retrieves Sentinel-3 SLSTR data from the Copernicus Data Space Ecosystem
- Calculates NDVI (Normalized Difference Vegetation Index) for the specified area
- Generates NDVI statistics (mean, min, max)
- Creates NDVI visualization images
- Exports results to JSON for further analysis

## Requirements

- Python 3.7 or higher
- Required Python packages (install via `pip install -r requirements.txt`):
  - numpy
  - rasterio
  - requests
  - requests-oauthlib
  - oauthlib

## Setup

1. Clone this repository or download the script
2. Install the required dependencies:
   ```
   pip install numpy rasterio requests requests-oauthlib oauthlib
   ```
3. Register for a Copernicus Data Space Ecosystem account at [https://dataspace.copernicus.eu/](https://dataspace.copernicus.eu/)
4. Create OAuth credentials in your account dashboard
5. Update the script with your credentials:
   - Replace `<your_client_ID>` with your actual client ID
   - Replace `<your_client_secret>` with your actual client secret

## Usage

1. Configure the script parameters if needed:
   - Modify the `POLYGON_COORDINATES` to specify your area of interest
   - Adjust the date range in the `timeRange` parameter
   - Change output file names if desired

2. Run the script:
   ```
   python sentinel3_ndvi_processor.py
   ```

3. The script will:
   - Connect to the Copernicus Data Space Ecosystem API
   - Download the requested satellite data
   - Process the data to calculate NDVI
   - Save the results to the specified output files

## Output Files

- `retrieved_files.tar`: The raw data archive from the API
- `retrieved_files/`: Directory containing extracted data files
- `retrieved_files/default.tif`: The NDVI raster data as a GeoTIFF
- `retrieved_files/ndvi_image.png`: Visualization of the NDVI data
- `ndvi_statistics.json`: JSON file containing NDVI statistics

## Example Output

The `ndvi_statistics.json` file will contain statistics like:

```json
{
    "mean_ndvi": 0.42,
    "min_ndvi": -0.1,
    "max_ndvi": 0.85
}
```

## Customizing the Analysis

You can customize the analysis by modifying:

1. The evalscript to change how NDVI is calculated or visualized
2. The time range to analyze different dates
3. The polygon coordinates to analyze different areas
4. The output parameters to change resolution or output formats

## Troubleshooting

- If you encounter authentication errors, verify your CLIENT_ID and CLIENT_SECRET
- If no data is returned, try adjusting your date range or area of interest
- For other errors, check the log output for detailed error messages

## License

This project is licensed under the MIT License - see the LICENSE file for details.