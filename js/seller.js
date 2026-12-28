/* ===== 販売者のデータと計算 =====
   すべて架空の見本。画面の合計は、ここの注文から数える。
   操作の記録は Store.sel()（人ごと）に持ち、見本に重ねて使う。 */
window.SEL = (function () {
  const FEE = 0.12;                       // Shelfyの手数料（仮。OPEN-21）
  const fresh = () => Store.get().user === 'new';
  const num = v => { const t = String(v == null ? '' : v).replace(/[０-９．]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/[,，円%％\s]/g, ''); return t === '' ? NaN : Number(t); };
  const esc = UI.esc, yen = UI.yen;
  const minus = n => '− ¥' + yen(Math.abs(n));

  /* --- 商品 --- */
  const KIND = { video: ['動画講座', '動画を見て学ぶ'], file: ['PDF・音声', 'ファイルで届ける'], member: ['会員用ページ', '順番に見て・読んで学ぶ'] };
  const BILL = { once: ['1回払い', '一度買えばずっと使える'], month: ['継続課金（月額）', '毎月自動でお支払い'], split: ['分割払い', '2〜24回に分けて毎月お支払い'] };
  const STAT = { on: ['販売中', 'on'], stop: ['販売停止中', 'off'], hide: ['非公開', 'off'], fix: ['修正のお願い', 'wait'], review: ['審査中', 'plain'], draft: ['下書き', 'plain'] };
  const WHO = { all: '誰でも紹介できる', buyer: '購入した人だけ', pick: '特別報酬を設定した人だけ', none: '紹介を受け付けない' };
  const page = (a, b, c) => `<h3>こんな方におすすめ</h3><p>${a}</p><figure data-img="${b}" data-size="l" data-alt="教材の画面"></figure><h3>この商品で身につくこと</h3><p>${c}</p>`;
  const blank = { name: '', cat: '', kind: 'video', catch: '', thumb: '', bill: 'once', price: '', first: '', trial: '', minm: '', endn: '', times: '3', card: true, bank: false, aff: true, who: 'all', rate: '30', tier: '2', ups: [], refund: '', deliver: 'member', files: [], msg: '', body: '', lim: false, qty: '', fin: 'none', finAt: '', finP: '' };
  const full = Object.assign({}, blank, { refund: '購入から14日以内・視聴30%未満なら返金', msg: 'ご購入ありがとうございます。まずは第1章からご覧ください。', files: [['第1章 はじめに.mp4', '120MB'], ['第2章 見出しの作り方.mp4', '98MB'], ['ワークシート.pdf', '4MB']] });
  const pdf = { kind: 'file', deliver: 'dl', refund: '購入から14日以内・未ダウンロードなら返金', files: [['本編.pdf', '12MB']] };
  const mine = [
    ['p01', '12345', 'on', { rate: '30', ups: [['10', '5']], body: page('商品ページや広告の文章を書いているが、なかなか申し込みにつながらない方へ。', 'desk', '見出しの作り方から、申し込みの一文までを順番に学びます。誰でも必ず月10万円を目指せます。通常価格 ¥29,800のところ、いまは特別価格です。') + '<figure data-video="https://www.youtube.com/watch?v=sample"></figure>' }],
    ['p27', '12388', 'on', { rate: '20', who: 'buyer' }],
    ['p28', '12402', 'on', { rate: '25' }],
    ['p16', '12371', 'stop', { rate: '25' }],
    ['m1', '12455', 'fix', { name: '売れる文章の書き方講座 第2弾', cat: 'biz', kind: 'video', price: '19800', thumb: 'hand', rate: '30', refund: '', catch: '1作目のあとに、型を使いこなすための実践編です。', body: page('1作目を終えて、次は自分の商品で成果を出したい方へ。', 'laptop', '誰でも必ず月100万円を売り上げられる型を学びます。') }],
    ['m2', '12460', 'review', { name: 'セールスレター100本ノック', cat: 'biz', price: '9800', thumb: 'desk', rate: '30', catch: '書いて覚える、100回分の練習問題です。', body: page('書く量を増やして、型を身につけたい方へ。', 'desk', '1日1本、15分で進める練習問題です。') }],
    ['m3', '12463', 'draft', { saved: '12/10', thumb: '', files: [], refund: '', msg: '', body: '' }],
    ['m4', '12461', 'draft', { saved: '12/08', name: '質問に答える 文章術', cat: 'biz', thumb: '', files: [], refund: '', msg: '', body: '' }],
    ['p17', '12365', 'on', {}], ['p18', '12377', 'on', {}], ['p12', '12352', 'on', {}], ['p13', '12360', 'on', {}], ['p19', '12391', 'on', {}], ['p29', '12349', 'on', {}], ['p30', '12333', 'on', {}], ['p31', '12327', 'on', {}]
  ].map(([id, no, status, x]) => {
    const p = DATA.product(id), k = p ? { video: 'video', pdf: 'file', audio: 'file', member: 'member', sub: 'member' }[p.format] : x.kind || 'file';
    return Object.assign({ id, no, status }, full, k === 'file' ? pdf : { kind: k }, p ? { name: p.name, cat: p.cat, catch: p.lead, thumb: p.photo, price: String(p.price), bill: p.billing === 'month' ? 'month' : 'once', body: page('はじめて取り組む方へ。', 'desk', p.lead) } : {}, DATA.limits[id], x);
  });
  // edit を渡すと、公開中の商品の「直している途中の内容」も重ねる
  function item(id, edit) {
    const o = (Store.sel().items || {})[id], b = fresh() ? null : mine.find(x => x.id === id);
    if ((!b && !o) || (o && o.gone)) return null;
    const m = Object.assign({ id }, b ? {} : blank, b, o); if (edit && m.edit) Object.assign(m, m.edit);
    return m;
  }
  // ほかの役割の画面から見る、山田コンテンツの公開中の商品（だれがログインしていても同じ）
  function shared(id) { const b = mine.find(x => x.id === id), o = (Store.get().sel.items || {})[id]; if (!b || (o && o.gone)) return null; const m = Object.assign({ id }, b, o); return live(m) ? m : null; }
  const items = () => Object.keys(Store.sel().items || {}).filter(k => k[0] === 'n').reverse().concat(fresh() ? [] : mine.map(x => x.id)).map(id => item(id)).filter(Boolean);
  const patch = (id, p) => { const a = Object.assign({}, Store.sel().items); a[id] = Object.assign({}, a[id], p); Store.sel({ items: a }); };
  const live = i => i.status === 'on' || i.status === 'stop' || i.status === 'hide';
  function save(cur) {                    // 公開中の商品は、承認されるまで今の内容で売り続ける
    const f = {}; Object.keys(blank).forEach(k => { f[k] = cur[k]; });
    let id = cur.id;
    if (!id) { const n = (Store.sel().n || 0) + 1; id = 'n' + n; Store.sel({ n }); patch(id, { no: String(12470 + n), status: 'draft' }); }
    const old = item(id);
    if (live(old)) patch(id, { edit: f, rev: old.rev === 'review' ? 'review' : 'draft' }); else patch(id, Object.assign({ saved: '12/17' }, f));
    return id;
  }
  function submit(id) { const i = item(id); patch(id, live(i) ? { rev: 'review', at: '12/17' } : { status: 'review', at: '12/17' }); }
  const typeName = i => i.bill === 'month' ? '継続課金' : i.kind === 'video' ? '動画講座' : i.kind === 'member' ? '会員用ページ' : 'PDF';
  const priceText = i => i.price && num(i.price) ? (i.bill === 'month' ? '月額 ' : '') + '¥' + yen(num(i.price)) : '—';
  // 数と期間のまとめ（確認・プレビュー・商品の一覧で共通）
  const limOf = i => [i.lim && num(i.qty) ? `数量限定 ${yen(num(i.qty))}点` : '', i.finAt && i.fin === 'end' ? `${i.finAt.replace(/-/g, '/')} 23:59まで販売` : i.finAt && i.fin === 'raise' && i.bill !== 'month' ? `${i.finAt.replace(/-/g, '/')}から ¥${yen(num(i.finP) || 0)}` : ''].filter(Boolean);
  const nameOf = i => i.name || '（タイトル未入力）';
  const thumb = i => i.thumb ? `<img src="img/${i.thumb}.jpg" alt="">` : '<span>画像なし</span>';

  // 1件売れたときの内訳
  function calc(i, rate) {
    const p = num(i.price) || 0, r = rate == null ? num(i.rate) || 0 : rate, t = i.tier === '' ? 2 : num(i.tier) || 0;
    const fee = Math.round(p * FEE), aff = Math.round(p * r / 100), tier = Math.round(p * t / 100);
    return { p, r, t, fee, aff, tier, direct: p - fee, via: p - fee - aff - tier };
  }
  function split(i) { const n = Math.max(2, Math.min(24, num(i.times) || 2)), p = num(i.price) || 0, e = Math.floor(p / n); return { n, first: p - e * (n - 1), rest: e }; }

  // 審査の前に確かめること（入力のたびに数え直す）
  const NGW = /必ず|誰でも|絶対に|通常価格/;
  const plain = i => (i.name + i.catch + i.body).replace(/<[^>]*>/g, '');
  const steps = {
    basic: i => !!(i.name && i.cat && i.thumb), price: i => num(i.price) >= 100 && num(i.price) <= 500000 && !!i.refund && (!i.aff || num(i.rate) <= 50) && (!i.lim || num(i.qty) > 0) && (i.fin === 'none' || (i.fin === 'raise' && i.bill === 'month') || (!!i.finAt && (i.fin === 'end' || num(i.finP) > num(i.price)))),
    deliver: i => i.files.length > 0, page: i => !!i.body.replace(/<(?!figure)[^>]*>/g, '').trim()
  };
  const checks = i => [[num(i.price) > 0, '価格と受け取り見込みが入っている'], [!!i.refund, '返金の条件が書かれている'], [!!plain(i).trim() && !NGW.test(plain(i)), '誇大な表現（「必ず稼げる」など）がない'], [lawDone(), '特商法の情報を登録済み（全商品で共通）']];

  /* --- はじめたばかりの人の手続き --- */
  const lawDone = () => !fresh() || !!Store.sel().law;
  const idDone = () => !fresh() || !!Store.sel().idn;

  /* --- 審査で直すところ --- */
  const ISSUES = {
    m1: [['商品ページ　見出し：「誰でも必ず月100万円」', '成果を約束する表現は使えません。「受講者の例」など根拠と一緒に書いてください。', 'page', i => !/必ず/.test(plain(i))], ['価格・売り方：返金の条件が未記入', 'この商品の返金の条件を入力してください（商品ごとに決める項目です）。', 'price', i => !!i.refund]],
    p01: [['商品ページ 2段落目「誰でも必ず月10万円」', '成果を約束する表現は使えません', 'page', i => !/必ず/.test(plain(i)), '「受講者の例：○○さんは3か月で月10万円（個人の結果です）」のように書き換え'], ['価格の表示「通常価格 ¥29,800」', '通常価格で売った実績が確認できません', 'page', i => !/通常価格/.test(plain(i)), '実績がない場合は「通常価格」を消してください']]
  };
  const pubFix = () => { const i = !fresh() && item('p01'); return !!i && i.rev !== 'review'; };
  const fixes = () => items().filter(i => i.status === 'fix');

  /* --- 注文 --- */
  const AFF = {
    a1: { name: 'ブログ研究所', since: '2026/11/04', click: { p01: 1592, p27: 96 }, before: { p01: 3 } },
    a2: { name: '副業ラボ', since: '2026/12/03', click: { p01: 640 }, before: {} },
    a3: { name: '暮らしの学び帖', since: '2026/12/06', click: { p01: 188 }, before: {} },
    a4: { name: '文章部', since: '2026/12/08', click: { p27: 71 }, before: {} }
  };
  const NAMES = ['高橋 美咲', '伊藤 誠', '渡辺 直子', '中村 亮', '小林 由美', '加藤 大輔', '吉田 恵', '山本 翔', '佐々木 薫', '松本 理恵', '井上 健太', '木村 沙織', '林 拓也', '清水 真理', '森 修', '池田 舞'];
  const mail = n => 'user' + (NAMES.indexOf(n) + 11) + '@example.com';
  const O = (date, time, no, p, who, status, aff) => ({ id: 'SH-2026' + date.replace('/', '') + '-' + no, ym: '2026/' + date, date, time, p, who, status, aff: aff || '', price: DATA.product(p).price, pay: status === 'wait' || status === 'cancel' ? '銀行振込' : 'クレジットカード' });
  function make(month, spec, last) {      // 決めた件数から、毎回同じ並びの注文を作る
    const pool = spec.flatMap(([p, n, a]) => Array(n).fill([p, a])), out = [], N = pool.length;
    pool.map((x, i) => [x, (i * 17 + 5) % N * N + i]).sort((a, b) => a[1] - b[1]).forEach(([[p, a]], i) => {
      const d = String(last - Math.floor(i * last / N)).padStart(2, '0');
      out.push(O(month + '/' + d, String(17 - i * 5 % 10).padStart(2, '0') + ':' + String(i * 13 % 60).padStart(2, '0'), String(412 - i * 7).padStart(6, '0'), p, NAMES[i % NAMES.length], 'paid', a));
    });
    return out;
  }
  const byDate = l => l.sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const dec = byDate([
    O('12/17', '14:02', '000123', 'p01', '山田 太郎', 'paid'), O('12/17', '10:41', '000098', 'p01', '佐藤 花子', 'paid', 'a1'), O('12/16', '22:15', '000201', 'p27', '鈴木 一郎', 'wait'), O('12/16', '18:03', '000187', 'p28', '高橋 美咲', 'paid'),
    O('12/14', '20:30', '000071', 'p01', '松本 理恵', 'wait'), O('12/12', '09:30', '000044', 'p01', '田中 健', 'refund')
  ].concat(make('12', [['p01', 5, 'a1'], ['p01', 4, 'a2'], ['p01', 1, 'a3'], ['p01', 11], ['p27', 2, 'a1'], ['p27', 1, 'a4'], ['p27', 5], ['p18', 2], ['p17', 2]], 16)));
  const MONTHS = {
    '2026-11': { t: '2026年11月', pay: '2027/01/25', state: '予定', sales: 418600, fee: 48780, aff: 42180, refund: 14800, spec: [['p01', 3, 'a1'], ['p01', 5, 'a2'], ['p01', 18], ['p28', 2], ['p27', 5, 'a1'], ['p27', 3]] },
    '2026-10': { t: '2026年10月', pay: '2026/12/25', state: '予定', sales: 392100, fee: 47052, aff: 51788, refund: 0, spec: [['p01', 6, 'a2'], ['p01', 9], ['p18', 3], ['p28', 3], ['p27', 5, 'a4'], ['p27', 7]] },
    '2026-09': { t: '2026年9月', pay: '2026/11/25', state: '支払い済み', sales: 355400, fee: 42648, aff: 47652, refund: 0, spec: [['p01', 8, 'a2'], ['p01', 14], ['p27', 5, 'a4'], ['p27', 5]] }
  };
  Object.values(MONTHS).forEach(m => { m.paid = m.sales - m.fee - m.aff - m.refund; });
  const orders = () => fresh() ? [] : dec;
  const monthOrders = k => byDate(make(k.slice(5), MONTHS[k].spec, 30));
  const cancelled = [O('12/08', '11:20', '000032', 'p13', '井上 健太', 'cancel')];
  const waiting = () => orders().filter(o => o.status === 'wait');
  // 今月より前も含めたすべての注文（期間の絞り込みと、注文の詳細で使う）
  const PAST = Object.keys(MONTHS).flatMap(monthOrders), allOrders = () => fresh() ? [] : dec.concat(PAST);
  const order = id => allOrders().concat(fresh() ? [] : cancelled).find(o => o.id === id) || null;
  const OST = { paid: ['支払い済み', 'on'], wait: ['入金待ち', 'wait'], refund: ['返金済み', 'off'], cancel: ['取り消し済み', 'off'] };
  const affPay = o => o.aff ? Math.round(o.price * num((mine.find(m => m.id === o.p) || {}).rate || 0) / 100) : 0;
  const net = o => o.status === 'refund' ? -o.price : o.price - Math.round(o.price * FEE) - affPay(o);
  const good = l => l.filter(o => o.status === 'paid' || o.status === 'wait');
  const sum = (l, f) => l.reduce((a, o) => a + (f ? f(o) : o.price), 0);
  const add = (day, n) => { const d = new Date(day.replace(/\//g, '-') + 'T00:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + String(d.getDate()).padStart(2, '0'); };
  const days = (a, b) => Math.round((new Date(b.replace(/\//g, '-') + 'T00:00:00') - new Date(a.replace(/\//g, '-') + 'T00:00:00')) / 864e5);
  // 受取期限：支払いの確認から14日。延ばした日があればそれを使う
  const limit = o => { const e = (Store.get().sel.ext || {})[o.id]; return { day: e ? e.day : add(o.ym, 14), n: e ? e.n : 0 }; };

  /* --- アフィリエイター --- */
  const affs = () => fresh() ? [] : Object.keys(AFF).map(id => {
    const l = good(orders()).filter(o => o.aff === id), ps = [...new Set(l.map(o => o.p))];
    return Object.assign({ id, n: l.length, sales: sum(l), pay: sum(l, affPay), by: ps.map(p => ({ p, l: l.filter(o => o.p === p) })) }, AFF[id]);
  });
  const special = (a, p) => (Store.sel().spec || {})[a + '-' + p] || null;

  /* --- メッセージ --- */
  const MSG = [
    { id: 'g1', from: 'buyer', who: '山田 太郎', t: '2章の例文の使い方について', p: 'p01', day: '12/17', order: 'SH-20261217-000123', open: true, l: [['you', '12/17 15:05', '2章の3本目の例文を、自分の商品に当てはめるときのコツはありますか。'], ['me', '12/17 15:40', 'ご質問ありがとうございます。添付のPDFに、業種ごとの書き換え例をまとめました。', '書き換え例.pdf'], ['you', '12/17 16:20', 'ありがとうございます。3章の例文も同じ考え方でよいですか。']] },
    { id: 'g2', from: 'buyer', who: '佐藤 花子', t: 'テンプレートの使い方', p: 'p27', day: '12/16', open: true, l: [['you', '12/16 11:12', 'テンプレートの3番は、ブログの見出しにも使えますか。']] },
    { id: 'g3', from: 'buyer', who: '鈴木 一郎', t: '質問会の日程について', p: 'p01', day: '12/15', l: [['you', '12/15 09:20', '次の質問会はいつですか。'], ['me', '12/15 13:02', '12月20日の20時からです。「特典・お知らせ」にもご案内を出します。']] },
    { id: 'g4', from: 'buyer', who: '高橋 実', t: '初心者でも使えますか', p: 'p19', day: '12/14', pre: true, l: [['you', '12/14 18:44', '文章を書いたことがほとんどないのですが、ついていけますか。'], ['me', '12/14 20:10', 'はい。最初の2週間は、短い文を書くところから始めます。']] },
    { id: 'g5', from: 'aff', who: 'ブログ研究所', t: '紹介用の画像について', p: 'p01', day: '12/11', l: [['you', '12/11 10:03', '縦長の画像があると助かります。'], ['me', '12/11 12:30', '来週までに用意します。']] },
    { id: 'g6', from: 'aff', who: '副業ラボ', t: '紹介文の確認のお願い', p: 'p01', day: '12/09', l: [['you', '12/09 17:25', '紹介文に受講者の声を引用してもよいですか。'], ['me', '12/09 18:00', 'はい、商品ページにある声はお使いいただけます。']] }
  ];
  // 販売者・アフィリエイター・購入者で同じやりとりを見る。w は販売者から見た向き（me=販売者）
  const talk = (id, base) => base.concat((Store.get().sel.reply || {})[id] || [], ((Store.get().af.reply || {})[id] || []).concat((Store.get().bm.reply || {})[id] || []).map(e => ['you'].concat(e.slice(1)))).map((e, i) => [e, i]).sort((a, b) => (a[0][4] || 0) - (b[0][4] || 0) || a[1] - b[1]).map(x => x[0]);
  const TOLD = [{ id: 'm1', t: '年末の報酬アップのお知らせ', p: 'p01', day: '12/10', l: [['me', '12/10 10:00', '12/20〜12/31の成約は、紹介報酬を35%にします。新しいバナーも用意しました。']] }];
  const told = a => (Store.get().sel.sent || []).filter(x => x[5] && x[6].includes(a)).map(x => ({ id: x[5], t: x[1], p: '', day: x[0], l: [['me', x[0] + ' 18:00', x[4]]] })).concat((Store.get().af.asked || []).filter(m => m.s === 's01').map(m => ({ id: m.id, t: m.t, p: m.p, day: '12/17', l: m.l }))).concat(TOLD).concat(MSG.filter(m => m.from === 'aff' && m.who === AFF[a].name)).map(m => Object.assign({}, m, { l: talk(m.id, m.l) }));
  const affNew = () => told('a1').filter(m => !MSG.some(x => x.id === m.id) && m.l.some(e => e[0] === 'you')).map(m => Object.assign({ from: 'aff', who: AFF.a1.name }, m, { day: '12/17', open: m.l[m.l.length - 1][0] === 'you' }));
  // 購入者（山田 太郎）が、商品ページなどから新しく送った質問
  const buyNew = () => (Store.get().bm.asked || []).filter(m => m.s === 's01').map(m => ({ id: m.id, from: 'buyer', who: '山田 太郎', t: m.t, p: m.p, day: '12/17', pre: m.pre, l: m.l }));
  // 注文の詳細から、販売者が新しく送ったもの
  const direct = () => (Store.sel().direct || []).map(m => Object.assign({ day: '12/17' }, m));
  const messages = () => fresh() ? [] : buyNew().concat(direct(), affNew(), MSG).map(m => { const l = m.from === 'buyer' || MSG.includes(m) ? talk(m.id, m.l) : m.l; return Object.assign({}, m, { l, open: l[l.length - 1][0] === 'you' }); });
  const unread = () => messages().filter(m => m.open);

  /* --- 購入者への特典とお知らせ。n は [日付, 題名, 届け先, 開封, 状態, 商品（all=すべて）, 本文] --- */
  const G0 = [{ id: 'b1', t: '添削テンプレート10種', p: 'p01', n: 412, b: '講座の第3章と一緒にお使いください。 https://example.com/' }, { id: 'b2', t: '質問会の録画（12月）', p: 'p01', n: 412, b: '12月の質問会の録画です。 https://example.com/' }];
  const N0 = [['12/20', 'オンライン質問会のご案内', 'すべての購入者 1,038人', '—', '予約', 'all', ''], ['12/16', '添削テンプレート10種を追加しました', '売れる文章の書き方講座 の購入者 412人', '64%', '配信済み', 'p01', '特典に「添削テンプレート10種」を追加しました。'], ['11/28', '12月の更新予定', '売れる文章の書き方講座 の購入者 398人', '71%', '配信済み', 'p01', '12月は、添削テンプレートの追加と、オンライン質問会を予定しています。']];
  const gifts = () => Store.sel().gifts || (fresh() ? [] : G0), notes = () => (Store.sel().notes || []).concat(fresh() ? [] : N0);
  // 購入者のマイページに出す分（だれがログインしていても、山田コンテンツの設定を使う）
  const giftsOf = p => (Store.get().sel.gifts || G0).filter(g => g.p === p), notesOf = p => (Store.get().sel.notes || []).concat(N0).filter(n => n[4] === '配信済み' && (n[5] === p || n[5] === 'all'));

  /* --- デポジット --- */
  // 無料オファーに登録した人（最近の12人）。st：open=確認待ち ok=確定 ng=対象外 none=報酬なし（紹介ではない登録）
  const PEOPLE = [['12/17', '13:20', 'a1'], ['12/17', '09:05', 'a2'], ['12/16', '22:41', ''], ['12/16', '19:12', 'a1'], ['12/16', '08:30', 'a1', 'ng', '同じ人の2回目の登録'], ['12/15', '20:55', 'a3'], ['12/15', '12:10', 'a2', 'ok'], ['12/14', '21:37', ''], ['12/14', '10:02', 'a1', 'ok'], ['12/13', '18:46', 'a4', 'ok'], ['12/12', '23:15', 'a1', 'ok'], ['12/11', '07:58', '']];
  const people = id => id === 'o1' && !fresh() ? PEOPLE.map(([d, t, via, st, why], n) => ({ id: 'r' + n, day: d, time: t, who: NAMES[n], via, st: !via ? 'none' : (Store.sel().ppl || {})['r' + n] || st || 'open', why: why || '' })) : [];
  const offPaid = () => 100 * Object.values(Store.get().sel.ppl || {}).filter(x => x === 'ok').length;
  const deposit = () => 18800 - offPaid() + (Store.get().sel.dep || 0) - (Store.get().sel.wd || 0);

  /* --- やること（ホームと通知で同じものを使う）。[題名, 説明, 押す言葉, 行き先] --- */
  function todo() {
    if (fresh()) return []; const outs = items().filter(i => i.status === 'on' && Store.limit(i.id).out), fx = fixes(), w = waiting().length, n = unread().length, u = UI.url;
    return [pubFix() && ['公開中の商品に修正のお願いがあります（期限 12/24）', `「${esc(DATA.product('p01').name)}」期限を過ぎると、商品ページを一時的に非公開にします`, '直す', u('s-fix')], fx.length && [`審査で修正のお願いが${fx.length}件あります`, `「${esc(fx[0].name)}」商品ページの表現について`, '内容を見る', u('s-review')], outs.length && [`売り切れた商品が${outs.length}件あります`, `「${esc(outs[0].name)}」数を増やすと、販売を再開できます`, '商品を見る', u('s-products', { kind: 'on' })], n && [`返事がまだのメッセージが${n}件あります`, '購入者・アフィリエイターからのメッセージです', '読む', u('s-messages', { kind: 'open' })], w && [`入金待ちの注文が${w}件あります`, '購入者の入金が確認できると自動で受け取れるようになります', '注文を見る', u('s-unpaid')], !Store.sel().idn && ['本人確認の書類の期限が近づいています', '2027/01/31までに再提出してください', '提出する', u('s-identity')]].filter(Boolean);
  }

  const mats = () => Store.sel().mats || (fresh() ? [] : ['バナーA（青）', 'バナーB（正方形）']);

  // 広告の枠。[名前, 料金, 説明, 印, 1週間の額]
  const SLOTS = [['トップの「注目の商品」', '¥30,000／週', 'トップの棚の先頭に出ます', 'a', 30000], ['検索結果の上', '1クリック ¥40', 'キーワードに合わせて出ます', 'b', 0], ['カテゴリの先頭', '¥15,000／週', 'カテゴリ一覧の上に出ます', 'c', 15000]];

  return { SLOTS, mats, gifts, notes, giftsOf, notesOf, deposit, people, offPaid, todo, allOrders, MSG, talk, FEE, fresh, num, yen, minus, esc, KIND, BILL, STAT, WHO, OST, ISSUES, AFF, MONTHS, NGW, blank, item, items, shared, told, raw: () => dec, patch, live, save, submit, typeName, priceText, limOf, nameOf, thumb, calc, split, steps, checks, plain, lawDone, idDone, pubFix, fixes, orders, monthOrders, cancelled, waiting, order, affPay, net, good, sum, add, days, limit, affs, special, messages, unread, mail };
})();

/* --- 販売者の画面だけの部品 --- */
window.SUI = (function () {
  const { esc } = UI;
  // 表。せまい画面では1行が1枚のカードになる。cls 'n' は右寄せの数字
  const table = (cols, rows, label) => `<div class="s-tbl"><table class="c-table s-table"${label ? ` aria-label="${esc(label)}"` : ''}><thead><tr>${cols.map(([t, c]) => `<th${c ? ` class="${c}"` : ''}>${t || '<span class="u-sr">操作</span>'}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((v, i) => `<td data-l="${cols[i][0]}"${cols[i][1] ? ` class="${cols[i][1]}"` : ''}><span>${v}</span></td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const top = (t, sub, btns) => `<div class="s-top"><div><h1>${esc(t)}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${btns ? `<div class="c-btns">${btns}</div>` : ''}</div>`;
  const up = (t, h) => `<p class="s-up"><a class="c-back" href="${h}">‹ ${esc(t)}</a></p>`;
  const stats = l => `<ul class="s-stats">${l.map(([t, v, s]) => `<li><span>${t}</span><b>${v}</b><small>${s || ''}</small></li>`).join('')}</ul>`;
  const bill = (rows, cls) => `<dl class="s-bill${cls ? ' ' + cls : ''}">${rows.map(([a, b, on]) => `<div${on ? ' class="is-on"' : ''}><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
  const box = (t, body, o = {}) => `<section class="c-box${o.cls ? ' ' + o.cls : ''}"${o.id ? ` id="${o.id}"` : ''}>${t ? `<div class="s-box__h"><h2>${t}</h2>${o.side || ''}</div>` : ''}${body}</section>`;
  const note = (t, l) => `<section class="c-box c-box--in s-note"><h2>${t}</h2><ul class="c-dots">${l.map(x => `<li>${x}</li>`).join('')}</ul></section>`;
  // 選択肢の札（ラジオボタン）
  const choice = (name, legend, list, cur, cls) => `<fieldset class="s-choice${cls ? ' ' + cls : ''}"><legend>${legend}</legend><div>${list.map(([v, t, s]) => `<label><input type="radio" name="${name}" value="${v}"${v === cur ? ' checked' : ''}><span><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span></label>`).join('')}</div></fieldset>`;
  // 絞り込みの1行。送ると条件をURLに残す
  const filter = (page, body, go, tail) => `<form class="s-filter" data-submit="s-filter" data-page="${page.split('#')[0]}" data-hash="${page.split('#')[1] || ''}" novalidate>${body}<button class="c-btn c-btn--sub c-btn--s" type="submit"><span>${go || '探す'}</span></button>${tail || ''}</form>`;
  const sel = (name, label, list, cur) => `<label class="s-f"><span>${label}</span><select name="${name}" data-nofill>${list.map(([v, t]) => `<option value="${esc(v)}"${v === (cur || '') ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  const inp = (name, label, cur, ph, cls) => `<label class="s-f${cls ? ' ' + cls : ''}"><span>${label}</span><input type="search" name="${name}" value="${esc(cur || '')}" placeholder="${esc(ph || '')}"></label>`;
  const pager = (page, q, n, per, p) => { const m = Math.ceil(n / per); if (m < 2) return ''; const u = i => UI.url(page, Object.assign({}, q, { p: i > 1 ? i : '' })); return `<nav class="c-pager" aria-label="ページ">${p > 1 ? `<a href="${esc(u(p - 1))}">‹ 前へ</a>` : ''}${Array.from({ length: m }, (_, i) => `<a href="${esc(u(i + 1))}"${i + 1 === p ? ' aria-current="page"' : ''}>${i + 1}</a>`).join('')}${p < m ? `<a href="${esc(u(p + 1))}">次へ ›</a>` : ''}</nav>`; };
  // 自動報酬UPの段
  const ups = (l, price, base, wide) => `<div class="s-ups">${l.map(([n, p], i) => { const r = (SEL.num(base) || 0) + (SEL.num(p) || 0); return `<p><input type="text" inputmode="numeric" name="un${i}" value="${esc(n)}" aria-label="${i + 1}段目の件数" data-nofill>件売れたら、次の注文から<input type="text" inputmode="numeric" name="up${i}" value="${esc(p)}" aria-label="${i + 1}段目の上げ幅（%）" data-nofill>%アップ${wide ? `<small data-up="${i}">（${r}%・¥${UI.yen(Math.round((SEL.num(price) || 0) * r / 100))}）</small>` : ''}${UI.act('外す', 's-up-del', { i })}</p>`; }).join('')}${l.length < 3 ? UI.act('＋ 段を足す（3段まで）', 's-up-add') : ''}</div>`;
  // 期間の絞り込み（販売者とアフィリエイターで同じ選び方）
  const PER = [['1', '今日'], ['7', '最近7日'], ['', '今月'], ['last', '先月'], ['q3', '過去3か月'], ['range', '期間を指定']], T0 = '2026/12/17', dash = s => s.replace(/\//g, '-');
  function range(c) {
    const D = { 1: [T0, T0], 7: ['2026/12/11', T0], last: ['2026/11/01', '2026/11/30'], q3: ['2026/10/01', T0] };
    let [a, b] = D[c.per] || ['2026/12/01', T0]; const day = (v, d) => /^\d{4}-\d\d-\d\d$/.test(v || '') ? v.replace(/-/g, '/') : d;
    if (c.per === 'range') { a = day(c.from, '2026/12/01'); b = day(c.to, T0); if (a > b) [a, b] = [b, a]; if (b > T0) b = T0; if (a < '2026/09/01') a = '2026/09/01'; if (a > b) a = b; }
    return [a, b];
  }
  const period = c => { const [a, b] = range(c), d = (n, t, v) => `<label class="s-f" data-range${c.per === 'range' ? '' : ' hidden'}><span>${t}</span><input type="date" name="${n}" value="${dash(v)}" min="2026-09-01" max="2026-12-17"></label>`; return sel('per', '期間', PER, c.per) + d('from', 'はじめの日', a) + d('to', '終わりの日', b); };
  const perInput = el => { if (el.name === 'per') document.querySelectorAll('[data-range]').forEach(e => { e.hidden = el.value !== 'range'; }); };
  // 振込先（販売者とアフィリエイターで同じ入力欄）
  const bank = on => { const b = x => on ? x : '', f = UI.field; return `<div class="s-two">${f({ name: 'bname', label: '金融機関', required: 1, value: b('○○銀行'), ph: '銀行名を検索', sample: '○○銀行' })}${f({ name: 'branch', label: '支店', required: 1, value: b('△△支店'), sample: '△△支店' })}${f({ name: 'btype', label: '口座の種類', required: 1, type: 'select', value: b('1'), options: [['', '選んでください'], ['1', '普通'], ['2', '当座']] })}${f({ name: 'bno', label: '口座番号', required: 1, rule: 's-acct', mode: 'numeric', max: 7, value: b('0000000'), ph: '7桁の数字', sample: '0000000' })}</div>${f({ name: 'kana', label: '口座名義（カナ）', required: 1, value: b('サンプル メイギ'), sample: 'サンプル メイギ', hint: '本人確認または法人の登記と同じ名義の口座にしてください' })}`; };
  // 書類や画像を選ぶ欄（モックでは、選んだことにする）と、本人確認の書類
  // 生年月日（18歳未満かどうかの判定だけに使い、入力した日付は保存しない）
  const TODAY = '2026-12-17', birth = () => UI.field({ name: 'birth', label: '生年月日', required: 1, type: 'date', auto: 'bday', sample: '1990-04-10', hint: '書類の生年月日と同じにしてください。18歳未満の方は、このあと保護者の同意書を出していただきます' });
  const isMinor = v => v > '2008-12-17', birthNg = () => { const e = document.getElementById('f-birth'); return [['f-birth', !e ? '' : !e.value ? '入力してください' : e.value > TODAY || e.value < '1900-01-01' ? '生年月日を確かめてください' : '']]; };
  // 18歳未満の状態。販売者とアフィリエイターで共通（need=未提出 sent=確認中 back=出し直し ok=確認済み）
  const minor = () => Store.bm().minor || '', MST = { need: ['未提出', 'wait'], sent: ['確認中', 'wait'], back: ['出し直しが必要', 'wait'], ok: ['確認済み', 'on'] };
  const minorBar = role => { const m = minor(); return !m || m === 'ok' ? '' : UI.alert(m === 'sent' ? 'info' : 'warn', m === 'sent' ? '保護者の同意書を確認しています' : m === 'back' ? '保護者の同意書の出し直しが必要です' : '18歳未満の方は、保護者の同意書が必要です', '同意書を確認できるまで、商品の販売と報酬の受け取りはできません。', UI.btn({ label: m === 'sent' ? '確認の状況を見る' : '同意書を提出する', href: UI.url(role + '-consent'), size: 's', testid: 'consent-go' })); };
  // 保護者の同意書（出す・確認待ち・出し直し・確認済み）
  function consent(role) {
    const m = minor(), idn = UI.url(role === 'a' ? 'a-identity' : 's-identity'), home = UI.url(role + '-home'), back = up(role === 'a' ? '本人確認の書類を出す' : '本人確認と振込口座', idn), f = UI.field, { tbd, alert, btn, link, act, dl, status } = UI;
    tbd('年齢を判定する時点（登録時・審査時）と、止める範囲は法務に要確認'); tbd('同意書に必要な項目と書類は、法務・審査部に要確認'); tbd('同意書を確認する担当と日数');
    if (!m) return `${back}${top('保護者の同意書')}${alert('info', '同意書は必要ありません', '18歳未満の方だけが出す書類です。')}<div class="c-btns">${btn({ label: 'ホームに戻る', href: home })}</div>`;
    if (m === 'sent' || m === 'ok') return `${back}${top('保護者の同意書')}${m === 'ok' ? alert('ok', '保護者の同意を確認しました', '商品の販売と報酬の受け取りができます。') : alert('ok', '同意書を受け取りました。確認が終わるまでお待ちください', '結果はメールと、この画面でお知らせします。')}
      ${box('確認の状況', dl([['年齢の確認', '18歳未満'], ['保護者の同意書', status(...MST[m])], ['保護者の本人確認書類', status(...MST[m])], ['商品の販売・報酬の受け取り', m === 'ok' ? '使えます' : '確認後に使えます']]))}
      ${m === 'ok' ? '' : note('確認を待っている間', [role === 'a' ? '商品を探すことと、紹介リンクを作ることはできます' : '商品の登録と、審査に出すことはできます。販売は、同意書の確認が終わってから始まります', '書類に足りないところがあるときは、メールとこの画面でお知らせします。同じ画面から出し直せます', '保護者の方にも、同意を確かめるメールを送っています'])}<div class="c-btns">${btn({ label: 'ホームに戻る', href: home })}</div>`;
    return `${back}${top('保護者の同意書を提出する')}
      ${m === 'back' ? alert('error', '同意書の出し直しをお願いします', '記入した同意書の画像がぼやけていて、保護者のお名前が読み取れませんでした。明るい場所で撮り直して、もう一度出してください。') : alert('warn', '18歳未満の方は、保護者の同意書が必要です', '入力された生年月日から、18歳未満と判定しました。同意書を確認できるまで、商品の販売と報酬の受け取りはできません。')}
      <form data-submit="consent" data-role="${role}" novalidate>
      ${box('① 同意書を印刷する', `<p>書式をダウンロードして印刷し、保護者の方が自筆で記入してください。</p>${btn({ label: '書式をダウンロード（PDF）', action: 'download', data: { f: '保護者同意書.pdf' }, variant: 'sub' })}`)}
      ${box('② 保護者の情報', `<div class="s-two">${f({ name: 'gname', label: '保護者のお名前', required: 1, ph: '山田 花子', sample: '山田 花子' })}${f({ name: 'grel', label: '続柄', required: 1, type: 'select', sample: '1', options: [['', '選んでください'], ['1', '父'], ['2', '母'], ['3', 'そのほかの法定代理人']] })}${f({ name: 'gmail', label: '保護者のメールアドレス', required: 1, type: 'email', rule: 'mail', ph: 'example@mail.com', sample: 'hanako@example.com', hint: '同意を確かめるメールを送ります' })}${f({ name: 'gtel', label: '保護者の電話番号', required: 1, type: 'tel', mode: 'tel', rule: 's-tel0', ph: '090-0000-0000', sample: '090-0000-0000' })}</div>`)}
      ${box('③ 書類を出す', `<p>スマホで撮った写真でも出せます。画像・PDF（1つ10MBまで）</p><div class="s-slots">${slot('cons', '記入した同意書', '画像・PDFを選ぶ')}${slot('gid', '保護者の本人確認書類', '運転免許証・マイナンバーカード（表面）など')}</div>`)}
      ${UI.check({ name: 'agree', required: 1, label: '保護者の同意を得たうえで、上の内容を提出します' })}
      <div class="c-btns">${btn({ label: '生年月日を直す', href: idn, variant: 'sub' })}${btn({ label: '同意書を提出する', submit: true, testid: 'consent-send' })}</div></form>`;
  }
  const consentNg = () => document.getElementById('f-cons') ? [['f-cons', picked('cons') ? '' : '記入した同意書を選んでください'], ['f-gid', picked('gid') ? '' : '保護者の本人確認書類を選んでください']] : [];
  const slot = (id, t, small) => `<div class="c-field s-slot"><button type="button" class="s-drop" id="f-${id}" data-label="${t}" data-action="s-pick"><b>${t}</b><small>${small}</small></button><p class="c-field__e" id="f-${id}-e"></p></div>`;
  const picked = id => (document.getElementById('f-' + id) || { dataset: {} }).dataset.on;
  const papers = () => `<p>運転免許証・マイナンバーカード（表面のみ）・パスポートのいずれか。スマホで撮影してアップロードできます。</p><div class="s-slots">${slot('front', '表面', '画像を選ぶ／ドラッグ＆ドロップ')}${slot('back', '裏面', 'マイナンバーカードは不要です')}<div class="s-qr"><span aria-hidden="true">QR</span><small>スマホで撮影する</small></div></div>`;
  // 個人か法人か。選ぶと、出す書類が変わる（?who=corp で法人の状態を開ける）
  const isCorp = () => UI.q().get('who') === 'corp';
  const who = () => choice('who', '登録する人', [['person', '個人・個人事業主', '本人の書類を出します'], ['corp', '法人', '登記事項証明書と、代表者の書類を出します']], isCorp() ? 'corp' : 'person');
  const corpPapers = () => { const f = UI.field; return `${f({ name: 'cname', label: '法人名', required: 1, ph: '株式会社○○', sample: '株式会社サンプル', hint: '登記と同じ名前を入れてください' })}${f({ name: 'cadr', label: '本店の所在地', required: 1, ph: '東京都○○区…', sample: '東京都○○区1-2-3', hint: '登記と同じ所在地を入れてください' })}${f({ name: 'crep', label: '代表者のお名前', required: 1, ph: '山田 太郎', sample: '山田 太郎' })}
    <h3>法人の書類</h3><div class="s-slots">${slot('reg', '登記事項証明書', '履歴事項全部証明書・発行から3か月以内・全ページ')}</div><h3>代表者の本人確認書類</h3>${papers()}<div class="s-slots">${slot('adr', '代表者の住所がわかる書類', '公共料金の領収書など・発行から3か月以内')}</div>${UI.tbd('法人に出してもらう書類の種類と、登記事項証明書の期限（3か月）')}${UI.tbd('法人の代表者以外の担当者が登録するときの、委任状などの扱い')}${UI.tbd('法人の代表者が18歳未満のときの扱い')}`; };
  const idForm = () => who() + (isCorp() ? corpPapers() : birth() + papers());
  const idNg = () => [['f-reg', '登記事項証明書'], ['f-front', '書類の表面'], ['f-adr', '代表者の住所がわかる書類']].filter(([id]) => document.getElementById(id)).map(([id, t]) => [id, picked(id.slice(2)) ? '' : t + 'を選んでください']);
  // 切り替えても、下の口座などに入れた内容は残す
  function idWho(el) { const p = UI.q(), keep = [...el.form.elements].filter(e => e.name && e.type !== 'radio').map(e => [e.name, e.value]); if (el.value === 'corp') p.set('who', 'corp'); else p.delete('who'); history.replaceState(null, '', location.pathname.split('/').pop() + (p.toString() ? '?' + p : '')); APP.rerender(`[name=who][value=${el.value}]`); keep.forEach(([k, v]) => { const e = document.querySelector(`main form [name=${k}]`); if (e) e.value = v; }); }
  const talk = (l, mine, names) => `<ol class="s-talk">${l.map(([w, t, b, f]) => `<li class="s-talk--${w === mine ? 'me' : 'you'}"><p><b>${names[w === mine ? 0 : 1]}</b><small>${t}</small></p><p>${esc(b).replace(/\n/g, '<br>')}</p>${f ? `<p>${UI.act('📎 ' + f, 'download', { f })}</p>` : ''}</li>`).join('')}</ol>`;
  const attach = () => '<div class="c-field"><p class="s-lab">ファイル<span class="c-tag">任意</span></p><button type="button" class="s-drop s-drop--s" id="f-att" data-action="s-pick"><b>ファイルを選ぶ</b><small>画像・PDF（10MBまで）</small></button></div>';
  return { isCorp, idForm, idNg, idWho, birth, birthNg, isMinor, minor, minorBar, MST, consent, consentNg, range, period, perInput, bank, slot, picked, papers, talk, attach, table, top, up, stats, bill, box, note, choice, filter, sel, inp, pager, ups };
})();
