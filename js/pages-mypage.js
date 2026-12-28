/* ===== 受け取り・マイページ ===== */
(function () {
  const { esc, yen, q, url, btn, link, act, cover, price, product, head, title, crumbs, field, check, alert, tbd, empty, dl, acc, tabs, status, dialog, mypage } = UI;
  const P = window.PAGES;
  const ask = id => link('販売者に聞く', url('contact', { to: 'seller', id }));
  // ダウンロードする商品の受取期限：支払いの確認から14日。販売者が延ばした日があれば、それを使う
  const DL = ['pdf', 'audio'], due = o => { const e = (Store.get().sel.ext || {})[o.id]; return e ? e.day : SEL.add(o.date, 14); }, late = o => SEL.days(DATA.TODAY, due(o)) < 0;
  const part = o => SEL.split({ times: o.times, price: DATA.product(o.items[0]).price });
  const ST = { paid: ['支払い済み', 'on'], wait: ['入金待ち', 'wait'], refund: ['返金済み', 'off'], fail: ['お支払い失敗', 'wait'] };
  const bad = () => Object.keys(Store.get().sub).find(k => /failed|paused/.test(Store.get().sub[k]));

  /* B57 マイページTOP */
  P.mypage = { title: 'マイページ', guard: 'login', render() {
    const all = Store.allOrders(), lib = Store.library(), paid = lib.filter(x => x.order.status === 'paid'), wait = all.filter(o => o.status === 'wait'), un = BUY.unread().length, sub = Store.get().sub, subs = Object.keys(sub).filter(k => /active|failed/.test(sub[k])), ng = bad(), split = all.filter(o => o.times).length;
    const news = NOTICE.list('').slice(0, 4), seller = Store.isSeller(), aff = Store.isAff();
    const soon = paid.filter(x => DL.includes(DATA.product(x.id).format) && !late(x.order)).sort((a, b) => due(a.order).localeCompare(due(b.order)))[0];
    const tile = (t, n, unit, note, h, id) => `<li><a href="${h}" data-testid="sum-${id}"><span>${t}</span><b>${n}<i>${unit}</i></b><small>${note}</small></a></li>`;
    const verb = p => ({ video: '視聴する', member: '会員用ページへ', pdf: 'ダウンロード', audio: 'ダウンロード', sub: 'ダウンロード' }[p.format]);
    const use = [['販売者', seller, 's-home', '山田コンテンツ'], ['アフィリエイター', aff, 'a-home', 'ブログ研究所']].filter(x => x[1]);
    const promo = (t, b, more, go) => `<article class="p-promo"><h3>${t}</h3><p>${b}</p><div class="c-btns">${btn({ label: go[0], href: url(go[1]), size: 's', testid: go[1] })}${link('くわしく見る', url(more))}</div></article>`;
    return mypage('mypage', `<h1>マイページ</h1>
      ${ng ? alert('warn', sub[ng] === 'paused' ? `「${DATA.product(ng).name}」の受け取りを止めています` : `「${DATA.product(ng).name}」のお支払いができませんでした`, sub[ng] === 'paused' ? 'お支払いを確認できなかったためです。カードを変えると、再開できます。' : '12/24までにカードを変えてください。', btn({ label: 'カードを変える', href: url('card-update', { for: ng }), size: 's', testid: 'home-fail' })) : ''}
      ${wait.length ? alert('info', `入金待ちの注文が${wait.length}件あります。お支払い期限：${wait[0].limit}`, '', link('支払い方法を見る', url('pay-info', { order: wait[0].id }), { testid: 'home-pay' })) : ''}
      <section class="p-home"><div class="p-block__h"><h2>お知らせ</h2>${link('すべて見る', url('notices'))}</div>${news.length ? `<ul class="p-notices">${news.map(x => `<li${x.read ? '' : ' class="is-new"'}><a href="${esc(x.href)}" data-action="notice-open" data-id="${esc(x.id)}">${status(x.kind, x.read ? 'off' : 'on')}<span><b>${x.t}</b></span><em>${x.date ? x.date.slice(5) + '　' : ''}›</em></a></li>`).join('')}</ul>` : '<p>新しいお知らせはありません</p>'}</section>
      <section class="p-home"><h2>ご利用の状況</h2><ul class="p-tiles">${tile('購入した商品', lib.length, '点', soon ? `受取期限が近い商品：${due(soon.order).slice(5)}まで` : '動画・PDF・音声など', url('library'), 'lib')}${tile('入金待ち', wait.length, '件', wait.length ? `期限 ${wait[0].limit}` : 'お支払い待ちはありません', url(wait.length ? 'pay-info' : 'orders', wait.length ? { order: wait[0].id } : {}), 'wait')}${tile('継続課金・分割払い', subs.length + split, '件', ng ? 'お支払いを確かめてください' : subs.length ? '次回のお支払い 01/01' : split ? '次回のお支払い 01/17' : '契約中のものはありません', url('subscriptions'), 'sub')}${tile('新着メッセージ', un, '件', un ? '販売者から返事が届いています' : '新しい返事はありません', url('messages'), 'msg')}</ul></section>
      <section class="p-home"><div class="p-block__h"><h2>最近購入した商品</h2>${paid.length ? link('購入した商品をすべて見る', url('library')) : ''}</div>${paid.length ? `<ul class="c-lines">${paid.slice(0, 3).map(x => { const p = DATA.product(x.id); return `<li class="c-line"><span class="c-line__pic">${cover(p)}</span><span class="c-line__t"><small>${DATA.formats[p.format]}　｜　${x.order.date} 購入</small><b>${esc(p.name)}</b><small>${DATA.sellers[p.seller].name}</small></span>${btn({ label: verb(p), href: url('receive', { id: p.id }), size: 's' })}</li>`; }).join('')}</ul>` : empty('まだ購入した商品はありません', '<p>インフォトップで購入した商品は、インフォトップのマイページで受け取れます</p>', btn({ label: '商品を探す', href: url('list') }))}</section>
      ${use.length ? `<div class="p-roles"><span>ほかの使い方</span><ul>${use.map(([t, , h, n]) => `<li>${t}（${n}）${status('利用中')}${link('画面へ', url(h))}</li>`).join('')}</ul></div>` : ''}
      ${seller && aff ? '' : `<section class="p-home"><h2>Shelfyでできること</h2><div class="p-promos">${seller ? '' : promo('あなたの知識や経験を、商品にしませんか', '動画・PDF・音声などを、いまのアカウントのまま販売できます。登録は無料で、費用は売れたときの手数料だけです。', 'about-selling', ['販売をはじめる', 'start-seller'])}${aff ? '' : promo('気に入った商品を紹介して、報酬を受け取れます', 'ブログやSNSで商品を紹介し、購入されると報酬が入ります。いまのアカウントのまま、無料ではじめられます。', 'about-affiliate', ['アフィリエイトをはじめる', 'start-affiliate'])}</div></section>`}`);
  } };

  /* B60 入金待ちの注文の支払い方法 */
  P['pay-info'] = { title: 'お支払い方法の確認', guard: 'login', render() {
    const id = q().get('order'), o = id ? Store.findOrder(id) : Store.allOrders().find(x => x.status === 'wait'), back = `<p><a class="c-back" href="${url('orders')}">‹ 購入履歴・領収書</a></p>`;
    if (!o || o.status !== 'wait') return mypage('orders', `${back}<h1>お支払い方法の確認</h1>${empty(o ? 'この注文は、入金待ちではありません' : '入金待ちの注文はありません', '', btn({ label: '購入履歴を見る', href: url('orders') }))}`);
    return mypage('orders', `${back}<h1>お支払い方法の確認</h1>${alert('info', `${o.limit}までにお支払いください`, '入金が確認できると、購入した商品を受け取れるようになります。')}
      <section class="c-box"><h2>お支払い方法</h2>${UI.payInfo(o)}</section>
      <section class="c-box"><h2>ご注文の内容</h2>${dl([['注文番号', o.id], ['注文日', o.date]])}<ul class="c-lines">${o.items.map(i => product(i, { variant: 'line' })).join('')}</ul></section>
      <div class="c-btns">${btn({ label: '購入履歴を見る', href: url('orders'), variant: 'sub' })}${btn({ label: 'お支払いについて問い合わせる', href: url('contact', { type: 'pay' }), variant: 'sub' })}</div>`);
  } };

  /* B58 お知らせの詳細（マイページの中）*/
  P.notice = { title: 'お知らせの詳細', guard: 'login', render() {
    const back = `<p><a class="c-back" href="${url('notices')}">‹ 通知の一覧</a></p>`, pid = q().get('p'), own = pid && Store.library().find(x => x.id === pid), s = own && SEL.notesOf(pid)[0], n = pid ? null : NOTICE.news('').find(x => x.id === q().get('id'));
    if (s) return mypage('', `${back}<p>${s[0]}　${status('販売者から')}</p><h1>${esc(s[1])}</h1><p>${DATA.sellers[DATA.product(pid).seller].name}　｜　${link(DATA.product(pid).name, url('receive', { id: pid }))}</p><section class="c-box"><p>${esc(s[6] || '').replace(/\n/g, '<br>')}</p></section><p>${link('特典・お知らせの一覧へ', url('benefits'))}</p>`);
    if (!n) return mypage('', `${back}<h1>お知らせ</h1>${empty('このお知らせは見つかりませんでした', '', btn({ label: '通知の一覧へ', href: url('notices') }))}`);
    return mypage('', `${back}<p>${n.date}　${status(n.kind)}</p><h1>${n.t}</h1><section class="c-box">${n.b.map(x => `<p>${x}</p>`).join('')}</section>`);
  } };

  /* B16 購入した商品 */
  P.library = { title: '購入した商品', guard: 'login', render() {
    const kinds = { '': 'すべて', mv: '動画・会員用ページ', pa: 'PDF・音声', sub: '継続課金' }, k = kinds[q().get('kind')] ? q().get('kind') : '', w = q().get('q') || '';
    const inKind = f => !k || (k === 'mv' && ['video', 'member'].includes(f)) || (k === 'pa' && ['pdf', 'audio'].includes(f)) || k === f;
    const lib = Store.library(), l = lib.filter(x => inKind(DATA.product(x.id).format)), wait = Store.allOrders().find(o => o.status === 'wait'), les = Store.get().lesson;
    if (!lib.length) return mypage('library', `<h1>購入した商品</h1>${empty('まだ購入した商品はありません', '<p>インフォトップで購入した商品は、インフォトップのマイページで受け取れます</p>', btn({ label: '商品を探す', href: url('list') }))}`);
    const row = x => {
      const p = DATA.product(x.id), o = x.order, waiting = o.status === 'wait', month = p.format === 'sub';
      const main = waiting ? btn({ label: '支払い方法を見る', href: url('pay-info', { order: o.id }), size: 's', testid: 'pay-info' }) : btn({ label: { video: '視聴する', member: '会員用ページへ', pdf: 'ダウンロード', audio: 'ダウンロード', sub: 'ダウンロード' }[p.format], href: url('receive', { id: p.id }), size: 's', testid: 'receive-' + p.id });
      return `<li class="p-own" data-name="${esc(p.name + DATA.sellers[p.seller].name)}"><span class="p-own__pic">${cover(p)}</span><div class="p-own__t"><small>${DATA.formats[p.format]}　｜　${month ? '2026/10/01 から継続中' : `${o.date} ${waiting ? '注文' : '購入'}`}</small>
        <p class="p-own__n">${link(p.name, url('product', { id: p.id, from: UI.here() }))}</p><small>${link(DATA.sellers[p.seller].name, url('seller', { id: p.seller }))}</small>
        ${p.format === 'video' && !waiting ? `<small>続きから（第${(les[p.id] || '2-3').replace('-', '章 ')}本目）</small>` : ''}${month ? `<small>${/failed/.test(Store.get().sub[p.id]) ? status('お支払いができませんでした', 'wait') : /paused/.test(Store.get().sub[p.id]) ? status('受け取りを停止中', 'wait') : /ended|dropped/.test(Store.get().sub[p.id]) ? '解約済み' : '次回のお支払い 1/1'}</small>` : ''}${waiting ? `<small>${status('入金待ち', 'wait')}　お支払い期限 ${o.limit}</small>` : ''}${DL.includes(p.format) && !waiting ? `<small>${late(o) ? '受取期限が過ぎています' : '受取期限 ' + due(o)}</small>` : ''}${o.times ? `<small>分割払い（1／${o.times}回 支払い済み）</small>` : ''}</div>
        <div class="p-own__b">${main}<p>${waiting ? '' : link((Store.bm().rev || {})[p.id] ? 'レビューを直す' : 'レビューを書く', url('review-write', { id: p.id })) + link('領収書', url('receipt', { order: o.id }), { blank: true })}${ask(p.id)}</p></div></li>`;
    };
    return mypage('library', `<h1>購入した商品</h1>
      ${wait ? alert('info', `入金待ちの注文が1件あります。お支払い期限：${wait.limit}`, '', link('支払い方法を見る', url('pay-info', { order: wait.id }))) : ''}
      <div class="p-own__bar">${tabs(Object.entries(kinds).map(([v, t]) => [v ? t : `${t}（${lib.length}）`, url('library', { kind: v }), v === k]), '商品の種類')}<label class="p-own__q"><span class="u-sr">商品名・販売者名で探す</span><input type="search" placeholder="商品名で探す" value="${esc(w)}" data-input="own-filter"></label></div>
      ${l.length ? `<ul class="p-owns">${l.map(row).join('')}</ul>` : ''}<div data-own-empty${l.length ? ' hidden' : ''}>${empty('あてはまる商品はありません', '', btn({ label: 'すべて表示する', href: url('library'), variant: 'sub' }))}</div>`);
  } };

  /* B17 商品の受け取り */
  P.receive = { title: '商品の受け取り', guard: 'login', pass: () => { const o = Store.findGuest(q().get('key')); return !!q().get('key') && !!o && o.items.includes(q().get('id')); }, render() {
    // ゲストは、メールのリンク（key）から開く。マイページの左メニューは出さない
    const key = Store.get().user ? '' : q().get('key'), gord = key ? Store.findGuest(key) : null, mypage = gord ? (c, b) => `<div class="l-wrap l-wrap--c">${b}</div>` : UI.mypage;
    const id = q().get('id') || 'p01', p = DATA.product(id), st = q().get('state');
    const o = gord || Store.allOrders().find(x => x.items.includes(id)), refunded = st === 'refunded' || (o && o.status === 'refund'), gone = st === 'expired' || (p && o && o.status === 'paid' && DL.includes(p.format) && late(o));
    if (p && !gord && Store.get().sub[id] === 'paused') return mypage('library', `<h1>${esc(p.name)}</h1>${alert('warn', '受け取りを止めています', 'お支払いを確認できなかったためです。カードを変えて12月分をお支払いいただくと、再開します。', btn({ label: 'カードを変える', href: url('card-update', { for: id }), size: 's' }))}`);
    if (!p || (!o && !st)) return mypage('library', `<h1>商品の受け取り</h1>${empty('この商品は購入していません', '', btn({ label: '購入した商品へ', href: url('library') }) + (p ? btn({ label: '商品ページを見る', href: url('product', { id }), variant: 'sub' }) : ''))}`);
    const c = crumbs(gord ? [['ご注文の内容', url('guest-order', { key })], [p.name]] : [['マイページ', url('mypage')], ['購入した商品', url('library')], [p.name]]);
    if (refunded || gone || (o && o.status === 'wait')) return mypage('library', `${c}<h1>${esc(p.name)}</h1>
      ${refunded ? alert('warn', 'この商品は返金済みのため、見られません', '返金した商品は、ダウンロード・視聴ができなくなります。') : gone ? alert('warn', '受取期限が過ぎました', `ファイルを受け取れるのは、支払いの確認から14日間です${o ? `（${due(o)} まで）` : ''}。販売者は期限を14日ずつ延ばせます。受け取っていないときは、販売者に延長を相談してください。`) + `<p>${tbd('受取期限を過ぎたときの延長の頼み方')}</p>` : alert('info', '入金待ちの商品です', `入金が確認できると受け取れます。お支払い期限：${o.limit}`)}
      <div class="c-btns">${o && o.status === 'wait' && !refunded ? btn({ label: '支払い方法を見る', href: gord ? url('guest-order', { key }) : url('pay-info', { order: o.id }) }) : gord ? btn({ label: 'ご注文の内容へ', href: url('guest-order', { key }) }) : btn({ label: '購入履歴を見る', href: url('orders') })}${btn({ label: gone && !refunded ? '販売者に延長を相談する' : 'お問い合わせ', href: refunded ? url('contact', { type: 'refund', order: o ? o.id : '' }) : url('contact', { to: 'seller', id, type: gone ? 'limit' : '' }), variant: 'sub' })}</div>`);
    const g0 = (Store.get().af.gift || {})[id], gl = (Store.get().af.glink || {})[id], agift = (gl === undefined ? DATA.affGift[id] : gl) ? (g0 === undefined ? DATA.affGift[id] : g0) : null;   // 特典付きリンクを作った商品だけ
    const gifts = agift ? `<section class="c-box"><h2>アフィリエイターからの特典</h2><ul class="p-files"><li><span><b>${esc(agift.t)}</b>（ブログ研究所からの特典）<br><small>${esc(agift.b)}</small>${agift.how === 'text' ? `<br>${esc(agift.x)}` : ''}</span>${agift.how === 'text' ? '' : act('ダウンロード', 'download', { f: agift.t + '.pdf' })}</li></ul><p class="u-note">特典付きリンクから購入したため、付いています。紹介したアフィリエイターが用意したもので、販売者の商品とは別です</p></section>` : '';
    // PDFと毎月のレポートは、画面の中では開かず、ダウンロードで受け取る
    if (p.format === 'pdf' || p.format === 'sub') {
      const files = p.format === 'sub' ? [['2026年12月号.pdf', '4.2MB', '最新号'], ['2026年11月号.pdf', '4.0MB'], ['2026年10月号.pdf', '3.9MB']] : [['本編.pdf', '8.6MB'], ['書き込みシート.pdf', '1.1MB']];
      return mypage('library', `${c}<h1>商品の受け取り</h1><section class="c-box p-sub"><span class="p-own__pic">${cover(p)}</span><div><h2>${esc(p.name)}</h2><small>${DATA.formats[p.format]}　｜　${DATA.sellers[p.seller].name}</small></div></section>
      <section class="c-box"><h2>ファイルをダウンロードする</h2>${p.format === 'sub' ? '<p>契約している間は、これまでの号も受け取れます。新しい号は毎月1日に届きます。</p>' : o ? `<p>受取期限：<b data-testid="due">${due(o)}</b> まで（支払いの確認から14日）</p>` : ''}<ul class="p-files p-files--main">${files.map(([n, m, t]) => `<li><span><b>${n}</b>${t ? '　' + status(t, 'on') : ''}<br><small>PDF　${m}</small></span>${btn({ label: 'ダウンロード', action: 'download', data: { f: n }, size: 's' })}</li>`).join('')}</ul><p class="u-note">ダウンロードしたファイルは、お使いの端末のPDFを開くアプリで見られます。${p.format === 'pdf' ? '期限を過ぎると、ここからはダウンロードできません。' : ''}</p></section>
      ${gifts}<section class="c-box c-box--in"><h2>うまく受け取れないとき</h2><p>内容についての質問は販売者へ、ダウンロードの不具合はShelfyのお問い合わせへ。</p><p>${ask(id)}　${link('Shelfyに問い合わせる', url('contact'))}</p></section>`);
    }
    const video = p.format === 'video', cs = video ? DATA.course : DATA.book, flat = cs.flatMap((x, i) => x.l.map((t, j) => ({ k: `${i + 1}-${j + 1}`, t, c: i })));
    const saved = Store.get().lesson[id] || (video ? '2-3' : '2-1'), asked = q().get('l'), at = Math.max(0, flat.findIndex(x => x.k === (asked || saved))), cur = flat[at], prev = flat[at - 1], next = flat[at + 1], go = x => url('receive', { id, l: x.k, key }), unit = video ? '本目' : '節';
    const toc = cs.map((x, i) => `<details class="c-acc p-toc"${i === cur.c ? ' open' : ''}><summary>${x.t}</summary><ol>${x.l.map((t, j) => { const k = `${i + 1}-${j + 1}`, n = flat.findIndex(f => f.k === k); return `<li><a href="${url('receive', { id, l: k, key })}"${n === at ? ' aria-current="true"' : ''}><i>${n === at ? '▶' : n < at ? '✓' : ''}</i>${j + 1}. ${t}</a></li>`; }).join('')}</ol></details>`).join('');
    return `<div class="l-wrap">${c}<h1 class="u-sr">${esc(p.name)}</h1><div class="p-recv"><div>
      ${!asked ? `<p class="p-resume"><a href="${go(cur)}" data-testid="resume"><b>▶ 前回の続きから再生</b>第${cur.c + 1}章 ${cur.k.split('-')[1]}. ${cur.t}${video ? '（04:12から）' : ''}</a></p>` : ''}
      <div class="p-player p-player--${p.format}">${cover(p)}<button type="button" data-action="play" data-testid="play" aria-pressed="false">${'▶ 再生する'}</button><p>${video ? '動画プレーヤー' : p.format === 'audio' ? '音声プレーヤー' : '会員用ページ（動画と記録）'}（モックでは再生されません）</p></div>
      <div class="p-now"><div><h2>第${cur.c + 1}章 ${cur.k.split('-')[1]}${unit}　${cur.t}</h2><p>${esc(p.name)}　｜　${DATA.sellers[p.seller].name}</p></div><div class="c-btns">${prev ? btn({ label: '‹ 前へ', href: go(prev), variant: 'sub', size: 's' }) : ''}${next ? btn({ label: video ? '次の動画 ›' : '次へ ›', href: go(next), size: 's', testid: 'next' }) : status('最後まで進みました', 'on')}</div></div>
      <section class="c-box"><h2>この商品のファイル</h2>${o && DL.includes(p.format) ? `<p>受取期限：<b data-testid="due">${due(o)}</b> まで（支払いの確認から14日）</p>` : ''}<ul class="p-files">${(video ? [['添削用テンプレート.pdf', '2.4MB'], ['講座スライド_第2章.pdf', '5.1MB']] : p.format === 'audio' ? [['音声_全30本.zip', '182MB'], ['聞き取り用テキスト.pdf', '3.2MB']] : [['毎日の記録シート.pdf', '1.4MB']]).map(([f, m]) => `<li><span>${f}（${m}）</span>${act('ダウンロード', 'download', { f })}</li>`).join('')}</ul></section>
      ${gifts}
      <section class="c-box c-box--in"><h2>うまく見られないとき</h2><p>内容についての質問は販売者へ、再生やダウンロードの不具合はShelfyのお問い合わせへ。</p><p>${ask(id)}　${link('Shelfyに問い合わせる', url('contact'))}</p></section></div>
      <aside class="c-box p-tocs"><div class="p-block__h"><h2>目次</h2><span>${at} / ${flat.length}${video ? '本 視聴済み' : '節 再生済み'}</span></div><progress value="${at}" max="${flat.length}" aria-label="進み具合"></progress><p class="u-note">目次を押すと、その場面から始まります。見た位置はおぼえておき、次に開いたとき続きから見られます。</p>${toc}</aside></div></div>`;
  }, after() { const l = q().get('l'), id = q().get('id') || 'p01'; if (l && /^\d-\d$/.test(l)) Store.set({ lesson: Object.assign({}, Store.get().lesson, { [id]: l }) }); } };

  /* B18 購入履歴・領収書 */
  P.orders = { title: '購入履歴・領収書', guard: 'login', render() {
    const ys = ['2026', '2025', '2024', 'old'], y = ys.includes(q().get('year')) ? q().get('year') : '2026', l = Store.allOrders().filter(o => o.date.startsWith(y));
    return mypage('orders', `<h1>購入履歴・領収書</h1>${tabs(ys.map(v => [v === 'old' ? 'それ以前' : v + '年', url('orders', { year: v }), v === y]), '年')}
      ${l.length ? `<table class="c-table"><thead><tr><th>注文日</th><th>注文番号</th><th>商品</th><th>金額</th><th>状態</th><th>領収書</th></tr></thead><tbody>${l.map(o => { const p = DATA.product(o.items[0]); return `<tr><td data-l="注文日">${o.date.slice(5)}</td><td data-l="注文番号">${o.id}</td><td data-l="商品">${link(p.name + (o.note ? `（${o.note}）` : '') + (o.items.length > 1 ? ` ほか${o.items.length - 1}点` : ''), url('receive', { id: p.id }))}<br>${ask(p.id)}${o.status === 'paid' ? '　' + link('返金を相談する', url('contact', { type: 'refund', order: o.id })) : ''}</td><td data-l="金額">¥${yen(o.total)}${o.times ? `<br><small>${o.times}回払い（1回目 ¥${yen(part(o).first)}）</small>` : ''}</td><td data-l="状態">${status(...ST[o.status])}${o.status === 'fail' ? `<br>${link('カードを変える', url('card-update', { for: p.id }))}` : ''}${o.status === 'wait' ? `<br><small>期限 ${o.limit}</small><br>${link('支払い方法を見る', url('pay-info', { order: o.id }), { testid: 'pay-' + o.id })}` : ''}</td><td data-l="領収書">${o.status === 'paid' ? link('開く ↗', url('receipt', { order: o.id }), { blank: true, testid: 'receipt-' + o.id }) : '発行できません'}</td></tr>`; }).join('')}</tbody></table>` : empty('この期間の注文はありません', '')}
      <section class="c-box c-box--in"><h2>領収書について</h2><ul class="c-dots"><li>宛名と但し書きを入れてPDFで発行できます。何度でも再発行できます（再発行の表示が付きます）</li><li>入金待ち・返金済みの注文は発行できません</li><li>返金の条件と流れは、${link('返金について', url('refund'))}をご覧ください</li></ul>${tbd('発行者名・インボイスは要確認')}</section>`);
  } };

  /* B19 領収書（別ウィンドウ）*/
  P.receipt = { title: '領収書', shell: 'bare', guard: 'login', pass: () => !!q().get('key') && !!Store.findGuest(q().get('key')), render() {
    const key = Store.get().user ? '' : q().get('key'), o = key ? Store.findGuest(key) : Store.findOrder(q().get('order')) || (q().get('order') ? null : Store.allOrders().find(x => x.status === 'paid'));
    if (!o || o.status !== 'paid') return `<div class="l-wrap l-wrap--s"><h1>領収書</h1>${empty('この注文の領収書は発行できません', '<p>入金待ち・返金済みの注文は発行できません。</p>', btn({ label: '購入履歴へ', href: url('orders') }))}</div>`;
    const r = Store.get().receipt[o.id] || {};
    return `<div class="l-wrap l-wrap--s"><div class="p-paper__bar">${btn({ label: '印刷・PDFで保存', action: 'print', size: 's' })}${btn({ label: key ? 'ご注文の内容に戻る' : '購入履歴に戻る', href: key ? url('guest-order', { key }) : url('orders'), variant: 'sub', size: 's' })}</div>
      <article class="p-paper"><h1>領収書</h1><p class="p-paper__no">No. R-${o.id.slice(3)}　　発行日 2026/12/17</p><p class="p-paper__to"><b>${esc(r.name || '山田 太郎 様')}</b>${act('宛名を変える', 'open', { for: 'd-to' })}</p><p class="p-paper__sum">¥${yen(o.total)}<small>（税込）</small></p><p>但し書き：${esc(r.memo || 'デジタルコンテンツ代')}として</p>
      ${dl([['注文番号', `${o.id}（${o.date} ${o.method}）`]].concat(o.items.map(id => [DATA.product(id).name, '¥' + yen(DATA.product(id).price) ]), [['うち消費税（10%）', '¥' + yen(Math.floor(o.total / 11)) ]]))}<p class="p-paper__by">Shelfy（運営会社名）<br>所在地・登録番号 T0000000000000</p>${tbd('発行者の名義（運営か販売者か）とインボイスの扱いは要確認')}</article>
      ${dialog('d-to', '宛名と但し書きを変える', `<form id="receipt-form" data-submit="receipt" data-id="${o.id}" novalidate>${field({ name: 'to', label: '宛名', optional: 1, value: r.name || '山田 太郎 様', hint: '空欄にすると「上様」になります' })}${field({ name: 'memo', label: '但し書き', optional: 1, value: r.memo || 'デジタルコンテンツ代' })}<div class="c-btns">${btn({ label: 'やめる', action: 'close', variant: 'sub' })}${btn({ label: 'この内容にする', submit: true })}</div></form>`)}</div>`;
  } };

  /* B20 継続課金 */
  P.subscriptions = { title: '継続課金（月額）', guard: 'login', render() {
    const s = Store.get().sub, ids = Object.keys(s), done = q().get('done') === '1' && ids.find(i => /stopping|dropped/.test(s[i]));
    const box = id => { const p = DATA.product(id), k = s[id]; return `<article class="c-box p-sub"><span class="p-own__pic">${cover(p)}</span><div><p class="p-own__n">${link(p.name, url('product', { id, from: UI.here() }))}</p><small>${DATA.sellers[p.seller].name}　｜　月額 ¥${yen(p.price)}</small>${status({ active: '継続中', stopping: '停止待ち', ended: '解約済み', dropped: '解約済み', failed: 'お支払いができませんでした', paused: '受け取りを停止中' }[k], { active: 'on', stopping: 'wait', ended: 'off', dropped: 'off', failed: 'wait', paused: 'wait' }[k])}
      <p>${k === 'active' ? '次回のお支払い：2027/01/01（' + esc((Store.cardOf(Store.get().subCard[id]) || { l: 'クレジットカード' }).l) + '）' : k === 'failed' ? '12月分（2026/12/01）のお支払いができませんでした。<b>2026/12/24</b>に、もう一度お支払いの処理をします。それまでに、カードを変えてください。いまは、これまでどおり受け取れます。' : k === 'paused' ? 'お支払いを確認できなかったため、受け取りを止めています。カードを変えて12月分をお支払いいただくと、再開します。' : k === 'stopping' ? '2027/01/01で止まります。それまでは受け取れます（これ以降の請求はありません）' : k === 'dropped' ? '12月分のお支払いがなかったため、11月分までで終わりました。これからの請求はありません' : '2026/12/31まで利用できます'}</p>
      <p class="p-sub__l">${k === 'failed' || k === 'paused' ? btn({ label: 'カードを変える', href: url('card-update', { for: id }), size: 's', testid: 'fix-' + id }) + link('お支払いの履歴', url('orders')) + btn({ label: '解約する', action: 'cancel-open', data: { id }, variant: 'danger', size: 's', testid: 'cancel-' + id }) : k === 'active' ? link('支払い方法を変える', url('card-update')) + link('お支払いの履歴', url('orders')) + btn({ label: '解約する', action: 'cancel-open', data: { id }, variant: 'danger', size: 's', testid: 'cancel-' + id }) : k === 'stopping' ? link('お支払いの履歴', url('orders')) : link('もう一度申し込む', url('product', { id }))}</p></div></article>`; };
    const sp = Store.allOrders().filter(o => o.times), next = (n, r) => Array.from({ length: n - 1 }, (_, i) => `2027/${String(i + 1).padStart(2, '0')}/17　¥${yen(r)}`).join('<br>');
    const split = sp.length ? `<section class="s-sec"><h2>分割払い</h2>${sp.map(o => { const x = part(o), p = DATA.product(o.items[0]); return `<article class="c-box p-sub"><span class="p-own__pic">${cover(p)}</span><div><p class="p-own__n">${link(p.name, url('product', { id: p.id, from: UI.here() }))}</p><small>総額 ¥${yen(o.total)}　｜　${x.n}回払い</small>${status(`1／${x.n}回 支払い済み`, 'on')}${dl([['支払い済み', `${o.date}　¥${yen(x.first)}`], ['これから', next(x.n, x.rest)]])}<p class="p-sub__l">${link('支払い方法を変える', url('card-update', { for: p.id }))}${link('お支払いの履歴', url('orders'))}</p></div></article>`; }).join('')}</section>` : '';
    return mypage('subscriptions', `<h1>継続課金（月額）・分割払い</h1>${done ? alert('ok', `「${DATA.product(done).name}」の解約を受け付けました`, '確認のメールを送りました。') : ''}
      <p>毎月自動でお支払いが続く商品です。解約は次回の請求日の前日まで受け付け、更新日で止まります（請求日の当日は手続きできません）。分割払いは途中で解約できません。</p>
      ${ids.length ? ids.map(box).join('') : empty('継続課金の商品はありません', '', btn({ label: '商品を探す', href: url('list', { fmt: 'sub' }) }))}${split}
      <section class="c-box c-box--in"><h2>解約の流れ</h2><p>「解約する」→ 確認のダイアログ（理由は任意）→ 受け付け（次回の更新日で停止）→ 解約の確認メール</p></section>
      ${dialog('d-cancel', '解約しますか？', `<p><b data-cancel-name></b></p><ul class="c-dots"><li data-cancel-when>2027/01/01（次回の更新日）で止まります。それまでは今までどおり受け取れます。</li><li>解約は次回の請求日の前日まで受け付けます。請求日の当日は手続きできません。</li><li>分割払いの商品は、途中で解約できません。</li></ul><fieldset class="c-radios"><legend>やめる理由（任意）</legend>${['内容が合わなかった', '価格が合わなかった', '読む時間がない', 'その他'].map(t => `<label><input type="radio" name="why" value="${t}"><span>${t}</span></label>`).join('')}</fieldset>`, btn({ label: 'やめる', action: 'close', variant: 'sub' }) + btn({ label: '解約する', action: 'cancel-do', variant: 'danger', testid: 'cancel-do' }))}`);
  } };

  /* B21 お気に入り */
  P.favorites = { title: 'お気に入り', guard: 'login', render() {
    const s = Store.get(), sel = q().get('tab') === 'seller';
    const body = sel ? (s.follow.length ? `<ul class="p-follow">${s.follow.map((id, i) => `<li>${UI.mark(id)}<div><b>${link(DATA.sellers[id].name, url('seller', { id }))}</b><small>${DATA.sellers[id].short}</small>${i === 0 ? status('新しい商品 1件') : ''}</div>${btn({ label: 'フォロー中 ✓', action: 'follow', data: { id }, variant: 'sub', size: 's' })}</li>`).join('')}</ul>` : empty('フォローしている販売者はいません', '', btn({ label: '商品を探す', href: url('list') })))
      : (s.fav.length ? `<div class="l-grid l-grid--3">${s.fav.map(id => product(id, { extra: act('♥ お気に入りから外す', 'fav', { id }) })).join('')}</div>` : empty('お気に入りの商品はありません', '<p>商品ページの「♡ お気に入りに入れる」を押すと、ここに並びます。</p>', btn({ label: '商品を探す', href: url('list') })));
    return mypage('favorites', `${title('お気に入り', '気になる商品と、フォローした販売者をまとめています')}${tabs([[`商品（${s.fav.length}）`, url('favorites'), !sel], [`販売者（${s.follow.length}）`, url('favorites', { tab: 'seller' }), sel]], 'お気に入りの種類')}${body}
      <p class="u-note">${sel ? 'フォローした販売者の新しい商品は、メールでお知らせします（メールの受け取り設定で止められます）。' : '値下げ・販売終了のときはメールでお知らせします。'}</p>`);
  } };

  /* B22 特典・お知らせ */
  P.benefits = { title: '特典・お知らせ', guard: 'login', render: () => {
    // 販売者が「特典とお知らせ」で出したものを、買った商品ごとに並べる
    const X = { p07: [['12/10', '年末の特別号を配信しました', '', '—', '配信済み', 'p07', '12月号の補足として、来年の見通しをまとめました。マイページの「購入した商品」から受け取れます。']] };
    const own = Store.library().filter(x => x.order.status === 'paid').map(x => ({ p: DATA.product(x.id) })).map(x => Object.assign(x, x.p.seller === 's01' ? { g: SEL.giftsOf(x.p.id), n: SEL.notesOf(x.p.id) } : { g: [], n: X[x.p.id] || [] })).filter(x => x.g.length || x.n.length);
    const text = t => esc(t).replace(/https:\/\/[^\s&]+/g, u => `<a class="c-link" href="${url('receive', { id: 'p01' })}">資料を開く</a>`).replace(/\n/g, '<br>');
    const card = x => `<article class="c-box"><small>${DATA.sellers[x.p.seller].name}</small><h2>${link(x.p.name, url('product', { id: x.p.id, from: 'benefits.html' }))}</h2>${x.g.length ? `<h3>特典</h3>${x.g.map(g => `<p><b>${esc(g.t)}</b><br>${text(g.b)}</p>`).join('')}` : ''}${x.n.length ? `<h3>お知らせ</h3>${x.n.map(n => `<p><b>${esc(n[1])}</b>　<small>${n[0]}</small><br>${text(n[6] || '')}</p>`).join('')}` : ''}</article>`;
    return mypage('benefits', `${title('購入者だけの特典とお知らせ', '買った商品ごとに、販売者が付けた特典と、販売者からのお知らせが並びます。ここで全部読めます')}${own.length ? own.map(card).join('') : empty('特典・お知らせはまだありません', '', btn({ label: '商品を探す', href: url('list') }))}
      <p class="u-note">新しい特典やお知らせが届いたことは、メールでも知らせます。販売者ごとに止められます（${link('メールの受け取り設定', url('mail-settings'))}）　${tbd('メールで知らせるかは要確認')}</p>`); } };

  /* B23 登録情報 */
  P.account = { title: '登録情報・パスワード', guard: 'login', render: () => {
    return mypage('account', `<h1>登録情報・パスワード</h1>
      <form class="c-box" data-submit="save" data-msg="登録情報を保存しました" novalidate><h2>登録情報</h2>${field({ name: 'name', label: 'お名前', required: 1, value: '山田 太郎' })}${field({ name: 'mail', label: 'メールアドレス', required: 1, type: 'email', rule: 'mail', value: 'yamada@example.com', hint: '変えると、新しいアドレスに確認のメールを送ります' })}${field({ name: 'birth', label: '生年月日', optional: 1, value: '1985/04/01' })}${btn({ label: '保存する', submit: true })}</form>
      <form class="c-box" data-submit="save" data-msg="パスワードを変えました" data-clear="1" novalidate><h2>パスワードを変える</h2>${field({ name: 'old', label: '今のパスワード', required: 1, type: 'password' })}${field({ name: 'pass', label: '新しいパスワード', required: 1, type: 'password', rule: 'pass', ph: '8文字以上', hint: '英字と数字をまぜてください' })}${btn({ label: 'パスワードを変える', submit: true, variant: 'sub' })}</form>
      <section class="c-box"><h2>お支払い方法</h2><p>登録したカードは、次の購入でそのまま選べます。カード番号は決済会社が預かり、Shelfyには保存しません。</p><ul class="p-mycards">${Store.get().cards.map(c => `<li><span>${esc(c.l)}</span>${Store.cardInUse(c.id) ? '<small>毎月のお支払いで使用中</small>' : UI.act('削除', 'card-remove', { id: c.id }, '')}</li>`).join('') || '<li>登録済みのカードはありません</li>'}</ul><p>${Store.nextCard() ? link('＋ 新しいカードを登録する', url('card-entry', { next: 'account.html' }), { testid: 'new-card' }) : '登録できるカードは5枚までです'}</p>${link('毎月のお支払いに使うカードを変える（継続課金・分割払い）', url('subscriptions'))}</section>
      <section class="c-box"><h2>退会する</h2><p>退会すると、購入した商品を見られなくなります。継続課金・販売中の商品・受け取り前の売上や報酬がある場合は、先に手続きが必要です。</p>${link('退会の手続きへ', url('withdraw'), { testid: 'to-withdraw' })}</section>`);
  } };

  /* B24 メールの受け取り設定 */
  P['mail-settings'] = { title: 'メールの受け取り設定', guard: 'login', render: () => mypage('mail-settings', `${title('メールの受け取り設定', '注文・お支払いなど大事なお知らせは、設定にかかわらずお送りします')}<form data-submit="save" data-msg="メールの受け取り設定を保存しました" novalidate>
      <section class="c-box"><h2>Shelfyからのメール</h2>${check({ name: 'm1', checked: 1, label: 'おすすめ・特集のお知らせ（週1回ほど）' })}${check({ name: 'm2', checked: 1, label: 'お気に入りの値下げ・販売終了' })}</section>
      <section class="c-box"><div class="p-block__h"><h2>販売者からのメール（メルマガ）</h2>${tbd('個人情報の扱いは要確認')}</div>${check({ name: 'm3', checked: 1, label: '山田コンテンツ' })}${check({ name: 'm4', checked: 1, label: 'マネー通信' })}${check({ name: 'm5', label: 'ヘルスラボ' })}</section>${btn({ label: '保存する', submit: true })}</form><p>${link('メールのリンクから止める画面を見る（例）', url('unsubscribe'))}</p>`) };

  /* B25 支払いに使うカードの変更 */
  P['card-update'] = { title: '支払いに使うカードの変更', guard: 'login', render() {
    const id = q().get('for') === 'p32' ? 'p32' : 'p07', p = DATA.product(id), cur = Store.cardOf(Store.get().subCard[id]), k = q().get('state') === 'failed' ? 'failed' : Store.get().sub[id]; tbd('お支払いに失敗したときの、再請求の日と回数・受け取りを止める時期');
    return mypage('subscriptions', `<p><a class="c-back" href="${url('subscriptions')}">‹ 継続課金（月額）・分割払いに戻る</a></p>${title('支払いに使うカードの変更', '毎月のお支払いに使うカードを変えます')}
      ${k === 'failed' ? alert('warn', '前回のお支払いができませんでした（12/01）', `12/24までにカードを変えると、「${p.name}」をそのまま受け取れます。変えると、すぐに12月分（¥${yen(p.price)}）をお支払いします。`) : k === 'paused' ? alert('warn', 'お支払いを確認できず、受け取りを止めています', `カードを変えると、すぐに12月分（¥${yen(p.price)}）をお支払いし、受け取りを再開します。`) : ''}<section class="c-box"><h2>対象のお支払い</h2><p>${esc(p.name)}　${id === 'p32' ? '分割払い（3回）' : '月額 2,980円'}（${DATA.sellers[p.seller].name}）</p><p>今のカード：${cur ? esc(cur.l) : '登録なし'}</p></section>
      <form class="c-box" data-submit="card" data-for="${id}" novalidate>${UI.payPick(cur ? cur.id : '', false)}${tbd('決済方式の決定後に反映')}${btn({ label: k === 'failed' || k === 'paused' ? 'このカードに変えて支払う' : 'このカードに変える', submit: true, block: true, testid: 'card-do' })}</form>`);
  } };

  /* B26・B27 退会 */
  P.withdraw = { title: '退会の手続き', guard: 'login', render() {
    const sub = Object.values(Store.get().sub).some(x => /active|failed|paused/.test(x)), sell = Store.isSeller(), aff = Store.isAff();
    const items = sell ? SEL.items().filter(i => i.status === 'on').length : 0, pay = sell && !SEL.fresh() ? ['2026-10', '2026-11'].reduce((a, k) => a + SEL.MONTHS[k].paid, 0) : 0, owed = aff ? AFL.owed() + AFL.open() : 0, dep = sell && !SEL.fresh() ? SEL.deposit() : 0, split = Store.allOrders().some(o => o.times);
    const on = !!(sub || split || items || pay || owed || dep), row = (n, ok, h, t) => n ? `<b>${ok}</b>　${link(t, url(h))}` : 'ありません';
    return mypage('account', `<p><a class="c-back" href="${url('account')}">‹ 登録情報・パスワード</a></p>${title('退会の手続き', '退会すると元に戻せません。下の内容を確認してから、手続きをしてください')}
      <section class="c-box"><h2>退会する前の確認</h2><p>次のものが残っているときは、先に手続きをしてください</p>${dl([['継続課金（月額）', row(sub, '契約中のものがあります', 'subscriptions', '解約する')], ['分割払いの残り', row(split, 'お支払いの途中のものがあります', 'subscriptions', '確認する')], ['販売中の商品', row(items, `${items}件あります`, 's-products', '販売を止める')], ['受け取り前の売上', row(pay, `¥${yen(pay)}以上あります`, 's-sales', '確認する')], ['無料オファーのデポジット', row(dep, `¥${yen(dep)}あります`, 's-offers', '払い戻す')], ['受け取り前のアフィリエイト報酬', row(owed, `¥${yen(owed)}あります`, 'a-payments', '確認する')]])}${tbd('退会できない条件は要確認（業務推進部・サポート）')}</section>
      <section class="c-box"><h2>退会するとどうなるか</h2><ul class="c-dots"><li>購入した商品を見られなくなります。必要なファイルは先に保存してください</li><li>このログインで使っている購入者・販売者・アフィリエイターの画面を、すべて使えなくなります</li><li>注文やお支払いの記録は、決められた期間だけ保管します</li></ul>${tbd('退会後の扱いと記録を残す年数は要確認（法務・経理）')}</section>
      <form class="c-box" data-submit="withdraw" novalidate><h2>退会の手続き</h2><fieldset class="c-radios"><legend>退会の理由（任意）</legend>${['使わなくなった', 'ほしい商品がない', 'その他'].map(t => `<label><input type="radio" name="why" value="${t}"><span>${t}</span></label>`).join('')}</fieldset>${field({ name: 'pass', label: 'パスワード', required: 1, type: 'password', hint: 'ご本人の確認のため、入れてください' })}<div class="c-btns">${btn({ label: 'やめる（登録情報に戻る）', href: url('account'), variant: 'sub' })}${btn({ label: '退会する', submit: true, variant: 'danger', disabled: on, testid: 'withdraw' })}</div>${on ? '<p class="u-note">上の「残っているもの」がなくなると押せるようになります</p>' : ''}</form>`);
  } };
  P['withdraw-done'] = { title: '退会の手続きが終わりました', shell: 'checkout', render: () => `<div class="l-wrap l-wrap--s p-mid"><h1>退会の手続きが終わりました</h1><p>ご利用ありがとうございました。登録のメールアドレスに、お知らせを送りました。</p><p>もう一度使うときは、新しく会員登録をしてください。</p>${btn({ label: 'トップへ戻る', href: 'top.html' })}</div>` };
})();
