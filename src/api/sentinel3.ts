import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

/**
 * Process Sentinel-3 data for NDVI analysis
 * @param coordinates GeoJSON polygon coordinates for the area of interest
 * @param startDate Start date for the analysis period
 * @param endDate End date for the analysis period
 * @returns Promise with the analysis results
 */
export async function processSentinel3Data(coordinates: number[][], startDate: string, endDate: string) {
  return new Promise((resolve, reject) => {
    try {
      // Create a temporary configuration file with the request parameters
      const configPath = path.join(process.cwd(), 'temp_config.json');
      const config = {
        coordinates,
        timeRange: {
          from: `${startDate}T00:00:00Z`,
          to: `${endDate}T23:59:59Z`
        }
      };
      
      fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
      
      // Spawn the Python process
      const pythonProcess = spawn('python', [
        path.join(process.cwd(), 'sentinel3_ndvi_processor.py'),
        '--config', configPath
      ]);
      
      let dataString = '';
      let errorString = '';
      
      // Collect data from stdout
      pythonProcess.stdout.on('data', (data) => {
        dataString += data.toString();
      });
      
      // Collect errors from stderr
      pythonProcess.stderr.on('data', (data) => {
        errorString += data.toString();
      });
      
      // Handle process completion
      pythonProcess.on('close', (code) => {
        // Clean up the temporary config file
        if (fs.existsSync(configPath)) {
          fs.unlinkSync(configPath);
        }
        
        if (code !== 0) {
          reject(new Error(`Python process exited with code ${code}: ${errorString}`));
          return;
        }
        
        try {
          // Read the JSON output file
          const jsonPath = path.join(process.cwd(), 'ndvi_statistics.json');
          if (!fs.existsSync(jsonPath)) {
            reject(new Error('NDVI statistics file not found'));
            return;
          }
          
          const jsonData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
          
          // Read the NDVI image
          const imagePath = path.join(process.cwd(), 'retrieved_files', 'ndvi_image.png');
          let ndviImage = null;
          
          if (fs.existsSync(imagePath)) {
            const imageBuffer = fs.readFileSync(imagePath);
            ndviImage = `data:image/png;base64,${imageBuffer.toString('base64')}`;
          }
          
          // Calculate healthy percentage based on NDVI values (simplified)
          const healthyPercentage = calculateHealthyPercentage(jsonData.mean_ndvi);
          
          // Create the response object
          const result = {
            results: {
              mean_ndvi: jsonData.mean_ndvi,
              min_ndvi: jsonData.min_ndvi,
              max_ndvi: jsonData.max_ndvi,
              healthy_percentage: healthyPercentage,
              stress_score: 1 - (jsonData.mean_ndvi / jsonData.max_ndvi)
            },
            plots: {
              ndvi_image: ndviImage
            }
          };
          
          resolve(result);
        } catch (error) {
          reject(error);
        }
      });
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Calculate healthy percentage based on NDVI value
 * This is a simplified calculation - in a real application, this would be more sophisticated
 * @param ndvi Mean NDVI value
 * @returns Percentage of healthy vegetation
 */
function calculateHealthyPercentage(ndvi: number): number {
  // Simple linear mapping from NDVI to percentage
  // NDVI values typically range from -1 to 1, with healthy vegetation > 0.6
  // This is a simplified calculation for demonstration purposes
  if (ndvi <= 0) return 0;
  if (ndvi >= 0.8) return 100;
  
  // Linear mapping from 0-0.8 NDVI to 0-100%
  return (ndvi / 0.8) * 100;
}