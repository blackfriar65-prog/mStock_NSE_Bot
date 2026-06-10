import { createHmac, randomUUID } from "node:crypto";
import { createReadStream, existsSync, readFileSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { createServer } from "node:http";

loadEnvFile(join(process.cwd(), ".env"));
const PORT = Number(process.env.PORT || 3011);
const HOST = process.env.HOST || "0.0.0.0";
const ROOT = join(process.cwd(), "ui");
const MSTOCK_API_BASE = process.env.MSTOCK_API_BASE || "https://api.mstock.trade";
const MSTOCK_WS_BASE = process.env.MSTOCK_WS_BASE || "wss://ws.mstock.trade";
const MSTOCK_API_KEY = (process.env.MSTOCK_API_KEY || "").trim();
const MSTOCK_TOTP_SECRET = (process.env.MSTOCK_TOTP_SECRET || "").replace(/\s+/g, "").trim();
const MSTOCK_ACCESS_TOKEN = (process.env.MSTOCK_ACCESS_TOKEN || "").trim();
const MSTOCK_AUTO_LOGIN = String(process.env.MSTOCK_AUTO_LOGIN || "true").toLowerCase() !== "false";
const FEED_POLL_MS = Math.max(1500, Number(process.env.FEED_POLL_MS || 4500));
const FEED_CHUNK_SIZE = Math.max(1, Math.min(100, Number(process.env.FEED_CHUNK_SIZE || 40)));
const NIFTY500_CACHE_TTL_MS = 30 * 60 * 1000;
const INSTRUMENT_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const NIFTY500_CSV_URLS = (process.env.NIFTY500_CSV_URLS || [
  "https://nsearchives.nseindia.com/content/indices/ind_nifty500list.csv",
  "https://archives.nseindia.com/content/indices/ind_nifty500list.csv",
  "https://www1.nseindia.com/content/indices/ind_nifty500list.csv",
].join(",")).split(",").map((v) => v.trim()).filter(Boolean);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".jsx": "text/plain; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
};

const MAJOR_INDICES = [
  { id: "NIFTY", label: "NIFTY 50", symbol: "NSE:NIFTY 50" },
  { id: "BANKNIFTY", label: "NIFTY BANK", symbol: "NSE:NIFTY BANK" },
  { id: "SENSEX", label: "SENSEX", symbol: "BSE:SENSEX" },
];

const authState = {
  accessToken: MSTOCK_ACCESS_TOKEN || null,
  expiresAt: MSTOCK_ACCESS_TOKEN ? nextIstMidnightMs() : 0,
  profile: null,
  loginTime: null,
};
const instrumentCache = { loadedAt: 0, bySymbol: new Map(), byKey: new Map(), rows: [] };
const nifty500Cache = { loadedAt: 0, stocks: [] };
const feedState = {
  clients: new Set(),
  timer: null,
  keys: [],
  symbolByKey: new Map(),
  chunkIndex: 0,
  lastTicks: new Map(),
};

