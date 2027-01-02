// Builds the pages search engines and link previews read:
//   index.html, zh/index.html              the home page, one card for each folder in games/, newest first
//   <game>/index.html, <game>/zh/          the same game at an English and a Chinese address
//   sitemap.xml
// A game's own index.html keeps working by itself; its <title> and description are replaced here from info.json.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), site = path.join(root, '_site');
const SITE = 'https://skyfly.xyz/games/';
// Visitor counts, shared by every site on skyfly.xyz. The file and its rules live in ufolux/ufolux.github.io
const STATS = '<script src="/assets/stats.js" async></script>';
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fail = m => { console.error(m); process.exit(1); };
const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');

const games = fs.readdirSync(path.join(root, 'games'), { withFileTypes: true }).filter(d => d.isDirectory()).map(({ name: slug }) => {
  const dir = path.join(root, 'games', slug);
  if (!/^[a-z0-9-]+$/.test(slug) || slug === 'covers' || slug === 'zh') fail(`games/${slug}: use another folder name, in lowercase letters, digits and hyphens`);
  for (const f of ['game/index.html', 'info.json', 'cover.webp']) if (!fs.existsSync(path.join(dir, f))) fail(`games/${slug}: ${f} is missing`);
  const g = JSON.parse(fs.readFileSync(path.join(dir, 'info.json'), 'utf8'));
  if (!Number.isInteger(g.order) || !g.name?.zh || !g.name?.en || !g.about?.zh || !g.about?.en || !/^#[0-9a-f]{6}$/i.test(g.color)) fail(`games/${slug}/info.json: needs order, name, about and color`);
  if (!readme.includes(`(games/${slug})`)) fail(`games/${slug}: add a row to the table in README.md`);
  return { slug, ...g };
}).sort((a, b) => b.order - a.order);

// ---- One address per language. The address without zh/ is English for search engines; people still get their own language there.
const url = (slug, l) => SITE + (slug ? slug + '/' : '') + (l === 'zh' ? 'zh/' : '');
const seo = ({ slug, l, title, about, image, wide }) => `<title>${esc(title)}</title>
<meta name="description" content="${esc(about)}">
<link rel="canonical" href="${url(slug, l)}">
<link rel="alternate" hreflang="en" href="${url(slug, 'en')}">
<link rel="alternate" hreflang="zh-Hans" href="${url(slug, 'zh')}">
<link rel="alternate" hreflang="x-default" href="${url(slug, 'en')}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="SkyFly">
<meta property="og:locale" content="${l === 'zh' ? 'zh_CN' : 'en_US'}">
<meta property="og:url" content="${url(slug, l)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(about)}">
<meta property="og:image" content="${SITE}${image}">
<meta name="twitter:card" content="${wide ? 'summary_large_image' : 'summary'}">
${STATS}`;

// ---- Home page
const n = games.length;
const HOME = {
  en: { title: `${n} free browser games: small puzzle and arcade games`, about: `${n} small games that open and play on a phone or computer: sorting, logic, drawing, merging and physics puzzles. Free, no download, no account.` },
  zh: { title: `小游戏合集：${n} 款免费在线益智小游戏`, about: `${n} 款打开就能玩的网页小游戏，手机和电脑都行：颜色整理、数字推理、一笔画、合成和物理解谜。免费，不用下载，也不用注册。` },
};
const both = (zh, en, l) => l === 'zh' ? zh : `<span lang="zh-CN">${zh}</span><span lang="en">${en}</span>`;
const card = ({ slug, name, about, color }, i, l) => {
  const same = name.zh === name.en, small = same ? '' : `<small>${both(esc(name.en), esc(name.zh), l)}</small>`;
  const title = same ? esc(name.zh) : both(esc(name.zh), esc(name.en), l) + small;
  return `<a class="card" href="${slug}/${l === 'zh' ? 'zh/' : ''}" style="--c:${color}">
<div class="pic"><img src="covers/${slug}.webp" width="480" height="480" alt=""${i > 5 ? ' loading="lazy"' : ''}></div>
<h2>${title}</h2>
<p${l === 'zh' ? '' : ' lang="zh-CN"'}>${esc(about.zh)}</p>${l === 'zh' ? '' : `<p lang="en">${esc(about.en)}</p>`}
</a>`;
};
const home = fs.readFileSync(path.join(root, 'home/index.html'), 'utf8');
for (const mark of ['<!--seo-->', '<!--games-->']) if (!home.includes(mark)) fail(`home/index.html: the ${mark} mark is gone`);
const write = (f, s) => { fs.mkdirSync(path.dirname(path.join(site, f)), { recursive: true }); fs.writeFileSync(path.join(site, f), s); };
// Addresses in a page that sits one folder deeper
const deeper = html => html.replace(/(<(?:script|link|img|a|source)\b[^>]*?\s(?:src|href)=")(?!https?:|data:|#|\/)([^"]*)/g, (_, a, u) => a + (u === '../' ? '../../zh/' : '../' + u));
const homeIn = l => home.replace('<!--seo-->', () => seo({ slug: '', l, ...HOME[l], image: 'share.jpg', wide: true }))
  .replace('<!--games-->', () => games.map((g, i) => card(g, i, l)).join('\n')).replaceAll('<!--count-->', String(n)).replaceAll('<!--title-zh-->', () => HOME.zh.title).replaceAll('<!--title-en-->', () => HOME.en.title);
