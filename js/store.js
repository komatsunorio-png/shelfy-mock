/* ===== 状態 =====
   ログイン・カート・注文などの見本の状態を、このブラウザの中だけに持つ。
   入力された名前・メール・パスワード・カード番号は保存しない。 */
window.Store = (function () {
  const KEY = 'shelfy-mock-1';
  const first = () => ({
    user: null,                 // null=未ログイン / 'member'=購入済みの会員 / 'new'=登録したばかり
    registered: false,          // このモックで会員登録をしたか（次のログインも同じ人として扱う）
    pending: false,             // 会員登録メールの確認待ち
    cart: [],
    checkout: null,             // { src:'cart'|'now'|'sub', items:[], method:'card'|'b', card:'c1', agree:false }
    cards: [{ id: 'c1', l: 'VISA ****1234' }],   // 登録済みのカード（見本の名前だけ。入力された番号は持たない）
    subCard: { p07: 'c1' },     // 継続課金・分割払いで使っているカード
    orders: [],                 // このモックで確定した注文
    gOrders: [],                // 会員登録せずに（ゲストで）確定した注文。key は受け取りリンクの合言葉
    fav: ['p01', 'p05', 'p07', 'p03', 'p02', 'p15'],
    follow: ['s01', 's07', 's11'],
    sub: { p07: 'active', p21: 'ended' },
    lesson: {},                 // 受け取り画面の「続きから」
    receipt: {},                // 注文ごとの宛名と発行回数
    seller: false,              // このモックで販売をはじめたか（会員は、はじめから販売者）
    sel: {}, selNew: {},        // 販売者の操作の記録（会員／はじめたばかりの人）
    aff: false,                 // このモックでアフィリエイトをはじめたか（会員は、はじめからアフィリエイター）
    af: {}, afNew: {},          // アフィリエイターの操作の記録（会員／はじめたばかりの人）
    bm: {}, bmNew: {},          // 購入者のメッセージとレビューの記録（会員／登録したばかりの人）
    fail: ''                    // '' / 'net'=通信失敗 / 'login'=ログイン失敗 / 'card'=カードが使えない
  });
  let mem = null;
  function get() {
    if (mem) return mem;
    try { mem = Object.assign(first(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { mem = first(); }
    return mem;
  }
  function set(patch) {
    Object.assign(get(), patch);
    try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* 保存できない環境ではこのページの間だけ有効 */ }
    return mem;
  }
  function reset() { mem = first(); try { localStorage.removeItem(KEY); } catch (e) {} return mem; }
  // 別ウィンドウや「戻る」で復元されたページでも最新の状態を使う
  window.addEventListener('storage', e => { if (e.key === KEY) mem = null; });

  // 販売者：操作の記録は人ごとに分ける
  const isSeller = () => get().user === 'member' || (get().user === 'new' && get().seller);
  const selKey = () => (get().user === 'new' ? 'selNew' : 'sel');
  const sel = patch => { if (patch) set({ [selKey()]: Object.assign({}, get()[selKey()], patch) }); return get()[selKey()]; };
  // アフィリエイター：同じ考え方
  const isAff = () => get().user === 'member' || (get().user === 'new' && get().aff);
  const afKey = () => (get().user === 'new' ? 'afNew' : 'af');
  const af = patch => { if (patch) set({ [afKey()]: Object.assign({}, get()[afKey()], patch) }); return get()[afKey()]; };
  // 購入者：同じ考え方
  const bmKey = () => (get().user === 'new' ? 'bmNew' : 'bm');
  const bm = patch => { if (patch) set({ [bmKey()]: Object.assign({}, get()[bmKey()], patch) }); return get()[bmKey()]; };
  // 購入者の画面に反映する販売の状態：'' = 販売中 / 'stop' = 販売停止 / 'hide' = 非公開
  function saleState(id) { const x = (get().sel.items || {})[id], s = x && x.status ? x.status : id === 'p16' ? 'stop' : ''; return s === 'stop' || s === 'hide' ? s : ''; }

  // 数量限定と販売期間。売れた数には、入金待ちの注文も入れる
  const bought = id => get().orders.concat(get().gOrders).filter(o => o.items.includes(id)).length;
  function limit(id) {
    const x = Object.assign({}, DATA.limits[id], (get().sel.items || {})[id]), at = (x.finAt || '').replace(/-/g, '/'), total = x.lim ? +x.qty || 0 : 0, sold = (x.sold || 0) + bought(id) - (x.sold0 || 0), left = Math.max(0, total - sold);
    return { total, sold, left, out: total > 0 && !left, few: left > 0 && (left <= 3 || left <= total * .1), end: x.fin === 'end' ? at : '', ended: x.fin === 'end' && !!at && at < DATA.TODAY, raise: x.fin === 'raise' && at > DATA.TODAY ? { at, price: +x.finP } : null };
  }
  // いま買えない理由（買えるときは空）
  function blocked(id) { const s = saleState(id), l = limit(id); return s === 'stop' ? '販売を止めています' : s ? '販売していません' : l.ended ? '販売を終了しました' : l.out ? '売り切れました' : ''; }

  // 利用者の切り替え。登録したばかりの人は、お気に入りも契約もない状態から始まる
  function become(user) {
    const s = get(), f = first();
    if (user === 'new' && !s.registered) set({ fav: [], follow: [], sub: {}, orders: [], cards: [], subCard: {} });
    if (user === 'member' && !s.fav.length && !s.follow.length) set({ fav: f.fav, follow: f.follow, sub: Object.assign({}, f.sub, s.sub) });
    if (user === 'member' && !s.cards.length) set({ cards: f.cards, subCard: f.subCard });
    // ゲストで買った注文は、同じメールアドレスで登録・ログインしたとみなして引き継ぐ
    const g = get().gOrders, c = get().checkout;
    if (g.length) set({ orders: g.map(o => Object.assign({}, o, { guest: 1 })).concat(get().orders), gOrders: [] });
    if (c && c.guest) set({ checkout: Object.assign({}, c, { guest: false, card: '' }) });
    set({ user, pending: false, registered: user === 'new' });
  }

  // 毎月のお支払いができなかったとき（failed）と、そのまま止まったとき（paused）は、12月分の注文を「お支払い失敗」にする
  const unpaid = o => o.id === 'SH-20261201-000041' && /failed|paused|dropped/.test(get().sub.p07) ? Object.assign({}, o, { status: 'fail' }) : o;
  const allOrders = () => (get().user === 'member' ? get().orders.concat(DATA.orders.map(unpaid)) : get().orders);
  const findOrder = id => allOrders().find(o => o.id === id) || null;

  // 購入した商品（注文から作る。返金済みは出さない）
  function library() {
    const seen = {}, out = [];
    allOrders().forEach(o => o.items.forEach(id => {
      if (seen[id] || o.status === 'refund' || o.status === 'fail') return;
      seen[id] = 1; out.push({ id, order: o });
    }));
    return out;
  }

  // カード：見本を1枚ずつ登録する。決済会社の側に番号があり、こちらには下4桁の表示だけがある想定
  const SAMPLE = ['VISA ****1234', 'Mastercard ****5678', 'JCB ****9012', 'VISA ****3456', 'American Express ****7890'];
  // ゲストのカードは登録せず、手続き中の注文だけに持つ
  const isGuest = () => !get().user && !!(get().checkout || {}).guest, gNext = () => SAMPLE[(get().checkout || {}).gcard === SAMPLE[0] ? 1 : 0];
  const findGuest = key => (get().user ? null : key ? get().gOrders.find(o => o.key === key) : get().gOrders[0]) || null;
  const nextCard = () => isGuest() ? gNext() : SAMPLE.find(l => !get().cards.some(c => c.l === l)) || '';
  function addCard() { if (isGuest()) { set({ checkout: Object.assign({}, get().checkout, { gcard: gNext() }) }); return 'g'; } const l = nextCard(); if (!l) return ''; const id = 'c' + (SAMPLE.indexOf(l) + 1); set({ cards: get().cards.concat({ id, l }) }); return id; }
  const cardOf = id => get().cards.find(c => c.id === id) || null;
  const payCard = () => isGuest() ? (get().checkout.gcard ? { id: 'g', l: get().checkout.gcard } : null) : cardOf((get().checkout || {}).card) || get().cards[0] || null;      // 今の注文で使うカード
  const myCards = () => isGuest() ? [payCard()].filter(Boolean) : get().cards;
  const cardInUse = id => { const s = get(); return Object.keys(s.subCard).some(p => s.subCard[p] === id && (/active|failed|paused/.test(s.sub[p]) || allOrders().some(o => o.times && o.items.includes(p)))); };

  function placeOrder() {
    const c = get().checkout;
    const n = 123 + get().orders.length + get().gOrders.length;
    const o = {
      id: 'SH-20261217-' + String(n).padStart(6, '0'), date: DATA.TODAY, items: c.items.slice(),
      total: c.items.reduce((a, id) => a + DATA.product(id).price, 0),
      status: c.method === 'card' ? 'paid' : 'wait', method: c.method === 'card' ? 'クレジットカード' : '支払い方法B', limit: '12/24'      // 注文の日から7日（OPEN-44）
    };
    if (isGuest()) {
      o.key = Array.from(crypto.getRandomValues(new Uint8Array(9)), x => x.toString(36).padStart(2, '0')).join('');
      set({ gOrders: [o].concat(get().gOrders), checkout: null, cart: get().cart.filter(id => !c.items.includes(id)) }); return o;
    }
    const n1 = DATA.product(c.items[0]).times; if (n1) o.times = n1;   // 分割払い
    const sub = Object.assign({}, get().sub);
    const subCard = Object.assign({}, get().subCard), pc = payCard();
    c.items.forEach(id => { const p = DATA.product(id); if (p.billing === 'month') sub[id] = 'active'; if (pc && (p.billing === 'month' || p.times)) subCard[id] = pc.id; });
    set({ orders: [o].concat(get().orders), sub, subCard, checkout: null, cart: get().cart.filter(id => !c.items.includes(id)) });
    return o;
  }

  // 画面一覧から直接開くときの下準備（?as= と ?seed=）
  function prepare(as, seed) {
    if (as) set({ gOrders: [] });
    if (as === 'guest') set({ user: null, pending: false, registered: false });
    if (as === 'member' || as === 'new') become(as);
    if (as === 'new') set({ seller: false, aff: false, bmNew: {} });
    if (as === 'newseller') { become('new'); set({ seller: true, selNew: {}, bmNew: {} }); }
    if (as === 'newaff') { become('new'); set({ aff: true, afNew: {}, selNew: {}, bmNew: {} }); }
    if (seed === 'shop') set({ sel: {}, bm: { asked: get().bm.asked || [] } });      // 販売者に送った質問は、画面一覧から販売者の画面を開き直しても残す
    if (seed === 'aff') set({ sel: {}, af: {}, bm: {} });
    if (seed === 'zero') set({ orders: [], gOrders: [], cart: [], checkout: null });
    if (/^g(checkout|card|done|wait)$/.test(seed)) {        // ゲスト購入
      set({ user: null, gOrders: [], cart: ['p01', 'p02'], checkout: { src: 'cart', items: ['p01', 'p02'], method: seed === 'gwait' ? 'b' : 'card', agree: seed !== 'gcheckout', guest: true, gcard: seed === 'gcheckout' ? '' : SAMPLE[0], ginfo: seed !== 'gcheckout' } });
      if (seed === 'gdone' || seed === 'gwait') placeOrder();
    }
    if (/^minor/.test(seed)) bm({ minor: { minor: 'need', minorsent: 'sent', minorback: 'back', minorok: 'ok' }[seed] });   // 18歳未満
    if (/^minor/.test(seed)) (as === 'newaff' ? af : sel)({ idn: 1 });
    if (seed === 'idn') (as === 'newaff' ? af : sel)({ idn: 1 });      // 本人確認の書類を出したあと
    if (seed === 'cartout') set({ cart: ['p01', 'p30'], checkout: null });
    if (seed === 'cart') set({ cart: ['p01', 'p02'], checkout: null });
    if (seed === 'checkout') set({ cart: ['p01', 'p02'], checkout: { src: 'cart', items: ['p01', 'p02'], method: 'card', agree: false } });
    if (seed === 'noitem') set({ cart: [], checkout: { src: 'cart', items: [], method: 'card', agree: true } });
    if (seed === 'sub') set({ checkout: { src: 'sub', items: ['p07'], method: 'card', agree: false } });
    if (seed === 'split') set({ checkout: { src: 'now', items: ['p32'], method: 'card', agree: false } });
    if (seed === 'paying') { set({ orders: [], checkout: { src: 'now', items: ['p32'], method: 'card', agree: true } }); placeOrder(); }
    if (seed === 'done' || seed === 'wait') {
      set({ orders: [], checkout: { src: 'cart', items: ['p01', 'p02'], method: seed === 'wait' ? 'b' : 'card', agree: true } });
      placeOrder();
    }
    if (/^(active|stopping|failed|paused)$/.test(seed)) set({ sub: { p07: seed, p21: 'ended' } });
  }
  return { get, set, reset, allOrders, findOrder, library, placeOrder, nextCard, addCard, cardOf, payCard, myCards, isGuest, findGuest, cardInUse, prepare, become, isSeller, sel, isAff, af, bm, saleState, limit, blocked, bought };
})();
