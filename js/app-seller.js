/* ===== 販売者の操作 =====
   app.js の受け口（HANDLERS）に、販売者だけの操作を足す。 */
(function () {
  const { ACT, CHG, SUB } = HANDLERS, { run, valid, toast, flash, go, rerender, RULE, $, $$ } = APP, { url, esc } = UI, S = SEL;
  const sel = Store.sel, n = S.num, F = () => ED.cur;

  // 数字の範囲
  const between = (a, b) => v => n(v) >= a && n(v) <= b, whole = f => v => Number.isInteger(n(v)) && f(v);
  Object.assign(RULE, {
    's-price': [whole(between(100, 500000)), '100円〜50万円の範囲で、数字で入れてください'], 's-times': [whole(between(2, 24)), '2〜24の数字で入れてください'],
    's-first': [v => whole(between(1, 500000))(v) && n(v) <= n(F().price), '毎月の価格より安い金額を、数字で入れてください'],
    's-rate': [between(0, 50), '紹介報酬は50%までにしてください'], 's-tier': [between(0, 10), '0〜10の数字で入れてください'],
    's-special': [v => { const i = S.item($('#f-item').value); return n(v) > n(i.rate) && n(v) <= 100 - S.FEE * 100 - (n(i.tier) || 2); }, '通常の率より高く、上限までの数字で入れてください'],
    's-wd': [whole(v => n(v) >= 1 && n(v) <= 18800), '残高の範囲の金額を、数字で入れてください'], 's-inv': [/^T\d{13}$/, 'Tと13桁の数字で入力してください'],
    's-url': [/^https?:\/\/\S+\.\S+/, 'https:// から始まるURLを入れてください'], 's-yt': [/^https:\/\/(www\.youtube\.com|youtu\.be)\/\S+/, 'YouTubeのURL（https://www.youtube.com/ など）を入れてください']
  });
  const lost = () => { toast('保存できませんでした。もう一度お試しください'); };
  const redo = (keep, t) => { rerender(keep); if (t) toast(t); };
  const own = (k, id, v) => sel({ [k]: Object.assign({}, sel()[k], { [id]: v }) });

  /* 商品の登録 */
  function store() { ED.collect(); const id = S.save(F()); F().id = id; return id; }
  const stepUrl = (k, id) => url('s-edit-' + k, { id });
  ACT['s-save'] = b => run(b, () => { const id = store(); history.replaceState(null, '', stepUrl(ED.step, id)); redo('[data-action=s-save]', '下書きを保存しました'); });
  ACT['s-step'] = b => { ED.collect(); const e = F(), touched = e.id || Object.keys(S.blank).some(k => JSON.stringify(e[k]) !== JSON.stringify(S.blank[k])); const id = touched ? store() : ''; go(stepUrl(b.dataset.k, id)); };
  ACT['s-preview'] = () => { ED.collect(); sel({ tmp: F(), tmpStep: ED.step }); const w = window.open(url('s-preview', { id: F().id, tmp: '1' }), 'shelfy-preview'); if (w) w.focus(); else toast('別ウィンドウを開けませんでした。ブラウザの設定を確かめてください'); };
  ACT['s-preview-close'] = b => { let o = null; try { o = window.opener && !window.opener.closed ? window.opener : null; } catch (e) {} if (o) { o.focus(); window.close(); } else go(b.dataset.to); };
  SUB['s-next'] = (f, b) => { ED.collect(); if (!valid(f)) return; run(b, () => {
    const id = store(); if (ED.step !== 'check') { const k = ['basic', 'price', 'deliver', 'page', 'check']; go(stepUrl(k[k.indexOf(ED.step) + 1], id)); return; }
    if (!ED.ready(F())) { lost(); return; } S.submit(id); flash('審査に出しました。結果はメールでお知らせします'); location.replace(url('s-review')); }); };
  const pics = ['desk', 'report', 'laptop', 'web', 'hand'];
  ACT['s-thumb'] = () => { ED.collect(); F().thumb = pics[(pics.indexOf(F().thumb) + 1) % pics.length]; redo('#f-thumb', '画像を選びました（モックのため、見本の画像が入ります）'); };
  ACT['s-thumb-del'] = () => { ED.collect(); F().thumb = ''; redo('#f-thumb'); };
  ACT['s-file'] = () => { ED.collect(); if (F().files.length >= 20) { toast('ファイルは20点までです'); return; } const f = ['追加の資料' + (F().files.length + 1) + '.pdf', '6MB', 'up']; F().files.push(f); redo('#f-files'); setTimeout(() => { f.length = 2; ED.collect(); redo('', 'ファイルを登録しました（モックのため、見本のファイルが入ります）'); }, 1200); };
  ACT['s-file-del'] = b => { ED.collect(); F().files.splice(+b.dataset.i, 1); redo('#f-files', 'ファイルを外しました'); };
  ACT['s-file-mv'] = b => { ED.collect(); const l = F().files, i = +b.dataset.i, j = i + +b.dataset.d; [l[i], l[j]] = [l[j], l[i]]; const at = `[data-action=s-file-mv][data-i="${j}"]`; redo(`${at}[data-d="${b.dataset.d}"]:not(:disabled),${at}:not(:disabled)`); };
  ACT['s-up-add'] = () => { ED.collect(); const l = F().ups, a = l[l.length - 1] || ['0', '0']; l.push([String(n(a[0]) + 10 || 10), String(n(a[1]) + 5 || 5)]); redo(`[name=un${l.length - 1}]`); };
  ACT['s-up-del'] = b => { ED.collect(); F().ups.splice(+b.dataset.i, 1); redo('[data-action=s-up-add]'); };

  /* 本文の編集。カーソルの場所を覚えて、そこへ入れる */
  let range = null; const ed = () => $('#f-body');
  document.addEventListener('selectionchange', () => { const s = getSelection(); if (ed() && s.rangeCount && ed().contains(s.anchorNode)) range = s.getRangeAt(0).cloneRange(); });
  const focusEd = () => { ed().focus(); const s = getSelection(); if (range && ed().contains(range.startContainer)) { s.removeAllRanges(); s.addRange(range); } else { s.selectAllChildren(ed()); s.collapseToEnd(); } };
  const after = () => { ED.collect(); ED.side(); const e = $('#f-body-e'); if (F().body) e.textContent = ''; };
  // 図は、カーソルのある段落のすぐ後ろに置く
  function putFig(h) { focusEd(); let e = getSelection().anchorNode; while (e && e.parentNode !== ed()) e = e.parentNode; const t = document.createElement('template'); t.innerHTML = ED.fig(h, true) + '<p><br></p>'; if (e && e.parentNode === ed()) e.after(t.content); else ed().append(t.content); after(); }
  ACT['s-rich'] = b => { const k = b.dataset.k, cmd = (c, v) => { focusEd(); document.execCommand(c, false, v); after(); };
    if (k === 'h3') { focusEd(); const h = document.queryCommandValue('formatBlock').toLowerCase() === 'h3'; cmd('formatBlock', h ? 'p' : 'h3'); } else if (k === 'bold') cmd('bold'); else if (k === 'list') cmd('insertUnorderedList'); else if (k === 'link') { $('#f-txt').value = range ? range.toString() : ''; $('#d-link').showModal(); } else if (k === 'video') $('#d-video').showModal(); else { putFig('<figure data-img="report" data-size="l" data-alt="教材の画面"></figure>'); toast('画像を入れました（モックのため、見本の画像が入ります）'); } };
  SUB['s-rich-link'] = f => { if (!valid(f)) return; f.closest('dialog').close(); focusEd(); document.execCommand('insertHTML', false, `<a href="${esc(f.href.value.trim())}">${esc(f.txt.value.trim())}</a>`); f.reset(); after(); };
  SUB['s-rich-video'] = f => { if (!valid(f)) return; f.closest('dialog').close(); putFig(`<figure data-video="${esc(f.yt.value.trim())}"></figure>`); f.reset(); };
  document.addEventListener('paste', e => { if (ed() && ed().contains(e.target)) { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); } });
  let figEl = null;
  function openFig(e) { figEl = e; const img = e.dataset.img, i = img ? `${SUI.choice('fs', '大きさ', [['l', '大'], ['m', '中'], ['s', '小']], e.dataset.size)}${UI.field({ name: 'alt', label: '説明文', value: e.dataset.alt, hint: '画像が見えない人に読み上げられます' })}` : `<p>${esc(e.dataset.video)}</p>`; $('#figform').innerHTML = `<form data-submit="s-fig" novalidate>${i}<p class="s-ops">${UI.act('↑ 上へ', 's-fig-mv', { d: -1 })}${UI.act('↓ 下へ', 's-fig-mv', { d: 1 })}${UI.act('削除する', 's-fig-del')}</p><div class="c-btns">${UI.btn({ label: '決定', submit: true })}</div></form>`; $('#d-fig').showModal(); }
  document.addEventListener('click', e => { const f = e.target.closest('#f-body figure'); if (f) openFig(f); });
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('#f-body figure')) { e.preventDefault(); openFig(e.target); } });
  SUB['s-fig'] = f => { if (figEl.dataset.img) { const t = document.createElement('template'); t.innerHTML = ED.fig(`<figure data-img="${figEl.dataset.img}" data-size="${f.fs.value}" data-alt="${esc(f.alt.value.trim())}"></figure>`, true); figEl.replaceWith(t.content); } $('#d-fig').close(); after(); };
  ACT['s-fig-mv'] = b => { const t = +b.dataset.d < 0 ? figEl.previousElementSibling : figEl.nextElementSibling; if (t) +b.dataset.d < 0 ? t.before(figEl) : t.after(figEl); after(); toast('場所を動かしました'); };
  ACT['s-fig-del'] = () => { figEl.remove(); $('#d-fig').close(); after(); toast('削除しました'); };

  /* 商品の一覧 */
  const openFor = (d, a, b) => { const e = $(d); e.dataset.id = b.dataset.id; $(a).textContent = S.nameOf(S.item(b.dataset.id)); e.showModal(); };
  ACT['s-stop-open'] = b => openFor('#d-stop', '[data-stop-name]', b);
  SUB['s-stop'] = (f, b) => run(b, () => { const id = $('#d-stop').dataset.id; S.patch(id, { status: f.how.value }); redo('h1', f.how.value === 'hide' ? '非公開にしました' : '販売を止めました'); });
  ACT['s-resume'] = b => run(b, () => { S.patch(b.dataset.id, { status: 'on' }); redo('h1', '販売を再開しました'); });
  ACT['s-del-open'] = b => openFor('#d-del', '[data-del-name]', b);
  ACT['s-del'] = b => run(b, () => { S.patch($('#d-del').dataset.id, { gone: true }); redo('h1', '下書きを削除しました'); });

  /* 注文・入金・売上 */
  ACT['s-ext'] = b => run(b, () => { own('ext', b.dataset.id, { day: b.dataset.day, n: +b.dataset.n }); redo('[data-testid=ext-open]', `受取期限を${b.dataset.day}まで延ばしました`); });
  ACT['s-ask'] = b => run(b, () => { own('asked', b.dataset.id, 1); redo('h1', 'Shelfyに入金の確認を依頼しました'); });
  SUB['s-filter'] = f => { const c = {}; new FormData(f).forEach((v, k) => { c[k] = String(v).trim(); }); go(url(f.dataset.page, c)); };
  CHG['s-year'] = el => { const p = UI.q(); p.set('y', el.value); history.replaceState(null, '', 's-sales.html?' + p); rerender('[data-change=s-year]'); };

  /* 登録と設定 */
  ACT['s-pick'] = b => { b.dataset.on = '1'; b.classList.add('is-on'); $('small', b).textContent = '✓ 選びました（モックのため、見本が入ります）'; const e = document.getElementById(b.id + '-e'); if (e) APP.setErr(b, ''); };
  SUB['s-law'] = (f, b) => { if (valid(f)) run(b, () => { const first = !S.lawDone(); sel(first ? { law: 1 } : { lawChk: 1 }); if (first) { flash('特商法の表記を登録しました'); go(url('s-home')); } else { redo('h1'); scrollTo(0, 0); toast('変更を受け付けました'); } }); };
  SUB['s-identity'] = (f, b) => { if (valid(f)) run(b, () => { sel({ idn: 1 }); if (S.fresh()) { flash('書類と口座を受け付けました'); go(url('s-home')); } else { redo('h1'); scrollTo(0, 0); toast('書類と口座を受け付けました'); } }); };
  SUB['s-transfer'] = (f, b) => { if (valid(f)) run(b, () => { sel({ trans: 1 }); redo('h1'); scrollTo(0, 0); }); };
  ACT['s-disc'] = b => run(b, () => { own('disc', 'd1', b.dataset.how); redo('h1', b.dataset.how === 'self' ? '開示しました' : 'Shelfyに任せました'); });

  /* 集客 */
  SUB['s-wd'] = (f, b) => { if (valid(f)) run(b, () => { sel({ wd: n(f.amount.value) }); redo('h1', '払い戻しを申請しました'); }); };
  ACT['s-wd-cancel'] = b => run(b, () => { sel({ wd: 0 }); redo('h1', '申請を取り下げました'); });
  ACT['s-gift-open'] = b => { const x = S.gifts().find(g => g.id === b.dataset.id), d = $('#d-gift'), f = $('form', d); f.reset(); d.dataset.id = x ? x.id : ''; $('h2', d).textContent = x ? '特典を直す' : '特典を付ける'; if (x) { f.gp.value = x.p; f.gt.value = x.t; f.gb.value = x.b; } d.showModal(); };
  SUB['s-gift'] = (f, b) => { if (!valid(f)) return; const id = $('#d-gift').dataset.id, l = S.gifts().slice(), x = { id: id || 'g' + Date.now(), t: f.gt.value.trim(), p: f.gp.value, b: f.gb.value.trim(), n: S.fresh() ? 0 : 412 };
    if (l.filter(g => g.p === x.p && g.id !== id).length >= 5) { APP.setErr(f.gp, '1つの商品に付けられる特典は5件までです'); return; } run(b, () => { sel({ gifts: id ? l.map(g => g.id === id ? x : g) : [x].concat(l) }); redo('h1', '特典を保存しました'); }); };
  ACT['s-gift-del'] = b => run(b, () => { const l = S.gifts(), i = l.findIndex(g => g.id === b.dataset.id); sel({ gifts: l.filter((g, j) => j !== i) }); redo('h1', `「${l[i].t}」を消しました`); });
  SUB['s-note'] = (f, b) => { if (!valid(f)) return; run(b, () => { const at = f.nd.value; sel({ notes: [[at ? at.slice(5, 10).replace('-', '/') : '12/17', f.nt.value.trim(), f.nto.selectedOptions[0].textContent, '—', at ? '予約' : '配信済み']].concat(sel().notes || []) }); redo('h1', at ? 'お知らせを予約しました' : 'お知らせを配信しました'); }); };

  /* アフィリエイター */
  CHG['s-who'] = el => { S.patch(el.dataset.id, el.value === 'none' ? { aff: false } : { aff: true, who: el.value }); redo(`[data-change=s-who][data-id="${el.dataset.id}"]`, '紹介できる人を変えました'); };
  CHG['s-special-item'] = el => go(url('s-special', { id: el.form.dataset.id, item: el.value }));
  SUB['s-special'] = (f, b) => { if (valid(f)) run(b, () => { own('spec', f.dataset.id + '-' + f.item.value, { rate: String(n(f.sp.value)), end: f.end.value, memo: f.memo.value.trim() }); flash('特別報酬を設定しました'); go(url('s-affiliate', { id: f.dataset.id })); }); };
  ACT['s-special-del'] = b => run(b, () => { own('spec', b.dataset.id + '-' + b.dataset.item, null); flash('特別報酬を取り消しました'); go(url('s-affiliate', { id: b.dataset.id })); });
  SUB['s-reward'] = (f, b) => { ED.collect(); if (valid(f)) run(b, () => { const c = F(); S.patch(c.id, { rate: String(n(c.rate)), tier: c.tier, ups: c.ups, aff: c.who !== 'none', who: c.who === 'none' ? 'all' : c.who }); flash('紹介報酬を保存しました'); go(url('s-affiliates')); }); };
  ACT['s-mat-del'] = b => run(b, () => { sel({ mats: (sel().mats || ['バナーA（青）', 'バナーB（正方形）']).filter(m => m !== b.dataset.m) }); redo('h1', '素材を削除しました'); });

  /* メッセージ */
  SUB['s-reply'] = (f, b) => { if (valid(f)) run(b, () => { const at = $('#f-att').dataset.on ? '添付ファイル.pdf' : ''; if (!f.dataset.id) { flash('購入者にメッセージを送りました'); go(url('s-order', { id: f.dataset.order })); return; } const l = (sel().reply || {})[f.dataset.id] || []; own('reply', f.dataset.id, l.concat([['me', '12/17 18:00', f.body.value.trim().slice(0, 2000), at, Date.now()]])); redo('h1', '返事を送りました'); }); };
  ACT['s-mail-save'] = b => { const f = b.closest('form'); sel({ mail: { subj: f.subj.value, body: f.body.value } }); toast('下書きを保存しました'); };
  SUB['s-mail'] = (f, b) => { if (valid(f)) run(b, () => { const to = f.to.value, who = to === 'all' ? '紹介している人全員' : to === 'one' ? f.tone.selectedOptions[0].textContent : f.titem.selectedOptions[0].textContent.replace(/（.*/, '') + 'を紹介している人'; sel({ mail: null, sent: [['12/17', f.subj.value.trim(), who, '0人', f.body.value.trim().slice(0, 2000), 't' + Date.now(), S.affs().filter(a => to === 'all' || (to === 'one' ? a.id === f.tone.value : a.by.some(x => x.p === f.titem.value))).map(a => a.id)]].concat(sel().sent || []) }); flash('メッセージを送りました'); go(url('s-messages', { kind: 'sent' })); }); };
})();
