// 全画面・全状態の点検：  node tools/check-screens.cjs   （パソコンの性能に合わせて4〜8つに分け、同時に動かす）
const path = require('path'), fs = require('fs'), vm = require('vm'), { pathToFileURL } = require('url');
const root = path.join(__dirname, '..'), base = pathToFileURL(root).href + '/', c = {}; c.window = c; vm.runInNewContext(fs.readFileSync(root + '/js/screens.js', 'utf8'), c);
const W = [1280, 1366, 1440, 1920, 375];
const N = Math.max(4, Math.min(8, Math.floor(require('os').cpus().length / 2))), part = process.argv[2] === undefined ? -1 : +process.argv[2], file = i => root + '/tools/.screens-' + i + '.json';
if (part < 0) {
  // Chromeの応答が途切れて止まった分担だけ、全部が終わってから1つずつやり直す（画面の不具合は、やり直さずにNGとして出る）
  const run = i => new Promise(r => require('child_process').spawn(process.execPath, [__filename, i], { stdio: 'inherit' }).on('exit', r));
  Promise.all([...Array(N).keys()].map(run)).then(async codes => { for (let i = 0; i < N; i++) if (codes[i]) { console.log(`分担${i}をやり直す`); codes[i] = await run(i); } return codes; }).then(codes => {
    if (codes.some(Boolean)) { console.error('途中で止まった'); process.exit(1); }
    const all = [...Array(N).keys()].flatMap(i => JSON.parse(fs.readFileSync(file(i)))); all.sort((a, b) => a.n - b.n); [...Array(N).keys()].forEach(i => fs.unlinkSync(file(i)));
    const res = { out: all.map(x => x.row), cta: all.flatMap(x => x.cta) }, ok = res.out.filter(x => x[4] === 'OK').length; fs.writeFileSync(root + '/tools/.screens.json', JSON.stringify(res));
    console.log(`${res.out.length}状態 OK ${ok} / 操作 ${res.cta.length}件`); process.exit(ok === res.out.length ? 0 : 1);
  });
} else (async () => {
  let n = -1; const b = await require('./chrome.cjs').open(), out = [];
  for (const s of c.SCREENS.flatMap(g => g[1])) for (const [state, q] of s[7]) {
    if (++n % N !== part) continue;
    b.errors.length = 0; const ng = [], tag = `${s[0]} ${state}`;
    await b.size(1440); await b.go(base + s[1] + '.html' + encodeURI(q));
    const r = await b.ev(`(()=>{const vis=e=>e.checkVisibility?e.checkVisibility():true;const A=[...document.querySelectorAll('#app a')],B=[...document.querySelectorAll('#app button')];
      const file=location.pathname.split('/').pop().replace('.html','');
      return {file,h1:document.querySelectorAll('#app h1').length,title:document.title,
      badA:A.filter(a=>!a.hasAttribute('aria-disabled')).map(a=>a.getAttribute('href')).filter(h=>{if(!h||h==='#')return 1;if(h[0]==='#')return !document.getElementById(decodeURIComponent(h.slice(1)));const m=/^([a-z-]+)\\.html(\\?[^#]*)?(#.*)?$/.exec(h);return !m||!SCREEN_FILES.includes(m[1])||/undefined|null|NaN/.test(h)}),
      badB:B.filter(x=>!x.disabled&&x.type!=='submit'&&!HANDLERS.ACT[x.dataset.action]).map(x=>x.outerHTML.slice(0,120)),
      badS:[...document.querySelectorAll('#app form')].filter(f=>!HANDLERS.SUB[f.dataset.submit]&&f.dataset.submit!=='search').length,
      badC:[...document.querySelectorAll('#app [data-change]')].filter(f=>!HANDLERS.CHG[f.dataset.change]).length,
      ids:(()=>{const m={};document.querySelectorAll('#app [id]').forEach(e=>m[e.id]=(m[e.id]||0)+1);return Object.keys(m).filter(k=>m[k]>1)})(),
      noname:[...A,...B].filter(e=>vis(e)&&!(e.textContent.trim()||e.getAttribute('aria-label'))).length,
      noLabel:[...document.querySelectorAll('#app input:not([type=hidden]),#app select,#app textarea')].filter(e=>!(e.labels&&e.labels.length)&&!e.getAttribute('aria-label')).length,
      hs:[...document.querySelectorAll('main h1,main h2,main h3')].filter(vis).map(h=>+h.tagName[1]),
      text:/undefined|NaN|\\[object/.test(document.querySelector('#app').innerText),
      cta:[...document.querySelectorAll('main a[href],main button')].filter(e=>vis(e)).map(e=>[(e.textContent.trim()||e.getAttribute('aria-label')).replace(/\\s+/g,' ').slice(0,40),e.tagName==='A'?e.getAttribute('href'):e.type==='submit'?'送信:'+e.form.dataset.submit:e.disabled?'押せない':'操作:'+e.dataset.action])}})()`);
    if (r.file !== s[1]) ng.push('別の画面が開いた:' + r.file);
    if (r.h1 !== 1) ng.push('h1が' + r.h1 + '個');
    if (r.badA.length) ng.push('リンク:' + r.badA.slice(0, 4)); if (r.badB.length) ng.push('反応しないボタン:' + r.badB.slice(0, 2)); if (r.badS) ng.push('フォーム'); if (r.badC) ng.push('変更の操作');
    if (r.ids.length) ng.push('IDの重複:' + r.ids.slice(0, 3)); if (r.noname) ng.push('名前のない操作:' + r.noname); if (r.noLabel) ng.push('ラベルのない入力:' + r.noLabel); if (r.text) ng.push('値の抜け');
    r.hs.forEach((h, i) => { if (i && h > r.hs[i - 1] + 1) ng.push('見出しの飛び'); });
    for (const w of W) { await b.size(w); await b.sleep(40); const o = await b.ev(`(()=>{const w=document.documentElement.clientWidth,d=document.documentElement.scrollWidth-w;if(d<=0)return '';const clip=e=>{for(let p=e.parentElement;p;p=p.parentElement){if(getComputedStyle(p).overflowX!=='visible')return 1}return 0};const e=[...document.querySelectorAll('body *')].filter(x=>x.getBoundingClientRect().right>w+1&&!clip(x)).pop();return d+'px '+(e?e.tagName+'.'+e.className:'')})()`); if (o) ng.push(`${w}pxで横はみ出し ${o}`); }
    await b.size(1440); const u1 = await b.ev('location.href'), t1 = await b.ev(`document.querySelector('main').innerText.length`); await b.reload();
    if (await b.ev('location.href') !== u1 || Math.abs(await b.ev(`document.querySelector('main').innerText.length`) - t1) > 40) ng.push('再読込で表示が変わる');
    if (b.errors.length) ng.push('エラー:' + b.errors.slice(0, 2)); out.push({ n, row: [s[0], s[2], state, s[1] + '.html' + q, ng.length ? 'NG' : 'OK', ng.join(' / ')], cta: r.cta.map(x => [s[0], state, ...x]) });
    if (ng.length) console.log('NG', tag, ng.join(' / '));
  }
  await b.close(); fs.writeFileSync(file(part), JSON.stringify(out));
})().catch(e => { console.error(e); require('./chrome.cjs').killAll(); process.exit(1); });
