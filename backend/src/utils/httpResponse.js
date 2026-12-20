const CORS_HEADERS = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
  'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
};

export function jsonResponse(statusCode, { success, data = null, message = '' }) {
  return {
    statusCode,
    headers: CORS_HEADERS,
    body: JSON.stringify({
      success,
      data,
      message,
    }),
  };
}

export function ok(data, message = 'Success') {
  return jsonResponse(200, { success: true, data, message });
}

export function created(data, message = 'Created') {
  return jsonResponse(201, { success: true, data, message });
}

export function badRequest(message = 'Invalid request') {
  return jsonResponse(400, { success: false, data: null, message });
}

export function notFound(message = 'Resource not found') {
  return jsonResponse(404, { success: false, data: null, message });
}

export function serverError(message = 'Internal server error') {
  return jsonResponse(500, { success: false, data: null, message });
}

export function serviceUnavailable(message = 'External air quality data is currently unavailable') {
  return jsonResponse(503, { success: false, data: null, message });
}
