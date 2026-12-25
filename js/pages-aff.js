/* ===== アフィリエイターの画面 =====
   枠・表・入力は販売者の画面と同じ部品（SUI）を使う。数字は aff.js（AFL）で計算する。 */
window.PAGES = window.PAGES || {};
(function () {
  const { esc, yen, q, url, btn, link, act, field, check, alert, tbd, empty, status, dialog, dl, cover } = UI, A = AFL, P = window.PAGES;
  const { table, top, up, stats, bill, box, note, choice, filter, sel, inp, pager, period, range, perInput, bank, papers, talk, attach, picked } = SUI, minus = SEL.minus;
  const page = (k, title, render, x) => { P[k] = Object.assign({ title, shell: 'aff', guard: 'aff', render }, x); };
  const name = id => esc(DATA.product(id).name), y = n => '¥' + yen(n), pct = (a, b) => b ? (a / b * 100).toFixed(2) + '%' : '—';
  const per = o => `${o.month ? '毎月' : ''}${y(o.per)}`, rate = o => `<b>${o.rate}%</b>（${per(o)}）${o.special ? ' ' + status('特別報酬', 'on') : ''}`;
  const day = s => s.slice(5), SAMPLE = [A.TODAY.slice(0, 8) + '01', A.TODAY];
  // 日別の棒グラフ。1日の値が多いときは7日ずつまとめる
  function bars(t, list, unit) {
    let l = list; if (l.length > 31) { l = []; for (let i = 0; i < list.length; i += 7) { const g = list.slice(i, i + 7); l.push([g[0][0] + '〜', g.reduce((a, x) => a + x[1], 0)]); } }
    const hi = Math.max(1, ...l.map(x => x[1])), e = Math.pow(10, Math.floor(Math.log10(hi))), cap = hi <= 4 ? 4 : [1, 2, 4, 6, 8, 10].map(x => x * e).find(x => x >= hi), step = Math.ceil(l.length / 5);
    return `<div><h3>${t}</h3><div class="s-bars" role="img" aria-label="${t}。いちばん多い${list.length > 31 ? '週' : '日'}は${yen(hi)}${unit}"><span class="s-bars__y"><i>${yen(cap)}${unit}</i><i>${yen(cap / 2)}</i><i>0</i></span><ul>${l.map(([d, v], i) => `<li data-tip="${d}　${yen(v)}${unit}"><i style="height:${v / cap * 100}%"></i>${i % step === 0 ? `<small>${d.replace('〜', '')}</small>` : ''}</li>`).join('')}</ul></div></div>`;
  }
  const copyRow = (u, id) => `<div class="a-url"><input type="text" readonly value="${esc(u)}" aria-label="紹介リンク" id="${id}">${btn({ label: 'コピーする', action: 'a-copy', data: { for: id }, testid: 'copy-' + id })}${btn({ label: '共有する', action: 'a-share', data: { for: id }, variant: 'sub' })}</div>`;
  const RULE = ['「必ず稼げる」など、成果を約束する表現は使えません', '広告であることがわかるように表示してください（ステマ規制）', '販売者が禁止している方法（リスティング広告など）は使えません'];
  const go = o => A.has(o.id) ? btn({ label: 'リンクを見る', href: url('a-link', { id: o.id }), variant: 'sub', size: 's' }) : A.can(o) ? btn({ label: 'リンクを作る', action: 'a-make', data: { id: o.id }, size: 's', testid: 'make-' + o.id }) : link('購入すると紹介できます', url('product', { id: o.id, from: UI.here() }));

  /* A01 ホーム */
  page('a-home', 'ホーム', () => {
    const news = box('運営からのお知らせ', `<ul class="s-news"><li><time>12/15</time>${link('年末年始のお支払いスケジュールについて', url('news-detail', { id: 'n8' }))}</li><li><time>12/01</time>${link('紹介するときの表現のルール（誇大な表現の禁止）を更新しました', url('news-detail', { id: 'n9' }))}</li></ul>`, { cls: 'c-box--in', side: `<a class="c-more" href="${url('news', { kind: 'アフィリエイター向け' })}">すべて見る ›</a>` });
    const l = A.good(), made = A.made(), fresh3 = A.catalog().filter(o => !A.has(o.id) && A.can(o)).sort((a, b) => b.p.listed.localeCompare(a.p.listed)).slice(0, 3);
    if (A.fresh() && !(A.bank() && made.length)) {
      const steps = [[true, 'アフィリエイターの登録', '利用条件への同意が終わりました'], [made.length > 0, '商品を探してリンクを作る', '誰でも紹介できる商品と、購入した人だけの商品があります', url('a-find'), '商品を探す'], [A.bank(), '振込先を登録する', '報酬を受け取るために必要です', url('a-profile', {}, 'bank'), '登録する']], now = steps.findIndex(x => !x[0]);
      return `${top('ようこそ、ブログ研究所さん', `紹介をはじめるまでに、あと${steps.filter(x => !x[0]).length}つです`)}<ol class="s-start">${steps.map(([ok, t, b, h, a], n) => `<li class="${ok ? 'is-ok' : ''}"><i aria-hidden="true">${ok ? '✓' : n + 1}</i><div><h2>${t}</h2><p>${b}</p></div>${ok ? status('済み', 'on') : btn({ label: a, href: h, variant: n === now ? 'main' : 'sub' })}</li>`).join('')}</ol>${news}`;
    }
    const nx = A.next(), cl = A.days(...SAMPLE).reduce((a, d) => a + A.clicks(d), 0), before = A.days('2026/11/01', '2026/11/17').reduce((a, d) => a + A.clicks(d), 0), gap = before ? Math.round((cl / before - 1) * 100) : 0;
    const todo = A.todo();
    const best = made.map(p => ({ p, l: l.filter(o => o.p === p) })).filter(x => x.l.length).sort((a, b) => b.l.length - a.l.length || A.sum(b.l) - A.sum(a.l)).slice(0, 3);
    return `${top('こんにちは、ブログ研究所さん', '', btn({ label: '紹介する商品を探す', href: url('a-find') }))}
      ${box(`やること（${todo.length}件）`, todo.length ? `<ul class="s-todo">${todo.map(([t, b, a, h]) => `<li><a href="${esc(h)}"><span><b>${t}</b><small>${b}</small></span><em>${a} ›</em></a></li>`).join('')}</ul>` : '<p>いま、やることはありません。</p>')}
      ${stats([['今月のクリック', yen(cl) + '回', before ? `先月同日比 ${gap < 0 ? '−' : '+'}${Math.abs(gap)}%` : ''], ['今月の成約', l.length + '件', '成約率 ' + pct(l.length, cl)], ['今月の報酬見込み', y(A.open()), '確定前（返金があれば差し引き）'], ['次回のお支払い', nx ? y(nx.paid) : '¥0', nx ? `${nx.pay}（${nx.t.slice(5)}確定分）` : 'まだありません']])}
      <div class="s-half">${box('成約の多い商品（今月）', best.length ? `<ul class="s-recent a-best">${best.map(x => `<li><a href="${url('a-link', { id: x.p })}">${name(x.p)}</a><small>${x.l.length}件</small><b>${y(A.sum(x.l))}</b></li>`).join('')}</ul>` : '<p>まだ成約はありません。</p>', { side: `<a class="c-more" href="${url('a-results', { view: 'item' })}">すべて見る ›</a>` })}
      ${box('新しく紹介できる商品', `<ul class="s-recent a-best">${fresh3.map(o => `<li><a href="${url('a-find', { q: o.p.name })}">${name(o.id)}</a><small>報酬${o.rate}%</small><b>${per(o)}</b></li>`).join('')}</ul>`, { side: `<a class="c-more" href="${url('a-find', { sort: 'new' })}">すべて見る ›</a>` })}</div>${news}`;
  });

  /* A02 紹介する商品を探す */
  page('a-find', '紹介する商品を探す', () => {
    const c = Object.fromEntries(['q', 'cat', 'sort', 'easy'].map(k => [k, (q().get(k) || '').trim()])), w = c.q.toLowerCase();
    let l = A.catalog().filter(o => (!w || (o.p.name + o.seller + o.p.lead).toLowerCase().includes(w)) && (!c.cat || o.p.cat === c.cat) && (!c.easy || A.can(o)));
    l.sort({ pay: (a, b) => b.per - a.per, rate: (a, b) => b.rate - a.rate, new: (a, b) => b.p.listed.localeCompare(a.p.listed) }[c.sort] || ((a, b) => b.p.buyers - a.p.buyers));
    const n = Math.max(1, Math.min(Math.ceil(l.length / 8) || 1, +q().get('p') || 1)), show = l.slice((n - 1) * 8, n * 8);
    tbd('成約率の計算のしかた（期間と、数が少ない商品の表示）'); tbd('継続課金の報酬を、続いている間ずっと払うか');
    return `${top('紹介する商品を探す', '販売者が紹介を受け付けている商品だけが並びます')}
      ${filter('a-find', inp('q', '商品名・販売者名・キーワード', c.q, '例：文章', 's-f--w') + sel('cat', 'カテゴリ', [['', 'すべて']].concat(Object.entries(DATA.cats).map(([k, x]) => [k, x.name])), c.cat) + sel('sort', '並び替え', [['', '成約が多い順'], ['pay', '報酬が高い順'], ['rate', '報酬率が高い順'], ['new', '新着順']], c.sort) + `<label class="a-easy"><input type="checkbox" name="easy" value="1"${c.easy ? ' checked' : ''}><span>すぐ紹介できるものだけ</span></label>`)}
      <p class="s-count"><b data-testid="count">${l.length}件</b></p>
      ${l.length ? table([['商品'], ['価格', 'n'], ['報酬'], ['成約率', 'n'], ['紹介の条件'], ['']], show.map(o => [`<span class="s-prod">${cover(o.p)}<span>${link(o.p.name, url('product', { id: o.id, from: UI.here() }))}<small>${esc(o.seller)}</small></span></span>`, (o.month ? '月額 ' : '') + y(o.price), rate(o) + (o.next ? `<br><small>${o.next.n}件売れたら${o.next.rate}%</small>` : ''), o.cv.toFixed(1) + '%', A.WHO[o.who], go(o)]), '紹介できる商品') + pager('a-find', c, l.length, 8, n) : empty('あてはまる商品はありません', '', btn({ label: '条件をはずす', href: url('a-find'), variant: 'sub' }))}
      ${note('報酬の決まり方', ['報酬は販売価格（税込）に対する割合で、販売者が商品ごとに決めます', '継続課金の商品は、続いている間、毎月報酬が発生します', '「購入した人だけ」の商品は、購入すると紹介できるようになります'])}`;
  });

  /* A03 紹介リンク。商品を選ばずに開いたときは、紹介中の商品の一覧 */
  const NAV = '紹介中の商品・リンク';
  page('a-link', NAV, () => {
    const id = q().get('id'), l = A.good();
    if (!id) {
      const made = A.made();
      return `${top(NAV, '紹介リンクを作った商品です。商品を選ぶと、リンクと成果を確かめられます', btn({ label: '紹介する商品を探す', href: url('a-find'), variant: made.length ? 'sub' : 'main' }))}
      ${made.length ? table([['商品'], ['今の報酬'], ['クリック', 'n'], ['成約', 'n'], ['報酬見込み', 'n'], ['']], made.map(p => { const o = A.offer(p), x = l.filter(r => r.p === p); return [`<span class="s-prod">${cover(DATA.product(p))}<span><b>${name(p)}</b><small>${DATA.sellers[DATA.product(p).seller].name}</small></span></span>`, o && o.open ? rate(o) : status(o && o.stop ? '販売停止中' : '受け付け終了', 'off'), yen(A.days(...SAMPLE).reduce((a, d) => a + A.clicks(d, p), 0)) + '回', x.length + '件', y(A.sum(x)), link('リンクを見る', url('a-link', { id: p }), { testid: 'link-' + p })]; }), NAV) + '<p class="u-note">クリックと成約は今月分です</p>' : empty('まだ紹介している商品はありません', '<p>商品を選ぶと、あなた専用の紹介リンクが作れます</p>', '')}`;
    }
    const o = A.offer(id), back = up(NAV, url('a-link'));
    if (!o || (!A.has(id) && !o.open)) return `${back}${top('紹介リンク')}${empty('この商品は、いま紹介できません', '', btn({ label: '紹介する商品を探す', href: url('a-find') }))}`;
    const info = `<a class="c-link" href="${url('seller', { id: o.p.seller })}">${esc(o.seller)}</a>　｜　${o.month ? '月額 ' : ''}${y(o.price)}　｜　報酬${o.rate}%（${o.month ? '毎月' : '1件'}${y(o.per)}）${o.special ? ' ' + status('特別報酬' + (o.end ? '　' + o.end.replace(/-/g, '/') + 'まで' : ''), 'on') : ''}`;
    const head = `${back}${top(o.p.name, info, btn({ label: '商品ページを見る ↗', href: url('product', { id }), variant: 'sub', blank: true }))}`;
    if (!A.has(id)) return `${head}${box('紹介リンクを作る', A.can(o) ? `<p>あなた専用の紹介リンクを作ります。</p><ul class="c-dots">${RULE.map(x => `<li>${x}</li>`).join('')}</ul>${btn({ label: 'リンクを作る', action: 'a-make', data: { id }, testid: 'make-' + id })}` : `<p>この商品は、購入した人だけが紹介できます。</p>${btn({ label: '商品ページへ', href: url('product', { id }) })}`)}`;
    const ms = A.memos(id), byMemo = m => { const g = l.filter(r => r.p === id && r.m === m); return g.length; }, hits = A.days(...SAMPLE).reduce((a, d) => a + A.clicks(d, id), 0), my = l.filter(r => r.p === id), g = A.gift(id), mats = A.mats(id), CL = { p01: [1204, 388] }[id];
    tbd('クリックから30日の数え方（別のリンクを踏んだときは、どちらの成果か）'); tbd('紹介するときのルールの文面（審査部・法務）');
    return `${head}${o.stop ? alert('warn', 'この商品は、いま販売を止めています', '紹介リンクを開いても購入できません。販売が再開すると、同じリンクがそのまま使えます。') : !o.open ? alert('warn', '紹介の受け付けが終わりました', 'これからの購入は成果になりません。すでに成約した分の報酬は変わりません。') : ''}
      ${box('あなた専用の紹介リンク', `${copyRow(o.url, 'u0')}<p class="u-note">このリンクから購入されると成果になります（クリックから30日以内の購入が対象）</p>${o.next ? `<p class="a-next"><b>あと${o.next.left}件</b>売れると、次の注文から報酬が<b>${o.next.rate}%</b>になります（いままで${o.total}件）</p>` : ''}`)}
      <section class="s-sec"><h2>この商品の成果（今月）</h2>${stats([['クリック', yen(hits) + '回'], ['成約', my.length + '件', '成約率 ' + pct(my.length, hits)], ['報酬見込み', y(A.sum(my)), '確定前']])}<p>${link('成約を1件ずつ見る', url('a-results', { item: id }))}</p></section>
      ${box('使う場所ごとにリンクを分ける', `<p>どこから売れたかがわかります（しなくても紹介できます）</p>${ms.length ? table([['メモ（使う場所）'], ['クリック', 'n'], ['成約', 'n'], ['']], ms.map(m => [esc(m.t), m.i > 9 ? '0' : yen(CL ? CL[m.i] : hits), m.i > 9 ? '0' : byMemo(m.i), act('コピー', 'a-copy', { u: o.url + '-' + (m.i + 1) })]), '使う場所ごとのリンク') : ''}<p>${btn({ label: '＋ 新しいリンクを作る', action: 'open', data: { for: 'd-memo' }, variant: 'sub', size: 's', testid: 'memo-open' })}</p>`)}
      <div class="s-half">${box('あなたの特典', g ? `<p><b>${esc(g.t)}</b><br><small>${esc(g.b)}</small></p><p class="u-note">あなたのリンクから買った人だけに渡しています</p>${btn({ label: '特典を直す', href: url('a-gift', { id }), variant: 'sub', size: 's' })}` : `<p>あなたのリンクから買った人だけに渡せる特典を付けられます</p>${btn({ label: '特典を付ける', href: url('a-gift', { id }), variant: 'sub', size: 's' })}`, { side: g ? status('付けています', 'on') : status('まだ付けていません') })}
      ${box('紹介用の素材', `${mats.length ? `<ul class="a-mats">${mats.map(([m, s]) => `<li><span>${esc(m)}　<small>${s}</small></span>${act('ダウンロード', 'download', { f: m + '.png' })}</li>`).join('')}</ul>` : '<p>販売者が用意した画像はまだありません。</p>'}<p class="u-note">紹介文の例</p><p id="phrase">${esc(A.phrase[id] || o.p.lead)}</p>${act('紹介文をコピー', 'a-copy', { u: A.phrase[id] || o.p.lead })}`)}</div>
      ${note('紹介するときのルール', RULE)}
      ${dialog('d-memo', '新しいリンクを作る', `<form data-submit="a-memo" data-id="${id}" novalidate>${field({ name: 'memo', label: 'メモ（使う場所）', required: 1, max: 40, ph: '例：ブログ記事「文章のコツ」', hint: '自分だけに見えます。40文字まで', sample: 'SNSの固定投稿' })}<div class="c-btns">${btn({ label: 'やめる', action: 'close', variant: 'sub' })}${btn({ label: '作る', submit: true, testid: 'memo-do' })}</div></form>`)}`;
  });

  /* A04 成果 */
  page('a-results', '成果', () => {
    const c = Object.fromEntries(['per', 'item', 'view', 'from', 'to'].map(k => [k, q().get(k) || ''])), [a, b] = range(c);
    const all = A.rows(a, b).filter(o => !c.item || o.p === c.item), ok = all.filter(A.isGood), ds = A.days(a, b), cl = ds.map(d => [day(d), A.clicks(d, c.item)]), sv = ds.map(d => [day(d), ok.filter(o => o.ym === d).length]), hits = cl.reduce((x, r) => x + r[1], 0);
    const wait = ok.filter(o => o.st !== 'done'), done = ok.filter(o => o.st === 'done'), n = Math.max(1, Math.min(Math.ceil(all.length / 8) || 1, +q().get('p') || 1));
    const group = (key, label) => { const m = new Map(); all.forEach(o => { const k = key(o); if (!m.has(k)) m.set(k, { o, l: [] }); if (A.isGood(o)) m.get(k).l.push(o); }); return [...m.values()].sort((x, z) => z.l.length - x.l.length).map(x => label(x.o, x.l)); };
    tbd('報酬が確定するまでの日数'); tbd('クリックの数え方（同じ人の2回目以降を数えるか）');
    const tbl = c.view === 'item' ? table([['商品'], ['クリック', 'n'], ['成約', 'n'], ['成約率', 'n'], ['報酬', 'n']], group(o => o.p, (o, l) => { const k = ds.reduce((x, d) => x + A.clicks(d, o.p), 0); return [link(DATA.product(o.p).name, url('a-link', { id: o.p })), yen(k) + '回', l.length + '件', pct(l.length, k), y(A.sum(l))]; }), '商品ごとの成果')
      : c.view === 'link' ? table([['リンクのメモ'], ['商品'], ['成約', 'n'], ['報酬', 'n']], group(o => o.p + A.memoName(o), (o, l) => [esc(A.memoName(o)), name(o.p), l.length + '件', y(A.sum(l))]), 'リンクごとの成果')
        : table([['成約日時'], ['商品'], ['リンクのメモ'], ['売上', 'n'], ['報酬', 'n'], ['状態']], all.slice((n - 1) * 8, n * 8).map(o => [`${o.date} ${o.time}`, link(DATA.product(o.p).name, url('a-link', { id: o.p })) + (o.st === 'keep' ? '<br><small>1回目</small>' : ''), esc(A.memoName(o)), y(o.price), y(o.pay), status(...A.ST[o.st])]), '成約の一覧') + pager('a-results', c, all.length, 8, n);
    return `${top('成果', '紹介リンクからのクリックと成約です', btn({ label: 'CSVで書き出す', action: 'download', data: { f: '成果.csv' }, variant: 'sub' }))}
      ${filter('a-results', period(c) + sel('item', '商品', [['', 'すべての商品']].concat(A.made().map(p => [p, DATA.product(p).name])), c.item) + sel('view', '表示', [['', '成約ごと'], ['item', '商品ごと'], ['link', 'リンクごと']], c.view))}
      ${stats([['クリック', yen(hits) + '回', `${day(a)}〜${day(b)}`], ['成約', ok.length + '件', '成約率 ' + pct(ok.length, hits)], done.length && !wait.length ? ['報酬（確定）', y(A.sum(done))] : ['報酬（未確定）', y(A.sum(wait)), done.length ? `ほかに確定 ${y(A.sum(done))}` : '返金期間が過ぎると確定'], ['取り消し', all.length - ok.length + '件', '返金・キャンセルによる']])}
      ${all.length || hits ? `${box('クリックと成約の推移', `<div class="s-half">${bars('クリック', cl, '回')}${bars('成約', sv, '件')}</div>${UI.acc('数字で見る', table([['日'], ['クリック', 'n'], ['成約', 'n']], cl.map(([d, v], i) => [d, yen(v) + '回', sv[i][1] + '件']), '日別のクリックと成約'))}`)}<section class="s-sec"><h2>${{ item: '商品ごと', link: 'リンクごと' }[c.view] || '成約の一覧'}</h2>${all.length ? tbl : empty('この期間の成約はありません')}</section>` : empty('まだ成果はありません', '<p>紹介リンクからクリックや購入があると、ここに出ます</p>', btn({ label: '紹介中の商品・リンクへ', href: url('a-link') }))}
      <p class="u-note">無料オファーと2ティア報酬は、ここには入りません。合計は${link('報酬・お支払い', url('a-payments'))}で見られます</p>
      ${note('報酬が確定するまで', ['成約 → 未確定（返金を受け付ける期間）→ 確定 → 月末で締めて、翌々月25日にお支払い', '返金になった場合は取り消しになり、報酬は発生しません'])}`;
  }, { input: perInput });

  /* A05 報酬・お支払い */
  const payBill = x => bill([[`商品の紹介（${x.n}件）`, y(x.goods)], x.off && [`無料オファーの紹介（${x.offN}登録）`, y(x.off)], x.tier && ['2ティア報酬', y(x.tier)], x.carry && ['前の月からの繰り越し', y(x.carry)], ['源泉徴収税（10.21%）', A.corp() ? '対象外（法人）' : minus(x.tax)], ['振込手数料', '¥0'], ['お支払い額', y(x.paid), 1]].filter(Boolean));
  page('a-payments', '報酬・お支払い', () => {
    const l = A.pays(), nx = A.next(), bk = A.bank(); tbd('締め日・最低額と、販売者の売上と合わせて払うか'); tbd('源泉徴収は「する」前提。対象になる報酬と税額の出し方');
    return `${top('報酬・お支払い', '確定した報酬を月末で締めて、翌々月25日にお支払いします', l.length ? btn({ label: '支払明細をダウンロード', action: 'download', data: { f: '支払明細_2026.csv' }, variant: 'sub' }) : '')}
      ${bk || !l.length ? '' : alert('warn', '振込先が未登録のため、確定した報酬をお支払いできません', '12/20までに登録すると、12/25のお支払いに間に合います。', btn({ label: '振込先を登録する', href: url('a-profile', {}, 'bank'), size: 's' }))}
      ${stats([['確定済み・未払い', y(A.owed()), nx ? `次回は${nx.pay}` : ''], ['未確定', y(A.open()), '今月の報酬見込み'], ['振込先', bk ? '登録済み' : '未登録', bk ? link('変更する', url('a-profile', {}, 'bank')) : '登録しないとお支払いできません']])}
      ${nx ? box(`次回のお支払いの内訳（${nx.t.slice(5)}確定分）`, `<p>${status(nx.pay + ' お支払い予定', 'wait')}</p>${payBill(nx)}`) : ''}
      ${box('未確定の内訳（12月）', bill([[`商品の紹介（${A.good().length}件）`, y(A.sum(A.good()))], [`無料オファーの紹介（${A.offers().reduce((a, o) => a + o.n, 0)}登録）`, y(A.offerPay())], ['2ティア報酬', y(A.tierOpen())], ['合計', y(A.open()), 1]]))}
      <section class="s-sec"><h2>月ごとのお支払い</h2>${l.length ? table([['確定した月'], ['報酬', 'n'], ['差し引き', 'n'], ['お支払い額', 'n'], ['支払日'], ['']], l.slice().reverse().map(x => [x.t, y(x.got), x.over ? '—' : A.corp() ? '¥0' : minus(x.tax), x.over ? '—' : y(x.paid) + (x.carry ? '<br><small>繰り越し分を含む</small>' : ''), x.over ? '繰り越し（5,000円未満のため）' : x.pay + '（予定）', x.over ? '—' : link('明細を見る', url('a-payout', { m: x.k }))]), '月ごとのお支払い') : empty('まだお支払いはありません', '<p>報酬が確定すると、ここにお支払い額が出ます</p>')}</section>
      ${note('お支払いについて', ['報酬が5,000円未満の月は、翌月に繰り越します', '販売もしている場合、販売者の売上とは別にお支払いします', '個人の方は、報酬から源泉徴収税を差し引きます'])}`;
  });

  /* A09 お支払いの明細 */
  page('a-payout', 'お支払いの明細', () => {
    const x = A.pays().find(m => m.k === (q().get('m') || '2026-11') && !m.over), back = up('報酬・お支払い', url('a-payments')); if (!x) return `${back}${top('お支払いの明細')}${empty('この月のお支払いはありません', '', btn({ label: '報酬・お支払いへ', href: url('a-payments') }))}`;
    const l = A.month(x.k), n = Math.max(1, Math.min(Math.ceil(l.length / 8), +q().get('p') || 1)); tbd('支払調書を出す対象と時期');
    return `${back}${top(x.t + '確定分の明細')}<p class="s-under">${status(x.pay + ' お支払い予定', 'wait')}</p>${box('', payBill(x))}
      <section class="s-sec"><h2>商品の紹介の明細（${l.length}件）</h2>${table([['成約日'], ['商品'], ['リンクのメモ'], ['売上', 'n'], ['報酬', 'n']], l.slice((n - 1) * 8, n * 8).map(o => [o.date, name(o.p), esc(A.memoName(o)), y(o.price), y(o.pay)]), '成約ごとの明細')}${pager('a-payout', { m: x.k }, l.length, 8, n)}</section>
      <div class="c-btns">${btn({ label: '明細をダウンロード（CSV）', action: 'download', data: { f: `支払明細_${x.k}.csv` }, variant: 'sub' })}${btn({ label: '支払調書（PDF）', action: 'download', data: { f: '支払調書_2026.pdf' }, variant: 'sub' })}</div>`;
  });

  /* A06 登録情報・振込先 */
  page('a-profile', '登録情報・振込先', () => {
    const bk = A.bank(), fr = A.fresh(), idn = fr && (Store.af().idn || Store.sel().idn), sb = Store.isSeller() && (!SEL.fresh() || Store.sel().idn), v = x => fr ? '' : x, m = Object.assign({ sale: 1, offer: 1, msg: 1 }, Store.af().mails); tbd('成約の速報は1件ごとか、まとめて送るか'); tbd('アフィリエイターだけの人の本人確認をいつ求めるか');
    return `${top('登録情報・振込先')}${stats([['本人確認', idn ? '確認中' : fr ? '未提出' : '確認済み', fr && !idn ? link('書類を出す', url('a-identity')) : ''], ['振込先', bk ? '登録済み' : '未登録'], ['インボイス登録番号', '未入力', '任意（販売者と共通）']])}
      <form class="c-box" data-submit="a-info" novalidate><h2>アフィリエイターの情報</h2><div class="s-two">${field({ name: 'dname', label: '表示名', required: 1, value: 'ブログ研究所', hint: '販売者の画面で、アフィリエイターとして表示されます' })}${field({ name: 'kind', label: '個人・法人', required: 1, type: 'select', value: A.corp() ? 'c' : 'p', options: [['p', '個人・個人事業主'], ['c', '法人']], hint: '個人の方は、報酬から源泉徴収します' })}</div>${field({ name: 'site', label: '紹介に使うサイト・媒体', required: 1, rule: 's-url', value: v('https://blog.example.com'), ph: 'https://', sample: 'https://blog.example.com' })}${field({ name: 'inv', label: 'インボイス登録番号', optional: 1, rule: 's-inv', ph: 'T1234567890123', sample: 'T1234567890123' })}${btn({ label: '保存する', submit: true, testid: 'info-do' })}</form>
      <form class="c-box" id="bank" data-submit="a-bank" novalidate><div class="s-box__h"><h2>報酬の振込先</h2>${bk ? status('登録済み', 'on') : status('未登録', 'wait')}</div>${sb && !bk ? `<p>販売者として登録した振込先（○○銀行 △△支店）を、そのまま使えます　${act('販売者と同じ振込先にする', 'a-bank-same')}</p>` : ''}${bank(bk && !fr)}${btn({ label: bk ? '振込先を変更する' : '振込先を登録する', submit: true, testid: 'bank-do' })}</form>
      <form class="c-box" id="mails" data-submit="a-mails" novalidate><h2>メールの受け取り</h2>${check({ name: 'sale', label: '成約の速報', checked: m.sale })}${check({ name: 'offer', label: '無料オファーの登録の速報', checked: m.offer })}${check({ name: 'msg', label: '販売者からのメッセージ', checked: m.msg })}<p class="u-note">お支払いや本人確認など、大事なお知らせは止められません</p>${btn({ label: '保存する', submit: true, variant: 'sub', testid: 'mails-do' })}</form>
      ${note('そのほかの手続き', [`登録の名義を別の人・法人へ変えるときは、${link('名義譲渡の手続き', url('a-transfer'))}へ`, Store.isSeller() ? `同じアカウントで販売者としても使えます。${link('販売者の画面へ', url('s-home'))}` : `同じアカウントで販売者としても登録できます。${link('販売をはじめる', url('start-seller'))}`])}`;
  });

  /* A10 名義譲渡 */

  page('a-transfer', '名義譲渡の手続き', () => {
    tbd('名義譲渡の確認にかかる日数'); const back = up('登録情報・振込先', url('a-profile')), flow = '<p class="s-flow">流れ：① 申し込む → ② 名義譲渡合意書を郵送 → ③ Shelfyが書類を確認（不備があればお知らせ）→ ④ 名義を変更</p>';
    if (Store.af().trans) return `${back}${top('名義譲渡の手続き')}${alert('ok', '申し込みを受け付けました', '次は、名義譲渡合意書を郵送してください。書類が届くと、確認を始めます。')}${flow}<div class="c-btns">${btn({ label: '合意書のひな形をダウンロード', action: 'download', data: { f: '名義譲渡合意書.pdf' }, variant: 'sub' })}${btn({ label: 'ホームへ', href: url('a-home') })}</div>`;
    return `${back}${top('名義譲渡の手続き', '登録している名義を、別の個人・法人へ変える手続きです。表示名や振込先だけの変更は「登録情報・振込先」から行えます')}
      <form data-submit="a-transfer" novalidate>${box('いまの名義', `<div class="s-two">${field({ name: 'okind', label: '名義の区分', readonly: 1, value: '個人・個人事業主' })}${field({ name: 'oname', label: '名義（登録している名前・法人名）', readonly: 1, value: '山田 太郎' })}</div><p class="u-note">いまの登録内容が入っています</p>`)}
      ${box('新しい名義', `<div class="s-two">${field({ name: 'nkind', label: '名義の区分', required: 1, type: 'select', options: [['', '選んでください'], ['c', '法人'], ['p', '個人・個人事業主']] })}${field({ name: 'nname', label: '新しい名義（名前・法人名）', required: 1, ph: '例：合同会社ヤマダ', sample: '合同会社ヤマダ' })}<div class="c-field"><p class="s-lab">新しい名義の人の本人確認書類・登記簿<span class="c-tag c-tag--must">必須</span></p><div class="s-slot"><button type="button" class="s-drop" id="f-doc" data-label="本人確認書類・登記簿" data-action="s-pick"><b>ファイルを選ぶ</b><small>スマホで撮影も可</small></button><p class="c-field__e" id="f-doc-e"></p></div></div>${field({ name: 'sent', label: '名義譲渡合意書を郵送した日', type: 'date', hint: '送ったら入力' })}</div>`)}
      ${flow}${check({ name: 'agree', required: 1, html: `<a class="c-link" href="${url('terms')}" target="_blank" rel="noopener">規約</a>と<a class="c-link" href="${url('privacy')}" target="_blank" rel="noopener">プライバシーポリシー</a>に同意して申し込みます` })}${btn({ label: '申し込む', submit: true, testid: 'trans-do' })}</form>`;
  }, { check: () => [['f-doc', picked('doc') ? '' : '書類を選んでください']] });

  /* A07 無料オファー */
  page('a-offers', '無料オファーを紹介する', () => {
    const l = A.offers(), stop = l.some(o => o.stop); tbd('同じ人の重複登録など、報酬にしない登録の判定基準');
    return `${top('無料オファーを紹介する', '登録1件ごとに報酬が出ます。購入につながらなくても報酬になります')}
      ${stop ? alert('warn', '山田コンテンツの無料オファーは、報酬の付与が止まっています', '販売者の前払い残高がなくなったためです。止まっている間の登録は、報酬になりません。') : ''}
      ${stats([['今月の登録', l.reduce((a, o) => a + o.n, 0) + '件'], ['今月の報酬見込み', y(A.offerPay()), '確定前']])}
      ${table([['オファー'], ['販売者'], ['報酬', 'n'], ['今月の登録', 'n'], ['']], l.map(o => [link(o.t, url('offer', { id: o.id, from: UI.here() })), o.s, o.pay ? `1登録 ${y(o.pay)}` : 'なし', o.n || '—', o.stop ? status('報酬の付与を停止中', 'wait') : o.pay ? btn({ label: 'リンクを作る', action: 'open', data: { for: 'd-' + o.id }, size: 's', testid: 'offer-' + o.id }) : '報酬なし']), '無料オファー')}
      ${note('報酬にならないとき', ['販売者の前払い残高がなくなると、報酬の付与が止まります（この画面でお知らせします）', '同じ人の重複登録や、自分での登録は報酬になりません'])}
      ${l.filter(o => o.pay && !o.stop).map(o => dialog('d-' + o.id, '紹介リンク', `<p><b>${o.t}</b>（1登録 ${y(o.pay)}）</p>${copyRow(o.url, 'u-' + o.id)}<ul class="c-dots">${RULE.map(x => `<li>${x}</li>`).join('')}</ul>`, btn({ label: '閉じる', action: 'close', variant: 'sub' }))).join('')}`;
  });

  /* A11 特典を付ける */
  page('a-gift', '特典を付ける', () => {
    const id = q().get('id') || 'p01', o = A.offer(id); if (!o || !A.has(id)) return `${up(NAV, url('a-link'))}${top('特典を付ける')}${empty('先に紹介リンクを作ってください', '', btn({ label: '紹介する商品を探す', href: url('a-find') }))}`;
    const g = A.gift(id), how = g ? g.how : 'file'; tbd('特典の事前確認（審査）をするか'); tbd('特典についての問い合わせを、だれが受けるか');
    return `${up(o.p.name, url('a-link', { id }))}${top(g ? '特典を直す' : '特典を付ける', 'あなたの紹介リンクから買った人だけに渡せる特典です。1つの商品に1つ付けられます')}
      <form class="c-box" data-submit="a-gift" data-id="${id}" novalidate>${field({ name: 'gt', label: '特典の名前', required: 1, max: 100, value: g ? g.t : '', ph: '例：見出しの型 30選', hint: '100文字まで', sample: '見出しの型 30選' })}${field({ name: 'gb', label: '説明', required: 1, type: 'textarea', rows: 3, value: g ? g.b : '', ph: '何が手に入るか', hint: '購入した人に表示されます', sample: 'すぐ使える見出しの例を30個まとめました。' })}
      ${choice('how', '渡し方', [['file', 'ファイル'], ['text', 'テキスト（URL・合言葉など）']], how, 's-choice--2')}
      <div data-how="file"${how === 'file' ? '' : ' hidden'}><p class="s-lab">ファイル<span class="c-tag c-tag--must">必須</span></p><div class="s-slot"><button type="button" class="s-drop" id="f-gfile" data-label="ファイル" data-action="s-pick"${g && g.how === 'file' ? ' data-on="1"' : ''}><b>ファイルを選ぶ</b><small>${g && g.how === 'file' ? `✓ ${esc(g.t)}.pdf（登録済み。選び直すと入れ替わります）` : 'PDF・画像・ZIP（100MBまで）'}</small></button><p class="c-field__e" id="f-gfile-e"></p></div></div>
      <div data-how="text"${how === 'text' ? '' : ' hidden'}><div class="c-field"><label for="f-gx">渡す内容<span class="c-tag c-tag--must">必須</span></label><textarea id="f-gx" name="gx" rows="3" aria-describedby="f-gx-e" data-sample="https://example.com/gift　合言葉：みだし30">${esc(g && g.how === 'text' ? g.x : '')}</textarea><p class="c-field__e" id="f-gx-e"></p></div></div>
      <div class="s-edit__b">${g ? btn({ label: '特典を消す', action: 'open', data: { for: 'd-gdel' }, variant: 'danger', testid: 'gift-del' }) : '<span></span>'}${btn({ label: g ? '保存する' : '特典を登録する', submit: true, testid: 'gift-do' })}</div></form>
      ${note('特典の届き方', ['支払いが確認できると、購入者の「購入した商品」に「アフィリエイターからの特典」として出ます', '販売者が付けた特典とは分けて表示されます', '内容を変えると、すでに買った人にも新しい内容が出ます'])}
      ${g ? dialog('d-gdel', '特典を消しますか？', `<p><b>${esc(g.t)}</b></p><p>すでに買った人の画面からも消えます。元に戻せません。</p>`, btn({ label: 'やめる', action: 'close', variant: 'sub' }) + btn({ label: '消す', action: 'a-gift-del', data: { id }, variant: 'danger', testid: 'gift-del-do' })) : ''}`;
  }, { input(el) { if (el.name === 'how') APP.$$('[data-how]').forEach(e => { e.hidden = e.dataset.how !== el.value; }); }, check: () => { const f = document.querySelector('[data-submit=a-gift]'); if (!f) return []; const t = f.how.value === 'text'; return [['f-gfile', !t && !picked('gfile') ? 'ファイルを選んでください' : ''], ['f-gx', t && !f.gx.value.trim() ? '入力してください' : '']]; } });

  /* A12 招待 */
  page('a-invite', 'アフィリエイターを招待する', () => {
    const l = A.invites(), now = l.filter(x => x[1].startsWith('2026/12')).length; tbd('2ティア報酬が続く期間と、招待した人が退会したときの扱い');
    return `${top('アフィリエイターを招待する', '招待した人が商品を紹介して売れると、あなたにも2ティア報酬が入ります')}
      ${box('あなた専用の招待リンク', `${copyRow('https://shelfy.example/invite/' + (A.fresh() ? 'nw-3c71' : 'blog-lab'), 'u-inv')}<p class="u-note">このリンクから登録した人が、あなたの招待した人になります</p>`)}
      ${stats([['招待したアフィリエイター', l.length + '人', now ? `今月 +${now}人` : ''], ['2ティア報酬（確定）', y(A.tierDone()), '返金を引いた額'], ['2ティア報酬（未確定）', y(A.tierOpen()), '今月分']])}
      <section class="s-sec"><h2>招待した人</h2>${l.length ? table([['アフィリエイター'], ['登録した日'], ['直近30日の成約', 'n'], ['これまでの成約', 'n']], l.map(x => [`<b>${x[0]}</b>`, x[1], x[2] + '件', x[3] + '件']), '招待した人') : empty('まだ招待した人はいません')}</section>
      ${note('2ティア報酬について', ['割合は、販売者が商品ごとに決めます（0〜10%）', '招待した人の名前と件数だけが見えます。売上や報酬の額は見えません'])}`;
  });

  /* A13 メッセージ */
  page('a-messages', 'メッセージ', () => {
    const l = A.messages();
    return `${top('メッセージ', '紹介している商品の販売者からのお知らせと、やりとりです', A.made().length ? btn({ label: '販売者に送る', href: url('a-message-new'), variant: 'sub', testid: 'aff-ask' }) : '')}
      ${l.length ? table([['状態'], ['販売者'], ['件名'], ['届いた日'], ['']], l.map(m => [m.open ? status('新着', 'on') : m.back ? status('返事済み') : status('既読', 'off'), m.who, `<b>${esc(m.t)}</b>`, m.day, link('読む', url('a-message', { id: m.id }), { testid: 'msg-' + m.id })]), 'メッセージ') : empty('まだメッセージはありません', '<p>紹介している商品の販売者からお知らせが届くと、ここに出ます</p>')}
      <p class="u-note">メールで受け取るかどうかは、${link('登録情報・振込先', url('a-profile'))}で変えられます</p>`;
  });

  /* A14 メッセージを読む・返事 */
  page('a-message', 'メッセージを読む', () => {
    const m = A.messages().find(x => x.id === (q().get('id') || 'm1')), back = up('メッセージ', url('a-messages')); if (!m) return `${back}${top('メッセージ')}${empty('このメッセージは見つかりませんでした', '', btn({ label: 'メッセージの一覧へ', href: url('a-messages') }))}`;
    if (m.open) Store.af({ read: Object.assign({}, Store.af().read, { [m.id]: m.got }) });   // 開いたら既読にする
    return `${back}${top(m.t)}${box('', dl([['相手', m.who + '（販売者）'], ['商品', m.p ? link(DATA.product(m.p).name, url('a-link', { id: m.p })) : '—']]))}
      ${talk(m.l, 'you', ['ブログ研究所（あなた）', esc(m.who)])}
      <form class="c-box" data-submit="a-reply" data-id="${m.id}" novalidate><h2>返事を書く</h2>${field({ name: 'body', label: '返事', required: 1, type: 'textarea', ph: '返事を書いてください', sample: 'ご連絡ありがとうございます。新しいバナーを使って紹介します。' })}${attach()}${btn({ label: '返事を送る', submit: true, testid: 'reply' })}<p class="u-note">返事は、この販売者だけに届きます</p></form>`;
  });

  /* A15 本人確認の書類を出す。販売者で確認が済んでいれば要らない */
  page('a-identity', '本人確認の書類を出す', () => {
    const back = up('登録情報・振込先', url('a-profile')), sent = A.fresh() ? Store.af().idn || Store.sel().idn : 0; tbd('アフィリエイターだけの人の本人確認をいつ求めるか'); tbd('本人確認の外部サービスは第2フェーズ');
    if (!A.fresh()) return `${back}${top('本人確認の書類を出す')}${alert('ok', '本人確認は済んでいます', '販売者として確認が済んでいるため、アフィリエイターの書類は要りません。')}<div class="c-btns">${btn({ label: '登録情報・振込先へ', href: url('a-profile') })}</div>`;
    return `${back}${top('本人確認の書類を出す', '報酬を受け取るために必要です。確認には2〜3営業日かかります')}${sent ? alert('ok', '書類を受け付けました', '確認が終わるとメールでお知らせします。') + `<div class="c-btns">${btn({ label: '登録情報・振込先へ', href: url('a-profile') })}</div>` : `<form data-submit="a-identity" novalidate>${box('本人確認の書類', papers())}${btn({ label: '書類を出す', submit: true, testid: 'id-send' })}</form>`}
      ${note('本人確認について', ['販売者としても使うときは、同じ書類で確認します。もう一度出す必要はありません', '振込先の口座は、本人確認と同じ名義にしてください'])}`;
  }, { check: () => (document.getElementById('f-front') ? [['f-front', picked('front') ? '' : '書類の表面を選んでください']] : []) });

  /* A16 販売者に送る */
  page('a-message-new', '販売者に送る', () => {
    const l = A.made(), back = up('メッセージ', url('a-messages'));
    if (!l.length) return `${back}${top('販売者に送る')}${empty('まだ紹介している商品はありません', '<p>紹介リンクを作った商品の販売者に、メッセージを送れます</p>', btn({ label: '紹介する商品を探す', href: url('a-find') }))}`;
    return `${back}${top('販売者に送る', '紹介している商品について、販売者に質問や相談ができます')}<form class="c-box" data-submit="a-ask" novalidate>${field({ name: 'item', label: '商品（販売者）', required: 1, type: 'select', value: l.includes(q().get('id')) ? q().get('id') : '', options: [['', '選んでください']].concat(l.map(p => [p, `${DATA.product(p).name}（${DATA.sellers[DATA.product(p).seller].name}）`])) })}${field({ name: 'subj', label: '件名', required: 1, max: 60, ph: '例：紹介文の確認のお願い', sample: '紹介文の確認のお願い' })}${field({ name: 'body', label: '本文', required: 1, type: 'textarea', ph: '本文を書いてください', sample: '紹介文に受講者の声を引用してもよいですか。' })}${attach()}${btn({ label: '送る', submit: true, testid: 'ask-do' })}<p class="u-note">相手の「メッセージ」の画面とメールに届きます。あなたのメールアドレスは相手に表示されません</p></form>`;
  });
})();
