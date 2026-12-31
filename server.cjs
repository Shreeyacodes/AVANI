// Minimal Express server to handle Sentinel-3 analysis requests
// CommonJS is used to avoid ESM/CJS interop issues with package.json "type": "module"

const express = require('express');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const multer = require('multer');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');

const app = express();
const PORT = process.env.PORT || 5001;

// cache last result similar to the Python snippet's sentinel_data
let lastResult = null;

app.use(express.json({ limit: '2mb' }));

// CORS (allow local dev by default)
const DEFAULT_ORIGIN = ['http://localhost:8082', 'http://127.0.0.1:8082'];
const allowedOrigins = (process.env.CORS_ORIGIN || '').split(',').filter(Boolean);
app.use(cors({ origin: allowedOrigins.length ? allowedOrigins : DEFAULT_ORIGIN, credentials: true }));

// Swagger / OpenAPI docs
try {
  const openapiPath = path.join(process.cwd(), 'openapi.json');
  if (fs.existsSync(openapiPath)) {
    const openapiDoc = JSON.parse(fs.readFileSync(openapiPath, 'utf8'));
    app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapiDoc));
    app.get('/openapi.json', (_, res) => res.json(openapiDoc));
  }
} catch {}
const upload = multer({ dest: path.join(process.cwd(), 'uploads') });

// Health check
app.get('/health', (_, res) => res.json({ ok: true }));

// POST /sentinel3/analyze
app.post('/sentinel3/analyze', async (req, res) => {
  try {
    const { coordinates, startDate, endDate } = req.body || {};

    if (!Array.isArray(coordinates) || coordinates.length < 3) {
      return res.status(400).json({ error: 'coordinates must be an array of [lng, lat] pairs' });
    }
    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'startDate and endDate are required (YYYY-MM-DD)' });
    }

    // Prepare temp config for Python script
    const configPath = path.join(process.cwd(), 'temp_config.json');
    const config = {
      coordinates,
      timeRange: {
        from: `${startDate}T00:00:00Z`,
        to: `${endDate}T23:59:59Z`,
      },
    };
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2));

    const pyPath = path.join(process.cwd(), 'sentinel3_ndvi_processor.py');
    const pythonCmd = process.env.PYTHON || 'python';

    const python = spawn(pythonCmd, [pyPath, '--config', configPath]);

    let stderr = '';
    python.stderr.on('data', (d) => (stderr += d.toString()));

    python.on('close', (code) => {
      // Cleanup temp config
      try { if (fs.existsSync(configPath)) fs.unlinkSync(configPath); } catch {}

      if (code !== 0) {
        return res.status(500).json({ error: `Python exited with code ${code}`, details: stderr });
      }

      try {
        const statsPath = path.join(process.cwd(), 'ndvi_statistics.json');
        if (!fs.existsSync(statsPath)) {
          return res.status(500).json({ error: 'NDVI statistics file not found' });
        }
        const stats = JSON.parse(fs.readFileSync(statsPath, 'utf8'));

        const imagePath = path.join(process.cwd(), 'retrieved_files', 'ndvi_image.png');
        let ndviImage = null;
        if (fs.existsSync(imagePath)) {
          const buf = fs.readFileSync(imagePath);
          ndviImage = `data:image/png;base64,${buf.toString('base64')}`;
        }

        const healthyPercentage = (() => {
          const ndvi = Number(stats.mean_ndvi) || 0;
          if (ndvi <= 0) return 0;
          if (ndvi >= 0.8) return 100;
          return (ndvi / 0.8) * 100;
        })();

        const stressScore = (() => {
          const mean = Number(stats.mean_ndvi) || 0;
          const max = Number(stats.max_ndvi) || 1;
          if (max === 0) return 1;
          return 1 - mean / max;
        })();

        const responseBody = {
          results: {
            mean_ndvi: stats.mean_ndvi,
            min_ndvi: stats.min_ndvi,
            max_ndvi: stats.max_ndvi,
            healthy_percentage: healthyPercentage,
            stress_score: stressScore,
          },
          plots: { ndvi_image: ndviImage },
        };

        // store last successful result
        lastResult = responseBody;
        return res.json(responseBody);
      } catch (e) {
        return res.status(500).json({ error: e?.message || 'Failed to build response' });
      }
    });
  } catch (e) {
    return res.status(500).json({ error: e?.message || 'Unexpected error' });
  }
});

