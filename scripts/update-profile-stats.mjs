import { mkdir, rename, writeFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';

const root = new URL('../', import.meta.url);
const colors = ['#e4ae60', '#8ec7f7', '#80d1b5', '#c6adeb', '#fa907c', '#a0aabd'];
const number = (value) => new Intl.NumberFormat('en-US').format(value);
const escape = (value) => String(value).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
}[c]));

export async function githubRequest(path, { fetcher = fetch, sleep = delay } = {}) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'ayberkdt-profile-stats',
    'X-GitHub-Api-Version': '2026-03-10',
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    let response;
    try {
      response = await fetcher(`https://api.github.com${path}`, {
        headers, signal: AbortSignal.timeout(30_000),
      });
    } catch {
      if (attempt === 2) throw new Error(`GitHub request failed: ${path}`);
      await sleep(1000 * 2 ** attempt);
      continue;
    }
    if (response.ok) return response.json();
    if ((response.status === 429 || response.status >= 500) && attempt < 2) {
      await sleep(1000 * 2 ** attempt);
      continue;
    }
    throw new Error(`GitHub returned HTTP ${response.status}: ${path}. Existing cards are kept.`);
  }
}

function count(value, field) {
  if (!Number.isSafeInteger(value) || value < 0) throw new Error(`Invalid GitHub count: ${field}`);
  return value;
}

export async function collectSnapshot(username, request = githubRequest, now = new Date()) {
  if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(username)) throw new Error('Invalid GitHub username');
  const userPath = `/users/${encodeURIComponent(username)}`;
  const profile = await request(userPath);
  const repos = [];
  for (let page = 1; ; page += 1) {
    const batch = await request(`${userPath}/repos?type=owner&sort=full_name&per_page=100&page=${page}`);
    if (!Array.isArray(batch)) throw new Error('GitHub repository response is not an array');
    repos.push(...batch);
    if (batch.length < 100) break;
  }
  // Keep public-only semantics even when a token can see additional data.
  const publicRepos = repos.filter((repo) => repo.private === false
    && repo.owner?.login?.toLowerCase() === username.toLowerCase());
  const originalRepos = publicRepos.filter((repo) => !repo.fork);
  const sourceRepos = originalRepos.filter((repo) => !repo.archived
    && repo.name.toLowerCase() !== username.toLowerCase());
  const totals = new Map();
  // A failed or partial language request aborts before any generated files are written.
  for (const repo of sourceRepos) {
    const languages = await request(`/repos/${encodeURIComponent(username)}/${encodeURIComponent(repo.name)}/languages`);
    if (!languages || Array.isArray(languages) || typeof languages !== 'object') {
      throw new Error(`Invalid language response for ${repo.name}`);
    }
    for (const [language, bytes] of Object.entries(languages)) {
      count(bytes, `language bytes in ${repo.name}`);
      if (language === 'Jupyter Notebook' || bytes === 0) continue;
      totals.set(language, (totals.get(language) ?? 0) + bytes);
    }
  }
  const languages = [...totals].map(([name, bytes]) => ({ name, bytes }))
    .sort((a, b) => b.bytes - a.bytes || a.name.localeCompare(b.name));
  return {
    username,
    updated: now.toISOString().slice(0, 10),
    source: 'GitHub REST API: public owned repositories and repository language bytes',
    publicRepositories: publicRepos.length,
    stars: originalRepos.reduce((sum, repo) => sum + count(repo.stargazers_count, 'stars'), 0),
    followers: count(profile.followers, 'followers'),
    languageRepositories: sourceRepos.map((repo) => repo.name).sort(),
    languageExclusions: ['forks', 'archived repositories', 'profile repository', 'Jupyter Notebook'],
    languages,
  };
}

