import argparse
import io
import json
import sys
import base64
from typing import Tuple, Dict

import numpy as np
from PIL import Image
import cv2
try:
    import rasterio  # optional but preferred for GeoTIFF  # pyright: ignore[reportMissingImports]
except Exception:  # pragma: no cover
    rasterio = None
import matplotlib

# Use non-interactive backend for servers
matplotlib.use('Agg')
import matplotlib.pyplot as plt  # noqa: E402


EPSILON = 1e-6


def normalize(image: np.ndarray) -> np.ndarray:
    min_val = np.min(image)
    max_val = np.max(image)
    return (image - min_val) / (max_val - min_val + EPSILON)


def process_image(image: np.ndarray) -> Tuple[Dict, Dict[str, str]]:
    image = image.astype(np.float64)

    # Expect RGB; if single band, replicate; if more than 3, take first 3
    if image.ndim == 2:
        image = np.stack([image, image, image], axis=-1)
    if image.shape[2] > 3:
        image = image[:, :, :3]

    # Interpret as NIR, G, R from the provided logic mapping
    nir = image[:, :, 0]
    green = image[:, :, 1]
    red = image[:, :, 2]

    ndvi = (nir - red) / (nir + red + EPSILON)
    L = 0.5
    savi = ((nir - red) / (nir + red + L + EPSILON)) * (1 + L)
    brightness = np.sqrt((red ** 2 + nir ** 2) / 2)
    greenness = (green - red) / (green + red + EPSILON)
    # Optional: chlorophyll proxy (disabled from outputs)
    chlorophyll = green / (nir + EPSILON)

    ndvi = np.nan_to_num(ndvi, nan=0.0, posinf=0.0, neginf=0.0)
    savi = np.nan_to_num(savi, nan=0.0, posinf=0.0, neginf=0.0)
    brightness = np.nan_to_num(brightness, nan=0.0, posinf=0.0, neginf=0.0)
    greenness = np.nan_to_num(greenness, nan=0.0, posinf=0.0, neginf=0.0)
    chlorophyll = np.nan_to_num(chlorophyll, nan=0.0, posinf=0.0, neginf=0.0)

    ndvi_disp = normalize(ndvi)
    savi_disp = normalize(savi)
    brightness_disp = normalize(brightness)
    greenness_disp = normalize(greenness)
    chlorophyll_disp = normalize(chlorophyll)

    # Static environmental placeholders
    soil_moisture = 0.35
    air_temp = 32
    humidity = 65
    leaf_wetness = 0.3

    ndvi_thresh = 0.3
    savi_thresh = 0.25
    brightness_thresh = 0.7
    greenness_thresh = 0.1
    chlorophyll_thresh = 0.4  # retained for internal calc only

    unhealthy_ndvi = ndvi_disp < ndvi_thresh
    possible_stress = greenness_disp < greenness_thresh
    low_chlorophyll = chlorophyll_disp < chlorophyll_thresh

    stress_score = float(np.mean(possible_stress) * 100 + air_temp * 0.2 + (100 - humidity) * 0.1 + leaf_wetness * 50)
    # Replace low_chlorophyll factor with greenness-based factor for better robustness
    pest_risk_score = float(stress_score + np.mean(possible_stress) * 50 + soil_moisture * 50)

    results = {
        "ndvi_thresh": ndvi_thresh,
        "savi_thresh": savi_thresh,
        "brightness_thresh": brightness_thresh,
        "greenness_thresh": greenness_thresh,
        # "chlorophyll_thresh": chlorophyll_thresh,  # removed from public output
        "stress_score": stress_score,
        "pest_risk_score": pest_risk_score,
        "healthy_percentage": float(np.mean(~unhealthy_ndvi) * 100),
        "unhealthy_percentage": float(np.mean(unhealthy_ndvi) * 100),
    }

    def fig_to_base64(img: np.ndarray, cmap: str, title: str) -> str:
        fig, ax = plt.subplots(figsize=(6, 4))
        cax = ax.imshow(img, cmap=cmap)
        ax.set_title(title)
        ax.axis('off')
        fig.colorbar(cax)
        buffer = io.BytesIO()
        plt.savefig(buffer, format='png', bbox_inches='tight')
        plt.close(fig)
        buffer.seek(0)
        return 'data:image/png;base64,' + base64.b64encode(buffer.read()).decode('utf-8')

    # Original image as RGB preview
    try:
        rgb_preview = image.astype(np.float64)
        rgb_preview = np.clip(rgb_preview / (np.max(rgb_preview) + EPSILON), 0, 1)
        rgb_img = (rgb_preview * 255).astype(np.uint8)
        pil_img = Image.fromarray(rgb_img)
        buf = io.BytesIO()
        pil_img.save(buf, format='PNG')
        buf.seek(0)
        original_png = 'data:image/png;base64,' + base64.b64encode(buf.read()).decode('utf-8')
    except Exception:
        original_png = None

    plots = {
        'original': original_png,
        'ndvi': fig_to_base64(ndvi_disp, 'jet', 'NDVI (Normalized)'),
        'savi': fig_to_base64(savi_disp, 'hot', 'SAVI (Normalized)'),
        'brightness': fig_to_base64(brightness_disp, 'gray', 'Brightness Index'),
        'greenness': fig_to_base64(greenness_disp, 'summer', 'Greenness Index'),
        # 'chlorophyll': fig_to_base64(chlorophyll_disp, 'viridis', 'Chlorophyll Estimate'),
    }

    return results, plots


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--image', help='Path to input image (TIFF supported)')
    parser.add_argument('--nir', help='Path to NIR band image')
    parser.add_argument('--red', help='Path to Red band image')
    parser.add_argument('--green', help='Path to Green band image')
    args = parser.parse_args()

    image_np = None

    # Prefer separate band inputs if provided
    if args.nir and args.red and args.green:
        try:
            def read_band(path: str):
                arr = None
                # Use rasterio when available for robust TIFF reading
                if rasterio is not None:
                    try:
                        with rasterio.open(path) as src:
                            arr = src.read(1)
                            nodata = src.nodata
                            if nodata is not None:
                                arr = np.where(arr == nodata, np.nan, arr)
                    except Exception:
                        arr = None
                if arr is None:
                    arr = cv2.imread(path, cv2.IMREAD_UNCHANGED)
                    if arr is None:
                        return None
                    if arr.ndim == 3:
                        arr = cv2.cvtColor(arr, cv2.COLOR_BGR2GRAY)
                return arr.astype(np.float64)

            nir = read_band(args.nir)
            red = read_band(args.red)
            green = read_band(args.green)
            if nir is None or red is None or green is None:
                raise ValueError('Failed to read one or more band images (nir/red/green).')
            # Scale reflectance if values look like 0..10000
            def auto_scale(x: np.ndarray) -> np.ndarray:
                finite = np.isfinite(x)
                if not np.any(finite):
                    return x
                maxv = np.nanmax(x)
                if maxv > 1.5:  # assume 0..10000
                    x = x / 10000.0
                # clip to [0,1]
                return np.clip(x, 0, 1)

            # Align shapes (resize to smallest shape)
            h = int(np.nanmin([nir.shape[0], red.shape[0], green.shape[0]]))
            w = int(np.nanmin([nir.shape[1], red.shape[1], green.shape[1]]))
            def resize_to(x):
                if x.shape[0] != h or x.shape[1] != w:
                    return cv2.resize(x, (w, h), interpolation=cv2.INTER_AREA)
                return x

            nir = auto_scale(resize_to(nir))
            red = auto_scale(resize_to(red))
            green = auto_scale(resize_to(green))
            # Stack into pseudo-RGB: [NIR, GREEN, RED]
            image_np = np.stack([nir, green, red], axis=-1)
        except Exception as e:
            print(json.dumps({"error": f"Failed to open band images: {e}"}))
            sys.exit(1)
    elif args.image:
        try:
            with Image.open(args.image) as im:
                im = im.convert('RGB')
                image_np = np.array(im)
        except Exception as e:
            print(json.dumps({"error": f"Failed to open image: {e}"}))
            sys.exit(1)
    else:
        print(json.dumps({"error": "No input provided. Use --image or --nir/--red/--green."}))
        sys.exit(1)

    results, plots = process_image(image_np)
    print(json.dumps({"results": results, "plots": plots}))


if __name__ == '__main__':
    main()


