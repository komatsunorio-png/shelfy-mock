// 各画面のHTML（入れ物）を js/screens.js から作る：  node tools/build-html.cjs
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), c = { window: {} }; c.window = c; vm.runInNewContext(fs.readFileSync(root + '/js/screens.js', 'utf8'), c);
const css = f => { const s = /^[sa]-/.test(f); return ['tokens', 'base', 'layout', 'components', 'pages'].concat(s ? 'seller' : [], 'check').map(f => `<link rel="stylesheet" href="css/${f}.css">`).join('\n'); };
// 販売者（s-）とアフィリエイター（a-）の画面だけ、それぞれのファイルも読む
const js = f => { const s = f.startsWith('s-'), a = f.startsWith('a-'); return ['art', 'data', 'store', 'screens', 'parts'].concat(s ? ['seller', 'pages-seller-edit', 'pages-seller', 'pages-seller-aff'] : a ? ['seller', 'aff', 'pages-aff'] : ['pages-shop', 'pages-checkout', 'pages-mypage', 'pages-info'], 'checkbar', 'app', s ? 'app-seller' : a ? ['app-seller', 'app-aff'] : []).map(f => `<script src="js/${f}.js"></script>`).join('\n'); };
const title = f => (c.SCREENS.flatMap(g => g[1]).find(s => s[1] === f) || [0, 0, '仮画面'])[2];
for (const f of c.SCREEN_FILES) fs.writeFileSync(`${root}/${f}.html`, `<!doctype html>\n<html lang="ja">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<meta name="robots" content="noindex">\n<title>${title(f)}｜Shelfy（仮称）モック</title>\n${css(f)}\n</head>\n<body data-page="${f}">\n<div id="check"></div>\n<div id="app"><noscript>このモックはJavaScriptを使います。</noscript></div>\n${js(f)}\n</body>\n</html>\n`);
console.log(c.SCREEN_FILES.length + '枚');