function card(title, description, updated, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="440" height="280" viewBox="0 0 440 280" role="img" aria-labelledby="title desc">
  <title id="title">${escape(title)}</title>
  <desc id="desc">${escape(description)}</desc>
  <rect x="0.5" y="0.5" width="439" height="279" rx="12" fill="#101217" stroke="#383b45"/>
  <path d="M24 1h42" stroke="#e4ae60" stroke-width="2"/>
  <g font-family="Segoe UI, Arial, sans-serif">
    <text x="24" y="38" font-size="19" font-weight="700" fill="#f5f1e8">${escape(title)}</text>
    ${body}
    <path d="M24 242h392" stroke="#383b45"/>
    <circle cx="28" cy="260" r="3" fill="#80d1b5"/>
    <text x="39" y="264" font-size="11" fill="#94a3b8">PUBLIC DATA · ${escape(updated)} UTC</text>
    <text x="416" y="264" text-anchor="end" font-size="11" fill="#94a3b8">@ayberkdt</text>
  </g>
</svg>
`;
}

export function renderOverview(snapshot) {
  // Icons share a 24 × 24 grid. Keep the same column centers on narrow screens.
  const metrics = [
    ['Public repositories', 'Repos', snapshot.publicRepositories,
      'M4 19V5a3 3 0 0 1 3-3h13v15H7a2.5 2.5 0 0 0 0 5h13m-2-5v5M9 6v7'],
    ['Stars', 'Stars', snapshot.stars,
      'M12 2l3.1 6.4 7 1-5 5 1.2 7-6.3-3.3-6.3 3.3 1.2-7-5-5 7-1Z'],
    ['Followers', 'Followers', snapshot.followers,
      'M13 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1M16 4a4 4 0 0 1 0 8m2 3a6 6 0 0 1 4 6'],
    ['Languages', 'Languages', snapshot.languages.length,
      'M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18'],
  ];
  const columns = metrics.map(([label, short, value, icon], index) => {
    const halfWidth = number(value).length * 10;
    return `
    <g transform="translate(${120 + index * 240} 0)">
      <path class="wide" transform="translate(${-17 - halfWidth} 30)" d="${icon}" fill="none" stroke="#eec18a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <text class="wide" x="17" y="54" font-size="36" font-weight="600">${number(value)}</text>
      <text class="wide" y="84" font-size="18" fill="#c3d3e6">${label}</text>
      <text class="compact" y="56" font-size="54" font-weight="600">${number(value)}</text>
      <text class="compact" y="96" font-size="34" fill="#c3d3e6">${short}</text>
    </g>`;
  }).join('');
  const description = metrics.map(([name, , count]) => `${name}: ${count}`).join('. ');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="114" viewBox="0 0 960 114" role="img" aria-labelledby="title desc">
  <title id="title">GitHub profile</title>
  <desc id="desc">${escape(description)}. Updated ${escape(snapshot.updated)} UTC.</desc>
  <style>
    .compact { display: none }
    @media (max-width: 620px) {
      .wide { display: none }
      .compact { display: inline }
    }
  </style>
  <rect width="960" height="114" rx="10" fill="#080f1b"/>
  <path d="M240 26v62M480 26v62M720 26v62" stroke="#28364a"/>
  <g text-anchor="middle" fill="#fafafa" font-family="Segoe UI, Arial, sans-serif">${columns}
  </g>
</svg>\n`;
}

export function renderLanguages(snapshot) {
  const total = snapshot.languages.reduce((sum, language) => sum + language.bytes, 0);
  const visible = snapshot.languages.slice(0, 5);
  if (snapshot.languages.length > 5) visible.push({
    name: 'Other', bytes: snapshot.languages.slice(5).reduce((sum, language) => sum + language.bytes, 0),
  });
  let offset = 24;
  const segments = visible.map((language, index) => {
    const width = language.bytes / total * 392;
    const segment = `<rect x="${offset.toFixed(3)}" y="64" width="${width.toFixed(3)}" height="12" fill="${colors[index]}"/>`;
    offset += width;
    return segment;
  }).join('\n    ');
  const rows = visible.map((language, index) => {
    const y = 103 + index * 21;
    const share = language.bytes / total * 100;
    const percentage = share < 0.1 ? '&lt;0.1%' : `${share.toFixed(1)}%`;
    return `<circle cx="29" cy="${y - 4}" r="4" fill="${colors[index]}"/>
    <text x="42" y="${y}" font-size="13" fill="#e2e8f0">${escape(language.name)}</text>
    <text x="416" y="${y}" text-anchor="end" font-size="13" fill="#cbd5e1">${percentage}</text>`;
  }).join('\n    ');
  const body = total ? `${segments}\n    ${rows}`
    : '<text x="24" y="120" font-size="14" fill="#cbd5e1">No public source-language data yet.</text>';
  return card('Source languages', 'Share of public source code by bytes. Forks, archives, the profile repository, and notebooks excluded.', snapshot.updated,
    `${body}\n    <text x="24" y="230" font-size="11" fill="#94a3b8">CODE BYTES · NOTEBOOKS EXCLUDED</text>`);
}

export async function updateStats({ username = 'ayberkdt', request = githubRequest, output = new URL('assets/stats/', root) } = {}) {
  const snapshot = await collectSnapshot(username, request);
  const files = {
    'overview.svg': renderOverview(snapshot),
    'languages.svg': renderLanguages(snapshot),
    'snapshot.json': `${JSON.stringify(snapshot, null, 2)}\n`,
  };
  await mkdir(output, { recursive: true });
  for (const [filename, content] of Object.entries(files)) {
    const target = new URL(filename, output);
    const temporary = new URL(`${filename}.tmp`, output);
    await writeFile(temporary, content, 'utf8');
    await rename(temporary, target);
  }
  console.log(`Updated ${snapshot.username}: ${snapshot.publicRepositories} public repos, ${snapshot.languages.length} source languages (${snapshot.updated}).`);
  return snapshot;
}

if (import.meta.main) {
  updateStats().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