// POST /analyze: upload single image OR three band images and run Python image_processor
// Use any() to avoid MulterError: Unexpected field from differing client names
app.post('/analyze', upload.any(), async (req, res) => {
  try {
    const files = (req.files || []).reduce((acc, f) => {
      acc[f.fieldname] = acc[f.fieldname] || [];
      acc[f.fieldname].push(f);
      return acc;
    }, {});
    const single = Array.isArray(files.image) && files.image.length ? files.image[0] : null;
    const nir = Array.isArray(files.nir) && files.nir.length ? files.nir[0] : null;
    const red = Array.isArray(files.red) && files.red.length ? files.red[0] : null;
    const green = Array.isArray(files.green) && files.green.length ? files.green[0] : null;

    if (!single && !(nir && red && green)) {
      return res.status(400).json({ error: 'Upload either a single image or all three band images (nir, red, green)' });
    }

    const pythonCmd = process.env.PYTHON || 'python';
    const pyScript = path.join(process.cwd(), 'image_processor.py');

    const args = [pyScript];
    if (single) {
      args.push('--image', single.path);
    } else {
      args.push('--nir', nir.path, '--red', red.path, '--green', green.path);
    }

    const python = spawn(pythonCmd, args);
    let stdout = '';
    let stderr = '';
    python.stdout.on('data', d => stdout += d.toString());
    python.stderr.on('data', d => stderr += d.toString());
    python.on('close', (code) => {
      // cleanup uploaded files
      try { if (single) fs.unlinkSync(single.path); } catch {}
      try { if (nir) fs.unlinkSync(nir.path); } catch {}
      try { if (red) fs.unlinkSync(red.path); } catch {}
      try { if (green) fs.unlinkSync(green.path); } catch {}
      if (code !== 0) {
        return res.status(500).json({ error: `Python exited with code ${code}`, details: stderr || stdout });
      }
      try {
        const payload = JSON.parse(stdout);
        return res.json(payload);
      } catch (e) {
        return res.status(500).json({ error: 'Failed to parse Python output', details: e?.message, raw: stdout });
      }
    });
  } catch (e) {
    return res.status(500).json({ error: e?.message || 'Unexpected error' });
  }
});

// GET /sentinel3/result mirrors the Python snippet's /sentinel-result
app.get('/sentinel3/result', (req, res) => {
  if (!lastResult) {
    return res.status(404).json({ error: 'No Sentinel data available' });
  }
  return res.json(lastResult);
});

// Simple chat proxy: POST /chat { messages: [{role, content}] }
app.post('/chat', async (req, res) => {
  try {
    const { messages } = req.body || {};
    const HF_API_KEY = process.env.HF_API_KEY;
    const HF_MODEL = process.env.HF_MODEL || 'google/gemma-2b-it';

    if (!HF_API_KEY) {
      const last = messages?.[messages.length - 1]?.content || '';
      return res.json({ reply: `You said: ${last}. (Set HF_API_KEY for real responses.)` });
    }

    // Build single prompt from chat history
    const prompt = (messages || [])
      .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
      .join('\n') + '\nAssistant:';

    const r = await fetch(`https://api-inference.huggingface.co/models/${HF_MODEL}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${HF_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: { max_new_tokens: 150, temperature: 0.7 },
      }),
    });

    if (!r.ok) {
      const t = await r.text();
      return res.status(500).json({ error: 'Hugging Face API failed', details: t });
    }

    const j = await r.json();
    const reply = j?.[0]?.generated_text || 'No reply';
    return res.json({ reply });
  } catch (e) {
    return res.status(500).json({ error: e?.message || 'Unexpected error' });
  }
});

// POST /s2/ndvi: Sentinel-2 NDVI using Sentinel Hub
app.post('/s2/ndvi', async (req, res) => {
  try {
    const { coordinates, startDate, endDate } = req.body || {};
    if (!Array.isArray(coordinates) || coordinates.length < 3) {
      return res.status(400).json({ error: 'coordinates must be an array of [lng, lat] pairs' });
    }
    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'startDate and endDate are required (YYYY-MM-DD)' });
    }

    const pythonCmd = process.env.PYTHON || 'python';
    const pyPath = path.join(process.cwd(), 's2_ndvi_processor.py');
    const configPath = path.join(process.cwd(), 'temp_s2_config.json');
    const cfg = { coordinates, startDate, endDate };
    fs.writeFileSync(configPath, JSON.stringify(cfg, null, 2));

    const python = spawn(pythonCmd, [pyPath, '--config', configPath], {
      env: process.env,
    });

    let stdout = '';
    let stderr = '';
    python.stdout.on('data', (d) => (stdout += d.toString()));
    python.stderr.on('data', (d) => (stderr += d.toString()));
    python.on('close', (code) => {
      try { if (fs.existsSync(configPath)) fs.unlinkSync(configPath); } catch {}
      if (code !== 0) {
        return res.status(500).json({ error: `Python exited with code ${code}`, details: stderr || stdout });
      }
      try {
        const payload = JSON.parse(stdout);
        return res.json(payload);
      } catch (e) {
        return res.status(500).json({ error: 'Failed to parse Python output', details: e?.message, raw: stdout });
      }
    });
  } catch (e) {
    return res.status(500).json({ error: e?.message || 'Unexpected error' });
  }
});

app.listen(PORT, () => {
  console.log(`API server listening on http://127.0.0.1:${PORT}`);
});