function nowIso() { return new Date().toISOString(); }
function loadEnvFile(filePath) {
  if (!existsSync(filePath)) return;
  const raw = readFileSync(filePath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const eq = trimmed.indexOf("=");
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (key && process.env[key] === undefined) process.env[key] = value;
  }
}
function istParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
  }).formatToParts(date).reduce((acc, p) => { acc[p.type] = p.value; return acc; }, {});
  return parts;
}
function nextIstMidnightMs() {
  const p = istParts();
  const utcForNextIstMidnight = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day) + 1, -5, -30, 0, 0);
  return utcForNextIstMidnight;
}
function mask(value) {
  const v = String(value || "");
  if (!v) return "";
  return v.length <= 8 ? `${v.slice(0, 2)}***${v.slice(-1)}` : `${v.slice(0, 4)}...${v.slice(-4)}`;
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 2_000_000) {
        req.destroy();
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => {
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); } catch { resolve({}); }
    });
    req.on("error", reject);
  });
}
function sendJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Mirae-Version",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  });
  res.end(JSON.stringify(data));
}
function safePath(urlPath) {
  const clean = decodeURIComponent(String(urlPath || "/").split("?")[0]);
  const wanted = clean === "/" ? "/index.html" : clean;
  const normalized = normalize(wanted).replace(/^\.+/, "");
  return join(ROOT, normalized);
}
function base32Decode(input) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const clean = String(input || "").toUpperCase().replace(/=+$/g, "");
  let bits = "";
  for (const ch of clean) {
    const val = alphabet.indexOf(ch);
    if (val < 0) continue;
    bits += val.toString(2).padStart(5, "0");
  }
  const bytes = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(bytes);
}
function generateTotp(secret, timeStepSeconds = 30, digits = 6) {
  const key = base32Decode(secret);
  if (!key.length) throw new Error("Invalid MSTOCK_TOTP_SECRET. Use the base32 authenticator secret, not a one-time 6-digit code.");
  const counter = Math.floor(Date.now() / 1000 / timeStepSeconds);
  const msg = Buffer.alloc(8);
  msg.writeUInt32BE(Math.floor(counter / 2 ** 32), 0);
  msg.writeUInt32BE(counter >>> 0, 4);
  const hmac = createHmac("sha1", key).update(msg).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code = ((hmac[offset] & 0x7f) << 24) | ((hmac[offset + 1] & 0xff) << 16) | ((hmac[offset + 2] & 0xff) << 8) | (hmac[offset + 3] & 0xff);
  return String(code % 10 ** digits).padStart(digits, "0");
}
function authHeader() {
  if (!MSTOCK_API_KEY || !authState.accessToken) return "";
  return `token ${MSTOCK_API_KEY}:${authState.accessToken}`;
}
function isSessionActive() {
  return Boolean(authState.accessToken && authState.expiresAt && Date.now() < authState.expiresAt - 60_000);
}
async function mstockFetch(path, { method = "GET", body = null, form = null, auth = true } = {}) {
  const headers = { "X-Mirae-Version": "1" };
  let payload = body;
  if (form) {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    payload = new URLSearchParams(form).toString();
  } else if (body && typeof body === "object" && !(body instanceof URLSearchParams)) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }
  if (auth) headers.Authorization = authHeader();
  const res = await fetch(`${MSTOCK_API_BASE}${path}`, { method, headers, body: payload });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok || data?.status === "error") {
    throw new Error(data?.message || data?.error || `mStock API failed (${res.status})`);
  }
  return data;
}
async function ensureSession() {
  if (isSessionActive()) return authState;
  if (!MSTOCK_API_KEY) throw new Error("MSTOCK_API_KEY is required");
  if (!MSTOCK_AUTO_LOGIN) throw new Error("MSTOCK_AUTO_LOGIN=false and no active MSTOCK_ACCESS_TOKEN is available");
  if (!MSTOCK_TOTP_SECRET) throw new Error("MSTOCK_TOTP_SECRET is required for automated daily login");
  const totp = generateTotp(MSTOCK_TOTP_SECRET);
  const payload = await mstockFetch("/openapi/typea/session/verifytotp", {
    method: "POST",
    auth: false,
    form: { api_key: MSTOCK_API_KEY, totp },
  });
  const data = payload?.data || payload;
  const accessToken = data?.access_token;
  if (!accessToken) throw new Error("mStock TOTP verification did not return access_token");
  authState.accessToken = accessToken;
  authState.expiresAt = nextIstMidnightMs();
  authState.profile = {
    user_name: data.user_name,
    email: data.email,
    broker: data.broker || "MIRAE",
    exchanges: data.exchanges || [],
  };
  authState.loginTime = data.login_time || nowIso();
  return authState;
}
async function fetchText(url, init = {}) {
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`${url} failed ${res.status}`);
  return res.text();
}
function parseCsvLine(line) {
  const out = [];
  let cur = "", quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') { cur += '"'; i++; } else quoted = !quoted;
    } else if (ch === "," && !quoted) {
      out.push(cur); cur = "";
    } else cur += ch;
  }
  out.push(cur);
  return out;
}
function parseCsv(text) {
  const lines = String(text || "").split(/\r?\n/).filter((line) => line.trim());
  if (!lines.length) return [];
  const headers = parseCsvLine(lines[0]).map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const cells = parseCsvLine(line);
    return Object.fromEntries(headers.map((h, i) => [h, cells[i] || ""]));
  });
}
function normalizePrice(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 0;
  return n > 100000 ? n / 100 : n;
}
async function loadInstrumentMaster(force = false) {
  const now = Date.now();
  if (!force && instrumentCache.loadedAt && now - instrumentCache.loadedAt < INSTRUMENT_CACHE_TTL_MS && instrumentCache.rows.length) return instrumentCache;
  await ensureSession();
  const csv = await mstockFetch("/openapi/typea/instruments/scriptmaster", { auth: true });
  const rows = parseCsv(typeof csv === "string" ? csv : String(csv || ""));
  const bySymbol = new Map();
  const byKey = new Map();
  for (const row of rows) {
    const exchange = row.exchange || row.segment || "NSE";
    const symbol = String(row.tradingsymbol || "").toUpperCase();
    const instrumentType = String(row.instrument_type || "").toUpperCase();
    if (!symbol) continue;
    const isEquity = exchange === "NSE" && (instrumentType === "EQ" || row.segment === "EQ");
    const key = isEquity ? `NSE:${symbol}-EQ` : `${exchange}:${symbol}`;
    const record = {
      symbol,
      name: row.name || symbol,
      sector: exchange,
      instrumentKey: key,
      token: Number(row.instrument_token || row.exchange_token || 0),
      exchange,
      instrumentType,
      lotSize: Number(row.lot_size || 1),
      expiry: row.expiry || "",
      strike: Number(row.strike || 0),
      tradingSymbol: symbol,
    };
    if (isEquity && !bySymbol.has(symbol)) bySymbol.set(symbol, record);
    byKey.set(key, record);
  }
  instrumentCache.loadedAt = now;
  instrumentCache.rows = rows;
  instrumentCache.bySymbol = bySymbol;
  instrumentCache.byKey = byKey;
  return instrumentCache;
}
async function loadNifty500Universe(force = false) {
  const now = Date.now();
  if (!force && nifty500Cache.loadedAt && now - nifty500Cache.loadedAt < NIFTY500_CACHE_TTL_MS && nifty500Cache.stocks.length >= 450) return nifty500Cache.stocks;
  let indexRows = [];
  for (const url of NIFTY500_CSV_URLS) {
    try {
      const csv = await fetchText(url);
      indexRows = parseCsv(csv);
      if (indexRows.length >= 450) break;
    } catch {}
  }
  const instruments = await loadInstrumentMaster(false).catch(() => null);
  const rows = indexRows.length >= 450 ? indexRows : Array.from(instruments?.bySymbol?.values?.() || []);
  const stocks = rows.slice(0, 500).map((row) => {
    const symbol = String(row.Symbol || row.symbol || row.tradingsymbol || "").toUpperCase();
    const instrument = instruments?.bySymbol?.get(symbol);
    return {
      symbol,
      name: row["Company Name"] || row.name || instrument?.name || symbol,
      sector: row.Industry || instrument?.sector || "NSE",
      isin: row.ISIN || row.isin || "",
      instrumentKey: instrument?.instrumentKey || `NSE:${symbol}-EQ`,
    };
  }).filter((row) => row.symbol);
  nifty500Cache.loadedAt = now;
  nifty500Cache.stocks = stocks;
  return stocks;
}
async function fetchOhlc(keys) {
  await ensureSession();
  const params = new URLSearchParams();
  keys.forEach((key) => params.append("i", String(key).replace("|", ":")));
  const payload = await mstockFetch(`/openapi/typea/instruments/quote/ohlc?${params.toString()}`, { auth: true });
  return payload?.data || {};
}
function quoteToTick(key, quote) {
  if (!quote) return null;
  const last = normalizePrice(quote.last_price);
  const ohlc = quote.ohlc || {};
  const close = normalizePrice(ohlc.close);
  return {
    instrumentKey: String(key).replace(":", "|"),
    symbol: feedState.symbolByKey.get(String(key).replace(":", "|")) || String(key).split(":").pop()?.replace(/-EQ$/, ""),
    price: last,
    open: normalizePrice(ohlc.open),
    high: normalizePrice(ohlc.high),
    low: normalizePrice(ohlc.low),
    close,
    change: close ? ((last - close) / close) * 100 : 0,
    volume: normalizePrice(quote.volume || quote.volume_traded_today || 0),
    source: "mstock",
    timestamp: Date.now(),
  };
}
function sseWrite(client, payload) {
  client.write(`data: ${JSON.stringify(payload)}\n\n`);
}
function broadcast(payload) {
  for (const client of feedState.clients) sseWrite(client, payload);
}
async function pollFeedOnce() {
  if (!feedState.keys.length || !feedState.clients.size) return;
  const start = feedState.chunkIndex;
  const chunk = [];
  for (let i = 0; i < Math.min(FEED_CHUNK_SIZE, feedState.keys.length); i++) {
    chunk.push(feedState.keys[(start + i) % feedState.keys.length]);
  }
  feedState.chunkIndex = (start + chunk.length) % feedState.keys.length;
  try {
    const data = await fetchOhlc(chunk.map((key) => key.replace("|", ":")));
    const ticks = [];
    for (const [rawKey, quote] of Object.entries(data || {})) {
      const tick = quoteToTick(rawKey, quote);
      if (tick?.price > 0) {
        feedState.lastTicks.set(tick.instrumentKey, tick);
        ticks.push(tick);
      }
    }
    if (ticks.length) broadcast({ type: "ticks", ticks, timestamp: Date.now() });
    else broadcast({ type: "heartbeat", timestamp: Date.now() });
  } catch (err) {
    broadcast({ type: "status", message: `mStock feed retrying: ${err.message}`, timestamp: Date.now() });
  }
}
function startFeedLoop() {
  if (feedState.timer) return;
  feedState.timer = setInterval(() => pollFeedOnce().catch(() => {}), FEED_POLL_MS);
  pollFeedOnce().catch(() => {});
}
function stopFeedLoopIfIdle() {
  if (feedState.clients.size) return;
  if (feedState.timer) clearInterval(feedState.timer);
  feedState.timer = null;
}
async function handleFeedStart(req, res) {
  const body = await readBody(req);
  await ensureSession();
  const symbolKeyMap = body.symbolKeyMap || {};
  const keys = Array.isArray(body.instrumentKeys) ? body.instrumentKeys : [];
  feedState.symbolByKey = new Map(Object.entries(symbolKeyMap).map(([symbol, key]) => [String(key).replace(":", "|"), symbol]));
  feedState.keys = [...new Set(keys.map((key) => String(key).replace(":", "|")).filter(Boolean))];
  feedState.chunkIndex = 0;
  startFeedLoop();
  sendJson(res, 200, {
    ok: true,
    provider: "mstock",
    feedSymbols: body.symbols || [],
    feedInstrumentKeys: feedState.keys.length,
    unresolvedCount: 0,
    mode: body.mode || "paper",
    pollingMs: FEED_POLL_MS,
    timestamp: nowIso(),
  });
}
function handleFeedStream(req, res) {
  res.writeHead(200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-store, no-transform",
    Connection: "keep-alive",
    "Access-Control-Allow-Origin": "*",
  });
  res.write(`data: ${JSON.stringify({ type: "status", message: "mStock feed connected", timestamp: Date.now() })}\n\n`);
  feedState.clients.add(res);
  startFeedLoop();
  req.on("close", () => {
    feedState.clients.delete(res);
    stopFeedLoopIfIdle();
  });
}
function handleFeedStop(res) {
  feedState.keys = [];
  feedState.chunkIndex = 0;
  broadcast({ type: "status", message: "mStock feed stopped", timestamp: Date.now() });
  sendJson(res, 200, { ok: true, stoppedAt: nowIso() });
}
async function handleMajorIndices(res) {
  const fallback = MAJOR_INDICES.map((idx) => ({ ...idx, price: 0, changePct: 0, source: "mstock" }));
  try {
    const data = await fetchOhlc(MAJOR_INDICES.map((idx) => idx.symbol));
    const indices = MAJOR_INDICES.map((idx) => {
      const quote = data[idx.symbol] || data[idx.symbol.replace(/ .*/, "")];
      const tick = quoteToTick(idx.symbol, quote);
      return { id: idx.id, label: idx.label, price: tick?.price || 0, changePct: tick?.change || 0, source: "mstock" };
    });
    sendJson(res, 200, { indices, timestamp: nowIso() });
  } catch {
    sendJson(res, 200, { indices: fallback, timestamp: nowIso() });
  }
}
async function handleOptionsContracts(reqUrl, res) {
  await ensureSession();
  const underlying = String(reqUrl.searchParams.get("instrument_key") || "").split(":").pop()?.replace("|", ":").replace(/-EQ$/, "").toUpperCase();
  const master = await loadInstrumentMaster(false);
  const data = master.rows
    .filter((row) => String(row.exchange || row.segment || "").includes("NFO"))
    .filter((row) => String(row.tradingsymbol || "").toUpperCase().includes(underlying))
    .map((row) => ({
      instrument_key: `NFO|${row.instrument_token || row.exchange_token || row.tradingsymbol}`,
      trading_symbol: row.tradingsymbol,
      expiry: row.expiry,
      strike: Number(row.strike || 0),
      lot_size: Number(row.lot_size || 1),
      weekly: false,
    }));
  sendJson(res, 200, { status: "success", data, timestamp: nowIso() });
}
async function handleOptionsChain(reqUrl, res) {
  // mStock option-chain response shape can vary by subscription type; keep this explicit instead of fabricating data.
  sendJson(res, 501, {
    error: "mStock option-chain adapter not wired yet. Equity feed/engines are deployable; F&O chain needs final mStock endpoint mapping for your subscription type.",
    instrument_key: reqUrl.searchParams.get("instrument_key"),
    expiry_date: reqUrl.searchParams.get("expiry_date"),
  });
}
function serveStatic(req, res) {
  const filePath = safePath(req.url || "/");
  const chosen = filePath.startsWith(ROOT) && existsSync(filePath) ? filePath : join(ROOT, "index.html");
  const ext = extname(chosen).toLowerCase();
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream", "Cache-Control": "no-store" });
  createReadStream(chosen).on("error", () => {
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("UI server read error");
  }).pipe(res);
}

