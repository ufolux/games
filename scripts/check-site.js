const fs = require('fs'), path = require('path'), root = path.join(__dirname, '../_site');
let bad = 0, n = 0;
for (const dir of fs.readdirSync(root, { recursive: true }).filter(f => path.basename(f) === 'index.html').map(f => path.dirname(f))) {
  const page = path.join(root, dir, 'index.html');
  if (!fs.existsSync(page)) continue;
  for (const [, url] of fs.readFileSync(page, 'utf8').matchAll(/<(?:script|link|img|a)\b[^>]*?(?:src|href)="([^"]+)"/g)) {
    if (/^(https?:|#|data:|\/)/.test(url)) continue; // an address that starts with / belongs to skyfly.xyz itself
    n++;
    const file = path.join(root, dir, url.endsWith('/') ? url + 'index.html' : url);
    if (!fs.existsSync(file)) { bad++; console.error(`${dir}/index.html: missing ${url}`); }
  }
}
console.log(`${n} local links checked, ${bad} missing`);
process.exit(bad ? 1 : 0);
