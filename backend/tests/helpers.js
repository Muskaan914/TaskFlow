const http = require('node:http');

async function startServer(app) {
  const server = http.createServer(app);
  await new Promise((r) => server.listen(0, r));
  const base = `http://127.0.0.1:${server.address().port}/api`;
  return { server, base };
}

/** Tiny API client that keeps its own cookie jar, so each instance behaves like one browser. */
function client(base) {
  let cookie = '';
  async function call(method, path, body, { auth = true } = {}) {
    const res = await fetch(base + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(auth && cookie ? { Cookie: cookie } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const set = res.headers.getSetCookie?.() || [];
    const tok = set.find((c) => c.startsWith('taskflow_token='));
    if (tok) cookie = tok.split(';')[0].endsWith('=') ? '' : tok.split(';')[0];
    let json = null;
    try { json = await res.json(); } catch { /* empty */ }
    return { status: res.status, body: json, headers: res.headers };
  }
  return {
    get: (p, o) => call('GET', p, undefined, o),
    post: (p, b, o) => call('POST', p, b, o),
    put: (p, b, o) => call('PUT', p, b, o),
    patch: (p, b, o) => call('PATCH', p, b, o),
    del: (p, o) => call('DELETE', p, undefined, o),
    clearCookie: () => { cookie = ''; },
  };
}

const VALID_PW = 'Passw0rdA';
const futureDate = (days = 3) => new Date(Date.now() + days * 864e5).toISOString().slice(0, 10);

module.exports = { startServer, client, VALID_PW, futureDate };
