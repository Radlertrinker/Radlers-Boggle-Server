/*
 * Radlers Biermuster „Getränkeregal“ – gemeinsamer Hintergrund für alle Radler-Spiele.
 * Einbinden:  <script src="biermuster.js" defer></script>
 * Nachtmodus: <script src="biermuster.js" data-mode="dunkel" defer></script>
 *
 * Legt eine feste Ebene HINTER die Seite (z-index -1, nimmt keine Klicks an).
 * Karten, Spielfeld und Knöpfe bleiben davor. Die Reihen laufen langsam seitlich,
 * Zeile für Zeile gegenläufig. Bei „Bewegung reduzieren“ steht das Muster still.
 */
(function () {
  'use strict';
  if (window.__biermuster) return;
  window.__biermuster = true;

  const me = document.currentScript;
  const dark = !!(me && me.dataset.mode === 'dunkel');
  const C = dark ? 'rgba(143,179,227,.09)' : 'rgba(30,111,217,.11)';
  const F = dark ? 'rgba(143,179,227,.03)' : 'rgba(20,184,196,.05)';
  const TILE_W = 280, ROW_H = 66, SPEED_S = 46; // Sekunden für eine Kachelbreite

  // ---------- Symbole (Mittelpunkt 0,0) ----------
  const W = 2;
  const cap = () => {
    let d = '';
    for (let i = 0; i < 42; i++) { const a = i / 42 * Math.PI * 2, r = i % 2 ? 15.5 : 18; d += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1); }
    return `<path d="${d}Z" fill="${F}" stroke="${C}" stroke-width="${W}" stroke-linejoin="round"/><circle r="11" fill="none" stroke="${C}" stroke-width="${W}"/>`;
  };
  const bottle = () => `<path d="M-4 -19h8v9l5 7v20a2 2 0 0 1-2 2h-14a2 2 0 0 1-2-2v-20l5-7z" fill="${F}" stroke="${C}" stroke-width="${W}" stroke-linejoin="round"/><rect x="-7" y="0" width="14" height="9" rx="1.5" fill="none" stroke="${C}" stroke-width="${W}"/>`;
  const can = () => `<rect x="-9" y="-17" width="18" height="34" rx="4" fill="${F}" stroke="${C}" stroke-width="${W}"/><path d="M-9 -11h18M-9 11h18" stroke="${C}" stroke-width="${W}"/><rect x="-3" y="-15.5" width="6" height="2" rx="1" fill="${C}"/>`;
  const crate = () => `<rect x="-19" y="-12" width="38" height="24" rx="3" fill="${F}" stroke="${C}" stroke-width="${W}"/><path d="M-6.3 -12v24M6.3 -12v24M-19 0h38" stroke="${C}" stroke-width="${W}"/><rect x="-6" y="-9" width="12" height="4" rx="2" fill="none" stroke="${C}" stroke-width="${W}"/>`;
  const mug = () => `<rect x="-12" y="-10" width="20" height="26" rx="3" fill="${F}" stroke="${C}" stroke-width="${W}"/><path d="M8 -4h4a5 5 0 0 1 0 12h-4" fill="none" stroke="${C}" stroke-width="${W}"/><path d="M-14 -9q1-8 7-7 3-5 8-2 6-3 8 3 4 2 1 6z" fill="${F}" stroke="${C}" stroke-width="${W}" stroke-linejoin="round"/><path d="M-6 -2v14M0 -2v14" stroke="${C}" stroke-width="${W}"/>`;
  const ICONS = [crate, bottle, can, mug, cap]; // Reihenfolge wie im Getränkeregal

  /** Eine Regal-Reihe als nahtlose Kachel; shift verschiebt die Reihenfolge je Zeile. */
  function rowTile(shift) {
    let g = '';
    for (let i = 0; i < 5; i++) g += `<g transform="translate(${28 + i * 56} ${ROW_H / 2}) scale(.75)">${ICONS[(i + shift) % 5]()}</g>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE_W}" height="${ROW_H}" viewBox="0 0 ${TILE_W} ${ROW_H}">${g}</svg>`;
    return `url('data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27')}')`;
  }
  const TILES = [0, 1, 2, 3, 4].map((s) => rowTile(s * 2));

  const css = `
#biermuster{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden;contain:strict}
#biermuster i{display:block;height:${ROW_H}px;width:calc(100% + ${TILE_W * 2}px);margin-left:-${TILE_W}px;background-repeat:repeat-x;will-change:transform;animation:bm-l ${SPEED_S}s linear infinite}
#biermuster i:nth-child(even){animation-name:bm-r;background-position-x:${TILE_W / 2}px}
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
      const keep = ['backgroundColor', 'backgroundImage', 'backgroundSize', 'backgroundPosition', 'backgroundRepeat', 'backgroundAttachment'];
      keep.forEach((k) => { de.style[k] = bs[k]; });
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
        // Unterschiedliche Startpunkte, damit die Spalten nicht übereinander stehen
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
