/*
 * Radlers Biermuster „Getränkeregal“ – gemeinsamer Hintergrund für alle Radler-Spiele.
 * Einbinden:  <script src="biermuster.js" defer></script>
 * Nachtmodus: <script src="biermuster.js" data-mode="dunkel" defer></script>
 *
 * Nur Bierbehälter: verschiedene Gläser (Krug, Weizen, Pils-Tulpe, Stange, Willibecher,
 * Seidel), Flaschen (Euro, Bügel, Longneck) und Dosen.
 * Feste Ebene HINTER der Seite (z-index -1, nimmt keine Klicks an); Spielfeld und Knöpfe
 * bleiben davor. Die Reihen laufen langsam seitlich, Zeile für Zeile gegenläufig.
 * Bei „Bewegung reduzieren“ steht das Muster still.
 */
(function () {
  'use strict';
  if (window.__biermuster) return;
  window.__biermuster = true;

  const me = document.currentScript;
  const dark = !!(me && me.dataset.mode === 'dunkel');
  const C = dark ? 'rgba(143,179,227,.09)' : 'rgba(30,111,217,.11)';   // Linien
  const F = dark ? 'rgba(143,179,227,.03)' : 'rgba(20,184,196,.05)';   // Füllung
  const B = dark ? 'rgba(234,170,0,.05)' : 'rgba(255,207,61,.14)';      // Bier im Glas
  const GAP = 56, ROW_H = 70, SPEED_S = 50; // Sekunden für eine Kachelbreite
  const W = 2;
  const ln = `stroke="${C}" stroke-width="${W}" stroke-linejoin="round" stroke-linecap="round"`;

  // Schaumkrone über einem Glas von x1 bis x2 auf Höhe y
  const foam = (x1, x2, y) => {
    const n = Math.max(2, Math.round((x2 - x1) / 6)), w = (x2 - x1) / n;
    let d = `M${x1} ${y}`;
    for (let i = 0; i < n; i++) d += `q${w / 2} -${w * 0.9} ${w} 0`;
    return `<path d="${d}" fill="${F}" ${ln}/>`;
  };

  // ---------- Bierbehälter (Mittelpunkt 0,0; ca. 40 Einheiten hoch) ----------
  const GLAESER = {
    // Maßkrug mit Henkel und Dellen
    krug: () => `<path d="M-12 -12h20v28a3 3 0 0 1-3 3h-14a3 3 0 0 1-3-3z" fill="${B}" ${ln}/><path d="M8 -6h4a6 6 0 0 1 0 14h-4" fill="none" ${ln}/><path d="M-6 -6v18M0 -6v18" ${ln}/>${foam(-13, 9, -12)}`,
    // Weizenglas: unten schmal, oben bauchig
    weizen: () => `<path d="M-5 20h10l-1-12q6-10 4-24h-16q-2 14 4 24z" fill="${B}" ${ln}/>${foam(-9, 9, -16)}`,
    // Pils-Tulpe mit Stiel
    tulpe: () => `<path d="M-9 -15q-2 15 7 20v8h-6v3h16v-3h-6v-8q9-5 7-20z" fill="${B}" ${ln}/>${foam(-10, 10, -15)}`,
    // Kölsch-Stange: hoch und schlank
    stange: () => `<path d="M-5 -16h10l-0.5 35h-9z" fill="${B}" ${ln}/>${foam(-6, 6, -16)}`,
    // Willibecher: oben weit, unten mit Wulst
    willi: () => `<path d="M-9 -15h18l-3 22q3 5 2 12h-16q-1-7 2-12z" fill="${B}" ${ln}/><path d="M-6 7h12" ${ln}/>${foam(-10, 10, -15)}`,
    // Seidel (kleiner Henkelbecher, oben weiter)
    seidel: () => `<path d="M-11 -10h18l-2 26h-14z" fill="${B}" ${ln}/><path d="M6 -4h5a5 5 0 0 1 0 12h-6" fill="none" ${ln}/>${foam(-12, 8, -10)}`,
  };
  const FLASCHEN = {
    euro: () => `<path d="M-4 -20h8v9l5 7v22a2 2 0 0 1-2 2h-14a2 2 0 0 1-2-2v-22l5-7z" fill="${F}" ${ln}/><rect x="-7" y="0" width="14" height="9" rx="1.5" fill="none" ${ln}/>`,
    buegel: () => `<path d="M-4 -14h8v6l6 6v22a2 2 0 0 1-2 2h-16a2 2 0 0 1-2-2v-22l6-6z" fill="${F}" ${ln}/><rect x="-5" y="-20" width="10" height="5" rx="2.5" fill="none" ${ln}/><path d="M-6 -17l-3 9M6 -17l3 9" fill="none" ${ln}/><ellipse cx="0" cy="8" rx="6" ry="4" fill="none" ${ln}/>`,
    longneck: () => `<path d="M-3 -21h6v15l4 6v22a2 2 0 0 1-2 2h-10a2 2 0 0 1-2-2v-22l4-6z" fill="${F}" ${ln}/><path d="M-5 4h10v8h-10z" fill="none" ${ln}/>`,
  };
  const DOSEN = {
    dose: () => `<rect x="-9" y="-16" width="18" height="32" rx="4" fill="${F}" ${ln}/><path d="M-9 -10h18M-9 10h18" ${ln}/><rect x="-3" y="-14.5" width="6" height="2" rx="1" fill="${C}"/>`,
    halbe: () => `<rect x="-8" y="-20" width="16" height="40" rx="4" fill="${F}" ${ln}/><path d="M-8 -14h16M-8 14h16" ${ln}/><rect x="-3" y="-18.5" width="6" height="2" rx="1" fill="${C}"/>`,
  };
  const G = GLAESER, Fl = FLASCHEN, D = DOSEN;

  // Jede Reihe wie ein Regalbrett mit eigener Mischung
  const ROWS = [
    [G.weizen, Fl.euro, D.dose, G.krug, Fl.longneck, G.tulpe],
    [D.halbe, G.stange, Fl.buegel, G.willi, D.dose, G.seidel],
    [G.krug, Fl.longneck, G.weizen, D.halbe, G.tulpe, Fl.euro],
    [Fl.buegel, G.seidel, D.dose, G.stange, Fl.euro, G.willi],
    [G.tulpe, D.halbe, G.krug, Fl.buegel, G.weizen, D.dose],
  ];
  const TILE_W = GAP * ROWS[0].length;

  function rowTile(items) {
    const g = items.map((f, i) => `<g transform="translate(${GAP / 2 + i * GAP} ${ROW_H / 2}) scale(.78)">${f()}</g>`).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE_W}" height="${ROW_H}" viewBox="0 0 ${TILE_W} ${ROW_H}">${g}</svg>`;
    return `url('data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27')}')`;
  }
  const TILES = ROWS.map(rowTile);

  const css = `
#biermuster{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden;contain:strict}
#biermuster i{display:block;height:${ROW_H}px;width:calc(100% + ${TILE_W * 2}px);margin-left:-${TILE_W}px;background-repeat:repeat-x;will-change:transform;animation:bm-l ${SPEED_S}s linear infinite}
#biermuster i:nth-child(even){animation-name:bm-r;background-position-x:${GAP / 2}px}
@keyframes bm-l{from{transform:translateX(0)}to{transform:translateX(-${TILE_W}px)}}
@keyframes bm-r{from{transform:translateX(-${TILE_W}px)}to{transform:translateX(0)}}
@media (prefers-reduced-motion:reduce){#biermuster i{animation:none}}`;

  function setup() {
    const de = document.documentElement, b = document.body;
    if (!b) return;
    // Hintergrund der Seite auf die unterste Ebene legen, damit das Muster nicht verdeckt wird
    const bs = getComputedStyle(b);
    const hasBodyBg = bs.backgroundImage !== 'none' || (bs.backgroundColor && bs.backgroundColor !== 'rgba(0, 0, 0, 0)' && bs.backgroundColor !== 'transparent');
    if (hasBodyBg) {
      ['backgroundColor', 'backgroundImage', 'backgroundSize', 'backgroundPosition', 'backgroundRepeat', 'backgroundAttachment'].forEach((k) => { de.style[k] = bs[k]; });
      if (bs.backgroundImage !== 'none') de.style.minHeight = '100%';
      b.style.background = 'transparent';
    }
    const st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);
    const layer = document.createElement('div');
    layer.id = 'biermuster';
    layer.setAttribute('aria-hidden', 'true');
    b.insertBefore(layer, b.firstChild);
    const fill = () => {
      const need = Math.ceil(Math.max(window.innerHeight, screen.height || 0) / ROW_H) + 1;
      while (layer.children.length < need) {
        const n = layer.children.length;
        const row = document.createElement('i');
        row.style.backgroundImage = TILES[n % TILES.length];
        row.style.animationDelay = `-${(n * 7) % SPEED_S}s`;
        layer.appendChild(row);
      }
    };
    fill();
    window.addEventListener('resize', fill);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup);
  else setup();
})();
