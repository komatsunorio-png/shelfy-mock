// Chrome を画面なしで操作する小さな道具（検証用）
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const procs = [];
exports.killAll = () => procs.forEach(p => p.kill());
exports.open = async function () {
  const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find(fs.existsSync);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mock-')), proc = spawn(exe, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--disable-gpu', 'about:blank'], { stdio: 'ignore' }); procs.push(proc);
  let port; for (let i = 0; i < 300 && !port; i++) { await new Promise(r => setTimeout(r, 100)); try { port = fs.readFileSync(dir + '/DevToolsActivePort', 'utf8').split('\n')[0]; } catch (e) {} }
  if (!port) { proc.kill(); throw new Error('Chromeが起動しない'); }
  const t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page');
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; });
  let id = 0; const wait = {}, errors = []; let loads = [];
  ws.onmessage = m => { const d = JSON.parse(m.data);
    if (d.id && wait[d.id]) { wait[d.id](d); delete wait[d.id]; }
    if (d.method === 'Page.loadEventFired') { loads.forEach(f => f()); loads = []; }
    if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description?.slice(0, 300) || d.params.exceptionDetails.text);
    if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') errors.push(d.params.entry.text + ' ' + (d.params.entry.url || '')); };
  const send = (method, params = {}) => new Promise((r, j) => { const n = ++id; const t = setTimeout(() => { delete wait[n]; j(new Error('Chromeの返事がない：' + method + ' ' + JSON.stringify(params).slice(0, 160))); }, 20000); wait[n] = d => { clearTimeout(t); d.error ? j(new Error(method + ' ' + d.error.message)) : r(d.result); }; ws.send(JSON.stringify({ id: n, method, params })); });
  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  // 読み込みの合図だけに頼らず、画面が組み上がるまで待つ（ほかの処理と重なって遅いときのため）
  const ready = async () => { for (let i = 0; i < 200; i++) { try { if (await ev(`document.readyState==='complete'&&!!document.querySelector('main h1')`)) return; } catch (e) {} await sleep(50); } throw new Error('画面が表示されない：' + await ev('location.href')); };
  const loaded = () => Promise.race([new Promise(r => loads.push(r)), sleep(10000)]);
  const ev = async x => { const r = await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true, userGesture: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const q = s => `document.querySelector(${JSON.stringify(s)})`;
  // 本物のマウス操作。隠れていて押せないものは失敗にする
  const click = async (s, n = 1) => {
    const r = await ev(`(()=>{const e=${q(s)};if(!e)return 'なし';e.scrollIntoView({block:'center',behavior:'instant'});const b=e.getClientRects()[0];if(!b)return '見えない';const x=b.left+Math.min(b.width/2,200),y=b.top+b.height/2,t=document.elementFromPoint(x,y);return t&&(e.contains(t)||t.contains(e)||(e.labels&&[...e.labels].some(l=>l.contains(t))))?[x,y]:'隠れている:'+(t?t.className||t.tagName:'')})()`);
    if (!Array.isArray(r)) throw new Error(`${s} を押せない（${r}）`);
    for (let i = 1; i <= n; i++) for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: r[0], y: r[1], button: 'left', clickCount: i });
  };
  const until = async (x, name) => { for (let i = 0; i < 240; i++) { try { if (await ev(x)) { await sleep(80); return; } } catch (e) {} await sleep(50); } throw new Error('待っても変わらない：' + (name || x) + ' ／今：' + await ev('location.href')); };
  const at = (f, extra) => until(`location.pathname.endsWith('/${f}.html')&&document.readyState==='complete'&&!!document.querySelector('#app h1')${extra ? '&&' + extra : ''}`, f);
  const type = async (s, t) => { await ev(`${q(s)}.focus();${q(s)}.select&&${q(s)}.select()`); await send('Input.insertText', { text: t }); };
  const key = async (k, code, shift) => { for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key: k, code: k, windowsVirtualKeyCode: code, modifiers: shift ? 8 : 0, ...(k === 'Enter' && type === 'keyDown' ? { text: '\r' } : {}) }); await sleep(60); };
  return { click, until, at, type, key, send, ev, errors, sleep, loaded,
    go: async u => { const l = loaded(); /* すぐ別の画面へ移すページでは返事が失われることがあるので、読み込みの完了で待つ */ send('Page.navigate', { url: u }).catch(() => {}); await l; await ready(); await sleep(40); },
    reload: async () => { const l = loaded(); await send('Page.reload'); await l; await ready(); await sleep(40); },
    size: (w, h = 900) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 700 }),
    shot: async (f, full) => { const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: !!full, ...(full ? { clip: { ...(await send('Page.getLayoutMetrics')).cssContentSize, scale: full } } : {}) }); fs.writeFileSync(f, Buffer.from(r.data, 'base64')); },
    close: async () => { try { await send('Browser.close'); } catch (e) {} proc.kill(); } };
};
