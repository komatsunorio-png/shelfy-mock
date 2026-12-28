/* ===== アフィリエイターの操作 =====
   app.js の受け口（HANDLERS）に、アフィリエイターだけの操作を足す。 */
(function () {
  const { ACT, SUB } = HANDLERS, { run, valid, toast, flash, go, rerender, RULE, $ } = APP, { url } = UI, af = Store.af;
  const own = (k, id, v) => af({ [k]: Object.assign({}, af()[k], { [id]: v }) });
  const redo = t => { rerender('h1'); if (t) toast(t); };

  // コピー。ブラウザの機能が使えないときは、古い方法で写す
  function old(t, near) { const e = document.createElement('textarea'); e.value = t; e.style.cssText = 'position:fixed;opacity:0'; (near.closest('dialog') || document.body).append(e); e.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (x) {} e.remove(); near.focus(); return ok; }
  const say = (b, ok) => { toast(ok ? 'コピーしました' : 'コピーできませんでした。リンクを選んでコピーしてください'); const s = $('span', b); if (ok && s) { const t = b.dataset.t = b.dataset.t || s.textContent; s.textContent = '✓ コピーしました'; setTimeout(() => { s.textContent = t; }, 2000); } };
  const text = b => b.dataset.u || document.getElementById(b.dataset.for).value;
  ACT['a-copy'] = b => { const t = text(b); if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(() => say(b, true), () => say(b, old(t, b))); else say(b, old(t, b)); };
  ACT['a-share'] = b => { const t = text(b); if (navigator.share) navigator.share({ url: t }).catch(() => {}); else ACT['a-copy'](b); };

  ACT['a-make'] = b => run(b, () => { const id = b.dataset.id; if (!AFL.has(id)) af({ made: (af().made || []).concat(id) }); flash('紹介リンクを作りました'); go(url('a-link', { id })); });
  SUB['a-gift'] = (f, b) => { if (valid(f)) run(b, () => { const id = f.dataset.id, how = f.how.value; own('gift', id, { t: f.gt.value.trim().slice(0, 100), b: f.gb.value.trim().slice(0, 500), how, x: how === 'text' ? f.gx.value.trim().slice(0, 500) : '' }); flash(AFL.glink(id) ? '特典を保存しました' : '特典を登録しました。次に、特典付きリンクを作ってください'); go(url('a-link', { id }, 'gift')); }); };
  ACT['a-gift-link'] = b => run(b, () => { own('glink', b.dataset.id, 1); redo('特典付きリンクを作りました'); });
  ACT['a-gift-del'] = b => run(b, () => { own('gift', b.dataset.id, null); own('glink', b.dataset.id, 0); flash('特典を消しました'); go(url('a-link', { id: b.dataset.id })); });

  /* 登録情報。名前や口座は保存せず、登録したことだけを覚える */
  SUB['a-info'] = (f, b) => { if (valid(f)) run(b, () => { af({ kind: f.kind.value, info: 1 }); flash('アフィリエイターの情報を保存しました'); go(url('a-profile')); }); };
  SUB['a-bank'] = (f, b) => { if (valid(f)) run(b, () => { const first = !af().bank; af({ bank: 1 }); if (first) { flash('振込先を登録しました'); go(url(AFL.fresh() ? 'a-home' : 'a-payments')); } else { flash('振込先を変更しました'); go(url('a-profile', {}, 'bank')); } }); };
  ACT['a-bank-same'] = b => run(b, () => { af({ bank: 1 }); redo('販売者と同じ振込先を登録しました'); });
  SUB['a-identity'] = (f, b) => { if (valid(f)) run(b, () => { const m = f.birth && SUI.isMinor(f.birth.value); const corp = SUI.isCorp() && !!f.cname; if (f.birth || corp) Store.bm({ minor: m ? 'need' : '' }); af(Object.assign({ idn: 1 }, corp ? { kind: 'c' } : {})); if (m) { flash('書類を受け付けました。続けて、保護者の同意書を出してください'); go(url('a-consent')); return; } rerender('h1'); scrollTo(0, 0); toast('書類を受け付けました'); }); };
  SUB['a-ask'] = (f, b) => { if (valid(f)) run(b, () => { const p = DATA.product(f.item.value), at = Date.now(); af({ asked: [{ id: 'k' + at, s: p.seller, t: f.subj.value.trim().slice(0, 60), p: p.id, l: [['you', '12/17 18:00', f.body.value.trim().slice(0, 2000), $('#f-att').dataset.on ? '添付ファイル.pdf' : '', at]] }].concat(af().asked || []) }); flash('販売者にメッセージを送りました'); go(url('a-messages', { kind: 'sent' })); }); };
  // 日付の欄は、どこを押してもカレンダーが開く
  document.addEventListener('click', e => { if (e.target.matches && e.target.matches('input[type=date]') && e.target.showPicker) try { e.target.showPicker(); } catch (x) {} });
  SUB['a-mails'] = (f, b) => run(b, () => { af({ mails: { sale: f.sale.checked, offer: f.offer.checked, msg: f.msg.checked } }); flash('メールの受け取りを保存しました'); go(url('a-profile', {}, 'mails')); });
  SUB['a-transfer'] = (f, b) => { if (valid(f)) run(b, () => { af({ trans: 1 }); redo(); scrollTo(0, 0); }); };
  SUB['a-reply'] = (f, b) => { if (valid(f)) run(b, () => { const id = f.dataset.id; own('reply', id, ((af().reply || {})[id] || []).concat([['me', '12/17 18:00', f.body.value.trim().slice(0, 2000), $('#f-att').dataset.on ? '添付ファイル.pdf' : '', Date.now()]])); redo('返事を送りました'); }); };
})();
