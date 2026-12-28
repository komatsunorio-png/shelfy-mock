/* ===== 探す・商品ページ ===== */
(function () {
  const { esc, yen, q, url, btn, link, act, price, taxNote, icon, mark, tag, cover, rate, product, head, title, crumbs, alert, tbd, empty, dl, acc, tabs, status, dialog } = UI;
  const P = window.PAGES = window.PAGES || {};
  const all = () => DATA.products.filter(p => (!p.test || q().get('test') === '1') && !Store.saleState(p.id) && !Store.limit(p.id).ended);
  const byRank = (a, b) => b.buyers - a.buyers;
  const byNew = (a, b) => b.listed.localeCompare(a.listed);

  /* B01 トップ */
  P.top = { title: 'トップ', render() {
    const shelf = (place, band, t, sub, items, more, rank) => `<section class="p-band p-band--${band}"><div class="l-wrap">${head(t, { sub, more, arrows: 'shelf-' + place, accent: rank ? 'rank' : '' })}
      <div class="l-shelf" id="shelf-${place}" tabindex="0" role="group" aria-label="${t}">${items.slice(0, 8).map((p, i) => product(p.id, { place, rank: rank && i + 1 })).join('')}</div></div></section>`;
    return `<div class="l-wrap"><section class="p-hero" aria-labelledby="hero"><div class="p-hero__t"><p class="p-hero__tag">今月の特集</p>
        <h1 id="hero">1日15分から始める、<br>新しい習慣。</h1><p>音声で聴く英語、書いて学ぶ文章術、朝のストレッチ。</p>${btn({ label: '特集を見る', href: url('list', { kind: 'feature' }), variant: 'navy', arrow: 1, testid: 'hero' })}</div>
        <div class="p-hero__pic"><img src="img/stretch.jpg" alt=""><img src="img/headphones.jpg" alt=""><img src="img/desk.jpg" alt=""></div></section>
      <section class="p-goal">${head('目的から探す')}<ul class="p-goals">${DATA.goals.map(([t, s, c, i]) => `<li><a href="${url('list', c)}">${icon(i)}<span><b>${t}</b><small>${s}</small></span><i aria-hidden="true">›</i></a></li>`).join('')}</ul></section></div>
      ${shelf('week', 'rank', '今週よく選ばれている', '購入数から自動で並びます（毎週更新）', all().filter(p => p.price).sort(byRank), url('list', { kind: 'rank' }), true)}
      ${shelf('new', 'plain', '新しく並んだ商品', '審査を通った順に自動で並びます', all().sort(byNew), url('list', { kind: 'new' }))}
      ${shelf('first', 'starter', 'はじめての一冊に', '3,000円以下の商品を自動で並べています。', all().filter(p => p.price && p.price <= 3000).sort(byRank), url('list', { price: 'a' }))}
      <div class="l-wrap"><section class="p-pickup">${head('注目の販売者')}<div class="p-sellers">${['s01', 's02', 's03'].map(id => { const s = DATA.sellers[id]; return `<div class="p-seller"><h3>${mark(id)}${s.name}</h3><p>${s.short}</p><a href="${url('seller', { id }, 'items')}">この販売者の商品を見る<i aria-hidden="true">→</i></a></div>`; }).join('')}</div></section>
      <ul class="p-trust">${[['support', 'お問い合わせ・返金の窓口', '購入後の困りごとはShelfyが窓口になります'], ['receipt', '領収書をいつでも発行', 'マイページから何度でも発行できます'], ['review', '審査を通った商品だけ', '販売前に内容と表記を確認しています']].map(([a, b, c]) => `<li>${icon(a)}<span><b>${b}</b>${c}</span></li>`).join('')}</ul>
      <section class="p-sell"><div><h2>あなたの知識を、Shelfyで販売しませんか</h2><p>販売・アフィリエイトの登録はこちら</p></div>${btn({ label: '販売について見る ›', href: url('about-selling'), variant: 'buy' })}</section></div>`;
  } };

  /* B02 一覧（カテゴリ・検索・ランキング・新着・特集）*/
  const SIZE = 12, PAYS = { once: '1回払い（買い切り）', split: '分割払い', month: '毎月払い（月額）' }, payOf = p => p.billing === 'month' ? 'month' : p.times ? 'split' : p.price ? 'once' : '';
  const SORT = { rec: 'おすすめ', rank: '売れ筋', new: '新着', rate: '評価が高い', low: '価格が安い' };
  const SORTER = { rec: null, rank: byRank, new: byNew, rate: (a, b) => b.rate - a.rate, low: (a, b) => a.price - b.price };
  function cond() {
    const g = q(), arr = k => (g.get(k) || '').split(',').filter(Boolean);
    const kind = ['rank', 'new', 'feature'].includes(g.get('kind')) ? g.get('kind') : '';
    return { kind, cat: DATA.cats[g.get('cat')] ? g.get('cat') : '', sub: arr('sub'), fmt: arr('fmt').filter(x => DATA.formats[x]), price: arr('price').filter(x => DATA.prices[x]),
      pay: arr('pay').filter(x => PAYS[x]), rate: ['3', '4'].includes(g.get('rate')) ? g.get('rate') : '', q: (g.get('q') || '').slice(0, 80), sort: SORT[g.get('sort')] ? g.get('sort') : '', p: Math.max(1, parseInt(g.get('p'), 10) || 1),
      view: g.get('view') === 'row' ? 'row' : '', upto: g.get('upto') === '1' ? '1' : '', test: g.get('test') === '1' ? '1' : '' };
  }
  function find(c) {
    const words = c.q.toLowerCase().split(/[\s　]+/).filter(Boolean);
    const r = all().filter(p => (!c.cat || p.cat === c.cat) && (!c.sub.length || c.sub.includes(p.sub)) && (!c.fmt.length || c.fmt.includes(p.format)) &&
      (!c.price.length || c.price.some(k => p.price >= DATA.prices[k][1] && p.price <= DATA.prices[k][2])) && (!c.pay.length || c.pay.includes(payOf(p))) && (!c.rate || p.rate >= +c.rate) &&
      (c.kind !== 'feature' || ['p06', 'p01', 'p03', 'p10', 'p14', 'p15', 'p11', 'p23'].includes(p.id)) &&
      words.every(w => (p.name + DATA.sellers[p.seller].name + p.id + p.sub).toLowerCase().includes(w)));
    const s = SORTER[c.sort || (c.kind === 'rank' ? 'rank' : c.kind === 'new' ? 'new' : 'rec')];
    return s ? r.slice().sort(s) : r;
  }
  window.countList = c => find(c).length;
  window.listCond = cond;
  const listUrl = (c, patch, hash) => url('list', Object.assign({}, c, { p: '', upto: '' }, patch), hash);
  window.listUrl = listUrl;
  function filters(c, pre) {
    const box = (k, v, t) => `<li><label><input type="checkbox" id="${pre}-${k}-${esc(v)}" data-k="${k}" value="${esc(v)}"${(Array.isArray(c[k]) ? c[k].includes(v) : c[k] === v) ? ' checked' : ''}${pre === 'pc' ? ' data-change="filter"' : ' data-change="filter-count"'}><span>${esc(t)}</span></label></li>`;
    const g = (t, l) => `<fieldset><legend>${t}</legend><ul>${l.join('')}</ul></fieldset>`;
    return (c.cat ? g('小カテゴリ', DATA.cats[c.cat].subs.map(s => box('sub', s, s))) : '') +
      g('形式', Object.entries(DATA.formatLong).map(([k, t]) => box('fmt', k, t))) +
      g('価格', Object.entries(DATA.prices).map(([k, v]) => box('price', k, v[0]))) +
      g('お支払いの回数', Object.entries(PAYS).map(([k, t]) => box('pay', k, t))) +
      g('評価', [box('rate', '4', '★4以上'), box('rate', '3', '★3以上')]);
  }
  P.list = { title: '商品の一覧', render() {
    const c = cond(), r = find(c), pages = Math.max(1, Math.ceil(r.length / SIZE)), p = Math.min(c.p, pages);
    const name = c.q ? `「${c.q}」の検索結果` : c.cat ? DATA.cats[c.cat].name : { rank: 'ランキング', new: '新着', feature: '特集：1日15分から始める、新しい習慣。' }[c.kind] || 'すべての商品';
    const chips = c.sub.map(s => [s, { sub: c.sub.filter(x => x !== s) }]).concat(c.fmt.map(f => [DATA.formats[f], { fmt: c.fmt.filter(x => x !== f) }]), c.price.map(k => [DATA.prices[k][0], { price: c.price.filter(x => x !== k) }]), c.pay.map(k => [PAYS[k], { pay: c.pay.filter(x => x !== k) }]), c.rate ? [['★' + c.rate + '以上', { rate: '' }]] : []);
    const clear = listUrl(c, { sub: '', fmt: '', price: '', pay: '', rate: '' });
    const show = r.slice(c.upto ? 0 : (p - 1) * SIZE, p * SIZE);
    const crumb = [['トップ', 'top.html']].concat(c.kind === 'feature' ? [['特集', url('features')]] : [], [[c.q ? '検索結果' : name]]);
    const headline = `<div class="p-list__top"><h1>${esc(name)}</h1><span data-testid="count">${r.length}件</span></div>`;
    if (!r.length) return `<div class="l-wrap">${crumbs(crumb)}${headline}
      ${empty('見つかりませんでした', `<ul class="c-dots"><li>言葉を減らす（例：「文章 添削」）</li><li>ひらがな・カタカナを変える</li>${chips.length ? `<li>絞り込みを外す（今：${chips.map(x => esc(x[0])).join('、')}）</li>` : ''}</ul>`, chips.length ? btn({ label: '絞り込みを外す', href: clear, testid: 'clear' }) : btn({ label: 'すべての商品を見る', href: url('list'), testid: 'clear' }))}
      <section class="p-top__sec">${head('こちらはいかがですか', { sub: 'よく売れている商品' })}<div class="l-grid">${all().filter(x => x.price).sort(byRank).slice(0, 4).map(x => product(x.id, { place: 'rec' })).join('')}</div></section></div>`;
    return `<div class="l-wrap">${crumbs(crumb)}${headline}
      <div class="p-list"><aside class="p-list__side" aria-label="絞り込み">${filters(c, 'pc')}</aside>
      <div class="p-list__main">
        <div class="p-list__sp">${btn({ label: `絞り込み${chips.length ? `（${chips.length}）` : ''}`, action: 'open', data: { for: 'd-filter' }, variant: 'sub', size: 's' })}
          <label class="p-list__sort">並び替え<select data-change="sort">${Object.entries(SORT).map(([k, t]) => `<option value="${k}"${k === (c.sort || 'rec') ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div>
        <div class="p-list__bar"><span>並び替え</span>${tabs(Object.entries(SORT).map(([k, t]) => [t, listUrl(c, { sort: k }), k === (c.sort || (c.kind === 'rank' ? 'rank' : c.kind === 'new' ? 'new' : 'rec'))]), '並び替え')}
          <span class="p-list__view">表示 ${tabs([['カード', listUrl(c, { view: '' }), !c.view], ['行', listUrl(c, { view: 'row' }), !!c.view]], '表示のしかた')}</span></div>
        ${chips.length ? `<p class="p-list__chips">${chips.map(([t, x]) => `<a class="c-chip" href="${listUrl(c, x)}" aria-label="${esc(t)}の絞り込みを外す">${esc(t)} ✕</a>`).join('')}${link('すべて外す', clear)}</p>` : ''}
        <div class="${c.view ? 'l-rows' : 'l-grid'}">${show.map(x => product(x.id, { variant: c.view || 'card', rank: c.kind === 'rank' && !c.sort ? r.indexOf(x) + 1 : 0 })).join('')}</div>
        ${pages > 1 ? `<nav class="c-pager" aria-label="ページ"><a ${p > 1 ? `href="${listUrl(c, { p: p - 1 })}"` : 'aria-disabled="true"'}>‹ 前へ</a>${Array.from({ length: pages }, (_, i) => `<a href="${listUrl(c, { p: i + 1 })}"${i + 1 === p ? ' aria-current="page"' : ''}>${i + 1}</a>`).join('')}<a ${p < pages ? `href="${listUrl(c, { p: p + 1 })}"` : 'aria-disabled="true"'}>次へ ›</a></nav>
        ${p < pages ? `<div class="p-list__more">${btn({ label: 'もっと見る', href: listUrl(c, { p: p + 1, upto: '1' }, 'item-list-' + (r[p * SIZE] || {}).id), variant: 'sub', block: true })}</div>` : ''}` : ''}
      </div></div>
      ${dialog('d-filter', '絞り込み', `<div class="p-filter">${filters(c, 'sp')}</div>`, act('すべて解除', 'filter-clear') + btn({ label: `${r.length}件を表示する`, action: 'filter-apply', testid: 'filter-apply' }), 'bottom')}</div>`;
  } };

  /* B03 商品ページ */
  P.product = { title: '商品ページ', render() {
    const p = DATA.product(q().get('id') || 'p01');
    if (!p || Store.saleState(p.id) === 'hide') return `<div class="l-wrap">${crumbs([['トップ', 'top.html'], ['商品が見つかりません']])}<h1 class="u-sr">商品が見つかりません</h1>${empty('この商品は見つかりませんでした', '<p>URLが変わったか、販売が終了した可能性があります。</p>', btn({ label: '商品を探す', href: url('list') }) + btn({ label: 'トップへ', href: 'top.html', variant: 'sub' }))}</div>`;
    const s = DATA.sellers[p.seller], st = Store.get(), month = p.billing === 'month', stop = Store.saleState(p.id) === 'stop', lim = Store.limit(p.id), out = !stop && !lim.ended && lim.out, ended = stop || lim.ended || out || q().get('state') === 'ended', ngT = stop ? '販売を止めています' : out ? '売り切れました' : '販売を終了しました', wait = (Store.bm().restock || []).includes(p.id), fav = !!st.user && st.fav.includes(p.id);
    const d = DATA.detail[p.id] || {}, spec = month ? [['形式', 'PDFレポート（毎月1日）'], ['受け取り方', '申し込み後すぐ最新号をダウンロード'], ['ダウンロードできる期間', '契約している間（これまでの号も）'], ['対応する端末', 'パソコン・スマホ'], ['返金', '確認中' + tbd('月額の返金は要確認')], ['領収書', 'マイページで発行']]
      : [['形式', { video: '動画講座 ＋ PDF特典', pdf: 'PDF・電子書籍', audio: '音声', member: '会員用ページ' }[p.format]], ['受け取り方', '購入後すぐマイページで'], { video: ['視聴できる期間', '無期限'], member: ['利用できる期間', DATA.volume.member] }[p.format] || ['ダウンロードできる期間', '支払いの確認から14日'], ['対応する端末', 'パソコン・スマホ'], ['返金', p.format === 'video' ? '14日以内・視聴30%未満' : '14日以内・未ダウンロード'], ['領収書', 'マイページで発行']].concat(p.times ? [['お支払い', (x => `${x.n}回払い（初回 ¥${yen(x.first)}、2回目から ¥${yen(x.rest)}）`)(SEL.split({ times: p.times, price: p.price }))]] : []);
    const buy = ended ? btn({ label: ngT, disabled: true, block: true }) + (out ? `<button type="button" class="c-btn c-btn--sub c-btn--block" data-action="restock" data-id="${p.id}" aria-pressed="${wait}" data-testid="restock"><span>${wait ? '再販売のお知らせを取りやめる' : '再販売のお知らせを受け取る'}</span></button>` : '') : month ? btn({ label: '申し込む', action: 'buy', data: { id: p.id }, variant: 'buy', block: true, testid: 'buy' })
      : btn({ label: '購入する', action: 'buy', data: { id: p.id }, variant: 'buy', block: true, testid: 'buy' }) + (p.times ? '' : btn({ label: 'カートに入れる', icon: 'shopping-cart', action: 'cart-add', data: { id: p.id }, variant: 'sub', block: true, testid: 'cart-add' }));
    const vol = { video: '全8回　／　96分　＋　PDF特典', pdf: DATA.volume.pdf, audio: DATA.volume.audio, member: DATA.volume.member, sub: '毎月1日に配信' }[p.format], thing = p.format === 'video' ? '講座' : '商品';
    const chapters = p.format === 'video' ? DATA.course : DATA.book;
    const same = all().filter(x => x.cat === p.cat && x.id !== p.id && x.price).concat(all().filter(x => x.cat !== p.cat && x.price)).slice(0, 3);
    const chap = (n, t, m, b) => `<details class="p-chap" open><summary><span class="p-chap__n">${n}</span><b>${t}</b><small>${m}</small></summary><div>${b}</div></details>`;
    const rule = (t, b) => `<div class="p-rule"><h3>${t}</h3>${b}</div>`, star = n => `<span class="p-star"><span aria-hidden="true">${'★'.repeat(n)}${'☆'.repeat(5 - n)}</span><span class="u-sr">評価${n}</span></span>`;
    return `<div class="l-wrap">${crumbs([['トップ', 'top.html'], [DATA.cats[p.cat].name, url('list', { cat: p.cat })], [p.sub, url('list', { cat: p.cat, sub: p.sub })], [p.name]])}
      <div class="p-item">
      <div class="p-item__face">
        <div class="p-item__head"><p class="p-item__kind"><b>${DATA.formats[p.format]}</b>${vol}</p><h1>${esc(p.name)}</h1><p class="p-item__lead">${esc(p.lead)}</p>
          <p class="p-item__meta"><a href="${url('seller', { id: p.seller })}">${esc(s.name)}</a><small>本人確認済み</small>${p.reviews ? `<a class="p-item__rate" href="#reviews">★ ${p.rate.toFixed(1)}（${yen(p.reviews)}件）</a>` : '<span>レビューはまだありません</span>'}</p>
          <p><a class="c-more" href="${url('contact', { to: 'seller', id: p.id })}">この商品について販売者に聞く　›</a></p></div>
        <div class="p-item__pic">${cover(p, { plate: true })}</div></div>
      <aside class="p-buy" id="buy" aria-label="購入" tabindex="-1">
        ${out ? alert('warn', '売り切れました', wait ? '販売が再開したら、通知とメールでお知らせします。' : `用意した${yen(lim.total)}点が、すべて売れました。購入済みの方は、これまでどおり見られます`) : ended ? alert('warn', stop ? 'この商品は、いま販売を止めています' : `この商品は販売を終了しました（${(lim.end || '2026/12/10').slice(5)}）`, '購入済みの方は、マイページからこれまでどおり見られます') : ''}
        <p class="p-buy__p">${price(p, 'l')}<small>${taxNote(p)}</small></p>
        ${!ended && (lim.total || lim.end || lim.raise) ? `<p class="p-buy__lim" data-testid="lim">${[lim.total ? `数量限定 ${yen(lim.total)}点　<b>${lim.few ? '残りわずか　' : ''}あと${yen(lim.left)}点</b>` : '', lim.end ? `<b>${lim.end}</b> 23:59まで販売します` : '', lim.raise ? `<b>${lim.raise.at}</b> から ¥${yen(lim.raise.price)} に値上げします` : ''].filter(Boolean).join('<br>')}</p>${lim.total ? '<p class="u-note">カートに入れただけでは、確保されません。</p>' : ''}` : ''}
        <p class="p-buy__pay"><span>お支払い方法</span>クレジットカード${month || p.times ? '' : ' ほか'}${tbd('お支払い方法は決済方式の決定後に反映')}</p>
        ${p.times ? '<p class="p-buy__note">総額を分けて、毎月自動でお支払いします。途中で解約はできません。</p>' : ''}
        ${month ? '<p class="p-buy__note">毎月自動でお支払いが続きます。解約はマイページからでき、次回の更新日で止まります。</p>' : ''}
        <div class="p-buy__btns">${buy}</div>${ended || Store.get().user ? '' : `<p class="p-buy__guest" data-testid="guest-ok">${month || p.times ? '<b>会員登録が必要です</b>毎月のお支払いがあるため、登録（無料）してから購入します' : '<b>会員登録なしでも買えます</b>「購入する」のあと、「ゲストとして進む」を選べます'}</p>`}${(month || p.times) && !ended ? `<p class="u-note">${month ? '月額' : '分割払い'}の商品はカートに入りません。ほかの商品とは別に、この商品だけで手続きします。</p>` : ''}
        <button type="button" class="c-fav" data-action="fav" data-id="${p.id}" aria-pressed="${fav}" data-testid="fav"><i aria-hidden="true">${fav ? '♥' : '♡'}</i><span>${fav ? 'お気に入りに入っています' : 'お気に入りに入れる'}</span></button>
        <p class="u-note">マイページの「お気に入り」に保存されます。</p>
        <h2>この商品の中身</h2>${dl(spec)}</aside>
      <div class="p-item__body">
        <nav class="p-jump" aria-label="このページの内容">${[[thing + 'の特徴', 'points'], [p.format === 'video' ? '目次・特典' : '目次', 'toc'], ['販売者', 'maker'], ['レビュー', 'reviews'], ['購入の前に', 'before']].map(([t, h]) => `<a href="#${h}">${t}<i aria-hidden="true">↓</i></a>`).join('')}</nav>
        <section id="points">${head('この' + thing + 'で得られること')}<ul class="p-points">${(d.points || DATA.points[p.cat]).map(([a, b], i) => `<li>${icon(['study', 'work', 'relationships'][i])}<span><b>${a}</b>${b}</span></li>`).join('')}</ul></section>
        ${d.sample ? `<section class="p-sample"><p class="p-sample__k">教材の一部を見てみる　／　${d.sample.from}</p><h2>${d.sample.t}</h2><p class="p-sample__r"><small>修正前</small>${d.sample.before}</p><p class="p-sample__r p-sample__r--on"><small>修正後</small>${d.sample.after}</p><p>${d.sample.note}</p></section>` : `<section class="p-sample"><p class="p-sample__k">販売者からの説明</p><p>販売者が用意した文章と画像が入ります。</p></section>`}
        <section id="toc">${head('内容・目次')}<div class="p-rules">${chapters.map(c => { const [n, t] = c.t.split('　'); return chap(n, t, c.m, `<ul>${c.l.map(x => `<li>${x}</li>`).join('')}</ul>`); }).join('')}${p.format === 'video' ? chap('特典', '添削用テンプレート', 'PDF・24ページ', '<p>講座の第3章と一緒に使うテンプレートです。</p>') : ''}</div></section>
        <section class="p-maker" id="maker">${mark(p.seller, 'xl')}<div><h2>この商品をつくった人</h2><p class="p-maker__n">${s.name}</p><p>${s.maker || s.short + '。'}販売中の商品は${all().filter(x => x.seller === p.seller).length}件。</p><a class="c-more" href="${url('seller', { id: p.seller })}">販売者のページへ　›</a></div></section>
        <section id="reviews">${head('購入した人のレビュー', { after: p.reviews ? `<span class="p-item__rate">★ ${p.rate.toFixed(1)}　（${yen(p.reviews)}件）</span>` : '' })}<div class="p-rules">${p.reviews ? (d.voices || [[5, '2026年12月1日', 'レビュー本文が入ります。'], [4, '2026年11月26日', 'レビュー本文が入ります。']]).map(([n, day, t]) => `<div class="p-rev"><p>${star(n)}<small>購入者</small><small>${day}</small></p><p>${t}</p></div>`).join('') + `</div><p class="p-revmore"><a class="c-more" href="${esc(url('reviews', { id: p.id, from: UI.here() + '#reviews' }))}">レビューをすべて見る　›</a></p>` : '<div class="p-rev"><p>レビューはまだありません。購入した人だけが書けます。</p></div></div>'}</section>
        <section id="before">${head('購入の前に')}<div class="p-rules">${rule('返金・キャンセルについて', `<p>${month ? '月額の商品の返金は確認中です。' : p.format === 'video' ? '購入から14日以内、視聴30%未満の場合に返金を申請できます。' : '購入から14日以内、まだダウンロードしていない場合に返金を申請できます。'}　<a href="${url('refund')}">返金について　›</a></p>`)}${rule('領収書の発行について', '<p>マイページの「購入履歴・領収書」から発行できます。</p>')}${rule('特定商取引法に基づく表記', `<p>販売業者：${esc(s.company || s.name)}　<a href="${url('disclosure', { id: p.id })}">販売者の所在地・電話番号の開示を請求する　›</a></p>`)}</div></section>
        <div class="p-again"><b>${esc(p.name)}</b><span>${p.billing === 'month' ? '月額' : ''}¥${yen(p.price)}（税込）</span>${ended ? btn({ label: ngT, disabled: true }) : btn({ label: month ? '申し込み手続きへ進む' : '購入手続きへ進む', action: 'buy', data: { id: p.id }, variant: 'buy', testid: 'buy-again' })}</div>
        <section>${head('同じ棚に並んでいる商品')}<div class="l-grid l-grid--3">${same.map(x => product(x.id, { place: 'same' })).join('')}</div></section></div></div>
      <div class="p-bar"><span>${price(p)}<small>${month ? '税込／月' : '税込'}</small></span>${ended ? btn({ label: ngT, disabled: true }) : month ? btn({ label: '申し込む', action: 'buy', data: { id: p.id }, variant: 'buy' }) : (p.times ? '' : btn({ label: 'カート', action: 'cart-add', data: { id: p.id }, variant: 'sub' })) + btn({ label: '購入する', action: 'buy', data: { id: p.id }, variant: 'buy' })}</div></div>`;
  } };

  /* B04 販売者のページ */
  P.seller = { title: '販売者のページ', render() {
    const id = DATA.sellers[q().get('id')] ? q().get('id') : 's01', s = DATA.sellers[id], st = Store.get(), on = st.user && st.follow.includes(id);
    const items = all().filter(p => p.seller === id), n = items.reduce((a, p) => a + p.reviews, 0);
    return `<div class="l-wrap">${crumbs([['トップ', 'top.html'], ['販売者'], [s.name]])}
      <div class="p-face">${mark(id, 'xl')}<div><h1>${s.name}</h1><p>${status('本人確認済み', 'on')}</p><p>レビュー ${yen(n)}件　｜　商品 ${items.length}点${s.since ? `　｜　${s.since}年から販売` : ''}</p><p>${s.about || s.short + '。'}</p></div>
        <div class="p-face__b"><button type="button" class="c-fav" data-action="follow" data-id="${id}" aria-pressed="${!!on}" data-testid="follow"><i>${on ? '♥' : '♡'}</i><span>${on ? 'フォロー中' : 'フォローする'}</span></button>${btn({ label: '販売者に問い合わせる', href: url('contact', { to: 'seller', id: items[0].id }), variant: 'sub', block: true })}</div></div>
      <nav class="c-tabs" aria-label="このページの内容"><a href="#items">商品（${items.length}）</a><a href="${url('reviews', { seller: id, from: UI.here() })}">レビュー（${yen(n)}）</a><a href="#law">特定商取引法に基づく表記</a></nav>
      <section class="p-top__sec" id="items">${head('商品')}<div class="l-grid">${items.map(p => product(p.id)).join('')}</div></section>
      <section class="p-top__sec" id="law">${head('特定商取引法に基づく表記')}${dl([['販売業者', s.company || s.name], ['運営責任者', s.rep || '（販売者の登録内容）'], ['所在地・電話番号', '請求があれば遅滞なく開示します'], ['返金について', '各商品ページに記載']])}<p>${link('所在地・電話番号の開示を請求する', url('disclosure', { id: items[0].id }))}${tbd('表示項目は要確認')}</p></section></div>`;
  } };

  /* B05 レビューから探す */
  P.reviews = { title: 'レビューから探す', render() {
    const g = q(), p = DATA.product(g.get('id')), sel = DATA.sellers[g.get('seller')] ? g.get('seller') : '', cat = DATA.cats[g.get('cat')] ? g.get('cat') : '', high = g.get('sort') === 'high', r4 = g.get('rate') === '4';
    const base = { id: p ? p.id : '', seller: sel, cat, sort: high ? 'high' : '', rate: r4 ? '4' : '', from: UI.safe(g.get('from')) };
    const u = x => url('reviews', Object.assign({}, base, x));
    let l = DATA.reviews.filter(r => (!p || r.p === p.id) && (!sel || DATA.product(r.p).seller === sel) && (!cat || DATA.product(r.p).cat === cat) && (!r4 || r.r >= 4));
    if (high) l = l.slice().sort((a, b) => b.r - a.r);
    return `<div class="l-wrap l-wrap--m">${crumbs([['トップ', 'top.html'], ['レビューから探す']])}${title(p ? `「${p.name}」のレビュー` : sel ? `${DATA.sellers[sel].name}のレビュー` : 'レビューから探す', '購入した人のレビューを、新しい順に見られます')}
      ${tabs([['新しい順', u({ sort: '' }), !high], ['評価が高い順', u({ sort: 'high' }), high]], '並び替え')}
      ${tabs([['★4以上', u({ rate: r4 ? '' : '4' }), r4]].concat(p || sel ? [] : [['biz'], ['money'], ['health']].map(([k]) => [DATA.cats[k].name, u({ cat: cat === k ? '' : k }), cat === k])), '絞り込み')}
      ${l.length ? l.map(r => { const x = DATA.product(r.p); return `<article class="p-review"><div><p class="p-review__s">${'★'.repeat(r.r)}${'☆'.repeat(5 - r.r)}<b>${r.t}</b></p><p>${r.b}</p><small>${r.w}　${r.d}　${status('購入者')}</small></div><ul>${product(x.id, { variant: 'line', blank: false })}</ul></article>`; }).join('') : empty('条件に合うレビューはありません', '', btn({ label: '条件を外す', href: url('reviews', { id: base.id, seller: sel, from: base.from }) }))}
      <p class="u-note">レビューは購入した人だけが書けます（「購入者」の印）${tbd('掲載前の確認の要否は要確認')}</p></div>`;
  } };

  /* B06 特集 */
  P.features = { title: '特集', render: () => `<div class="l-wrap l-wrap--m">${crumbs([['トップ', 'top.html'], ['特集']])}${title('特集', 'テーマごとのおすすめです')}
      <article class="p-feature"><div class="p-feature__pic"><img src="img/stretch.jpg" alt=""></div><div><h2>1日15分から始める、<br>新しい習慣。</h2><p>音声で聴く英語、書いて学ぶ文章術、朝のストレッチ。</p>${btn({ label: '特集を見る', href: url('list', { kind: 'feature' }), variant: 'navy', arrow: 1 })}</div></article></div>` };
})();
