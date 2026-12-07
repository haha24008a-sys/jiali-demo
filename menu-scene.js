// Menu background scenes: line drawings of each drink's tools that draw themselves in when its tab is picked.
// menu.js calls JL_SCENE(cat) on every tab change; the section colour changes with it (see .mscene in site.css).
(() => {
  const menu = document.getElementById('menu'); if (!menu) return;
  const I = {
    cup: '<path d="M12 26h32v10a14 14 0 0 1-14 14h-4a14 14 0 0 1-14-14z"/><path d="M44 30h4a6 6 0 0 1 0 12h-5"/><path d="M8 54h44"/><path d="M22 10c-3 4 3 6 0 10M30 8c-3 4 3 6 0 10"/>',
    bean: '<ellipse cx="32" cy="32" rx="14" ry="20" transform="rotate(30 32 32)"/><path d="M24 17c9 8 7 21 16 30"/>',
    porta: '<path d="M8 22h32v6a10 10 0 0 1-10 10H18A10 10 0 0 1 8 28z"/><path d="M40 25h16l2 6H40"/><path d="M18 38v8M26 38v10M32 38v6"/>',
    pitcher: '<path d="M20 16h22l6-4v6l-4 4v30a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4z"/><path d="M20 26h-4a4 4 0 0 0-4 4v8a4 4 0 0 0 4 4h4"/><path d="M22 34h18"/>',
    moka: '<path d="M22 8h20l-2 8H24z"/><path d="M24 16l-4 14h24l-4-14"/><path d="M18 30h28"/><path d="M20 30l4 24h16l4-24"/><path d="M44 18h6v12"/>',
    bowl: '<path d="M8 26h48a24 22 0 0 1-48 0z"/><path d="M24 48h16v6H24z"/><path d="M14 32c10 4 26 4 36 0"/>',
    whisk: '<path d="M27 4h10v20H27z"/><path d="M27 24c-8 6-10 18-8 32M30 24c-4 8-4 20-3 32M34 24c4 8 4 20 3 32M37 24c8 6 10 18 8 32"/><path d="M18 56h28"/>',
    scoop: '<path d="M8 54L46 16"/><path d="M46 16c5-5 12-2 9 4l-7 3"/>',
    tin: '<rect x="18" y="18" width="28" height="38" rx="3"/><path d="M16 10h32v8H16z"/><path d="M26 36c4-5 8-5 12 0-4 5-8 5-12 0z"/>',
    sifter: '<circle cx="28" cy="30" r="16"/><path d="M40 41l16 16"/><path d="M18 26h20M16 32h24M20 38h16"/>',
    leaf: '<path d="M12 52C12 24 32 10 54 10c0 22-14 42-42 42z"/><path d="M12 52L40 24"/>',
    teapot: '<path d="M12 30h34v10a17 15 0 0 1-34 0z"/><path d="M12 34c-6 0-8-8-4-12"/><path d="M46 33l10-9"/><path d="M22 22h14l2 8H20z"/><circle cx="29" cy="18" r="3"/>',
    teabag: '<path d="M20 30h20v24H20z"/><path d="M20 30l10-8 10 8"/><path d="M30 22V8h12"/><rect x="42" y="4" width="12" height="10"/>',
    spoon: '<ellipse cx="18" cy="18" rx="8" ry="11" transform="rotate(-45 18 18)"/><path d="M24 24l30 30"/>',
    sugar: '<path d="M8 36l12-6 12 6-12 6z"/><path d="M8 36v12l12 6V42M32 36v12l-12 6"/><path d="M32 22l12-6 12 6-12 6z"/><path d="M32 22v12l12 6V28M56 22v12l-12 6"/>',
    teacup: '<path d="M10 28h34v8a14 14 0 0 1-14 14h-6a14 14 0 0 1-14-14z"/><path d="M44 32h4a5 5 0 0 1 0 10h-6"/><path d="M4 54h48"/><path d="M27 28V14h9"/><rect x="36" y="10" width="7" height="8"/>',
    tonic: '<path d="M18 8h28l-4 48H22z"/><path d="M20 24h24"/><circle cx="46" cy="12" r="8"/><path d="M46 4v16M38 12h16"/><path d="M28 34l2 2M34 40l2 2M27 46l2 2"/>',
    coconut: '<circle cx="32" cy="36" r="20"/><path d="M14 30c10-6 26-6 36 0"/><circle cx="26" cy="40" r="2"/><circle cx="34" cy="45" r="2"/><circle cx="38" cy="38" r="2"/>',
    flower: '<circle cx="32" cy="32" r="4"/><path d="M32 28c-7-11 7-11 0 0M36 32c11-7 11 7 0 0M32 36c7 11-7 11 0 0M28 32c-11 7-11-7 0 0"/>',
    ice: '<rect x="8" y="22" width="22" height="22" rx="3" transform="rotate(-12 19 33)"/><rect x="32" y="26" width="20" height="20" rx="3" transform="rotate(14 42 36)"/>',
    spark: '<path d="M32 6c2 14 6 20 20 26-14 2-18 8-20 24-2-16-6-22-20-24 14-6 18-12 20-26z"/>',
  };
  // [left %, top %, size px, rotation deg]: the empty bands above and below the menu and the gap beside the heading, so text stays clear
  const SPOT = [[4, 1.5, 100, -12], [47, 9.5, 90, 10], [80, 1.5, 100, 14], [6, 90.5, 100, 8], [44, 91, 90, -10], [82, 90.5, 100, 16]];
  const SET = { coffee: ['cup', 'porta', 'bean', 'moka', 'pitcher', 'bean'], signature: ['tonic', 'coconut', 'flower', 'ice', 'spark', 'coconut'],
    matcha: ['whisk', 'bowl', 'scoop', 'tin', 'sifter', 'leaf'], tea: ['teapot', 'teabag', 'spoon', 'sugar', 'teacup', 'leaf'] };
  const svg = n => I[n].replace(/<(path|circle|ellipse|rect)/g, '<$1 pathLength="1"');
  menu.insertAdjacentHTML('afterbegin', `<div class="mscene" aria-hidden="true">${Object.entries(SET).map(([cat, list]) =>
    `<div class="sc sc-${cat}">${list.map((n, i) => { const [x, y, s, r] = SPOT[i];
      return `<i style="left:${x}%;top:${y}%;--s:${s}px;--r:${r}deg;--d:${i * 90}ms"><svg viewBox="0 0 64 64">${svg(n)}</svg></i>`; }).join('')}</div>`).join('')}</div>`);
  window.JL_SCENE = cat => { menu.dataset.cat = cat; };
  console.assert(Object.values(SET).flat().every(n => I[n]), 'menu scene: missing icon');
})();
