// 把 /tmp/lv 里的关卡合成 js/levels.js
const fs = require('fs'), { L } = require('./make-levels.js'), out = []; for (let i = 0; i < L.length; i++) { const f = `/tmp/lv/${i}.json`; if (!fs.existsSync(f)) { console.log('missing', i + 1); continue; } out.push(JSON.parse(fs.readFileSync(f))); }
out.forEach(x => { delete x.tried; });
fs.writeFileSync(__dirname + '/../game/js/levels.js', '// 关卡由 tools/make-levels.js 生成：n 孔数，e 每根线的两个孔，w 两两缠绕数，lock 睡着的绳头，caps 盖住的孔，par 解法步数，sol 解法，p 绳子形状（千分之一）\n(function (G) { G.Levels = [\n' + out.map(x => JSON.stringify(x)).join(',\n') + '\n]; })(typeof window === \'undefined\' ? module.exports : window);\n'); console.log(out.length, 'levels', fs.statSync(__dirname + '/../game/js/levels.js').size);
