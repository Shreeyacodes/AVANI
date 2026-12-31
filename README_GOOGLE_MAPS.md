# Google Maps Integration for Avani AI Farm

## Setup Instructions

### 1. Obtain a Google Maps API Key

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Navigate to APIs & Services > Dashboard
4. Click on "+ ENABLE APIS AND SERVICES"
5. Search for and enable the following APIs:
   - Maps JavaScript API
   - Drawing Library

### 2. Create API Key

1. In the Google Cloud Console, navigate to APIs & Services > Credentials
2. Click "Create credentials" and select "API key"
3. Copy the generated API key

### 3. Configure the Application

1. Open the `.env` file in the root directory of the project
2. Replace `YOUR_GOOGLE_MAPS_API_KEY_HERE` with your actual API key:

```
VITE_GOOGLE_MAPS_API_KEY=your_actual_api_key_here
```

### 4. Restart the Application

After setting up the API key, restart the development server:

```bash
npm run dev
```

## Usage

The Google Maps integration allows users to:

1. Select areas of interest by drawing polygons on the map
2. The coordinates are automatically converted to the GeoJSON format required by the Sentinel-3 NDVI processor
3. Clear and redraw areas as needed

## Security Considerations

- Restrict your API key in the Google Cloud Console to only the domains where your application will be hosted
- Consider using environment-specific API keys for development, staging, and production
- Never commit your actual API key to version control