fs.mkdirSync(path.join(site, 'covers'), { recursive: true });
for (const g of games) fs.copyFileSync(path.join(root, 'games', g.slug, 'cover.webp'), path.join(site, 'covers', g.slug + '.webp'));
write('index.html', homeIn('en'));
write('zh/index.html', deeper(homeIn('zh').replace('<html lang="en" data-l="en">', '<html lang="zh-CN" data-l="zh" data-fixed>').replace(/<(span|p) lang="en">.*?<\/\1>/g, '')));

// ---- Games
for (const g of games) {
  const file = path.join(site, g.slug, 'index.html'), src = fs.readFileSync(file, 'utf8');
  const t = l => `${g.name[l]}${l === 'zh' ? '：' : ': '}${g.kind?.[l] ?? (l === 'zh' ? '网页小游戏' : 'browser game')}${l === 'zh' ? '，免费在线玩' : ', free online'}`;
  const about = l => g.about[l] + (l === 'zh' ? '手机和电脑都能玩，免费，不用下载。' : ' Free in your browser, on a phone or computer.');
  for (const l of ['en', 'zh']) {
    // The game names its tab itself when it starts; keep the fuller title, in whichever language it is showing.
    // On the Chinese address a first-time player starts in Chinese. A language picked in the game still wins.
    const js = `<script>(()=>{${l === 'zh' ? "Object.defineProperty(navigator,'language',{get:()=>'zh-CN'});Object.defineProperty(navigator,'languages',{get:()=>['zh-CN']});" : ''}const t=${JSON.stringify({ zh: t('zh'), en: t('en') }).replace(/</g, '\\u003c')},r=document.documentElement,d=Object.getOwnPropertyDescriptor(Document.prototype,'title'),put=()=>d.set.call(document,/^en/.test(r.lang)?t.en:t.zh);Object.defineProperty(document,'title',{configurable:true,get(){return d.get.call(document)},set:put});new MutationObserver(put).observe(r,{attributes:true,attributeFilter:['lang']})})()</script>`;
    let html = src.replace(/<title>[\s\S]*?<\/title>\s*/, '').replace(/<meta name="description"[^>]*>\s*/, '');
    if (!/<meta charset=[^>]*>/i.test(html) || !/<html lang="[^"]*">/.test(html) || !/<\/body>/i.test(html)) fail(`games/${g.slug}/game/index.html: needs <html lang>, <meta charset> and </body>`);
    html = html.replace(/<html lang="[^"]*">/, `<html lang="${l === 'zh' ? 'zh-CN' : 'en'}">`)
      .replace(/<meta charset=[^>]*>/i, m => `${m}\n${seo({ slug: g.slug, l, title: t(l), about: about(l), image: `covers/${g.slug}.webp` })}\n${/rel="icon"/.test(html) ? '' : '<link rel="icon" href="../favicon.svg" type="image/svg+xml">\n'}${js}`)
      .replace(/<\/body>/i, m => `<noscript><p>${esc(t(l))}${l === 'zh' ? '。' : '. '}${esc(about(l))}</p></noscript>\n${m}`);
    write(`${g.slug}/${l === 'zh' ? 'zh/' : ''}index.html`, l === 'zh' ? deeper(html) : html);
  }
}

// ---- Sitemap. skyfly.xyz/sitemap.xml points here
const alt = slug => ['en', 'zh-Hans', 'x-default'].map(h => `<xhtml:link rel="alternate" hreflang="${h}" href="${url(slug, h === 'zh-Hans' ? 'zh' : 'en')}"/>`).join('');
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${['', ...games.map(g => g.slug)].flatMap(s => ['en', 'zh'].map(l => `<url><loc>${url(s, l)}</loc>${alt(s)}</url>`)).join('\n')}
</urlset>
`);
console.log(`home page lists ${n} games`);
