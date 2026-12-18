import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';

if (!process.argv[2] || !process.argv[3]) {
  throw new Error('Usage: node scripts/render-header.mjs <portfolio-root> <ttf-directory> (see assets/projects/README.md)');
}
const site = resolve(process.argv[2]);
const { create } = await import(pathToFileURL(join(site,'node_modules/fontkitten/dist/index.js')));
const publicDir = join(site,'public');
const faces = ['archivo','mono'].map(name => create(readFileSync(join(process.argv[3], name + '.ttf'))));

// Convert only the lettering used on the cover into outlines so GitHub needs no external fonts.
function type(label, x, y, size, weight, spacing, color, face = 0) {
  const font = faces[face].getVariation({wght: weight});
  const scale = size / font.unitsPerEm;
  let cursor = 0;
  const glyphs = Array.from(label, char => {
    if (char === ' ' && label.startsWith('Ay')) cursor += 65;
    if (char === 'y' && label.startsWith('Ay')) cursor += 36;
    const glyph = font.glyphForCodePoint(char.codePointAt(0));
    const start = Math.round(cursor);
    cursor += glyph.advanceWidth + spacing / scale;
    return char === ' ' ? '' : `<path transform="translate(${start})" d="${glyph.path.toSVG()}"/>`;
  });
  return `<g fill="${color}" transform="translate(${x},${y}) scale(${scale},${-scale})">${glyphs.join('')}</g>`;
}

const dataFile = join(publicDir, 'vendor/site/sidera/halo-l2.json');
const { members } = JSON.parse(readFileSync(dataFile, 'utf8'));

function project(points, azimuth, elevation, tilt) {
  const a = azimuth * Math.PI / 180, b = elevation * Math.PI / 180, t = tilt * Math.PI / 180;
  const xy = [];
  for (let i = 0; i < points.length; i += 3) {
    const [x, y, z] = points.slice(i, i + 3);
    const u = y * Math.cos(a) - x * Math.sin(a);
    const v = (x * Math.cos(a) + y * Math.sin(a)) * Math.sin(b) - z * Math.cos(b);
    xy.push([u * Math.cos(t) - v * Math.sin(t), u * Math.sin(t) + v * Math.cos(t)]);
  }
  return xy;
}
function fit(paths, cx, cy, width, height) {
  const all = paths.flat(), xs = all.map(p => p[0]), ys = all.map(p => p[1]);
  const left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...ys), bottom = Math.max(...ys);
  const scale = Math.min(width / (right - left), height / (bottom - top));
  return paths.map(path => path.map(([x,y]) => [
    +(cx + (x - (left + right) / 2) * scale).toFixed(1),
    +(cy + (y - (top + bottom) / 2) * scale).toFixed(1)
  ]));
}

const paths = fit(members.map(m => project(m.points, 30, 40, -54)), 974, 160, 406, 260);
const tracks = new Map([[1, '#f3b96b'], [6, '#94ceff'], [12, '#fff4de']]);
const lines = [], markers = [], stillMarkers = [], styles = [];
for (const [i, points] of paths.entries()) {
  const color = tracks.get(i);
  const ink = color ?? (i < 5 ? '#e4ae60' : '#84b5e4');
  lines.push(`<path d="M${points.join(' ')}Z" stroke="${ink}" opacity="${color ? 1 : 0.46}" stroke-width="${color ? 2.1 : 1.25}"/>`);
  if (!color) continue;

  // One second per simulated day. Time samples retain the change in speed near perilune.
  const keys = points.map(([x,y], k) =>
    `${+(100 * k / (points.length - 1)).toFixed(3)}%{transform:translate(${x}px,${y}px)}`
  );
  styles.push(`@keyframes orbit${i}{${keys.join('')}}`);
  const phase = (i * 0.31) % 1;
  const start = points[Math.round(phase * (points.length - 1))];
  styles.push(`.body${i}{transform:translate(${start[0]}px,${start[1]}px);animation:orbit${i} ${members[i].periodDays}s linear infinite}`);
  const dot = (lag, content) => `<g class="body${i}" style="animation-delay:${(lag - phase * members[i].periodDays).toFixed(3)}s">${content}</g>`;
  markers.push(`<g fill="${color}">`);
  for (let k = 16; k > 0; k--) {
    markers.push(dot(k * 0.022, `<circle class="trail" r="${(3.8 - k * 0.14).toFixed(2)}" opacity="${(0.8 - k * 0.046).toFixed(2)}"/>`));
  }
  const head = '<circle r="14" opacity=".12"/><circle r="8" opacity=".25"/><circle r="5.5"/><circle r="2.8" fill="#fff"/>';
  markers.push(dot(0, head), '</g>');
  stillMarkers.push(`<g fill="${color}" transform="translate(${start})">${head}</g>`);
}

const render = (animated) => `<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="640" viewBox="0 0 1200 320" role="img" aria-labelledby="title desc">
  <title id="title">Ayberk Demirkanat · Scientific computing and simulation</title>
  <desc id="desc">Astronautical Engineering at Istanbul Technical University. Three markers follow Sidera's computed L2 halo orbits.</desc>
${animated ? `  <style>
    ${styles.join('\n    ')}
    @media (prefers-reduced-motion:reduce){g{animation:none!important}.trail{display:none}}
  </style>` : ''}
  <style>
    @media (max-width:520px) {
      #field-name { transform:translate(49px,80px) scale(1.6) }
      #name { transform:translate(47px,183px) scale(1.035) }
      #university { transform:translate(49px,259px) scale(1.36) }
    }
  </style>
  <defs>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 0H0V40" fill="none" stroke="#a6c4ed" stroke-opacity=".085"/>
      <circle r="1.7" fill="#96accc" opacity=".33"/>
    </pattern>
    <linearGradient id="fade"><stop offset=".43" stop-color="white" stop-opacity="0"/><stop offset=".8" stop-color="white"/></linearGradient>
    <mask id="field"><rect width="1200" height="320" fill="url(#fade)"/></mask>
  </defs>
  <rect width="1200" height="320" rx="16" fill="#0b111b"/>
  <rect width="1200" height="320" rx="16" fill="url(#grid)" mask="url(#field)"/>
  <g fill="none" stroke-linejoin="round">
    ${lines.join('\n    ')}
  </g>
  ${(animated ? markers : stillMarkers).join('\n  ')}
  <g id="field-name" transform="translate(58,92)">${type('ASTRONAUTICAL ENGINEERING',0,0,20,560,2.3,'#edbc7e',1)}</g>
  <g id="name" transform="translate(56,187)">${type('Ayberk Demirkanat',0,0,80,600,-3.3,'#f4f6fb')}</g>
  <g id="university" transform="translate(58,244)">${type('Istanbul Technical University',0,0,31,410,-0.65,'#bccad9')}</g>
</svg>
`;
writeFileSync('assets/astro-readme-header.svg', render(true));
writeFileSync('assets/projects/header-still.svg', render(false));
