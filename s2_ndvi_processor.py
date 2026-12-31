import os
import sys
import json
import tempfile
import base64
from typing import Any, Dict, List

import numpy as np

try:
    from sentinelhub import (
        SHConfig,
        MimeType,
        CRS,
        BBox,
        SentinelHubRequest,
        DataCollection,
    )
except Exception as e:  # pragma: no cover
    print(json.dumps({
        "error": "Missing sentinelhub dependency",
        "details": str(e)
    }))
    sys.exit(1)

PIL_AVAILABLE = True
try:
    import PIL.Image as Image  # type: ignore
except Exception:
    PIL_AVAILABLE = False


def load_config_from_args() -> Dict[str, Any]:
    """Loads JSON config from --config <path>."""
    args = sys.argv[1:]
    if "--config" in args:
        idx = args.index("--config")
        cfg_path = args[idx + 1]
        with open(cfg_path, "r", encoding="utf-8") as f:
            return json.load(f)
    # fallback stdin
    return json.loads(sys.stdin.read())


def polygon_to_bbox(coords: List[List[float]]) -> List[float]:
    """Compute minx, miny, maxx, maxy from polygon coordinates [ [lng, lat], ... ]."""
    lngs = [c[0] for c in coords]
    lats = [c[1] for c in coords]
    return [min(lngs), min(lats), max(lngs), max(lats)]


def compute_ndvi(red: np.ndarray, nir: np.ndarray) -> np.ndarray:
    red = red.astype(np.float32)
    nir = nir.astype(np.float32)
    denom = (nir + red)
    ndvi = (nir - red) / (denom + 1e-10)
    return np.clip(ndvi, -1.0, 1.0)


def healthy_percentage(mean_ndvi: float) -> float:
    if mean_ndvi <= 0:
        return 0.0
    if mean_ndvi >= 0.8:
        return 100.0
    return (mean_ndvi / 0.8) * 100.0


def main():
    cfg = load_config_from_args()
    coordinates = cfg.get("coordinates")
    start_date = cfg.get("startDate") or cfg.get("start")
    end_date = cfg.get("endDate") or cfg.get("end")

    if not isinstance(coordinates, list) or len(coordinates) < 3:
        print(json.dumps({"error": "coordinates must be an array of [lng, lat] pairs"}))
        sys.exit(2)
    if not start_date or not end_date:
        print(json.dumps({"error": "startDate and endDate are required"}))
        sys.exit(2)

    sh_client_id = os.environ.get("SH_CLIENT_ID")
    sh_client_secret = os.environ.get("SH_CLIENT_SECRET")
    if not sh_client_id or not sh_client_secret:
        print(json.dumps({"error": "Missing Sentinel Hub credentials (SH_CLIENT_ID/SH_CLIENT_SECRET)"}))
        sys.exit(2)

    bbox_list = polygon_to_bbox(coordinates)
    bbox = BBox(bbox=bbox_list, crs=CRS.WGS84)

    sh_config = SHConfig()
    sh_config.sh_client_id = sh_client_id
    sh_config.sh_client_secret = sh_client_secret

    # Compute NDVI in the evalscript and return a single-band float32 raster as an array
    evalscript = """
//VERSION=3
function setup() {
  return {
    input: ["B04", "B08"],
    output: { bands: 1, sampleType: "FLOAT32" }
  };
}
function evaluatePixel(sample) {
  var red = sample.B04;
  var nir = sample.B08;
  var denom = (nir + red) + 1e-10;
  var ndvi = (nir - red) / denom;
  return [ndvi];
}
"""

    request = SentinelHubRequest(
        data_folder=None,
        evalscript=evalscript,
        input_data=[
            SentinelHubRequest.input_data(
                data_collection=DataCollection.SENTINEL2_L2A,
                time_interval=(start_date, end_date),
                mosaicking_order="mostRecent"
            )
        ],
        responses=[SentinelHubRequest.output_response("default", MimeType.TIFF)],
        bbox=bbox,
        size=(512, 512),
        config=sh_config,
    )

    data_items = request.get_data()
    if not data_items or len(data_items) == 0:
        print(json.dumps({"error": "No data returned from Sentinel Hub"}))
        sys.exit(3)

    ndvi = data_items[0]
    # Ensure shape is (H, W) possibly (1, H, W)
    if ndvi.ndim == 3 and ndvi.shape[0] == 1:
        ndvi = ndvi[0]

    mean_ndvi = float(np.nanmean(ndvi))
    min_ndvi = float(np.nanmin(ndvi))
    max_ndvi = float(np.nanmax(ndvi))
    healthy = float(healthy_percentage(mean_ndvi))
    stress = float(1.0 - (mean_ndvi / max_ndvi)) if max_ndvi != 0 else 1.0

    # Optional quicklook PNG: scale [-1,1] -> [0,255]
    ndvi_image = None
    if PIL_AVAILABLE:
        try:
            scaled = ((ndvi + 1.0) / 2.0 * 255.0).clip(0, 255).astype(np.uint8)
            img = Image.fromarray(scaled, mode='L')
            with tempfile.NamedTemporaryFile(suffix='.png', delete=True) as f:
                img.save(f.name, format='PNG')
                with open(f.name, 'rb') as pf:
                    png_b64 = base64.b64encode(pf.read()).decode('utf-8')
            ndvi_image = f"data:image/png;base64,{png_b64}"
        except Exception:
            ndvi_image = None

    out = {
        "results": {
            "mean_ndvi": mean_ndvi,
            "min_ndvi": min_ndvi,
            "max_ndvi": max_ndvi,
            "healthy_percentage": healthy,
            "stress_score": stress,
        },
        "plots": {"ndvi_image": ndvi_image},
    }
    print(json.dumps(out))


if __name__ == "__main__":
    main()


