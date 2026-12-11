// Radlers Boggle – Vermittlungsserver
// Der Server rechnet nichts. Er reicht nur Nachrichten zwischen Moderator und Spielern weiter.
const http = require('http');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 8787;
// Erlaubte Seite(n), z. B. https://DEINNAME.github.io (mehrere mit Komma). Leer = jede Seite erlaubt.
const ALLOWED = (process.env.ALLOWED_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean);
const MAX_CLIENTS = 400;     // Schutz vor Überlastung
const GRACE_MS = Number(process.env.GRACE_MS) || 15 * 60 * 1000; // so lange bleibt eine abgerissene Verbindung reserviert (Funkloch, Link per WhatsApp teilen …)
const QUEUE_MAX = 500;       // so viele Nachrichten werden für abwesende Geräte zwischengespeichert

const peers = new Map();     // id -> { ws, links:Set("cid|andereId"), timer, q:[], tok }
const tx = (ws, m) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); };
// an ein Gerät zustellen; ist es gerade weg (aber reserviert), Nachricht aufheben und später nachliefern
function deliver(p, m) {
  if (!p) return;
  if (p.ws && p.ws.readyState === 1) tx(p.ws, m);
  else if (p.q.length < QUEUE_MAX) p.q.push(m);
}
// allen verbundenen Partnern eines Geräts etwas mitteilen (away / back)
function notify(id, k) {
  const p = peers.get(id);
  if (!p) return;
  for (const l of p.links) {
    const [cid, other] = l.split('|');
    deliver(peers.get(other), { k, from: id, cid });
  }
}

const server = http.createServer((req, res) => {
  const online = [...peers.values()].filter(p => p.ws).length;
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
  res.end('Radlers Boggle Server läuft. Verbundene Geräte: ' + online);
});

const wss = new WebSocketServer({
  server,
  maxPayload: 1024 * 1024,
  verifyClient: info => !ALLOWED.length || ALLOWED.includes(info.origin)
});

function drop(id) {
  const p = peers.get(id);
  if (!p) return;
  clearTimeout(p.timer);
  for (const l of p.links) {
    const [cid, other] = l.split('|');
    const o = peers.get(other);
    if (o) { o.links.delete(cid + '|' + id); deliver(o, { k: 'close', from: id, cid }); }
  }
  peers.delete(id);
}

wss.on('connection', ws => {
  ws.alive = true; ws.id = null; ws.count = 0;
  const rate = setInterval(() => { ws.count = 0; }, 1000);
  ws.on('pong', () => { ws.alive = true; });

  ws.on('message', raw => {
    if (++ws.count > 300) { ws.close(); return; }          // Schutz vor Überflutung
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (!m || typeof m !== 'object') return;

    if (m.k === 'reg') {                                    // Anmeldung mit eigener Kennung
      const id = String(m.id || '');
      if (!/^[a-z0-9]{4,24}$/i.test(id)) { tx(ws, { k: 'reg', ok: false }); return; }
      const tok = typeof m.tok === 'string' ? m.tok.slice(0, 40) : '';
      let p = peers.get(id);
      // Kennung vergeben – außer dasselbe Gerät meldet sich mit seinem Schlüssel neu an (alte Verbindung hängt noch)
      if (p && p.ws && p.ws !== ws) {
        if (!tok || tok !== p.tok) { tx(ws, { k: 'reg', ok: false }); return; }
        const old = p.ws; p.ws = null; old.id = null; try { old.close(); } catch (e) {}
      }
      if (p && !p.ws && p.tok && tok && tok !== p.tok) { tx(ws, { k: 'reg', ok: false }); return; }
      const back = !!p;
      if (!p) {
        if (peers.size >= MAX_CLIENTS) { tx(ws, { k: 'reg', ok: false }); return; }
        p = { ws: null, links: new Set(), timer: null, q: [], tok };
        peers.set(id, p);
      }
      if (!p.tok) p.tok = tok;
      clearTimeout(p.timer); p.ws = ws; ws.id = id;
      tx(ws, { k: 'reg', ok: true, id });
      const q = p.q; p.q = [];
      q.forEach((x) => tx(ws, x));                         // Verpasstes nachliefern
      if (back) notify(id, 'back');
      return;
    }
    if (m.k === 'ping') { tx(ws, { k: 'pong' }); return; }
    if (!ws.id) return;
    if (m.k === 'bye') { const id = ws.id; ws.id = null; drop(id); return; }   // Seite wirklich verlassen
    if (!['open', 'ack', 'data', 'close'].includes(m.k)) return;
    if (typeof m.to !== 'string' || typeof m.cid !== 'string' || m.cid.length > 40) return;

    const me = peers.get(ws.id), target = peers.get(m.to);
    if (!me) return;
    if (m.k === 'open') {
      if (!target) { tx(ws, { k: 'gone', from: m.to, cid: m.cid }); return; }
      me.links.add(m.cid + '|' + m.to); target.links.add(m.cid + '|' + ws.id);
    }
    if (m.k === 'close') { me.links.delete(m.cid + '|' + m.to); if (target) target.links.delete(m.cid + '|' + ws.id); }
    if (m.k === 'open' && !target) return;
    if (target) deliver(target, { k: m.k, from: ws.id, cid: m.cid, d: m.d });   // auch an kurz abwesende Geräte (wird nachgeliefert)
    else if (m.k === 'data') tx(ws, { k: 'gone', from: m.to, cid: m.cid });
  });

  ws.on('close', () => {
    clearInterval(rate);
    if (!ws.id) return;
    const p = peers.get(ws.id);
    if (!p || p.ws !== ws) return;
    p.ws = null;
    notify(ws.id, 'away');
    p.timer = setTimeout(() => drop(ws.id), GRACE_MS);   // Aussetzer überbrücken (Funkloch, App-Wechsel)
  });
});

// tote Verbindungen aufräumen und Verbindung wach halten
setInterval(() => {
  wss.clients.forEach(ws => {
    if (!ws.alive) { ws.terminate(); return; }
    ws.alive = false; ws.ping();
  });
}, 20000);

server.listen(PORT, () => console.log('Radlers Boggle Server läuft auf Port ' + PORT));