createServer(async (req, res) => {
  try {
    if (req.method === "OPTIONS") return sendJson(res, 200, { ok: true });
    const reqUrl = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const path = reqUrl.pathname;

    if (path === "/healthz") return sendJson(res, 200, { ok: true, provider: "mstock", connected: isSessionActive(), timestamp: nowIso() });
    if (path === "/api/mstock/oauth/config") return sendJson(res, 200, {
      provider: "mstock",
      clientIdPreview: mask(MSTOCK_API_KEY),
      redirectUri: "N/A - TOTP backend login",
      authBase: MSTOCK_API_BASE,
      websocketBase: MSTOCK_WS_BASE,
      automatedTotp: Boolean(MSTOCK_TOTP_SECRET),
      timestamp: nowIso(),
    });
    if (path === "/api/mstock/oauth/status") {
      if (!isSessionActive() && MSTOCK_AUTO_LOGIN && MSTOCK_TOTP_SECRET) await ensureSession().catch(() => null);
      return sendJson(res, 200, { connected: isSessionActive(), mode: "paper", expiresAt: authState.expiresAt, profile: authState.profile, timestamp: nowIso() });
    }
    if (path === "/api/mstock/oauth/reset" && req.method === "POST") {
      authState.accessToken = null; authState.expiresAt = 0; authState.profile = null;
      return sendJson(res, 200, { ok: true, timestamp: nowIso() });
    }
    if (path === "/api/mstock/oauth/start" && req.method === "POST") {
      await ensureSession();
      return sendJson(res, 200, {
        ok: true,
        connected: true,
        authUrl: "/api/mstock/oauth/status",
        clientIdPreview: mask(MSTOCK_API_KEY),
        redirectUri: "N/A - automated TOTP",
        expiresAt: authState.expiresAt,
      });
    }
    if (path === "/api/mstock/universe/nifty500") {
      const stocks = await loadNifty500Universe(false);
      return sendJson(res, 200, { stocks, withInstrumentKeys: stocks.filter((s) => s.instrumentKey).length, timestamp: nowIso() });
    }
    if (path === "/api/mstock/indices/major") return handleMajorIndices(res);
    if (path === "/api/mstock/feed/start" && req.method === "POST") return handleFeedStart(req, res);
    if (path === "/api/mstock/feed/stream") return handleFeedStream(req, res);
    if (path === "/api/mstock/feed/stop" && req.method === "POST") return handleFeedStop(res);
    if (path === "/api/mstock/options/contracts") return handleOptionsContracts(reqUrl, res);
    if (path === "/api/mstock/options/chain") return handleOptionsChain(reqUrl, res);

    return serveStatic(req, res);
  } catch (err) {
    return sendJson(res, 500, { error: err.message || "Server error", timestamp: nowIso() });
  }
}).listen(PORT, HOST, () => {
  console.log(`[mstock-render-bot] http://${HOST}:${PORT}`);
});
