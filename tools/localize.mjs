// Downloads every image/audio the pages still load from Wix (static/music.wixstatic.com)
// into assets/media/, then rewrites the HTML to use the local copies.
// Runs inside GitHub Actions; safe to run again (it skips files already downloaded).
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

const RE = /https:\/\/(?:static|music)\.wixstatic\.com\/[^"'\s)]+/g;
const pages = readdirSync('.').filter(f => f.endsWith('.html'));
mkdirSync('assets/media', { recursive: true });

const urls = new Set();
for (const p of pages) for (const m of readFileSync(p, 'utf8').matchAll(RE)) urls.add(m[0]);
console.log(`found ${urls.size} remote files in ${pages.length} pages`);

function localName(url) {
  const id = (url.match(/(8b2637|11062b)_[0-9a-f]{32}/) || ['file'])[0];
  const last = url.split('/').pop();
  const ext = (last.match(/\.(jpe?g|png|gif|webp|mp3|svg)$/i) || ['', 'bin'])[1].toLowerCase();
  const variant = url.includes('/v1/') ? '-' + createHash('sha1').update(url).digest('hex').slice(0, 8) : '';
  return `assets/media/${id}${variant}.${ext === 'jpeg' ? 'jpg' : ext}`;
}

const map = new Map();
let failed = 0;
for (const url of urls) {
  const out = localName(url);
  map.set(url, out);
  if (existsSync(out)) continue;
  let ok = false;
  for (let attempt = 0; attempt < 3 && !ok; attempt++) {
    try {
      // ask for real JPEG/PNG bytes rather than a browser-negotiated format
      const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'image/jpeg,image/png,image/gif,audio/mpeg,*/*' } });
      if (!res.ok) throw new Error(res.status);
      writeFileSync(out, Buffer.from(await res.arrayBuffer()));
      ok = true;
    } catch (e) {
      if (attempt === 2) { console.log('FAILED', url, e.message); failed++; map.delete(url); }
      else await new Promise(r => setTimeout(r, 1500));
    }
  }
}

for (const p of pages) {
  let s = readFileSync(p, 'utf8');
  for (const [u, l] of map) s = s.split(u).join(l);
  writeFileSync(p, s);
}
console.log(`localized ${map.size}, failed ${failed}`);
if (failed) process.exitCode = 1;
