/* ===== 起動と操作 =====
   画面を組み立て、data-action / data-change / data-submit の操作を1か所で受ける。 */
(function () {
  const { esc, q, url, safe, here, alert, header, footer } = UI;
  const name = document.body.dataset.page, page = PAGES[name], $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];

  // 1. ?as= と ?seed= で状態を整え、URLからは消す（再読込で同じ準備をくり返さない）
  const u0 = q();
  if (u0.has('as') || u0.has('seed') || u0.has('fail')) {
    Store.prepare(u0.get('as'), u0.get('seed')); if (u0.has('fail')) Store.set({ fail: ['net', 'login', 'card'].includes(u0.get('fail')) ? u0.get('fail') : '' });
    u0.delete('as'); u0.delete('seed'); u0.delete('fail');
    history.replaceState(null, '', location.pathname.split('/').pop() + (u0.toString() ? '?' + u0 : '') + location.hash);
  }
  // 役割の枠で開く画面（お問い合わせ・お知らせ・通知）
  if (UI.BYP.includes(name) && UI.byNow()) page.shell = UI.byNow();
  // 2. ログインが必要な画面（販売者の画面は、販売をはじめた人だけ）
  if (page.guard === 'seller' && Store.get().user && !Store.isSeller()) { location.replace(url('start-seller')); return; }
  if (page.guard === 'aff' && Store.get().user && !Store.isAff()) { location.replace(url('start-affiliate')); return; }
  if (page.guard === 'seller' || page.guard === 'aff') page.guard = 'login';
  if (page.guard && !Store.get().user && !(page.pass && page.pass()) && !(page.guard === 'auth' && !Store.get().checkout)) {
    location.replace(url(page.guard, { next: here() })); return;
  }

  // 商品の列の端では、その向きの矢印を押せなくする
  function ends(s) {
    const set = () => $$(`[data-action=shelf][data-for="${s.id}"]`).forEach(b => { b.disabled = +b.dataset.dir < 0 ? s.scrollLeft < 2 : s.scrollLeft + s.clientWidth > s.scrollWidth - 2; });
    s.addEventListener('scroll', set, { passive: true }); set();
  }
  addEventListener('resize', () => $$('.l-shelf').forEach(s => s.dispatchEvent(new Event('scroll'))));

  function render() {
    window.TBD.length = 0; document.title = page.title + '｜Shelfy（仮称）モック';
    const sh = page.shell || 'normal';
    const work = sh === 'seller' || sh === 'aff';   // 販売者とアフィリエイターは同じ枠
    $('#app').className = 'app app--' + (work ? 'seller' : sh);
    $('#app').innerHTML = `<a class="c-skip" href="#main">本文へ</a>${sh === 'bare' ? '' : sh === 'preview' ? page.top() : header(sh)}<main id="main" tabindex="-1" class="p-page p-page--${name}">${work ? UI.work(sh, '<div id="alert"></div>' + page.render()) : '<div id="alert"></div>' + page.render()}</main>${sh === 'bare' || sh === 'preview' ? '' : footer(sh)}<div id="toast" role="status" aria-live="polite"></div>`;
    if (page.after) page.after();
    $$('.l-shelf').forEach(ends);
    CheckBar.render(name);
  }
  render();

  // 3. 一覧から商品へ進んで戻ったとき、元の商品の位置とフォーカスに戻す
  function restore() {
    const id = decodeURIComponent(location.hash.slice(1)); if (!id) return;
    const el = document.getElementById(id); if (!el) return;
    if (id.startsWith('item-') || id.startsWith('pc-')) { el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'center', inline: 'nearest' }); }
    else el.scrollIntoView();
  }
  if ('scrollRestoration' in history && location.hash) history.scrollRestoration = 'manual';
  restore(); window.addEventListener('load', restore, { once: true });
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });   // 復元された古い表示を使わない

  function toast(t, link) {
    $('#toast').innerHTML = `<p>${esc(t)}${link ? `<a href="${link[1]}">${link[0]}</a>` : ''}</p>`;
    clearTimeout(toast.t); toast.t = setTimeout(() => { $('#toast').innerHTML = ''; }, 5000);
  }
  // 処理中は押せないようにし、「通信の失敗」のときは再試行を出す
  function run(btn, fn) {
    if (btn.getAttribute('aria-busy') === 'true') return;
    const sp = $(':scope > span:not(.c-icon)', btn), t = sp ? sp.textContent : '';
    btn.setAttribute('aria-busy', 'true'); if (sp) sp.textContent = '処理しています…';
    setTimeout(() => {
      btn.removeAttribute('aria-busy'); if (sp) sp.textContent = t;
      if (Store.get().fail === 'net') {
        alertBox(btn).innerHTML = `<div class="l-wrap l-wrap--c">${alert('error', '通信できませんでした', '入力した内容は残っています。電波の状態を確かめて、もう一度お試しください。', UI.btn({ label: 'もう一度試す', action: 'retry', size: 's', testid: 'retry' }))}</div>`;
        run.last = btn; run.fn = fn; focusAlert(); return;
      }
      clearAlert(); fn();
    }, 350);
  }
  // 窓の中の操作では、知らせも窓の中に出す（後ろの画面に出すと見えない）
  const alertBox = el => { const d = el.closest('dialog[open]'); return d ? $('[data-alert]', d) : $('#alert'); };
  const clearAlert = () => $$('#alert, [data-alert]').forEach(e => { e.innerHTML = ''; });
  function focusAlert() { const a = $('[data-alert] .c-alert') || $('#alert .c-alert') || $('main .c-alert--error'); if (a) { a.focus({ preventScroll: true }); a.scrollIntoView({ block: 'center' }); } }
  const go = h => { location.href = h; };

  // 入力の確認。エラーの項目へ案内し、ほかの入力は残す
  const RULE = { mail: [/^[^@\s]+@[^@\s]+\.[^@\s]+$/, 'メールアドレスの形で入力してください（例：example@mail.com）'], pass: [/^.{8,}$/, '8文字以上で入力してください'], order: [/^SH-\d{8}-\d{6}$/i, '注文番号の形で入力してください（例：SH-20261217-000123）'] };
  function setErr(el, m) { const e = document.getElementById(el.id + '-e'); if (e) e.textContent = m; el.toggleAttribute('aria-invalid', !!m); if (m) el.setAttribute('aria-invalid', 'true'); }
  function test(el) {
    const v = el.type === 'checkbox' ? el.checked : el.value.trim(), r = RULE[el.dataset.rule];
    if ('required' in el.dataset && !v) return el.type === 'checkbox' ? '同意のチェックを入れてください' : el.tagName === 'SELECT' ? '選んでください' : '入力してください';
    return v && r && !(typeof r[0] === 'function' ? r[0](v) : r[0].test(v)) ? r[1] : '';
  }
  function valid(form) {
    const bad = $$('input,select,textarea', form).filter(el => el.id).filter(el => { const m = test(el); setErr(el, m); return m; });
    // 入力欄ではないもの（画像やファイル）の確認は、画面ごとの check に任せる
    if (page.check && !form.closest('dialog')) page.check().forEach(([id, m]) => { const el = document.getElementById(id); if (!el) return; setErr(el, m); if (m && !bad.includes(el)) bad.push(el); });
    if (bad.length && form.closest('dialog')) { bad[0].focus(); return false; }
    if (!bad.length) { $('#alert').innerHTML = ''; return true; }
    $('#alert').innerHTML = `<div class="l-wrap l-wrap--c">${alert('error', `入力を確かめてください（${bad.length}か所）`, '', `<ul>${bad.map(el => `<li><a class="c-link" href="#${el.id}" data-action="focus" data-for="${el.id}">${esc((el.dataset.label || (el.closest('.c-field').querySelector('label') || {}).textContent).replace(/必須|任意/g, '').trim().slice(0, 24))}</a></li>`).join('')}</ul>`)}</div>`;
    bad[0].focus({ preventScroll: true }); bad[0].scrollIntoView({ block: 'center' }); return false;
  }

  // ログインの窓。終わったら、開いていた画面（または行こうとした画面）に戻る
  const loginOpen = next => { const d = $('#d-login'); if (!d) { go(url('login', { next: next || here() })); return; } $$('dialog[open]').forEach(x => x.close()); $('form', d).dataset.next = next || here(); d.showModal(); };
  const needUser = () => { if (Store.get().user) return false; loginOpen(); return true; };
  const checkout = (src, items) => { Store.set({ checkout: { src, items, method: 'card', agree: false } }); go(url(Store.get().user ? 'payment' : 'auth')); };
  const toggle = (k, id) => { const l = Store.get()[k], on = l.includes(id); Store.set({ [k]: on ? l.filter(x => x !== id) : [id].concat(l) }); return !on; };
  const rerender = (keep) => { const y = scrollY; render(); scrollTo(0, y); if (keep) { const e = $(keep); if (e) e.focus({ preventScroll: true }); } };
  const spCond = () => { const c = Object.assign(listCond(), { sub: [], fmt: [], price: [], pay: [], rate: '', p: '', upto: '' }); $$('#d-filter input:checked').forEach(i => { if (i.dataset.k === 'rate') c.rate = i.value; else c[i.dataset.k].push(i.value); }); return c; };

  const ACT = {
    open: el => document.getElementById(el.dataset.for).showModal(),
    close: el => el.closest('dialog').close(),
    'login-open': el => loginOpen(el.dataset.next),
    'notice-open': a => NOTICE.read(UI.byNow(), [a.dataset.id]),                 // 開いた通知を既読にしてから移る
    'notice-read': () => { NOTICE.read(UI.byNow()); rerender('h1'); toast('すべて既読にしました'); },
    focus: (el, e) => { e.preventDefault(); const t = document.getElementById(el.dataset.for); t.focus({ preventScroll: true }); t.scrollIntoView({ block: 'center' }); },
    toast: el => toast(el.dataset.t),
    download: el => toast(`「${el.dataset.f}」のダウンロードを始めました（モックのため、ファイルは保存されません）`),
    's-pick': el => { el.dataset.on = '1'; el.classList.add('is-on'); $('small', el).textContent = '✓ 選びました（モックのため、見本が入ります）'; if (document.getElementById(el.id + '-e')) setErr(el, ''); },
    print: () => window.print(),
    play: el => { const on = el.getAttribute('aria-pressed') !== 'true'; el.setAttribute('aria-pressed', on); el.dataset.t = el.dataset.t || el.textContent; el.textContent = on ? '⏸ 表示中（押すと止まります）' : el.dataset.t; },
    shelf: el => { const s = document.getElementById(el.dataset.for); s.scrollBy({ left: +el.dataset.dir * s.clientWidth * .8, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); },
    'cart-add': el => { const c = Store.get().cart, id = el.dataset.id; if (!c.includes(id)) Store.set({ cart: c.concat(id) }); go(url('cart')); },
    'pick-add': el => run(el, () => { Store.set({ cart: Store.get().cart.concat(el.dataset.id) }); rerender('h1'); toast('カートに追加しました'); }),
    'cart-remove': el => { const id = el.dataset.id; Store.set({ cart: Store.get().cart.filter(x => x !== id) }); rerender(); toast(`「${DATA.product(id).name}」をカートから削除しました`); $('#main').focus({ preventScroll: true }); },
    'to-checkout': el => run(el, () => checkout('cart', Store.get().cart.slice())),
    buy: el => run(el, () => checkout(DATA.product(el.dataset.id).billing === 'month' ? 'sub' : 'now', [el.dataset.id])),
    fav: el => { if (needUser()) return; const on = toggle('fav', el.dataset.id); rerender(on || name === 'product' ? '[data-action=fav]' : 'h1'); toast(on ? 'お気に入りに入れました' : 'お気に入りから外しました'); },
    follow: el => { if (needUser()) return; const on = toggle('follow', el.dataset.id); rerender('[data-action=follow]'); toast(on ? 'フォローしました' : 'フォローをやめました'); },
    logout: () => { Store.set({ user: null, checkout: null }); go('top.html'); },
    'verify-mail': () => { Store.become('new'); go(url('mail-verified')); },
    'cancel-open': el => { const d = $('#d-cancel'); d.dataset.id = el.dataset.id; const p = DATA.product(el.dataset.id); $('[data-cancel-name]').textContent = `${p.name}（月額 ¥${UI.yen(p.price)}）`; const cw = $('[data-cancel-when]'), un = /failed|paused/.test(Store.get().sub[el.dataset.id]); if (cw) cw.textContent = un ? 'すぐに止まります。お支払いができていない12月分は、請求しません。' : '2027/01/01（次回の更新日）で止まります。それまでは今までどおり受け取れます。'; d.showModal(); },
    'cancel-do': el => run(el, () => { const id = $('#d-cancel').dataset.id; Store.set({ sub: Object.assign({}, Store.get().sub, { [id]: /failed|paused/.test(Store.get().sub[id]) ? 'dropped' : 'stopping' }) }); location.replace(url('subscriptions', { done: '1' })); }),
    'filter-clear': () => { $$('#d-filter input').forEach(i => { i.checked = false; }); CHG['filter-count'](); },
    'filter-apply': () => go(url('list', spCond())),
    back: el => { let ok = false; try { ok = !!document.referrer && new URL(document.referrer).host === location.host && history.length > 1; } catch (e) {} if (ok) history.back(); else go(el.dataset.to); },
    retry: () => { Store.set({ fail: '' }); clearAlert(); CheckBar.render(name); run(run.last, run.fn); }
  };
  const CHG = {
    filter: el => { const c = listCond(), k = el.dataset.k; if (k === 'rate') c.rate = el.checked ? el.value : ''; else c[k] = el.checked ? c[k].concat(el.value) : c[k].filter(x => x !== el.value); go(listUrl(c, {}, 'pc-' + k + '-' + el.value)); },
    'filter-count': el => { if (el && el.dataset.k === 'rate' && el.checked) $$('#d-filter [data-k=rate]').forEach(i => { if (i !== el) i.checked = false; }); $('[data-testid=filter-apply] span').textContent = `${countList(spCond())}件を表示する`; },
    sort: el => go(listUrl(listCond(), { sort: el.value })),
    method: el => { const kept = $$('[name=gname],[name=gmail],[name=gmail2]').map(e => [e.name, e.value]); Store.set({ checkout: Object.assign({}, Store.get().checkout, { method: el.value }) }); rerender(`[name=method][value=${el.value}]`); kept.forEach(([n, v]) => { $(`[name=${n}]`).value = v; }); },   // ゲストの入力は、描き直しても残す
    agree: el => Store.set({ checkout: Object.assign({}, Store.get().checkout, { agree: el.checked }) }),
    'contact-type': el => { if (el.value === 'pay') go(url('contact', { type: 'pay', moved: '1' })); }
  };
  const SUB = {
    search: f => { const v = f.q.value.trim(); go(url('list', { q: v })); },
    help: f => go(url('support', { q: f.q.value.trim() })),
    login: (f, b) => { if (valid(f)) run(b, () => {
      if (Store.get().fail === 'login') { alertBox(f).innerHTML = `<div class="l-wrap l-wrap--c">${alert('error', 'メールアドレスかパスワードが違います', '5回続けて間違えると、30分ログインできなくなります')}</div>`; setErr(f.lpass, 'もう一度入力してください'); f.lpass.value = ''; focusAlert(); return; }
      Store.become(Store.get().registered ? 'new' : 'member'); go(safe(f.dataset.next) || url(Store.get().checkout ? 'payment' : 'mypage')); }); },
    register: (f, b) => { if (valid(f)) run(b, () => { Store.set({ pending: true }); go(url('mail-sent')); }); },
    'to-confirm': (f, b) => { if (valid(f)) run(b, () => { if (Store.isGuest()) Store.set({ checkout: Object.assign({}, Store.get().checkout, { ginfo: true }) }); go(Store.get().checkout.method === 'card' && !Store.payCard() ? url('card-entry', { next: 'confirm.html' }) : url('confirm')); }); },
    place: (f, b) => { if (valid(f)) run(b, () => {
      if (Store.get().fail === 'card' && Store.get().checkout.method === 'card') { Store.set({ fail: '' }); go(url('payment', { state: 'carderror' })); return; }
      if (Store.get().checkout.items.some(Store.blocked)) { rerender('h1'); scrollTo(0, 0); return; }   // 手続きの間に売り切れた
      const o = Store.placeOrder(); location.replace(url('complete', o.key ? { key: o.key } : { order: o.id })); }); },   // 「戻る」で確認画面へ戻さない
    'to-done': (f, b) => { if (valid(f)) run(b, () => { const p = q(); p.set('done', '1'); p.delete('moved'); location.replace(name + '.html?' + p); }); },
    save: (f, b) => { if (valid(f)) run(b, () => { if (f.dataset.clear) f.reset(); toast(f.dataset.msg); }); },
    receipt: f => { Store.set({ receipt: Object.assign({}, Store.get().receipt, { [f.dataset.id]: { name: f.to.value.trim().slice(0, 40) || '上様', memo: f.memo.value.trim().slice(0, 40) } }) }); rerender('h1'); },
    disclosure: (f, b) => { if (valid(f)) run(b, () => location.replace(url('disclosure-done', { id: f.dataset.id }))); },
    withdraw: (f, b) => { if (valid(f)) run(b, () => { Store.reset(); location.replace(url('withdraw-done')); }); },
    go: (f, b) => { if (valid(f)) run(b, () => go(f.dataset.to)); }
  };
  window.HANDLERS = { ACT, CHG, SUB };
  // 次の画面で知らせを出す
  const flash = t => { try { sessionStorage.setItem('shelfy-flash', t); } catch (e) {} };
  try { const t = sessionStorage.getItem('shelfy-flash'); if (t) { sessionStorage.removeItem('shelfy-flash'); toast(t); } } catch (e) {}
  SUB['be-seller'] = (f, b) => { if (valid(f)) run(b, () => { if (Store.get().user === 'new') Store.set({ seller: true, selNew: {} }); go(f.dataset.to); }); };
  SUB['be-aff'] = (f, b) => { if (valid(f)) run(b, () => { if (Store.get().user === 'new' && !Store.get().aff) Store.set({ aff: true, afNew: {} }); go(f.dataset.to); }); };
  window.APP = { run, valid, toast, flash, go, rerender, setErr, RULE, $, $$ };

  document.addEventListener('click', e => {
    const a = e.target.closest('[data-action]'); if (a && !a.disabled && a.closest('#app')) { ACT[a.dataset.action](a, e); return; }
    const m = e.target.closest('a[data-remember]');
    if (m && !e.ctrlKey && !e.metaKey && !e.shiftKey) history.replaceState(null, '', here() + '#' + m.id);
    if (e.target.tagName === 'DIALOG') e.target.close();               // 窓の外を押したら閉じる
    $$('.c-drop[open]').forEach(d => { if (!d.contains(e.target)) d.open = false; });
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') $$('.c-drop[open]').forEach(d => { d.open = false; $('summary', d).focus(); }); });
  document.addEventListener('change', e => { const c = e.target.dataset.change; if (page.input && e.target.closest('main')) page.input(e.target, e); if (c && CHG[c]) CHG[c](e.target); });
  document.addEventListener('input', e => {
    const el = e.target; if (page.input && el.closest('main')) page.input(el, e);
    if (el.matches('input,select,textarea') && el.getAttribute('aria-invalid') === 'true' && !test(el)) setErr(el, '');
    if (el.dataset.input === 'own-filter') {
      const w = el.value.trim().toLowerCase(); let n = 0;
      $$('.p-own').forEach(li => { const ok = li.dataset.name.toLowerCase().includes(w); li.hidden = !ok; n += ok; });
      $('[data-own-empty]').hidden = n > 0;
      const p = q(); if (w) p.set('q', el.value.trim()); else p.delete('q'); history.replaceState(null, '', name + '.html' + (p.toString() ? '?' + p : ''));
    }
  });
  document.addEventListener('submit', e => { const f = e.target.closest('[data-submit]'); if (!f) return; e.preventDefault(); SUB[f.dataset.submit](f, e.submitter || $('[type=submit]', f)); });
  const own = $('[data-input=own-filter]'); if (own && own.value) own.dispatchEvent(new Event('input', { bubbles: true }));
  if (q().get('state')) focusAlert();
})();
