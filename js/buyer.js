/* ===== 購入者のやりとりと、3つの役割の通知 =====
   BUY … 購入者（山田 太郎）から見たメッセージ。山田コンテンツの分は販売者の画面と同じやりとり。
   NOTICE … 通知の一覧。役割ごとに「やること」とお知らせを集める。 */
window.BUY = (function () {
  const S = SEL, NAME = '山田 太郎', member = () => Store.get().user === 'member';
  // 山田コンテンツ以外の販売者とのやりとりの見本。w は販売者から見た向き（me=販売者）
  const Y = [{ id: 'y1', s: 's07', t: '12月号のグラフについて', p: 'p07', l: [['you', '12/15 21:10', '3ページのグラフは、どの期間の数字ですか。'], ['me', '12/16 09:30', '2026年1月から11月までの数字です。次の号から、グラフの下に期間を書くようにします。']] }];
  const G = S.MSG.filter(m => m.from === 'buyer' && m.who === NAME).map(m => Object.assign({ s: 's01' }, m)), SEEN = { g1: 1 };
  function messages() {
    const direct = member() ? (Store.get().sel.direct || []).filter(m => m.who === NAME).map(m => Object.assign({ s: 's01' }, m)) : [];
    return (Store.bm().asked || []).concat(direct, member() ? Y.concat(G) : []).map(m => {
      const l = member() ? S.talk(m.id, m.l) : m.l.concat((Store.bm().reply || {})[m.id] || []), got = l.filter(e => e[0] === 'me').length, last = l[l.length - 1], seen = (Store.bm().read || {})[m.id];
      return Object.assign({}, m, { l, got, open: got > (seen == null ? SEEN[m.id] || 0 : seen), back: last[0] === 'me', day: last[1].slice(0, 5), at: last[4] || 0, seller: DATA.sellers[m.s].name });
    }).sort((a, b) => b.at - a.at || b.day.localeCompare(a.day));
  }
  return { NAME, messages, unread: () => messages().filter(m => m.open), find: id => messages().find(m => m.id === id) || null };
})();

window.NOTICE = (function () {
  const u = UI.url, FOR = { seller: '販売者向け', aff: 'アフィリエイター向け' }, st = role => (role === 'seller' ? Store.sel : role === 'aff' ? Store.af : Store.bm);
  const news = role => DATA.news.filter(n => !/向け$/.test(n.kind) || n.kind === FOR[role]);
  function buyer() {
    const w = Store.allOrders().find(o => o.status === 'wait'), un = BUY.unread(), out = [];
    if (w) out.push([`入金待ちの注文があります（お支払い期限 ${w.limit}）`, DATA.product(w.items[0]).name, '支払い方法を見る', u('pay-info', { order: w.id }), '注文']);
    const ng = Object.keys(Store.get().sub).find(k => /failed|paused/.test(Store.get().sub[k]));
    if (ng) out.push([Store.get().sub[ng] === 'paused' ? 'お支払いを確認できず、受け取りを止めています' : '毎月のお支払いができませんでした（12/24までにカードを変えてください）', DATA.product(ng).name, 'カードを変える', u('card-update', { for: ng }), 'お支払い']);
    (Store.bm().restock || []).filter(id => !Store.blocked(id)).forEach(id => out.push([`「${DATA.product(id).name}」の販売が再開しました`, '再販売のお知らせを申し込んだ商品です', '商品を見る', u('product', { id }), '商品']));
    un.forEach(m => out.push([`${m.seller}から返事が届いています`, `「${m.t}」`, '読む', u('message', { id: m.id }), 'メッセージ']));
    Store.library().filter(x => DATA.product(x.id).seller === 's01').forEach(x => SEL.notesOf(x.id).slice(0, 1).forEach(n => out.push([`お知らせ「${n[1]}」が届きました`, `山田コンテンツ　${n[0]}`, '見る', u('notice', { p: x.id }), '特典・お知らせ'])));
    return out;
  }
  // 1週間より前のお知らせは、はじめから既読にする（件数が増えすぎないように）
  // [{ id, t, b, a, href, kind, read, date }]。題名が変わったものは、新しい通知として数える
  function list(role) {
    const seen = st(role)().seen || [], esc = UI.esc;
    const todo = role === 'seller' ? SEL.todo() : role === 'aff' ? AFL.todo() : buyer().map(([t, b, ...x]) => [esc(t), esc(b), ...x]);
    return todo.map(([t, b, a, href, kind]) => ({ id: 't:' + t, t, b, a, href, kind: kind || 'やること' }))
      .concat(news(role).map(n => ({ id: n.id, t: esc(n.t), b: '', a: '読む', href: role ? u('news-detail', { id: n.id }) : u('notice', { id: n.id }), kind: n.kind, date: n.date })))
      .map(x => Object.assign(x, { read: seen.includes(x.id) || !!(x.date && SEL.days(x.date, DATA.TODAY) > 7) }));
  }
  const count = role => list(role).filter(x => !x.read).length;
  const read = (role, ids) => { const s = st(role)().seen || []; st(role)({ seen: [...new Set(s.concat(ids || list(role).map(x => x.id)))] }); };
  return { list, count, read, news };
})();
