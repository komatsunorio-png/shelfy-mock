/* ===== 購入者の操作（メッセージ・レビュー・通知）=====
   app.js の受け口（HANDLERS）に足す。 */
(function () {
  const { ACT, SUB } = HANDLERS, { run, valid, toast, flash, go, rerender, $ } = APP, { url, q } = UI, bm = Store.bm;
  const file = () => ($('#f-att') || { dataset: {} }).dataset.on ? '添付ファイル.pdf' : '', NOW = '12/17 18:00';
  const own = (k, id, v) => bm({ [k]: Object.assign({}, bm()[k], { [id]: v }) });

  /* 注文の確認画面での変更 */
  const { CHG } = HANDLERS, order = p => Store.set({ checkout: Object.assign({}, Store.get().checkout, p) });
  ACT['order-remove'] = el => { const id = el.dataset.id, s = Store.get(); Store.set({ cart: s.cart.filter(x => x !== id) }); order({ items: s.checkout.items.filter(x => x !== id) }); rerender(); toast(`「${DATA.product(id).name}」を注文から削除しました`); $('#main').focus({ preventScroll: true }); };
  // 月額や分割の商品を削除して空になったあとは、ふつうの注文として足す
  ACT['order-add'] = el => run(el, () => { const c = Store.get().checkout, id = el.dataset.id; if (c.items.includes(id)) return; order({ items: c.items.concat(id), src: c.src === 'sub' ? 'now' : c.src }); rerender(); $('#main').focus({ preventScroll: true }); toast(`「${DATA.product(id).name}」を注文に追加しました`); });
  ACT['switch-user'] = () => { order({ agree: false }); Store.set({ user: null }); flash('ログアウトしました。購入に使うアカウントでログインしてください。選んだ商品は残っています'); go(url('auth')); };
  ACT['guest-go'] = el => run(el, () => { order({ guest: true, agree: false }); go(url('payment')); });
  /* カード：画面の見本を登録するだけで、入力欄の中身は読まない */
  const picked = f => { const v = f.payway.value; return v === 'new' ? Store.addCard() : v; };
  CHG.payway = el => { const n = $('[data-newcard]', el.form); if (n) n.hidden = el.value !== 'new'; };
  CHG['card-pick'] = el => order({ card: el.value });
  SUB['pay-change'] = (f, b) => { if (valid(f)) run(b, () => { const nw = f.payway.value === 'new', v = picked(f); order(v === 'b' ? { method: 'b' } : { method: 'card', card: v }); rerender('[data-for=d-pay]'); toast(nw && !Store.isGuest() ? '新しいカードを登録して、支払い方法を変えました' : '支払い方法を変えました'); }); };
  SUB['card-add'] = (f, b) => { if (valid(f)) run(b, () => { const id = Store.addCard(); if (Store.get().checkout) order({ method: 'card', card: id }); flash(Store.isGuest() ? 'カードを受け付けました' : 'カードを登録しました'); location.replace(f.dataset.next); }); };
  ACT.restock = el => { if (!Store.get().user) { HANDLERS.ACT['login-open'](el); return; } const l = Store.bm().restock || [], id = el.dataset.id, on = l.includes(id); Store.bm({ restock: on ? l.filter(x => x !== id) : l.concat(id) }); rerender('[data-action=restock]'); toast(on ? '再販売のお知らせを取りやめました' : '販売が再開したら、お知らせします'); };
  SUB.card = (f, b) => { if (valid(f)) run(b, () => { const id = picked(f), p = f.dataset.for, sub = Store.get().sub, ng = /failed|paused/.test(sub[p]);
    if (ng && Store.get().fail === 'card') { Store.set({ fail: '' }); rerender('h1'); $('#alert').innerHTML = `<div class="l-wrap l-wrap--c">${UI.alert('error', 'このカードではお支払いできませんでした', '別のカードを選ぶか、カード会社にお問い合わせください。')}</div>`; scrollTo(0, 0); return; }
    Store.set({ subCard: Object.assign({}, Store.get().subCard, { [p]: id }), sub: ng ? Object.assign({}, sub, { [p]: 'active' }) : sub }); flash(ng ? '12月分をお支払いしました。これからも、このカードでお支払いします' : '毎月のお支払いに使うカードを変えました'); go(url('subscriptions')); }); };
  ACT['card-remove'] = el => { const c = Store.cardOf(el.dataset.id); Store.set({ cards: Store.get().cards.filter(x => x.id !== c.id) }); rerender('h1'); toast(`${c.l} を削除しました`); };

  // 販売者への質問。ログインしている人は、マイページの「メッセージ」に残す
  SUB['ask-seller'] = (f, b) => { if (valid(f)) run(b, () => {
    if (Store.get().user) { const p = DATA.product(f.dataset.id), at = Date.now(); bm({ asked: [{ id: 'q' + at, s: p.seller, t: f.type.selectedOptions[0].textContent + 'について', p: p.id, pre: f.type.value === 'before', l: [['you', NOW, f.body.value.trim().slice(0, 2000), file(), at]] }].concat(bm().asked || []) }); }
    const p = q(); p.set('done', '1'); p.delete('moved'); location.replace('contact.html?' + p); }); };
  // アフィリエイターからShelfyへの問い合わせ。送った内容だけを履歴に残す（メールアドレスは保存しない）
  SUB['ask-shelfy'] = (f, b) => { if (valid(f)) run(b, () => { const at = Date.now(); Store.af({ help: [{ id: 'h' + at, t: f.type.selectedOptions[0].textContent, l: [['you', '12/17 18:00', f.body.value.trim().slice(0, 2000), file(), at]] }].concat(Store.af().help || []) }); const p = q(); p.set('done', '1'); p.delete('moved'); location.replace('contact.html?' + p); }); };
  SUB['b-reply'] = (f, b) => { if (valid(f)) run(b, () => { const id = f.dataset.id; own('reply', id, ((bm().reply || {})[id] || []).concat([['you', NOW, f.body.value.trim().slice(0, 2000), file(), Date.now()]])); rerender('h1'); toast('返事を送りました'); }); };
  SUB.review = (f, b) => { if (valid(f)) run(b, () => { own('rev', f.dataset.id, { r: +f.rate.value, t: f.rt.value.trim().slice(0, 40), b: f.rb.value.trim().slice(0, 1000), w: f.who.value }); location.replace(url('review-write', { id: f.dataset.id, done: '1' })); }); };
  SUB['password-new'] = (f, b) => { if (valid(f)) run(b, () => { flash('パスワードを変えました。新しいパスワードでログインしてください'); go(url('login')); }); };
})();
