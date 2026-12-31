const express = require('express');
const { processSentinel3Data } = require('../sentinel3');

const router = express.Router();

/**
 * POST /api/sentinel3/analyze
 * Process Sentinel-3 data for NDVI analysis
 */
router.post('/analyze', async (req, res) => {
  try {
    const { coordinates, startDate, endDate } = req.body;
    
    // Validate request parameters
    if (!coordinates || !Array.isArray(coordinates)) {
      return res.status(400).json({ error: 'Valid coordinates are required' });
    }
    
    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'Start and end dates are required' });
    }
    
    // Process the Sentinel-3 data
    const result = await processSentinel3Data(coordinates, startDate, endDate);
    
    // Return the results
    res.json(result);
  } catch (error) {
    console.error('Error processing Sentinel-3 data:', error);
    res.status(500).json({ error: error.message || 'An error occurred while processing Sentinel-3 data' });
  }
});

module.exports = router;