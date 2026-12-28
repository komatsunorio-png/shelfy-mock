/* ===== アフィリエイターのデータと計算 =====
   すべて架空の見本。画面の合計は、ここの成約とクリックから数える。
   山田コンテンツの分は販売者のデータ（SEL）をそのまま使うので、両方の画面で同じ数字になる。
   操作の記録は Store.af()（人ごと）に持ち、見本に重ねて使う。 */
window.AFL = (function () {
  const S = SEL, num = S.num, yen = UI.yen, fresh = () => Store.get().user === 'new', af = Store.af;
  const TODAY = '2026/12/17', KEY = () => fresh() ? 'nw-3c71' : 'br-8f2a';

  /* --- 紹介できる商品 --- */
  // 山田コンテンツ以外の販売者の設定：[報酬率, 紹介できる人, 成約率, この人だけの特別報酬]
  const OTHER = { p02: ['40', 'all', 1.6], p03: ['20', 'buyer', 0.7], p05: ['20', 'all', 0.9, '25'], p06: ['20', 'buyer', 0.8], p07: ['30', 'all', 2.1], p08: ['35', 'all', 1.4], p11: ['25', 'all', 0.6], p14: ['30', 'all', 1.1], p15: ['25', 'buyer', 0.8], p23: ['30', 'all', 0.5], p25: ['20', 'all', 0.4] };
  const CV = { p01: 1.2, p27: 1.8, p28: 0.5, p17: 0.9, p18: 0.3, p12: 0.7, p13: 0.8, p19: 1.0, p29: 0.6, p30: 1.3, p31: 0.7 };
  function offer(id) {                    // 商品の情報と紹介の条件。販売者が変えた設定がすぐ反映される
    const p = DATA.product(id); if (!p) return null;
    const own = p.seller === 's01', m = own ? S.shared(id) : null, x = OTHER[id]; if (own ? !m : !x) return null;
    const c = own ? { base: num(m.rate) || 0, who: m.who, open: m.status === 'on' && m.aff && !Store.limit(id).ended, stop: m.status !== 'on' || Store.limit(id).ended, out: Store.limit(id).out, ups: m.ups, tier: m.tier == null || m.tier === '' ? 2 : num(m.tier) || 0, no: m.no, cv: CV[id] || 0.5 } : { base: num(x[0]), who: x[1], open: true, stop: false, ups: [], tier: 2, no: '13' + id.slice(1) + '0', cv: x[2] };
    const sp = fresh() ? null : own ? (Store.get().sel.spec || {})['a1-' + id] : x[3] ? { rate: x[3] } : null, on = sp && (!sp.end || sp.end.replace(/-/g, '/') >= TODAY);
    const total = own && !fresh() ? good().filter(o => o.p === id).length + ((S.AFF.a1.before || {})[id] || 0) : 0;
    let up = c.base, next = null; c.ups.forEach(([n, r]) => { if (total >= num(n)) up = Math.max(up, c.base + num(r)); else if (!next) next = { n: num(n), rate: c.base + num(r), left: num(n) - total }; });
    const rate = Math.max(up, on ? num(sp.rate) : 0), month = p.billing === 'month';
    return Object.assign(c, { id, p, seller: DATA.sellers[p.seller].name, rate, special: !!on && num(sp.rate) >= up, end: on ? sp.end || '' : '', total, next: next && next.rate > rate ? next : null, month, price: p.price, per: Math.round(p.price * rate / 100), tierPay: Math.round(p.price * c.tier / 100), url: `https://shelfy.example/p/${c.no}?ref=${KEY()}` });
  }
  // 商品ごとの購入率とEPC（1クリックあたりの報酬）。集計する期間（1週間・1か月・3か月）で少し変わる
  const rateOf = (o, per) => o.cv * (1 + ((+o.id.slice(1) * 3 + { w: 5, m: 2 }[per] || 0) % 7 - 3) * ({ w: .09, m: .04 }[per] || 0)), epc = (o, per) => Math.round(o.per * rateOf(o, per) / 100);
  const bought = id => Store.library().some(x => x.id === id);
  const can = o => o.open && (o.who === 'all' || (o.who === 'buyer' && (bought(o.id) || has(o.id))) || (o.who === 'pick' && o.special));
  const WHO = { all: '誰でも', buyer: '購入した人だけ', pick: '販売者が選んだ人だけ' };
  // 「販売者が選んだ人だけ」の商品は、選ばれた人にだけ出す
  const catalog = () => DATA.products.filter(p => !p.test && p.price).map(p => offer(p.id)).filter(o => o && o.open && (o.who !== 'pick' || o.special));

  /* --- 紹介リンク。1つの商品に1本（12月のクリック）--- */
  const LINK = { p01: 1592, p05: 412, p07: 238, p02: 80, p27: 96 };
  const made = () => (fresh() ? [] : Object.keys(LINK)).concat(af().made || []);
  const has = id => made().includes(id);

  /* --- 成約 --- */
  const MON = { '2026-12': { t: '2026年12月', last: 17 }, '2026-11': { t: '2026年11月', last: 30, click: { p01: 1480, p27: 420, p05: 1050, p02: 1000 }, spec: [['p05', 5], ['p02', 6]], offer: 30, tier: 3240, pay: '2027/01/25' }, '2026-10': { t: '2026年10月', last: 31, click: { p05: 1290, p02: 980 }, spec: [['p05', 6], ['p02', 5]], offer: 0, tier: 0, pay: '2026/12/25' }, '2026-09': { t: '2026年9月', last: 30, click: { p02: 96 }, spec: [['p02', 1]], offer: 0, tier: 0, pay: '' } };
  MON['2026-12'].click = LINK;
  const row = (ym, time, p, pay, st) => ({ ym, date: ym.slice(5), time, p, price: DATA.product(p).price, pay, st });
  const payOf = p => Math.round(DATA.product(p).price * num(OTHER[p][3] || OTHER[p][0]) / 100);
  const mine = (l, st) => l.filter(o => o.aff === 'a1').map(o => row(o.ym, o.time, o.p, S.affPay(o), st));
  const sort = l => l.sort((a, b) => (b.ym + b.time).localeCompare(a.ym + a.time));
  const dec = sort(mine(S.raw(), 'open').concat([['16', '08:12', 'p05'], ['15', '21:08', 'p02'], ['11', '19:44', 'p05'], ['10', '08:12', 'p07'], ['06', '22:31', 'p07'], ['03', '12:05', 'p05']].map(([d, t, p]) => row('2026/12/' + d, t, p, payOf(p), DATA.product(p).billing === 'month' ? 'keep' : 'open')), [row('2026/12/04', '19:30', 'p02', 0, 'back')]));
  const past = k => { const m = MON[k], own = (S.MONTHS[k] ? S.monthOrders(k) : []), pool = m.spec.flatMap(([p, n]) => Array(n).fill(p)); return sort(mine(own, 'done').concat(pool.map((p, i) => row(k.replace('-', '/') + '/' + String(m.last - Math.floor(i * (m.last - 1) / pool.length)).padStart(2, '0'), String(9 + i * 5 % 13).padStart(2, '0') + ':' + String(i * 17 % 60).padStart(2, '0'), p, payOf(p), 'done')))); };
  const ALL = Object.assign({ '2026-12': dec }, Object.fromEntries(['2026-11', '2026-10', '2026-09'].map(k => [k, past(k)])));
  const month = k => fresh() ? [] : ALL[k] || [];
  const rows = (a, b) => fresh() ? [] : sort(Object.values(ALL).flat().filter(o => o.ym >= a && o.ym <= b));
  function good() { return month('2026-12').filter(o => o.st !== 'back'); }
  const isGood = o => o.st !== 'back', sum = (l, k) => l.reduce((a, o) => a + o[k || 'pay'], 0);
  const ST = { open: ['未確定', 'wait'], keep: ['継続中', 'plain'], done: ['確定', 'on'], back: ['取り消し（返金）', 'off'] };

  /* --- クリック。月の合計を日ごとに分ける（足すと必ず月の合計になる）--- */
  const days = (a, b) => { const out = [], d = new Date(a.replace(/\//g, '-') + 'T00:00:00'), e = new Date(b.replace(/\//g, '-') + 'T00:00:00'); while (d <= e) { out.push(d.getFullYear() + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + String(d.getDate()).padStart(2, '0')); d.setDate(d.getDate() + 1); } return out; };
  const FIRST = '2026/09/01', PRE = { all: [FIRST, TODAY], 1: [TODAY, TODAY], 7: ['2026/12/11', TODAY], month: ['2026/12/01', TODAY], last: ['2026/11/01', '2026/11/30'], q3: ['2026/10/01', TODAY] };
  function span(c, def) {                  // 日付の指定があればそれを、なければ押したボタン（なければ def）の期間を使う
    const ok = v => /^\d{4}-\d\d-\d\d$/.test(v || '') && !isNaN(new Date(v + 'T00:00:00')) ? v.replace(/-/g, '/') : '', from = ok(c.from), to = ok(c.to), key = from || to ? '' : PRE[c.per] ? c.per : def;
    if (key) return PRE[key].concat(key); let a = from || FIRST, b = to || TODAY; if (a > b) [a, b] = [b, a]; const fit = v => v < FIRST ? FIRST : v > TODAY ? TODAY : v; return [fit(a), fit(b), ''];
  }
  const hits = (a, b, p) => days(a, b).reduce((n, d) => n + clicks(d, p), 0);
  function clicks(day, p) {
    if (fresh()) return 0; const k = day.slice(0, 7).replace('/', '-'), m = MON[k], d = +day.slice(8); if (!m || d > m.last) return 0;
    const w = (id, x) => 8 + (x * 7 + +id.slice(1) * 5) % 9;
    return Object.entries(m.click).filter(([id]) => !p || id === p).reduce((a, [id, n]) => { let t = 0, u = 0, all = 0; for (let x = 1; x <= m.last; x++) { all += w(id, x); if (x < d) t += w(id, x); if (x <= d) u += w(id, x); } return a + Math.round(n * u / all) - Math.round(n * t / all); }, 0);
  }

  /* --- 無料オファー --- */
  const wdAll = () => S.deposit() <= 0;   // 販売者の前払い残高がなくなると止まる
  const OFFERS = [{ id: 'o1', t: '文章力チェックシートと動画3本', s: '山田コンテンツ', pay: 100, n: 42, no: '12410', p: 'p20', from: '2026/11/01', to: '2026/12/31', how: 'manual', all: 1204 }, { id: 'o2', t: '投資の始め方 動画5本', s: 'マネー通信', pay: 150, n: 0, no: '13310', p: 'p07', from: '2026/12/01', to: '2027/01/31', how: 'auto', all: 310 }, { id: 'o3', t: 'LPテンプレート5種', s: '山田コンテンツ', pay: 0, n: 0, no: '12430', p: 'p13', from: '2026/10/01', to: '2026/12/15', how: 'auto', all: 88 }];
  const over = o => !!o.to && o.to < TODAY;   // 募集が終わったか
  const offers = () => OFFERS.map(o => Object.assign({}, o, { n: fresh() ? 0 : o.n, stop: o.s === '山田コンテンツ' && o.pay > 0 && wdAll(), url: `https://shelfy.example/o/${o.no}?ref=${KEY()}` }));
  const offerPay = () => offers().reduce((a, o) => a + o.pay * o.n, 0);

  /* --- 招待（2ティア報酬）--- */
  const INV = [['文章ラボ', '2026/12/02', 6, 6], ['副業ノート', '2026/11/18', 3, 14], ['まなびブログ', '2026/10/30', 0, 2]];
  const invites = () => fresh() ? [] : INV, tierOpen = () => fresh() ? 0 : 1180, tierDone = () => fresh() ? 0 : MON['2026-11'].tier;

  /* --- お支払い。月末で締めて翌々月25日。5,000円未満は繰り越し --- */
  const corp = () => af().kind === 'c';
  function pays() {
    if (fresh()) return []; let carry = 0;
    return ['2026-09', '2026-10', '2026-11'].map(k => {
      const m = MON[k], l = month(k), goods = sum(l), off = m.offer * 100, got = goods + off + m.tier, base = got + carry;
      const x = { k, t: m.t, n: l.length, goods, off, offN: m.offer, tier: m.tier, got, carry, base }; if (base < 5000) { carry = base; return Object.assign(x, { over: true, tax: 0, paid: 0, pay: '' }); }
      carry = 0; const tax = corp() ? 0 : Math.floor(base * 0.1021); return Object.assign(x, { tax, paid: base - tax, pay: m.pay });
    });
  }
  const next = () => pays().find(x => !x.over) || null;
  const owed = () => pays().reduce((a, x) => a + x.paid, 0);
  const open = () => sum(good()) + offerPay() + tierOpen();   // 今月の、まだ確定していない報酬
  const bank = () => !!af().bank;

  /* --- メッセージ。山田コンテンツとは、販売者の画面と同じやりとり --- */
  const X1 = { id: 'x1', who: 'マネー通信', t: '紹介用の文章を追加しました', p: 'p07', day: '11/28', l: [['me', '11/28 14:00', '投資レポートの紹介に使える文章を3つ追加しました。ブログやメルマガで、そのままお使いいただけます。']] };
  const messages = () => fresh() ? [] : S.told('a1').map(m => Object.assign({}, m, { who: '山田コンテンツ' })).concat(Object.assign({}, X1, { l: X1.l.concat(((af().reply || {}).x1 || []).map(e => ['you'].concat(e.slice(1)))) })).concat((af().asked || []).filter(m => m.s !== 's01').map(m => ({ id: m.id, who: DATA.sellers[m.s].name, t: m.t, p: m.p, l: m.l.concat(((af().reply || {})[m.id] || []).map(e => ['you'].concat(e.slice(1)))) }))).map(m => {
    const got = m.l.filter(e => e[0] === 'me').length, seen = (af().read || {})[m.id], read = seen == null ? (m.id === 'g5' || m.id === 'x1' ? 1 : 0) : seen, last = m.l[m.l.length - 1];
    return Object.assign({}, m, { got, open: got > read, back: m.l.some(e => e[0] === 'you'), day: last[1].slice(0, 5) });
  }).sort((a, b) => b.day.localeCompare(a.day));
  // Shelfy（運営）への問い合わせ。お返事はメールで届く
  const HELP = { id: 'h1', t: '報酬・お支払い（アフィリエイター）', l: [['you', '12/05 10:20', '11月に成約した分の報酬は、いつ確定しますか。']] };
  const toShelfy = () => (af().help || []).concat(fresh() ? [] : HELP).map(m => Object.assign({ who: 'Shelfy（運営）', shelfy: 1 }, m));
  const inbox = () => messages().filter(m => m.got);
  // 自分が送ったものを1通ずつ。販売者あてとShelfyあてを新しい順に並べる
  const sent = () => messages().concat(toShelfy()).flatMap(m => m.l.map((e, i) => [m, e, i]).filter(x => x[1][0] === 'you').map(([m, e, i]) => ({ id: m.id, who: m.who, shelfy: m.shelfy, t: m.t, body: e[2], at: e[1], n: e[4] || 0, re: i > 0 }))).sort((a, b) => b.at.localeCompare(a.at) || b.n - a.n);
  const unread = () => messages().filter(m => m.open);

  /* --- やること（ホームと通知で同じものを使う）--- */
  function todo() {
    const un = unread(), o1 = has('p01') && offer('p01'), u = UI.url;
    return [!bank() && ['振込先が未登録です', '報酬をお支払いするには、振込先の登録が必要です', '登録する', u('a-profile', {}, 'bank')], un.length && [`新しいメッセージが${un.length}件あります`, `${UI.esc(un[0].who)}「${UI.esc(un[0].t)}」`, '読む', u('a-message', { id: un[0].id })], o1 && o1.next && [`あと${o1.next.left}件で、報酬が${o1.next.rate}%に上がります`, `「${UI.esc(o1.p.name)}」いままでの成約 ${o1.total}件`, 'リンクを見る', u('a-link', { id: 'p01' })]].filter(Boolean);
  }

  /* --- 特典と素材 --- */
  const gift = id => { const g = (af().gift || {})[id]; return g === undefined ? (fresh() ? null : DATA.affGift[id] || null) : g; };
  // 特典付きリンク。特典を登録したあとに、ふつうの紹介リンクとは別に作る
  const glink = id => { const v = (af().glink || {})[id]; return !!gift(id) && (v === undefined ? !fresh() && !!DATA.affGift[id] : !!v); };
  const SIZE = { 'バナーA（青）': '728×90', 'バナーB（正方形）': '300×250' };
  const mats = id => (Store.get().sel.mats || Object.keys(SIZE)).map(m => [m, (Store.get().sel.matx || {})[m] || { size: SIZE[m] || '', p: 'p01' }]).filter(x => x[1].p === id).map(([m, x]) => [m, x.size]).concat(id === 'p07' ? [['レポートのバナー', '300×250']] : []);
  const phrase = { p01: '商品ページや広告の文章を、見出しから申し込みの一文まで書き直せる動画講座です。', p07: '毎月の相場の見通しを、図でやさしく読めるレポートです。' };

  return { OFFERS, over, todo, TODAY, fresh, KEY, offer, can, bought, WHO, catalog, made, has, rateOf, epc, span, hits, FIRST, month, rows, good, isGood, sum, ST, days, clicks, offers, offerPay, invites, tierOpen, tierDone, corp, pays, next, owed, open, bank, messages, inbox, sent, toShelfy, unread, gift, glink, mats, phrase, yen };
})();
