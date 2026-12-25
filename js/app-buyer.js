/* ===== 購入者の操作（メッセージ・レビュー・通知）=====
   app.js の受け口（HANDLERS）に足す。 */
(function () {
  const { ACT, SUB } = HANDLERS, { run, valid, toast, flash, go, rerender, $ } = APP, { url, q } = UI, bm = Store.bm;
  const file = () => ($('#f-att') || { dataset: {} }).dataset.on ? '添付ファイル.pdf' : '', NOW = '12/17 18:00';
  const own = (k, id, v) => bm({ [k]: Object.assign({}, bm()[k], { [id]: v }) });

  // 販売者への質問。ログインしている人は、マイページの「メッセージ」に残す
  SUB['ask-seller'] = (f, b) => { if (valid(f)) run(b, () => {
    if (Store.get().user) { const p = DATA.product(f.dataset.id), at = Date.now(); bm({ asked: [{ id: 'q' + at, s: p.seller, t: f.type.selectedOptions[0].textContent + 'について', p: p.id, pre: f.type.value === 'before', l: [['you', NOW, f.body.value.trim().slice(0, 2000), file(), at]] }].concat(bm().asked || []) }); }
    const p = q(); p.set('done', '1'); p.delete('moved'); location.replace('contact.html?' + p); }); };
  SUB['b-reply'] = (f, b) => { if (valid(f)) run(b, () => { const id = f.dataset.id; own('reply', id, ((bm().reply || {})[id] || []).concat([['you', NOW, f.body.value.trim().slice(0, 2000), file(), Date.now()]])); rerender('h1'); toast('返事を送りました'); }); };
  SUB.review = (f, b) => { if (valid(f)) run(b, () => { own('rev', f.dataset.id, { r: +f.rate.value, t: f.rt.value.trim().slice(0, 40), b: f.rb.value.trim().slice(0, 1000), w: f.who.value }); location.replace(url('review-write', { id: f.dataset.id, done: '1' })); }); };
  SUB['password-new'] = (f, b) => { if (valid(f)) run(b, () => { flash('パスワードを変えました。新しいパスワードでログインしてください'); go(url('login')); }); };
  const role = () => (['seller', 'aff'].includes(PAGES.notices.shell) ? PAGES.notices.shell : '');
  ACT['notice-open'] = a => NOTICE.read(role(), [a.dataset.id]);                 // 開いた通知を既読にしてから移る
  ACT['notice-read'] = () => { NOTICE.read(role()); rerender('h1'); toast('すべて既読にしました'); };
})();
