/* ===== 販売者：ホーム・商品・注文・売上・登録と設定・集客 ===== */
window.PAGES = window.PAGES || {};
(function () {
  const { esc, yen, q, url, btn, link, act, field, check, alert, tbd, empty, status, tabs, dialog, dl } = UI, S = SEL, P = window.PAGES;
  const { table, top, up, stats, bill, box, note, choice, filter, sel, inp, pager, period, range, perInput, slot, picked, papers, bank } = SUI;
  const page = (k, title, render, x) => { P[k] = Object.assign({ title, shell: 'seller', guard: 'seller', render }, x); };
  const st = (m, k) => status(m[k][0], m[k][1]);
  const pname = id => esc(DATA.product(id).name), sum = S.sum, good = S.good;
  const mine = cur => [['', 'すべての商品']].concat([...new Set(S.allOrders().map(o => o.p))].map(p => [p, DATA.product(p).name]));
  const newBtn = btn({ label: '＋ 商品を登録する', href: url('s-edit-basic'), testid: 'new-product' });

  /* S01 ホーム */
  page('s-home', 'ホーム', () => {
    if (S.fresh()) {
      const steps = [[S.lawDone(), '販売者情報・特商法の表記', '購入者に表示する連絡先など', 's-profile', '登録する'], [S.idDone(), '本人確認と振込口座', '売上を受け取るために必要です', 's-identity', '本人確認をする']].concat(SUI.minor() ? [[/sent|ok/.test(SUI.minor()), '保護者の同意書', '18歳未満の方は、同意書の確認が終わると販売を始められます', 's-consent', '同意書を出す']] : [], [[S.items().some(i => i.status !== 'draft'), '商品を登録して審査に出す', '審査は通常3営業日以内です', S.items().length ? 's-products' : 's-edit-basic', S.items().length ? '続きを書く' : '商品を登録する']]), left = steps.filter(x => !x[0]).length, now = steps.findIndex(x => !x[0]);
      return `${top('ようこそ、山田コンテンツさん', left ? `商品を売り出すまでに、あと${left}つです` : '準備が終わりました。審査の結果をお待ちください')}${/sent|back/.test(SUI.minor()) ? SUI.minorBar('s') : ''}<ol class="s-start">${steps.map(([ok, t, b, h, l], n) => `<li class="${ok ? 'is-ok' : ''}"><i aria-hidden="true">${ok ? '✓' : n + 1}</i><div><h2>${t}</h2><p>${b}</p></div>${ok ? status('済み', 'on') : btn({ label: l, href: url(h), variant: n === now ? 'main' : 'sub' })}</li>`).join('')}</ol>${left ? '' : btn({ label: '審査の状況を見る', href: url('s-review') })}`;
    }
    const l = S.orders(), g = good(l), its = S.items(), n = k => its.filter(i => i.status === k).length;
    const todo = S.todo();
    const day = Array.from({ length: 17 }, (_, i) => { const d = '12/' + String(i + 1).padStart(2, '0'); return [d, sum(g.filter(o => o.date === d))]; }), hi = Math.max(...day.map(d => d[1])), cap = Math.ceil(hi / 20000) * 20000;
    return `${top('こんにちは、山田コンテンツさん', '', newBtn)}
      ${box(`やること（${todo.length}件）`, todo.length ? `<ul class="s-todo">${todo.map(([t, b, a, h]) => `<li><a href="${esc(h)}"><span><b>${t}</b><small>${b}</small></span><em>${a} ›</em></a></li>`).join('')}</ul>` : '<p>いま、やることはありません。</p>')}
      ${stats([['今月の売上', '¥' + yen(sum(g)), '先月同日比 +12%'], ['今月の注文', g.length + '件', `うち紹介経由 ${g.filter(o => o.aff).length}件`], ['次回のお支払い予定', '¥' + yen(S.MONTHS['2026-10'].paid), '2026/12/25（10月締め分）'], ['販売中の商品', n('on') + '件', `審査中 ${n('review')}件・下書き ${n('draft')}件`]])}
      <div class="s-half">${box('売上の推移（日別）', `<div class="s-bars" role="img" aria-label="12月1日から17日までの日別の売上。いちばん多い日は¥${yen(hi)}"><span class="s-bars__y"><i>${yen(cap / 10000)}万円</i><i>${yen(cap / 20000)}万円</i><i>0</i></span><ul>${day.map(([d, v], i) => `<li data-tip="${d}　¥${yen(v)}"><i style="height:${v / cap * 100}%"></i>${i % 4 === 0 ? `<small>${d}</small>` : ''}</li>`).join('')}</ul></div>${UI.acc('数字で見る', table([['日'], ['売上', 'n']], day.map(([d, v]) => [d, '¥' + yen(v)]), '日別の売上'))}`)}
      ${box('最近の注文', `<ul class="s-recent">${l.slice(0, 5).map(o => `<li><small>${o.date} ${o.time}</small><a href="${url('s-order', { id: o.id })}">${pname(o.p)}</a><b>¥${yen(o.price)}</b>${o.aff && o.status === 'paid' ? status('紹介経由', 'plain') : st(S.OST, o.status)}</li>`).join('')}</ul>`, { side: `<a class="c-more" href="${url('s-orders')}">すべて見る ›</a>` })}</div>
      ${box('運営からのお知らせ', `<ul class="s-news"><li><time>12/15</time>${link('年末年始の審査・お支払いスケジュールについて', url('news-detail', { id: 'n6' }))}</li><li><time>12/01</time>${link('特定商取引法の表記の確認をお願いします', url('news-detail', { id: 'n7' }))}</li></ul>`, { cls: 'c-box--in', side: `<a class="c-more" href="${url('news', { kind: '販売者向け' })}">すべて見る ›</a>` })}`;
  });

  /* S02 商品 */
  page('s-products', '商品', () => {
    const end = i => i.status === 'on' && Store.limit(i.id).ended, all = S.items(), kinds = [['', 'すべて', () => 1], ['on', '販売中', i => i.status === 'on' && !end(i)], ['review', '審査中', i => i.status === 'review'], ['fix', '修正のお願い', i => i.status === 'fix'], ['draft', '下書き', i => i.status === 'draft'], ['stop', '販売停止・終了・非公開', i => i.status === 'stop' || i.status === 'hide' || end(i)]], k = kinds.find(x => x[0] === (q().get('kind') || '')) || kinds[0], l = all.filter(k[2]);
    const sale = i => { const v = sum(good(S.orders()).filter(o => o.p === i.id)); return v ? '¥' + yen(v) : '—'; };
    const ops = i => { const d = { id: i.id }, ed = (t, p) => link(t, url('s-edit-' + (p || 'basic'), d)), see = DATA.product(i.id) && i.status !== 'hide' ? link('ページを見る ↗', url('product', d), { blank: true }) + (DATA.product(i.id).reviews ? link('レビュー ↗', url('reviews', d), { blank: true }) : '') : '';
      return `<span class="s-ops">${i.status === 'draft' ? ed('続きを書く') + act('削除', 's-del-open', d) : i.status === 'review' ? link('内容を見る', url('s-preview', d), { blank: true }) : i.status === 'fix' ? link('修正する', url('s-review')) : ed(i.rev === 'review' ? '改訂を審査中' : '編集') + see + (i.status === 'on' ? act('数と期間', 's-limit-open', d) + act('停止する', 's-stop-open', d) : act('再開する', 's-resume', d))}</span>`; };
    return `${top('商品', '販売中・審査中・下書きの商品をまとめて管理します', newBtn)}
      ${tabs(kinds.map(x => [`${x[1]}（${all.filter(x[2]).length}）`, url('s-products', { kind: x[0] }), x === k]), '商品の状態')}
      ${l.length ? table([['商品'], ['状態'], ['価格', 'n'], ['紹介報酬', 'n'], ['今月の売上', 'n'], ['']], l.map(i => [`<span class="s-prod"><span class="c-cover${i.thumb ? '' : ' c-cover--none'}">${S.thumb(i)}</span><span><b>${esc(S.nameOf(i))}</b><small>${i.status === 'draft' ? `下書き　｜　${i.saved || '12/17'} 保存` : `${S.typeName(i)}　｜　商品番号 ${i.no}`}${i.rev === 'draft' ? '　｜　直している途中' : ''}</small>${S.live(i) && S.limOf(i).length ? `<small>${S.limOf(i).join('　｜　')}${i.lim ? `（残り${Store.limit(i.id).left}点）` : ''}</small>` : ''}</span></span>`, i.status !== 'on' ? st(S.STAT, i.status) : end(i) ? status('販売終了', 'off') : Store.limit(i.id).out ? status('売り切れ', 'wait') : st(S.STAT, 'on'), S.priceText(i), i.status === 'draft' || !i.aff ? '—' : esc(i.rate) + '%', sale(i), ops(i)]), '商品の一覧') : empty(all.length ? 'あてはまる商品はありません' : 'まだ商品はありません', '', all.length ? '' : btn({ label: '商品を登録する', href: url('s-edit-basic') }))}
      <p class="u-note">販売を止めても、購入済みの人は今までどおり受け取れます。</p>
      ${dialog('d-stop', '販売を止めますか？', `<form data-submit="s-stop" novalidate><p><b data-stop-name></b></p>${choice('how', '止め方', [['stop', '販売を止める', '検索・一覧・ランキングには出なくなります。商品ページは残り、「販売を止めています」と出ます'], ['hide', '非公開にする', '検索・一覧・ランキングに出なくなり、商品ページも開けなくなります']], 'stop', 's-choice--1')}<ul class="c-dots"><li>すでに購入した人は、今までどおり受け取れます。</li><li>アフィリエイターの紹介リンクからも買えなくなります。</li><li>いつでも再開できます（内容を変えていなければ審査はありません）。</li></ul>${tbd('販売を止めたとき、月額の契約中の人の扱いと、再開時の審査')}<div class="c-btns">${btn({ label: 'やめる', action: 'close', variant: 'sub' })}${btn({ label: '販売を止める', submit: true, variant: 'danger', testid: 'stop-do' })}</div></form>`)}
      ${dialog('d-limit', '販売する数と期間', '<div id="limform"></div>')}${tbd('公開中の商品の数や期間を変えるとき、審査が要るか')}${tbd('返金・入金の期限切れがあったとき、残りの数に戻すか')}
      ${dialog('d-del', '下書きを削除しますか？', '<p><b data-del-name></b></p><p>削除すると元に戻せません。</p>', btn({ label: 'やめる', action: 'close', variant: 'sub' }) + btn({ label: '削除する', action: 's-del', variant: 'danger', testid: 'del-do' }))}`;
  });

  /* S09 審査の状況 */
  page('s-review', '審査の状況', () => {
    const its = S.items(), rows = its.filter(i => i.status === 'fix' || i.status === 'review' || i.rev === 'review').map(i => [esc(S.nameOf(i)) + (i.rev === 'review' ? '（改訂）' : ''), i.at || (i.id === 'm1' ? '12/14' : '12/16'), i.status === 'fix' ? '商品ページの審査' : i.id === 'm2' ? '内容の審査' : '受け付けました', i.status === 'fix' ? status('修正のお願い', 'wait') : status('審査中', 'plain'), i.status === 'fix' ? `<a class="c-link" href="#fix">指摘を見る</a>` : link('内容を見る', url('s-preview', { id: i.id }), { blank: true })]);
    if (!S.fresh()) rows.push([pname('p27') + '（改訂）', '12/02', '—', status('承認', 'on'), link('ページを見る ↗', url('product', { id: 'p27' }), { blank: true })]);
    const f = S.fixes()[0], fx = f && S.item(f.id, true), pub = !S.fresh() && S.item('p01');
    return `${top('審査の状況', '販売前の審査と、公開中の商品への修正のお願いを確かめられます')}
      <section class="s-sec"><h2>1. 販売前の審査</h2><p class="u-note">登録した商品を、売り始める前に見る審査です。承認されるまで商品ページは公開されません</p>${rows.length ? table([['商品'], ['申請日'], ['審査の段階'], ['結果'], ['']], rows, '販売前の審査') : empty('審査に出した商品はまだありません', '', btn({ label: '商品を登録する', href: url('s-edit-basic') }))}</section>
      ${fx ? box(`${esc(fx.name)}　販売前の修正のお願い（${S.ISSUES.m1.length}件）`, `<p>審査担当からのコメント：次の${S.ISSUES.m1.length}か所を直して、もう一度申請してください。直す前のままでも販売の準備は続けられます。</p>${issues('m1', fx)}<div class="c-btns s-between">${btn({ label: '審査担当に質問する', href: url('contact'), variant: 'sub' })}${btn({ label: '直して再申請する', href: url('s-edit-check', { id: f.id }), testid: 'resubmit' })}</div>`, { id: 'fix', cls: 's-warn' }) : ''}
      ${pub ? `<section class="s-sec"><h2>2. 公開中の商品への修正のお願い</h2><p class="u-note">すでに売っている商品ページについて、あとから直しをお願いするものです。販売前の審査とは別です</p>${S.pubFix() ? `<div class="c-box s-row"><div><b>${esc(pub.name)}　修正のお願い（${S.ISSUES.p01.length}件）</b><p>公開中　／　期限 2026/12/24。期限を過ぎると、商品ページを一時的に非公開にします</p></div><a class="c-more" href="${url('s-fix')}">内容を見る ›</a></div>` : '<div class="c-box"><p>直した内容を審査に出しています。いま、ほかのお願いはありません。</p></div>'}</section>` : ''}
      ${note('審査の流れ', ['申請 → 内容の審査 → 商品ページの審査 → 承認（販売開始）。通常3営業日以内。', '修正のお願いが来たら、指摘を直して再申請します。やりとりはこの画面に残ります。'])}`;
  });
  // 指摘の一覧。直した内容を保存すると「直しました」に変わる
  const issues = (id, i) => `<ol class="s-iss">${S.ISSUES[id].map(([t, why, k, ok, ex], n) => `<li class="${ok(i) ? 'is-ok' : ''}"><i aria-hidden="true">${ok(i) ? '✓' : n + 1}</i><div><b>${t}</b><p>${id === 'p01' ? '理由：' : ''}${why}</p>${ex ? `<p>直し方の例：${ex}</p>` : ''}</div>${ok(i) ? status('直しました', 'on') : link('直す', url('s-edit-' + k, { id: i.id }))}</li>`).join('')}</ol>`;

  /* S18 公開中の商品への修正のお願い */
  page('s-fix', '公開中の商品への修正のお願い', () => {
    const i = !S.fresh() && S.item('p01', true); if (!i) return `${top('公開中の商品への修正のお願い')}${empty('いま、修正のお願いはありません', '', btn({ label: 'ホームへ', href: url('s-home') }))}`;
    const done = i.rev === 'review', all = S.ISSUES.p01.every(x => x[3](i));
    return `${up('審査の状況', url('s-review'))}${top('公開中の商品への修正のお願い', '公開中の商品ページについて、運営から修正をお願いしています')}
      ${done ? alert('ok', '直した内容を審査に出しました', '結果が出るまで、いまの商品ページのまま販売を続けます。') : alert('warn', S.nameOf(S.item('p01')), '修正の期限：2026/12/24　期限を過ぎると、商品ページを一時的に非公開にします')}
      ${box(`直してほしいところ（${S.ISSUES.p01.length}件）`, issues('p01', i))}
      ${done ? '' : `<div class="c-btns">${btn(all ? { label: '確認して審査に出す', href: url('s-edit-check', { id: 'p01' }) } : { label: '商品ページを直す', href: url('s-edit-page', { id: 'p01' }), testid: 'fix-page' })}${btn({ label: '運営に質問する', href: url('contact'), variant: 'sub' })}</div>`}<p class="u-note">直したら、もう一度審査に出します（審査の状況に表示）</p>`;
  });

  /* 注文の絞り込み（S10・S11・S20 で共通）*/
  const yenNum = v => (v || '').replace(/[０-９]/g, x => String.fromCharCode(x.charCodeAt(0) - 65248)).replace(/[^0-9]/g, '');
  const dlOf = o => o.status === 'paid' && (S.item(o.p) || {}).deliver === 'dl', leftOf = o => S.days('2026/12/17', S.limit(o).day);
  // くわしい条件（注文・購入者だけ）
  function fine(o, c) {
    const i = S.item(o.p) || {}, a = yenNum(c.min), b = yenNum(c.max), nos = (c.pno || '').split(/[\s,、　]+/).filter(Boolean), n = c.rep ? S.allOrders().filter(x => x.who === o.who).length : 0;
    return (!nos.length || nos.includes(i.no)) && (!c.pay || o.pay === { card: 'クレジットカード', bank: '銀行振込' }[c.pay]) && (!a || o.price >= +a) && (!b || o.price <= +b) && (!c.rep || (c.rep === 'one' ? n < 2 : n > 1))
      && (!c.lim || (dlOf(o) && (c.lim === 'over' ? leftOf(o) < 0 : c.lim === 'soon' ? leftOf(o) >= 0 && leftOf(o) <= 3 : leftOf(o) >= 0)));
  }
  function pick(l, keys) {
    const g = k => q().get(k) || '', c = {}; keys.forEach(k => { c[k] = g(k).trim().slice(0, 60); });
    if (c.per === 'range') { c.from = g('from').slice(0, 10); c.to = g('to').slice(0, 10); }
    const [from, to] = keys.includes('per') ? range(c) : ['', '9'];
    return [c, l.filter(o => (!c.no || (o.id + ' ' + o.who + ' ' + S.mail(o.who)).toLowerCase().replace(/\s/g, '').includes(c.no.toLowerCase().replace(/\s/g, ''))) && (!c.who || (o.who + S.mail(o.who)).replace(/\s/g, '').includes(c.who.replace(/\s/g, ''))) && (!c.item || o.p === c.item) && (!c.st || (c.st === 'aff' ? !!o.aff : o.status === c.st)) && (!c.via || (c.via === 'direct' ? !o.aff : c.via === 'aff' ? !!o.aff : o.aff === c.via)) && o.ym >= from && o.ym <= to && fine(o, c))];
  }
  const cut = (l, n) => { const p = Math.max(1, Math.min(Math.ceil(l.length / n) || 1, +q().get('p') || 1)); return [l.slice((p - 1) * n, p * n), p]; };
  const affName = o => o.aff ? S.AFF[o.aff].name : '';

  /* S10 注文・購入者 */
  page('s-orders', '注文・購入者', () => {
    const [c, l] = pick(S.allOrders(), ['no', 'who', 'item', 'st', 'via', 'per', 'pno', 'pay', 'min', 'max', 'lim', 'rep']), [show, p] = cut(l, 10), w = S.waiting().length, more = ['via', 'pno', 'pay', 'min', 'max', 'lim', 'rep'].filter(k => c[k]).length;
    const yens = `<div class="s-f a-pair"><span>金額</span><div><input type="text" inputmode="numeric" name="min" value="${esc(c.min)}" aria-label="金額（下限）" data-nofill><i>円〜</i><input type="text" inputmode="numeric" name="max" value="${esc(c.max)}" aria-label="金額（上限）" data-nofill><i>円</i></div></div>`;
    return `${top('注文・購入者', '', btn({ label: 'CSVで書き出す', action: 'download', data: { f: '注文一覧.csv' }, variant: 'sub' }))}
      ${filter('s-orders', inp('no', '注文番号', c.no, 'SH-20261217-000123') + inp('who', '購入者のお名前・メールアドレス', c.who, '例：山田 太郎', 's-f--w') + sel('item', '商品', mine(), c.item) + period(c) + `<details class="a-more"${more ? ' open' : ''}><summary>くわしい条件${more ? `（${more}件）` : ''}</summary><div>${inp('pno', '商品番号', c.pno, 'スペースで区切ると複数')}${sel('pay', '支払い方法', [['', 'すべて'], ['card', 'クレジットカード'], ['bank', '銀行振込']], c.pay)}${yens}${sel('via', 'アフィリエイター', [['', 'すべて'], ['direct', 'なし（直接の注文）'], ['aff', 'あり（だれでも）']].concat(S.fresh() ? [] : Object.entries(S.AFF).map(([k, a]) => [k, a.name])), c.via)}${sel('lim', '受取期限（ダウンロードの商品）', [['', 'すべて'], ['live', '期限内'], ['soon', '残り3日以内'], ['over', '期限切れ']], c.lim)}${sel('rep', '購入の回数', [['', 'すべて'], ['one', 'はじめて'], ['more', '2回以上']], c.rep)}</div></details>` + (c.st ? `<input type="hidden" name="st" value="${esc(c.st)}">` : ''), '探す', `<a class="c-link a-reset" href="${url('s-orders')}">条件をリセット</a>`)}
      ${tabs([['', 'すべて'], ['paid', '支払い済み'], ['wait', `入金待ち（${w}）`], ['refund', '返金・キャンセル'], ['aff', '紹介経由']].map(([k, t]) => [t, url('s-orders', Object.assign({}, c, { st: k })), k === c.st]), '注文の状態')}
      ${l.length ? `<p class="s-count"><b data-testid="count">${l.length}件</b>　¥${yen(sum(good(l)))}</p>${table([['注文日時'], ['注文番号'], ['商品'], ['購入者'], ['金額', 'n'], ['状態'], ['受取期限'], ['アフィリエイター']], show.map(o => [`${o.date} ${o.time}`, link(o.id, url('s-order', { id: o.id })), pname(o.p), o.who, '¥' + yen(o.price), st(S.OST, o.status), dlOf(o) ? `${leftOf(o) < 0 ? '期限切れ' : S.limit(o).day.slice(5) + 'まで'}　<br>${link('延ばす', url('s-order', { id: o.id }, 'limit'))}` : '—', affName(o) || '—']), '注文の一覧')}${pager('s-orders', c, l.length, 10, p)}` : empty(S.orders().length ? 'あてはまる注文はありません' : 'まだ注文はありません', '', S.orders().length ? btn({ label: '条件をはずす', href: url('s-orders'), variant: 'sub' }) : '')}
      ${w ? `<p>${link(`入金待ちの注文（${w}件）`, url('s-unpaid'))}</p>` : ''}${tbd('購入者のどの情報を販売者に見せるか（個人情報の扱い）')}
      ${note('購入者の情報について', ['購入者のお名前とメールアドレスは、商品の提供とサポートのためにだけ使えます。', 'ダウンロードする商品で、受け取りの期限（支払いの確認から14日）を過ぎた注文は、一覧の「受取期限」にある「延ばす」から、14日ずつ延ばせます。', '返金はShelfyが窓口です。購入者から返金の相談があった場合は、Shelfyのお問い合わせへ案内してください。'])}`;
  }, { input: perInput });

  /* S19 注文の詳細 ／ S29 受取期限の延長 */
  page('s-order', '注文の詳細', () => {
    const o = S.order(q().get('id') || 'SH-20261217-000123'); if (!o) return `${top('注文の詳細')}${empty('この注文は見つかりませんでした', '', btn({ label: '注文の一覧へ', href: url('s-orders') }))}`;
    const e = S.limit(o), left = S.days('2026/12/17', e.day), same = S.allOrders().filter(x => x.who === o.who).length, i = S.item(o.p), next = S.add(left < 0 ? '2026/12/17' : e.day, 14), dlv = i.deliver === 'dl';
    return `${up('注文・購入者', url('s-orders'))}${top('注文の詳細')}<p class="s-under">${st(S.OST, o.status)}</p>
      ${box('注文の内容', dl([['注文番号', o.id], ['注文日時', `${o.ym} ${o.time}`], ['商品', pname(o.p)], ['支払い方法', o.pay], ['アフィリエイター', o.aff ? `${affName(o)}（報酬 ¥${yen(S.affPay(o))}）` : 'なし（直接の注文）'], ['販売額', '¥' + yen(o.price)]]))}
      ${box('購入者', dl([['お名前', o.who], ['メールアドレス', S.mail(o.who)], ['この販売者からの購入', Math.max(1, same) + '回目']]))}
      ${o.status === 'paid' ? box('受け取り', `${dl([['受取期限', dlv ? `<b data-testid="limit">${e.day}</b> まで（${left < 0 ? '期限が過ぎています' : `残り${left}日`}）` : '期限なし（会員用ページで見る商品のため）'], ['受け取りの状況', dlv ? 'ファイル 1 / ' + i.files.length + ' 保存' : `動画 1 / ${i.files.length}本 視聴済み`]].concat(dlv ? [['延長した回数', e.n + '回']] : []))}${dlv ? `<div class="s-inl">${btn({ label: '受取期限を延長する（＋14日）', action: 'open', data: { for: 'd-ext' }, variant: 'sub', testid: 'ext-open' })}<small>期限が過ぎたあとでも延長できます</small></div>` : ''}`, { id: 'limit' }) : o.status === 'wait' ? alert('warn', '入金の確認を待っています', '入金を確認すると、購入者が受け取れるようになります。') : o.status === 'cancel' ? alert('warn', '期限までに入金がなかったため、自動で取り消しました') : alert('warn', '返金が済んでいます', '購入者は、この商品を受け取れません。')}
      <div class="c-btns">${btn({ label: '購入者に連絡する', href: url('s-message', { order: o.id }) })}${o.status === 'paid' ? btn({ label: '返金を申し出る', href: url('contact', { type: 'refund', order: o.id }), variant: 'sub' }) : ''}</div>
      ${o.status === 'paid' && dlv ? dialog('d-ext', '受取期限を延長しますか？', `<p>${o.who}さん／${pname(o.p)}</p>${dl([['今の受取期限', e.day], ['延長したあと', `<b>${next}</b>（${left < 0 ? '今日から14日' : '＋14日'}）`]])}<ul class="c-dots"><li>1回で14日のびます。何回でも延長できます。</li><li>延長した日と回数は、注文に残ります。</li><li>購入者に、新しい期限をメールで知らせます。</li></ul>`, btn({ label: 'やめる', action: 'close', variant: 'sub' }) + btn({ label: '延長する', action: 's-ext', data: { id: o.id, day: next, n: e.n + 1 }, testid: 'ext-do' })) : ''}`;
  });

  /* S17 入金待ちの注文 */
  page('s-unpaid', '入金待ちの注文', () => {
    const asked = Store.sel().asked || {}, words = (q().get('no') || '').trim().split(/\s+/).filter(Boolean), items = (q().get('item') || '').trim().split(/\s+/).filter(Boolean), k = q().get('st') || '';
    const l = S.waiting().concat(S.fresh() ? [] : S.cancelled).filter(o => (!words.length || words.some(w => o.id.includes(w))) && (!items.length || items.includes((S.item(o.p) || {}).no)) && (!k || o.status === k));
    return `${up('注文・購入者', url('s-orders'))}${top('入金待ちの注文', '入金の確認が取れていない注文です。期限を過ぎると自動で取り消します')}
      <p class="c-box c-box--in">入金の確認はShelfyが行います。購入者から「振り込んだ」と連絡があったときは、Shelfyに確認を依頼してください。</p>
      ${filter('s-unpaid', inp('no', '注文番号（スペースで区切ると複数）', q().get('no'), 'SH-…', 's-f--w') + inp('item', '商品番号（スペースで区切ると複数）', q().get('item'), '12345 12388', 's-f--w') + sel('st', '支払状況', [['', 'すべて'], ['wait', '入金待ち'], ['cancel', '取り消し済み']], k))}
      ${l.length ? table([['注文日'], ['注文番号'], ['商品'], ['金額', 'n'], ['期限'], ['']], l.map(o => [o.date, link(o.id, url('s-order', { id: o.id })), pname(o.p), '¥' + yen(o.price), o.status === 'cancel' ? '期限切れ' : S.add(o.ym, 7).slice(5), o.status === 'cancel' ? status('取り消し済み', 'off') : asked[o.id] ? status('確認を依頼しました', 'plain') : btn({ label: '確認を依頼', action: 's-ask', data: { id: o.id }, variant: 'sub', size: 's' })]), '入金待ちの注文') : empty('あてはまる注文はありません')}${tbd('入金の期限（何日）と、期限後の扱い')}`;
  });

  /* S11 売上・報酬 */
  page('s-sales', '売上・報酬', () => {
    if (S.fresh()) return `${top('売上・報酬', '月末で締めて、翌々月25日にお支払いします')}${empty('まだ売上はありません', '<p>商品が売れると、ここに売上とお支払い額が出ます</p>', btn({ label: '商品の一覧へ', href: url('s-products') }))}`;
    const [c, l] = pick(S.allOrders(), ['per', 'item', 'via', 'st', 'no']), [show, p] = cut(l, 8), g = good(l), via = g.filter(o => o.aff), m = S.MONTHS['2026-10'], yr = q().get('y') || '2026';
    tbd('締め日・手数料・最低額'); tbd('源泉徴収は「する」前提。対象者と税額の出し方');
    return `${top('売上・報酬', '月末で締めて、翌々月25日にお支払いします', btn({ label: '明細をCSVで書き出す', action: 'download', data: { f: '売上明細_202612.csv' }, variant: 'sub' }))}
      ${stats([['今月（12月）の売上見込み', '¥' + yen(sum(good(S.orders()))), '12/17時点・締め前'], ['次回のお支払い', '¥' + yen(m.paid), m.pay + '（10月締め分）'], ['振込先', '○○銀行 △△支店', `普通 ****000　${link('変更', url('s-identity'))}`]])}
      ${box('次回のお支払いの内訳（10月締め分）', payBill(m))}
      <section class="s-sec"><h2>売上を探す</h2>${filter('s-sales', period(c) + sel('item', '商品', mine(), c.item) + sel('via', '経由', [['', 'すべて'], ['direct', '直接'], ['aff', 'アフィリエイター経由']], c.via) + sel('st', '状態', [['', 'すべて'], ['paid', '支払い済み'], ['refund', '返金済み'], ['wait', '入金待ち']], c.st) + inp('no', '注文番号', c.no, 'SH-…'))}
      <p class="s-count"><b data-testid="count">${l.length}件</b>　売上 ¥${yen(sum(g))}　うちアフィリエイター経由 ${via.length}件 ¥${yen(sum(via))}</p>
      ${l.length ? table([['注文日'], ['注文番号'], ['商品'], ['経由'], ['状態'], ['売上', 'n'], ['差し引き後', 'n']], show.map(o => [o.date, link(o.id, url('s-order', { id: o.id })), pname(o.p), affName(o) || '直接', st(S.OST, o.status), o.status === 'refund' ? S.minus(o.price) : '¥' + yen(o.price), o.status === 'wait' ? '—' : o.status === 'refund' ? S.minus(o.price) : '¥' + yen(S.net(o))]), '売上の明細') + pager('s-sales', c, l.length, 8, p) : empty('あてはまる売上はありません', '', btn({ label: '条件をはずす', href: url('s-sales'), variant: 'sub' }))}
      ${l.length ? act('この条件でCSVに書き出す', 'download', { f: '売上明細_絞り込み.csv' }) : ''}</section>
      <section class="s-sec"><div class="s-box__h"><h2>月ごとのお支払い</h2><label class="s-year">年 <select data-change="s-year"><option${yr === '2026' ? ' selected' : ''} value="2026">2026年</option><option${yr === '2025' ? ' selected' : ''} value="2025">2025年</option></select></label></div>
      ${yr === '2026' ? table([['締め月'], ['売上', 'n'], ['差し引き', 'n'], ['お支払い額', 'n'], ['支払日'], ['']], Object.entries(S.MONTHS).map(([k, x]) => [x.t, '¥' + yen(x.sales), S.minus(x.sales - x.paid), '¥' + yen(x.paid), x.pay + (x.state === '予定' ? '（予定）' : ''), link('明細を見る', url('s-payout', { m: k }))]), '月ごとのお支払い') : '<p class="c-box">2025年のお支払いはありません。</p>'}</section>
      ${note('お支払いについて', ['お支払い額が5,000円未満の月は、翌月に繰り越します。', '支払明細書はPDFでダウンロードできます。'])}`;
  }, { input: perInput });
  const payBill = m => bill([['売上（税込）', '¥' + yen(m.sales)], ['Shelfyの手数料', S.minus(m.fee)], ['アフィリエイターへの報酬（2ティアを含む）', S.minus(m.aff)], ['返金', m.refund ? S.minus(m.refund) : '¥0'], ['源泉徴収税（10.21%）', '対象者のみ'], ['振込手数料', '¥0'], ['お支払い額', '¥' + yen(m.paid), 1]]);

  /* S20 お支払いの明細 */
  page('s-payout', 'お支払いの明細', () => {
    const k = S.MONTHS[q().get('m')] ? q().get('m') : '2026-11', m = S.MONTHS[k]; if (S.fresh()) return `${top('お支払いの明細')}${empty('まだお支払いはありません', '', btn({ label: '売上・報酬へ', href: url('s-sales') }))}`;
    const all = S.monthOrders(k), [c, l] = pick(all, ['item', 'via', 'no']), [show, p] = cut(l, 8), ps = [['', 'すべての商品']].concat([...new Set(all.map(o => o.p))].map(x => [x, DATA.product(x).name]));
    tbd('支払通知書の発行者名');
    return `${up('売上・報酬', url('s-sales'))}${top(m.t + '分の明細')}<p class="s-under">${status(m.pay + (m.state === '予定' ? ' お支払い予定' : ' お支払い済み'), m.state === '予定' ? 'wait' : 'on')}</p>${box('', payBill(m))}
      <section class="s-sec"><h2>注文ごとの明細（${l.length}件）</h2>${filter('s-payout', `<input type="hidden" name="m" value="${k}">` + sel('item', '商品', ps, c.item) + sel('via', '経由', [['', 'すべて'], ['direct', '直接'], ['aff', 'アフィリエイター経由']], c.via) + inp('no', '注文番号', c.no, 'SH-…'))}
      ${l.length ? table([['注文日'], ['注文番号'], ['商品'], ['経由'], ['売上', 'n'], ['差し引き', 'n']], show.map(o => [o.date, o.id, pname(o.p), affName(o) || '直接', '¥' + yen(o.price), S.minus(o.price - S.net(o))]), '注文ごとの明細') + pager('s-payout', Object.assign({ m: k }, c), l.length, 8, p) : empty('あてはまる注文はありません')}</section>
      <div class="c-btns">${btn({ label: '明細をダウンロード（CSV）', action: 'download', data: { f: `支払明細_${k}.csv` }, variant: 'sub' })}${btn({ label: '支払通知書（PDF）', action: 'download', data: { f: `支払通知書_${k}.pdf` }, variant: 'sub' })}</div>`;
  });

  /* S12 販売者情報・特商法の表記 */
  page('s-profile', '販売者情報・特商法の表記', () => {
    const fr = S.fresh() && !S.lawDone(), v = x => fr ? '' : x, idn = Store.sel().idn, d = Store.sel().disc || {}, wait = !S.fresh() && !d.d1;
    tbd('特商法の表記を変えたときの運営の確認（法務・審査部）');
    return `${top('販売者情報・特商法の表記', '登録は1回だけです。すべての商品に共通で使います（商品ごとの入力はいりません）')}
      ${stats([['特商法の表記', fr ? '未入力' : Store.sel().lawChk ? '変更を確認中' : '入力済み'], ['本人確認', S.fresh() ? idn ? '確認中' : '未提出' : idn ? '確認中' : '確認済み', S.fresh() || idn ? '' : '期限 2027/01/31'], ['インボイス登録番号', '未入力', link('登録する', url('s-identity', {}, 'inv'))]])}
      ${Store.sel().lawChk ? alert('ok', '変更を受け付けました', '運営が確認しています。確認が終わるまで、商品ページには前の表記が出ます。') : ''}
      <div class="s-edit"><form class="s-edit__f" data-submit="s-law" novalidate>${field({ name: 'shop', label: '販売者名（屋号）', required: 1, value: v('山田コンテンツ'), sample: '山田コンテンツ' })}${field({ name: 'boss', label: '運営責任者', required: 1, value: v('山田 一郎'), sample: '山田 一郎' })}
        ${field({ name: 'addr', label: '所在地', required: 1, value: v('東京都○○区△△1-2-3'), sample: '東京都○○区△△1-2-3' })}${check({ name: 'hideaddr', label: '所在地は「請求があれば遅滞なく開示します」と表示する（個人の方）', checked: true })}
        ${field({ name: 'tel', label: '電話番号', required: 1, value: v('03-xxxx-xxxx'), sample: '03-xxxx-xxxx' })}${check({ name: 'hidetel', label: '電話番号も「請求があれば遅滞なく開示します」と表示する', checked: true })}
        ${field({ name: 'mail', label: 'メールアドレス', required: 1, rule: 'mail', value: v('support@example.com'), sample: 'support@example.com' })}${field({ name: 'cancel', label: '返金・キャンセルの条件', required: 1, type: 'textarea', rows: 3, value: v('購入から14日以内・視聴30%未満の場合に返金します'), sample: '購入から14日以内・視聴30%未満の場合に返金します' })}
        <div class="s-edit__b"><span></span>${btn({ label: '保存する', submit: true, testid: 'law-save' })}</div></form>
        <aside class="s-edit__s"><section class="c-box"><h2>商品ページでの見え方</h2><p>特定商取引法に基づく表記</p><div id="law">${lawView({ shop: v('山田コンテンツ'), boss: v('山田 一郎'), mail: v('support@example.com'), cancel: v('購入から14日以内・視聴30%未満の場合に返金します'), hideaddr: 1, hidetel: 1 })}</div></section></aside></div>
      ${S.fresh() ? '' : box(`所在地・電話番号の開示の請求`, `<p>「請求があれば開示します」にしている人だけに届きます。期限を過ぎると、Shelfyが登録内容を開示します</p>${tbd('開示の請求の期限と進め方（法務）')}${table([['届いた日'], ['商品・理由'], ['期限'], ['状態'], ['']], [['12/16', '売れる文章の書き方講座／購入前に連絡先を確かめたい', wait ? '12/21 まで' : '—', wait ? status('返事がまだ', 'wait') : d.d1 === 'self' ? status('開示済み', 'on') : status('Shelfyに任せました', 'plain'), wait ? `<span class="s-ops">${act('開示する', 'open', { for: 'd-disc' })}${act('Shelfyに任せる', 's-disc', { how: 'leave' })}</span>` : '—'], ['11/10', '見出しテンプレート集／購入後の連絡先の確認', '—', status('開示済み', 'on'), act('記録を見る', 'open', { for: 'd-log' })]], '開示の請求')}`, { side: wait ? status('返事がまだ 1件', 'wait') : '' })}
      ${note('変更したとき', ['特商法の表記を変えると、運営の確認が入ります（確認中も前の表記のまま表示されます）。'])}
      ${S.fresh() ? '' : dialog('d-disc', '所在地と電話番号を開示しますか？', '<p>請求した人だけに、メールと専用の画面で知らせます。一度開示すると取り消せません。</p>' + dl([['所在地', '東京都○○区△△1-2-3'], ['電話番号', '03-xxxx-xxxx']]), btn({ label: 'やめる', action: 'close', variant: 'sub' }) + btn({ label: '開示する', action: 's-disc', data: { how: 'self' }, testid: 'disc-do' })) + dialog('d-log', '開示の記録', dl([['届いた日', '2026/11/10'], ['理由', '購入後の連絡先の確認'], ['開示した日', '2026/11/11'], ['開示した項目', '所在地・電話番号']]), btn({ label: '閉じる', action: 'close', variant: 'sub' }))}`;
  }, { input(el) { const f = el.form; if (f && f.dataset.submit === 's-law') document.getElementById('law').innerHTML = lawView({ shop: f.shop.value, boss: f.boss.value, addr: f.addr.value, tel: f.tel.value, mail: f.mail.value, cancel: f.cancel.value, hideaddr: f.hideaddr.checked, hidetel: f.hidetel.checked }); } });
  const lawView = o => dl([['販売者', esc(o.shop || '—')], ['運営責任者', esc(o.boss || '—')], ['所在地', o.hideaddr ? '請求があれば遅滞なく開示します' : esc(o.addr || '—')], ['電話番号', o.hidetel ? '請求があれば遅滞なく開示します' : esc(o.tel || '—')], ['連絡先', esc(o.mail || '—')], ['返金', esc(o.cancel || '—')]]);

  /* S13 本人確認と振込口座 */
  page('s-identity', '本人確認と振込口座', () => {
    const sent = Store.sel().idn, fr = S.fresh();
    return `${top('本人確認と振込口座', '売上を受け取るために必要です。審査には2〜3営業日かかります')}
      ${stats([['本人確認', sent ? '確認中' : fr ? '未提出' : '確認済み', sent || fr ? '' : '2026/11/02　期限 2027/01/31'], ['振込口座', sent ? '確認中' : fr ? '未登録' : '登録済み'], ['インボイス登録番号', '未入力', link('登録する', url('s-identity', {}, 'inv'))]])}
      ${sent ? alert('ok', '書類と口座を受け付けました', '確認が終わるとメールでお知らせします。') : ''}${SUI.minorBar('s')}
      <form data-submit="s-identity" novalidate>${box('本人確認の書類', `${fr ? (Store.sel().corp && sent ? '<p>登録する人：<b>法人</b></p>' : '') + SUI.idForm() : '<p>登録する人：個人・個人事業主<br>生年月日：登録済み（変えるときは、書類と一緒に<a class="c-link" href="contact.html">お問い合わせ</a>ください）</p>' + papers()}<p>登録の名義を別の人・法人へ変えるときは${link('名義譲渡の手続き', url('s-transfer'))}から</p>${tbd('本人確認の外部サービスは第2フェーズ')}`)}
      ${box('振込口座', `${bank(!fr || sent)}<p class="u-note">アフィリエイターの報酬も同じ口座で受け取るときは、アフィリエイターの画面の「登録情報・振込先」で選べます</p>`)}
      ${box('インボイス登録番号', `${field({ name: 'inv', label: '登録番号', optional: 1, rule: 's-inv', ph: 'T1234567890123', sample: 'T1234567890123' })}<p class="u-note">アフィリエイターの登録と共通です。どちらかで入れると、両方に使います</p>${tbd('領収書の発行者名とインボイスの扱い')}`, { id: 'inv' })}
      ${btn({ label: '保存して審査に出す', submit: true, testid: 'id-send' })}</form>`;
  }, { check: () => SUI.birthNg().concat(SUI.idNg()) });

  /* S37 保護者の同意書（18歳未満の方）*/
  page('s-consent', '保護者の同意書', () => SUI.consent('s'), { check: SUI.consentNg });

  /* S21 名義譲渡の手続き */
  page('s-transfer', '名義譲渡の手続き', () => {
    tbd('名義譲渡の確認にかかる日数'); const flow = '<p class="s-flow">流れ：① 申し込む → ② 名義譲渡合意書を郵送 → ③ Shelfyが書類を確認（不備があればお知らせ）→ ④ 名義を変更</p>';
    if (Store.sel().trans) return `${up('本人確認と振込口座', url('s-identity'))}${top('名義譲渡の手続き')}${alert('ok', '申し込みを受け付けました', '次は、名義譲渡合意書を郵送してください。書類が届くと、確認を始めます。')}${flow}<div class="c-btns">${btn({ label: '合意書のひな形をダウンロード', action: 'download', data: { f: '名義譲渡合意書.pdf' }, variant: 'sub' })}${btn({ label: 'ホームへ', href: url('s-home') })}</div>`;
    return `${up('本人確認と振込口座', url('s-identity'))}${top('名義譲渡の手続き', '登録している名義を、別の個人・法人へ変える手続きです。名義を変えない登録情報の変更は「本人確認と振込口座」から行えます')}
      <form data-submit="s-transfer" novalidate>${box('いまの名義', `<div class="s-two">${field({ name: 'okind', label: '名義の区分', readonly: 1, value: '個人・個人事業主' })}${field({ name: 'oname', label: '名義（登録している名前・法人名）', readonly: 1, value: '山田 一郎（屋号：山田コンテンツ）' })}</div><p class="u-note">いまの登録内容が入っています</p>`)}
      ${box('新しい名義', `<div class="s-two">${field({ name: 'nkind', label: '名義の区分', required: 1, type: 'select', options: [['', '選んでください'], ['c', '法人'], ['p', '個人・個人事業主']] })}${field({ name: 'nname', label: '新しい名義（名前・法人名）', required: 1, sample: '株式会社ヤマダコンテンツ' })}<div class="c-field"><p class="s-lab">新しい名義の人の本人確認書類・登記簿<span class="c-tag c-tag--must">必須</span></p>${slot('doc', 'ファイルを選ぶ', 'スマホで撮影も可')}</div>${field({ name: 'sent', label: '名義譲渡合意書を郵送した日', type: 'date', hint: '送ったら入力' })}</div><p class="u-note">個人事業主から、ご自身が代表の法人へ変えるときも、この手続きです</p>`)}
      ${flow}${check({ name: 'agree', required: 1, html: `<a class="c-link" href="${url('terms')}" target="_blank" rel="noopener">規約</a>と<a class="c-link" href="${url('privacy')}" target="_blank" rel="noopener">プライバシーポリシー</a>に同意して申し込みます` })}${btn({ label: '申し込む', submit: true })}</form>`;
  }, { check: () => [['f-doc', picked('doc') ? '' : '書類を選んでください']] });

  /* S14 無料オファー ／ S31 デポジットの払い戻し */
  page('s-offers', '無料オファー', () => {
    const w = Store.sel().wd, fr = S.fresh(), bal = S.deposit(), made = Store.sel().offers || [], per = o => o.to ? `${o.from.slice(2)}〜${o.to.slice(2)}` : '—', paid = S.offPaid(), deps = (Store.sel().deps || []).map(([v, b]) => ['12/17', `入金（利用料 ¥${yen(Math.round(v * 0.05))}）`, '＋ ¥' + yen(v), '¥' + yen(b), status('入金を確認', 'on')]); tbd('入金方法は決済方式の決定後'); tbd('システム利用料（5%）は入金額に上乗せか、入金額から引くか'); tbd('払い戻しの振込手数料と5%の利用料の扱い');
    const hist = (w ? [['12/17', '払い戻しの申請', S.minus(w), '¥' + yen(bal), `<span class="s-ops">${status('確認待ち', 'wait')}${act('取り下げる', 's-wd-cancel')}</span>`]] : []).concat(paid ? [['12/17', `無料オファーの紹介報酬（${paid / 100}登録・個別に確定）`, S.minus(paid), '¥' + yen(bal), status('完了', 'plain')]] : [], deps, [['12/15', '無料オファーの紹介報酬（12登録）', S.minus(1200), '¥18,800', status('完了', 'plain')], ['12/08', '無料オファーの紹介報酬（50登録）', S.minus(5000), '¥20,000', status('完了', 'plain')], ['12/01', '入金（利用料 ¥1,250）', '＋ ¥25,000', '¥25,000', status('入金を確認', 'on')]]);
    return `${top('無料オファー・デポジット', '無料の特典と引き換えにメールアドレスを集めます。アフィリエイターに報酬を出すこともできます', btn({ label: '＋ 無料オファーを作る', href: url('s-offer-edit') }))}
      ${fr ? '' : stats([['今月の登録', '312人', '前月 +18%'], ['登録からの購入', '21件', '6.7%'], ['アフィリエイターへの報酬', '¥6,200', '1登録 ¥100・62登録']])}${fr && !made.length ? empty('まだ無料オファーはありません') : table([['オファー'], ['特典'], ['募集期間'], ['紹介報酬', 'n'], ['登録数', 'n'], ['状態'], ['']], made.map(o => [esc(o.t), o.g === 'file' ? 'ファイル' : '文章・URL', per(o), o.pay ? `1登録 ¥${yen(o.pay)}` : 'なし', '—', status('審査中', 'plain'), link('直す', url('s-offer-edit', { id: o.id }))]).concat(fr ? [] : AFL.OFFERS.filter(o => o.s === '山田コンテンツ').map(o => [link(o.t, url('offer', { id: o.id }), { blank: true }), o.id === 'o1' ? 'PDF＋動画' : 'テンプレート', per(o), o.pay ? `1登録 ¥${yen(o.pay)}` : 'なし', yen(o.all), AFL.over(o) ? status('募集終了', 'off') : status('公開中', 'on'), `<span class="s-ops">${link('登録した人', url('s-offer-people', { id: o.id }), { testid: 'people-' + o.id })}${link('直す', url('s-offer-edit', { id: o.id }))}</span>`])), '無料オファー')}
      ${fr ? '' : box('紹介報酬の前払い（デポジット）', `<div class="s-bal"><div><p>残高 <b data-testid="bal">¥${yen(bal)}</b></p><p class="u-note">${bal > 0 ? '' : '<b>残高がないため、いま報酬の付与が止まっています。</b>'}残高がなくなると、アフィリエイターへの報酬の付与が止まります。入金のたびに、システム利用料（5%）がかかります</p></div><div class="c-btns">${btn({ label: '入金する', href: url('s-deposit') })}${btn({ label: '払い戻しを申請する', action: 'open', data: { for: 'd-wd' }, variant: 'sub', disabled: !!w, testid: 'wd-open' })}</div></div><h3>入出金の履歴</h3>${table([['日付'], ['内容'], ['金額', 'n'], ['残高', 'n'], ['状態']], hist, '入出金の履歴')}`)}
      <p>集めたメールアドレスの使い道を、登録画面に表示します。${link('購入者に見える登録画面を見る', url('offer'), { blank: true })}</p>${tbd('集めたメールアドレスの扱い（個人情報）')}
      ${fr ? '' : dialog('d-wd', '払い戻しを申請する', `<form data-submit="s-wd" novalidate>${dl([['使える残高', '¥' + yen(bal)]])}${field({ name: 'amount', label: '払い戻す額', required: 1, rule: 's-wd', mode: 'numeric', unit: '円', ph: '例：10000', hint: '残高の範囲で申請できます', sample: '10000' })}${dl([['振込先', '登録済みの口座（○○銀行）'], ['振り込む日', '申請した月の翌々月5日']])}<ul class="c-dots"><li>申請した額は、払い戻しが終わるまで残高から分けておきます。</li><li>Shelfyが確認する前なら、取り下げられます。</li></ul><div class="c-btns">${btn({ label: 'やめる', action: 'close', variant: 'sub' })}${btn({ label: '申請する', submit: true, testid: 'wd-do' })}</div></form>`)}`;
  });

  /* S15 特典とお知らせ */
  page('s-benefits', '購入者への特典とお知らせ', () => {
    const g = S.gifts(), ps = S.items().filter(i => i.status === 'on'), ns = S.notes();
    tbd('特典に、文章とリンクのほかにファイルを直接付けられるようにするか');
    return `${top('購入者への特典とお知らせ', '買ってくれた人だけに、特典やお知らせを届けます。アフィリエイターが付ける特典とは別です')}
      <section class="s-sec"><div class="s-box__h"><h2>商品につける特典</h2>${btn({ label: '＋ 特典を付ける', action: 's-gift-open', variant: 'sub', size: 's', disabled: !ps.length, testid: 'gift-open' })}</div><p class="u-note">買った人はいつでも見られます。あとから買った人にも出ます。1商品に5件まで</p>
      ${g.length ? table([['特典'], ['つける商品'], ['見られる人'], ['']], g.map(x => [esc(x.t), esc((S.item(x.p) || {}).name), x.n + '人', `<span class="s-ops">${act('直す', 's-gift-open', { id: x.id })}${act('消す', 's-gift-del', { id: x.id })}</span>`]), '特典') : empty('まだ特典はありません', ps.length ? '' : '<p>商品を販売すると、特典を付けられます</p>')}</section>
      <section class="s-sec"><div class="s-box__h"><h2>お知らせ</h2>${btn({ label: '＋ お知らせを書く', action: 'open', data: { for: 'd-note' }, size: 's', disabled: !ps.length, testid: 'note-open' })}</div><p class="u-note">その時点で買っている人に、1回だけ届けます。購入者のマイページ「特典・お知らせ」に出し、メールでも知らせます（購入者がメールを止めている場合は出しません）</p>
      ${ns.length ? table([['日付'], ['タイトル'], ['届け先'], ['開封', 'n'], ['状態']], ns.map(x => [x[0], esc(x[1]), esc(x[2]), x[3], status(x[4], x[4] === '予約' ? 'wait' : 'on')]), 'お知らせ') : empty('まだお知らせはありません')}</section>
      ${ps.length ? dialog('d-gift', '特典を付ける', `<form data-submit="s-gift" novalidate>${field({ name: 'gp', label: 'つける商品', required: 1, type: 'select', options: [['', '商品を選ぶ']].concat(ps.map(i => [i.id, i.name])) })}${field({ name: 'gt', label: '特典の名前', required: 1, ph: '例：添削テンプレート10種', sample: '見出しの例文集' })}${field({ name: 'gb', label: '中身', required: 1, type: 'textarea', rows: 3, ph: '文章と、資料のリンク（https://）', sample: '例文集はこちらです。 https://example.com/' })}<div class="c-btns">${btn({ label: 'やめる', action: 'close', variant: 'sub' })}${btn({ label: '保存する', submit: true, testid: 'gift-do' })}</div></form>`)
      + dialog('d-note', 'お知らせを書く', `<form data-submit="s-note" novalidate>${field({ name: 'nto', label: '届け先', required: 1, type: 'select', options: [['', '選んでください'], ['all', 'すべての購入者']].concat(ps.map(i => [i.id, i.name + ' の購入者'])) })}${field({ name: 'nt', label: 'タイトル', required: 1, ph: '例：購入者特典を追加しました', sample: '新しい資料を追加しました' })}${field({ name: 'nb', label: '本文', required: 1, type: 'textarea', rows: 4, sample: '第3章に使える資料を追加しました。' })}${field({ name: 'nd', label: '配信する日時', optional: 1, type: 'datetime-local', hint: '入れると予約、空のままだとすぐに配信します' })}<div class="c-btns">${btn({ label: 'やめる', action: 'close', variant: 'sub' })}${btn({ label: '配信・予約する', submit: true, testid: 'note-do' })}</div></form>`) : ''}`;
  });

  /* S16 広告を出す */
  page('s-ads', '広告を出す', () => {
    const ads = (Store.sel().ads || []).map(([p, k, from, w]) => { const x = S.SLOTS.find(y => y[3] === k); return [esc(S.nameOf(S.item(p) || { name: p })), x[0], `${from.slice(5).replace('-', '/')}から${w}週間`, x[4] ? '¥' + yen(x[4] * w) : 'クリックの数による', status('確認中', 'plain')]; }); tbd('広告の掲載枠と料金'); tbd('広告の印の付け方（ステマ規制）');
    return `${top('広告を出す', 'Shelfyのトップや検索結果に、商品を目立たせて出せます', btn({ label: '＋ 広告を申し込む', href: url('s-ad-apply') }))}
      ${S.fresh() ? '' : stats([['今月の表示', '48,210回'], ['クリック', '1,302回', '2.7%'], ['広告からの売上', '¥59,200', '費用 ¥30,000']])}
      ${box('広告を出すまでの流れ', `<ol class="s-flow"><li><b>申し込む</b>商品・出す場所・期間・広告の文を決めます</li><li><b>支払う</b>掲載の前に、料金をお支払いします</li><li><b>Shelfyが確認する</b>使えない表現がないかを、人の目で確かめます。直すところがあれば、お知らせします</li><li><b>掲載される</b>始める日から自動で出て、終わりの日に自動で終わります</li><li><b>成果を見る</b>この画面で、表示・クリック・売上を確かめられます</li></ol>`)}
      <ul class="s-ads">${S.SLOTS.map(([t, p, b, k]) => `<li class="c-box"><span class="s-ad s-ad--${k}" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span><h2>${t}</h2><p><b>${p}</b></p><p>${b}</p></li>`).join('')}</ul>
      ${S.fresh() && !ads.length ? empty('まだ広告はありません') : table([['広告'], ['枠'], ['期間'], ['費用', 'n'], ['状態']], ads.concat(S.fresh() ? [] : [[pname('p01'), 'トップの「注目の商品」', '12/14〜12/20', '¥30,000', status('掲載中', 'on')]]), '広告')}${note('広告の決まり', ['広告で出す商品には「広告」の印が付きます。外すことはできません', '出せるのは、自分の販売中の商品だけです。販売を止めると、広告も止まります', '掲載できないと判断したときは、料金をお返しします'])}${tbd('掲載を取り消せる期限と、返金の割合')}${tbd('広告の成果とみなす期間（クリックから何日以内の購入か）')}`;
  });

  /* S38 無料オファーに登録した人 */
  page('s-offer-people', '無料オファーに登録した人', () => {
    const id = q().get('id') || 'o1', o = !S.fresh() && AFL.OFFERS.find(x => x.id === id && x.s === '山田コンテンツ'), back = up('無料オファー・デポジット', url('s-offers'));
    if (!o) return `${back}${top('無料オファーに登録した人')}${empty('このオファーに登録した人は、まだいません', '', btn({ label: '無料オファーの一覧へ', href: url('s-offers') }))}`;
    const PS = { open: ['確認待ち', 'wait'], ok: ['確定', 'on'], ng: ['対象外', 'off'], none: ['報酬なし', 'plain'] }, all = S.people(id), k = PS[q().get('st')] ? q().get('st') : '', l = all.filter(x => !k || x.st === k), man = o.how === 'manual' && o.pay > 0, open = l.filter(x => x.st === 'open').length;
    tbd('登録した人のお名前とメールアドレスを、販売者に見せるか'); tbd('報酬の対象外にできる理由と、アフィリエイターへの知らせ方'); tbd('確定の期限（募集の終了から5日後）を過ぎた登録の扱い');
    const t = l.length ? table([['選ぶ'], ['登録日'], ['登録した人'], ['紹介した人'], ['報酬', 'n'], ['状態']], l.map(x => [man && x.st === 'open' ? `<label class="s-pick"><input type="checkbox" name="r" value="${x.id}" data-nofill><span class="u-sr">${esc(x.who)}（${x.day}）を選ぶ</span></label>` : '—', `${x.day} ${x.time}`, `${esc(x.who)}<br><small>${S.mail(x.who)}</small>`, x.via ? esc(S.AFF[x.via].name) : '—（直接の登録）', x.st === 'none' || x.st === 'ng' ? '—' : '¥' + yen(o.pay), st(PS, x.st) + (x.why ? `<br><small>${x.why}</small>` : '')]), '登録した人') : empty(all.length ? 'あてはまる登録はありません' : '最近の登録はありません');
    return `${back}${top('無料オファーに登録した人', esc(o.t), btn({ label: '一覧をダウンロード（CSV）', action: 'download', data: { f: '無料オファー_登録した人.csv' }, variant: 'sub' }))}
      ${stats([['登録した人', yen(o.all) + '人', `募集期間 ${o.from}〜${o.to}`], ['確認待ち', all.filter(x => x.st === 'open').length + '件', man ? '確定は 2027/01/05 まで' : ''], ['デポジットの残高', '¥' + yen(S.deposit()), link('入金する', url('s-deposit'))]])}
      ${tabs([['', 'すべて']].concat(Object.entries(PS).map(([v, x]) => [v, x[0]])).map(([v, n]) => [`${n}（${all.filter(x => !v || x.st === v).length}）`, url('s-offer-people', { id, st: v }), v === k]), '報酬の状態')}<p class="u-note">最近7日の登録を出しています。それより前は、CSVで確かめられます</p>
      ${man ? `<form data-submit="s-people" novalidate>${t}<p class="c-field__e" id="f-r-e" role="alert"></p>${open ? `<div class="c-btns">${btn({ label: '選んだ登録の報酬を確定する', submit: true, testid: 'ppl-ok' })}${btn({ label: '選んだ登録を対象外にする', action: 's-people-ng', variant: 'sub', testid: 'ppl-ng' })}</div>` : ''}</form>` : t}
      ${note('報酬の確定について', man ? ['確定すると、デポジットから差し引き、アフィリエイターの報酬に入ります。あとから取り消せません', '本人の登録や、同じ人の2回目の登録は、自動で対象外になります', 'デポジットの残高が足りないと、確定できません'] : [o.pay ? '登録されると、自動で報酬が確定します' : 'このオファーは、アフィリエイターへの報酬がありません'])}
      ${dialog('d-ppl', '報酬を確定しますか？', '<p><b data-ppl></b></p><p>確定すると、取り消せません。</p>', btn({ label: 'やめる', action: 'close', variant: 'sub' }) + btn({ label: '確定する', action: 's-people-do', testid: 'ppl-do' }))}`;
  });

  /* S32 無料オファーを作る・直す */
  page('s-offer-edit', '無料オファーを作る', () => {
    const id = q().get('id') || '', base = !S.fresh() && AFL.OFFERS.find(o => o.id === id && o.s === '山田コンテンツ'), o = (Store.sel().offers || []).find(x => x.id === id) || (base ? { t: base.t, g: 'file', b: 'メールアドレスを登録すると、すぐに受け取れます。', pay: base.pay, from: base.from, to: base.to, how: base.how } : { t: '', g: 'file', b: '', pay: '', from: '2026/12/17', to: '', how: 'manual' }), dash = x => (x || '').replace(/\//g, '-'), HOW = { manual: '1件ずつ確かめて確定する', auto: '自動で確定する' };
    tbd('無料オファーを審査するか'); tbd('集めたメールアドレスの扱い（個人情報）');
    return `${up('無料オファー・デポジット', url('s-offers'))}${top(id ? '無料オファーを直す' : '無料オファーを作る', 'メールアドレスを登録した人に、無料で渡すものを登録します')}
      <form class="s-narrow" data-submit="s-offer" data-id="${esc(id)}" novalidate>${box('渡すもの', `${field({ name: 'ot', label: 'オファーの名前', required: 1, max: 60, value: o.t, ph: '例：文章力チェックシート', hint: '登録の画面に、大きく表示されます', sample: '見出しの作り方シート' })}${field({ name: 'ob', label: '説明', required: 1, type: 'textarea', rows: 3, value: o.b, ph: '何が手に入るか', sample: 'すぐ使える見出しの型をまとめたシートです。' })}${field({ name: 'og', label: '渡し方', required: 1, type: 'select', value: o.g, options: [['file', 'ファイル'], ['text', '文章・URL']] })}${slot('ofile', '渡すファイル', id ? '登録済みです。選び直すと入れ替わります' : '渡し方が「ファイル」のとき。PDF・画像・ZIP（100MBまで）')}`)}
      ${box('募集する期間', `<div class="s-two">${field({ name: 'from', label: '募集を始める日', required: 1, type: 'date', value: dash(o.from) })}${field({ name: 'to', label: '募集を終える日', required: 1, type: 'date', value: dash(o.to), hint: 'この日の23:59で、登録の受け付けを終えます', sample: '2027-01-31' })}</div>`)}
      ${box('アフィリエイターへの報酬', base ? `${dl([['1登録あたりの報酬', base.pay ? '¥' + yen(base.pay) : 'なし'], ['報酬の確定のしかた', base.pay ? HOW[base.how] : '—']])}<p class="u-note">すでに登録した人がいるため、報酬と確定のしかたは変えられません。変えたいときは、新しい無料オファーを作ってください</p>` : `${choice('how', '報酬の確定のしかた', [['manual', HOW.manual, '登録した人の一覧から選んで確定します'], ['auto', HOW.auto, '登録されると、すぐに報酬が決まります。あとから取り消せません']], o.how || 'manual')}${field({ name: 'pay', label: '1登録あたりの報酬', optional: 1, rule: 's-pay', mode: 'numeric', unit: '円', value: o.pay ? String(o.pay) : '', ph: '例：100', hint: '空のままだと、報酬なしになります', sample: '100' })}<p class="u-note">報酬は、前払いのデポジットから差し引きます。いまの残高 ¥${yen(S.fresh() ? 0 : S.deposit())}　${link('入金する', url('s-deposit'))}</p>`)}
      <div class="s-edit__b">${btn({ label: '‹ 戻る', href: url('s-offers'), variant: 'sub' })}${btn({ label: '保存して審査に出す', submit: true, testid: 'offer-do' })}</div></form>
      ${note('登録した人について', ['お名前とメールアドレスが、あなたに渡ります。使い道は登録の画面に表示します', '1登録ごとの報酬は、重複や本人の登録には発生しません'])}`;
  }, { check: () => [['f-to', (a => a.to.value && a.from.value && a.to.value < a.from.value ? '始める日よりあとの日付にしてください' : !a.to.value ? '入力してください' : '')(document.querySelector('[data-submit=s-offer]'))], ['f-ofile', document.getElementById('f-og').value === 'file' && !q().get('id') && !picked('ofile') ? 'ファイルを選んでください' : '']] });

  /* S33 デポジットの入金 */
  const depBill = v => bill([['デポジットに入る額', '¥' + yen(v)], ['システム利用料（5%）', '¥' + yen(Math.round(v * 0.05))], ['お支払い額', '¥' + yen(v + Math.round(v * 0.05)), 1]]);
  page('s-deposit', 'デポジットに入金する', () => {
    tbd('入金方法は決済方式の決定後'); tbd('システム利用料（5%）は入金額に上乗せか、入金額から引くか'); tbd('1回の入金額の下限と上限');
    return `${up('無料オファー・デポジット', url('s-offers'))}${top('デポジットに入金する', '無料オファーの紹介報酬を、前もって入金しておきます')}
      ${stats([['いまの残高', '¥' + yen(S.fresh() ? 0 : S.deposit())]])}
      <form class="s-narrow" data-submit="s-dep" novalidate>${box('入金する額', `${field({ name: 'dep', label: '入金する額', required: 1, rule: 's-dep', mode: 'numeric', unit: '円', ph: '例：20000', hint: '5,000円〜50万円', sample: '20000' })}<div id="depbill">${depBill(0)}</div>`)}
      ${box('お支払い方法', '<div class="c-outside"><p>お支払いは、決済会社の画面で行います（モックでは、入金が済んだことにします）</p></div>')}
      <div class="s-edit__b">${btn({ label: '‹ 戻る', href: url('s-offers'), variant: 'sub' })}${btn({ label: '入金する', submit: true, testid: 'dep-do' })}</div></form>
      ${note('デポジットについて', ['残高がなくなると、アフィリエイターへの報酬の付与が止まります', '使わなかった分は、払い戻しを申請できます'])}`;
  }, { input(el) { if (el.name === 'dep') document.getElementById('depbill').innerHTML = depBill(S.num(el.value) || 0); } });

  /* S34 広告を申し込む */
  const adBill = (k, w) => { const x = S.SLOTS.find(y => y[3] === k); return bill([['掲載する枠', x[0]], ['料金', x[1]], ['お支払いの見込み', x[4] ? '¥' + yen(x[4] * w) : 'クリックの数で決まります', 1]]); };
  page('s-ad-apply', '広告を申し込む', () => {
    const ps = S.items().filter(i => i.status === 'on'), back = up('広告を出す', url('s-ads')); tbd('広告の掲載枠と料金'); tbd('広告の支払い方法と、掲載前の確認');
    if (!ps.length) return `${back}${top('広告を申し込む')}${empty('販売中の商品がありません', '<p>広告は、販売中の商品だけに出せます</p>', btn({ label: '商品の一覧へ', href: url('s-products') }))}`;
    return `${back}${top('広告を申し込む', '目立たせたい商品と、出す場所を選びます')}<form class="s-narrow" data-submit="s-ad" novalidate>${box('', `${field({ name: 'item', label: '広告に出す商品', required: 1, type: 'select', options: [['', '選んでください']].concat(ps.map(i => [i.id, i.name])) })}
      ${choice('slot', '出す場所', S.SLOTS.map(([t, p, b, k]) => [k, t, `${p}　${b}`]), 'a', 's-choice--1')}<div class="s-two">${field({ name: 'from', label: '始める日', required: 1, type: 'date', value: '2026-12-21', hint: '申し込みの確認に3営業日ほどかかります' })}${field({ name: 'weeks', label: '期間', type: 'select', value: '1', options: [['1', '1週間'], ['2', '2週間'], ['4', '4週間']] })}</div>${field({ name: 'copy', label: '広告の文', optional: 1, max: 40, ph: '例：文章が苦手な人のための8日間', hint: '40文字まで。空のままだと、商品名を出します。画像は商品の表紙を使います', sample: '文章が苦手な人のための8日間' })}<div id="adbill">${adBill('a', 1)}</div>`)}
      <div class="s-edit__b">${btn({ label: '‹ 戻る', href: url('s-ads'), variant: 'sub' })}${btn({ label: '申し込む', submit: true, testid: 'ad-do' })}</div></form>${note('広告について', ['広告で出す商品には「広告」の印を付けます', '枠が空いていないときは、始める日を相談することがあります'])}`;
  }, { input(el) { const f = el.form; if (f && f.slot) document.getElementById('adbill').innerHTML = adBill(f.slot.value, +f.weeks.value); } });

  /* S36 メールの受け取り設定 */
  page('s-mails', 'メールの受け取り設定', () => {
    const m = Object.assign({ order: 1, msg: 1, offer: 1, aff: 1 }, Store.sel().mails); tbd('注文の速報は1件ごとか、まとめて送るか');
    return `${top('メールの受け取り設定', '販売者として受け取るメールを選べます')}<form class="c-box s-narrow" data-submit="s-mails" novalidate><h2>受け取るメール</h2>${check({ name: 'order', label: '注文が入ったとき（速報）', checked: m.order })}${check({ name: 'msg', label: '購入者・アフィリエイターからのメッセージ', checked: m.msg })}${check({ name: 'offer', label: '無料オファーの登録があったとき', checked: m.offer })}${check({ name: 'aff', label: '新しいアフィリエイターが紹介を始めたとき', checked: m.aff })}<p class="u-note">審査の結果・開示の請求・お支払い・本人確認など、大事なお知らせは止められません</p>${btn({ label: '保存する', submit: true, testid: 'mails-do' })}</form>
      <p>購入者としてのメールは、${link('マイページの「メールの受け取り設定」', url('mail-settings'))}で変えられます</p>`;
  });
})();
