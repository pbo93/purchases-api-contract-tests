// Thin wrapper over fetch: sends the request and returns { status, contentType, body }.
const { BASE_URL } = require('./env');

async function request(method, route, { body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(BASE_URL + route, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let parsed;
  try { parsed = JSON.parse(text); } catch { parsed = text; }
  return { status: res.status, contentType: res.headers.get('content-type') || '', body: parsed };
}

module.exports = { request };
