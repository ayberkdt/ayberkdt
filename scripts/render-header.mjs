// Input: Sidera's uniformly sampled Earth–Moon L2 halo family.
// https://ayberkdemirkanat.vercel.app/vendor/site/sidera/halo-l2.json
import { readFile, writeFile } from 'node:fs/promises';

const { members } = JSON.parse(await readFile(process.argv[2], 'utf8'));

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

const paths = fit(members.map(m => project(m.points, 30, 40, -54)), 965, 160, 418, 268);
const tracks = new Map([[1, '#f2b662'], [6, '#94ceff'], [12, '#fff4de']]);
const lines = [], markers = [], stillMarkers = [], styles = [];
for (const [i, points] of paths.entries()) {
  const color = tracks.get(i);
  const ink = color ?? (i < 5 ? '#e4ae60' : '#84b5e4');
  const line = points.filter((_, k) => k % 2 === 0);
  lines.push(`<path d="M${line.join(' ')}Z" stroke="${ink}" opacity="${color ? 1 : 0.46}" stroke-width="${color ? 1.9 : 1.1}"/>`);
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

const render = (animated) => `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="320" viewBox="0 0 1200 320" role="img" aria-labelledby="title desc">
  <title id="title">Ayberk Demirkanat · Scientific computing and simulation</title>
  <desc id="desc">Astronautical Engineering at Istanbul Technical University. Three markers follow Sidera's computed L2 halo orbits.</desc>
${animated ? `  <style>
    ${styles.join('\n    ')}
    @media (prefers-reduced-motion:reduce){g{animation:none!important}.trail{display:none}}
  </style>` : ''}
  <defs>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 0H0V40" fill="none" stroke="#a6c4ed" stroke-opacity=".12"/>
      <circle r="1.7" fill="#96accc" opacity=".42"/>
    </pattern>
    <linearGradient id="fade"><stop offset=".43" stop-color="white" stop-opacity="0"/><stop offset=".8" stop-color="white"/></linearGradient>
    <mask id="field"><rect width="1200" height="320" fill="url(#fade)"/></mask>
  </defs>
  <rect width="1200" height="320" rx="16" fill="#101217"/>
  <rect width="1200" height="320" rx="16" fill="url(#grid)" mask="url(#field)"/>
  <g fill="none" stroke-linejoin="round">
    ${lines.join('\n    ')}
  </g>
  ${(animated ? markers : stillMarkers).join('\n  ')}
  <g font-family="Arial, Helvetica, sans-serif">
    <path d="M60 82h36" stroke="#e4ae60" stroke-width="3"/>
    <text x="112" y="89" fill="#e4ae60" font-family="Consolas, monospace" font-size="21" letter-spacing="3">SCIENTIFIC COMPUTING</text>
    <text x="56" y="184" fill="#f5f1e8" font-size="76" font-weight="700" letter-spacing="-3">Ayberk Demirkanat</text>
    <text x="60" y="242" fill="#c3c9d3" font-size="25">Astronautical Engineering · Istanbul Technical University</text>
  </g>
</svg>
`;
await writeFile(new URL('../assets/astro-readme-header.svg', import.meta.url), render(true));
await writeFile(new URL('../assets/projects/header-still.svg', import.meta.url), render(false));
