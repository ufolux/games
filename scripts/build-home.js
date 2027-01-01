// Fills home/index.html with one card for each folder in games/, newest first.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), site = path.join(root, '_site');
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fail = m => { console.error(m); process.exit(1); };
const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');

const games = fs.readdirSync(path.join(root, 'games'), { withFileTypes: true }).filter(d => d.isDirectory()).map(({ name: slug }) => {
  const dir = path.join(root, 'games', slug);
  if (!/^[a-z0-9-]+$/.test(slug) || slug === 'covers') fail(`games/${slug}: use another folder name, in lowercase letters, digits and hyphens`);
  for (const f of ['game/index.html', 'info.json', 'cover.webp']) if (!fs.existsSync(path.join(dir, f))) fail(`games/${slug}: ${f} is missing`);
  const g = JSON.parse(fs.readFileSync(path.join(dir, 'info.json'), 'utf8'));
  if (!Number.isInteger(g.order) || !g.name?.zh || !g.name?.en || !g.about?.zh || !g.about?.en || !/^#[0-9a-f]{6}$/i.test(g.color)) fail(`games/${slug}/info.json: needs order, name, about and color`);
  if (!readme.includes(`(games/${slug})`)) fail(`games/${slug}: add a row to the table in README.md`);
  return { slug, ...g };
}).sort((a, b) => b.order - a.order);

const card = ({ slug, name, about, color }) => {
  const same = name.zh === name.en;
  const title = same ? esc(name.zh) : `<span lang="zh-CN">${esc(name.zh)}</span><span lang="en">${esc(name.en)}</span><small><span lang="zh-CN">${esc(name.en)}</span><span lang="en">${esc(name.zh)}</span></small>`;
  return `<a class="card" href="${slug}/" style="--c:${color}">
<div class="pic"><img src="covers/${slug}.webp" width="480" height="480" alt=""></div>
<h2>${title}</h2>
<p lang="zh-CN">${esc(about.zh)}</p><p lang="en">${esc(about.en)}</p>
</a>`;
};
const html = fs.readFileSync(path.join(root, 'home/index.html'), 'utf8');
if (!html.includes('<!--games-->')) fail('home/index.html: the <!--games--> mark is gone');
fs.mkdirSync(path.join(site, 'covers'), { recursive: true });
for (const g of games) fs.copyFileSync(path.join(root, 'games', g.slug, 'cover.webp'), path.join(site, 'covers', g.slug + '.webp'));
fs.writeFileSync(path.join(site, 'index.html'), html.replace('<!--games-->', () => games.map(card).join('\n')).replaceAll('<!--count-->', String(games.length)));
console.log(`home page lists ${games.length} games`);
