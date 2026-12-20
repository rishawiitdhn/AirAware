import http from 'http';
import { URL } from 'url';
import { config } from './config/env.js';
import { handler as healthHandler } from './handlers/health.js';
import { getLocations, getGrounds, searchLocations } from './handlers/locations.js';
import { getCurrentAqi, getAqiHistory } from './handlers/aqi.js';
import { compareGrounds } from './handlers/grounds.js';
import { getRecommendations } from './handlers/recommendations.js';
import { getWeather } from './handlers/weather.js';
import { listAlerts, createAlert, toggleAlert, deleteAlert } from './handlers/alerts.js';
import { notFound, serverError } from './utils/httpResponse.js';

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type,Authorization',
      'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
    });
    res.end();
    return;
  }

  try {
    const parsedUrl = new URL(req.url, `http://localhost:${config.port}`);
    const pathname = parsedUrl.pathname;
    const queryStringParameters = Object.fromEntries(parsedUrl.searchParams.entries());
    const body = ['POST', 'PATCH', 'PUT'].includes(req.method) ? await readBody(req) : null;

    const event = {
      httpMethod: req.method,
      path: pathname,
      queryStringParameters,
      pathParameters: {},
      body,
    };

    let lambdaRes;

    if (req.method === 'GET' && pathname === '/api/health') {
      lambdaRes = await healthHandler(event);
    } else if (req.method === 'GET' && pathname === '/api/locations/search') {
      lambdaRes = await searchLocations(event);
    } else if (req.method === 'GET' && pathname === '/api/locations') {
      lambdaRes = await getLocations(event);
    } else if (req.method === 'GET' && pathname === '/api/grounds') {
      lambdaRes = await getGrounds(event);
    } else if (req.method === 'GET' && pathname === '/api/aqi/current') {
      lambdaRes = await getCurrentAqi(event);
    } else if (req.method === 'GET' && pathname === '/api/aqi/history') {
      lambdaRes = await getAqiHistory(event);
    } else if (req.method === 'GET' && pathname === '/api/grounds/compare') {
      lambdaRes = await compareGrounds(event);
    } else if (req.method === 'GET' && pathname === '/api/recommendations') {
      lambdaRes = await getRecommendations(event);
    } else if (req.method === 'GET' && pathname === '/api/weather') {
      lambdaRes = await getWeather(event);
    } else if (req.method === 'GET' && pathname === '/api/alerts') {
      lambdaRes = await listAlerts(event);
    } else if (req.method === 'POST' && pathname === '/api/alerts') {
      lambdaRes = await createAlert(event);
    } else if (req.method === 'PATCH' && pathname.startsWith('/api/alerts/')) {
      event.pathParameters.id = pathname.replace('/api/alerts/', '');
      lambdaRes = await toggleAlert(event);
    } else if (req.method === 'DELETE' && pathname.startsWith('/api/alerts/')) {
      event.pathParameters.id = pathname.replace('/api/alerts/', '');
      lambdaRes = await deleteAlert(event);
    } else {
      lambdaRes = notFound(`Route ${req.method} ${pathname} not found`);
    }

    res.writeHead(lambdaRes.statusCode, lambdaRes.headers);
    res.end(lambdaRes.body);
  } catch (err) {
    console.error('[localServer] Unhandled error:', err);
    const errRes = serverError(err.message || 'Internal server error');
    res.writeHead(errRes.statusCode, errRes.headers);
    res.end(errRes.body);
  }
});

server.listen(config.port, () => {
  console.log(`AirAware Lambda Local Adapter running on http://localhost:${config.port}`);
});
