/* ===== 販売者：アフィリエイターとメッセージ ===== */
(function () {
  const { esc, yen, q, url, btn, link, act, field, check, alert, tbd, empty, status, tabs, dl } = UI, S = SEL, P = window.PAGES;
  const { table, top, up, stats, bill, box, note, choice, filter, sel, inp, ups, slot, picked, talk, attach } = SUI;
  const page = (k, title, render, x) => { P[k] = Object.assign({ title, shell: 'seller', guard: 'seller', render }, x); };
  const none = t => `${top(t)}${empty('この人は見つかりませんでした', '', btn({ label: 'アフィリエイターの一覧へ', href: url('s-affiliates') }))}`;
  const rateText = i => i.aff ? `${esc(i.rate)}%／2ティア ${esc(i.tier || '2')}%${i.ups.map(([n, p]) => `／${esc(n)}件で${S.num(i.rate) + S.num(p)}%`).join('')}` : '—';
  const onSale = () => S.items().filter(i => i.status === 'on');

  /* S22 アフィリエイター */
  page('s-affiliates', 'アフィリエイター', () => {
    const w = (q().get('q') || '').trim(), it = q().get('item') || '', so = q().get('sort') || '';
    let l = S.affs().filter(a => (!w || a.name.includes(w)) && (!it || a.by.some(b => b.p === it))); l.sort((a, b) => so === 'pay' ? b.pay - a.pay : b.n - a.n);
    const all = S.affs(), ps = [['', 'すべて']].concat([...new Set(all.flatMap(a => a.by.map(b => b.p)))].map(p => [p, DATA.product(p).name])), mats = S.mats(), mx = m => Object.assign({ size: { 'バナーA（青）': '728×90', 'バナーB（正方形）': '300×250' }[m], p: 'p01' }, (Store.sel().matx || {})[m]);
    tbd('報酬率の変更に審査が要るか');
    // 商品ごとの紹介の設定の絞り込み（上の「紹介してくれている人」の条件とは別に持つ）
    const f = Object.fromEntries(['pn', 'pw', 'rmin', 'rmax', 'umin', 'umax'].map(k => [k, (q().get(k) || '').trim().slice(0, 60)])), nm = v => v.replace(/[０-９]/g, x => String.fromCharCode(x.charCodeAt(0) - 65248)).replace(/[^0-9.]/g, ''), at = (v, a, b) => (!nm(a) || v >= +nm(a)) && (!nm(b) || v <= +nm(b)), set = Object.values(f).some(Boolean);
    const who = i => i.aff ? i.who : 'none', per = i => i.aff ? S.calc(i).aff : 0, sale = onSale(), hit = sale.filter(i => (!f.pn || i.name.includes(f.pn) || i.no === f.pn) && (!f.pw || who(i) === f.pw) && at(i.aff ? S.num(i.rate) : 0, f.rmin, f.rmax) && at(per(i), f.umin, f.umax));
    const pair = (t, u, a, b) => `<div class="s-f a-pair"><span>${t}</span><div><input type="text" inputmode="numeric" name="${a}" value="${esc(f[a])}" aria-label="${t}（下限）" data-nofill><i>${u}〜</i><input type="text" inputmode="numeric" name="${b}" value="${esc(f[b])}" aria-label="${t}（上限）" data-nofill><i>${u}</i></div></div>`, hid = o => Object.entries(o).filter(x => x[1]).map(([k, v]) => `<input type="hidden" name="${k}" value="${esc(v)}">`).join('');
    return `${top('アフィリエイター', 'アフィリエイターに紹介してもらうための設定と、紹介の成果です', S.affs().length ? btn({ label: 'メッセージを送る', href: url('s-message-new'), variant: 'sub', testid: 'affs-msg' }) : '')}
      <section class="s-sec"><h2>紹介してくれている人（${all.length}人）</h2>${all.length ? filter('s-affiliates', inp('q', 'アフィリエイター名', w, '名前で探す') + sel('item', '商品', ps, it) + sel('sort', '並び順', [['', '成約の多い順'], ['pay', '報酬の多い順']], so) + hid(f)) : ''}
      ${l.length ? table([['アフィリエイター'], ['紹介している商品'], ['成約', 'n'], ['売上', 'n'], ['報酬', 'n'], ['']], l.map(a => [`<b>${a.name}</b>`, a.by.map(b => `${DATA.product(b.p).name} ${b.l.length}件`).join('／'), a.n + '件', '¥' + yen(a.sales), '¥' + yen(a.pay), `<span class="s-ops">${link('詳しく', url('s-affiliate', { id: a.id }))}${link('メッセージを送る', url('s-message-new', { to: a.id }))}</span>`]), '紹介してくれている人') + `<p class="u-note">12月分です。${link('紹介経由の注文を見る', url('s-orders', { st: 'aff' }))}</p>` : empty(all.length ? 'あてはまる人はいません' : 'まだ紹介してくれている人はいません', all.length ? '' : '<p>商品の紹介を受け付けると、アフィリエイターの「紹介する商品を探す」に出ます</p>', all.length ? btn({ label: '条件をはずす', href: url('s-affiliates'), variant: 'sub' }) : '')}</section>
      <section class="s-sec" id="set"><h2>商品ごとの紹介の設定</h2><p class="u-note">紹介報酬と、誰が紹介できるかを商品ごとに決めます。「紹介できる人」の変更は審査なしですぐ反映されます</p>
      ${sale.length ? filter('s-affiliates#set', inp('pn', '商品名・商品番号', f.pn, '例：文章') + sel('pw', '紹介できる人', [['', 'すべて']].concat(Object.entries(S.WHO)), f.pw) + pair('報酬額（1件）', '円', 'umin', 'umax') + pair('報酬率', '%', 'rmin', 'rmax') + hid({ q: w, item: it, sort: so }), '絞り込む', set ? `<a class="c-link a-reset" href="${esc(url('s-affiliates', { q: w, item: it, sort: so }, 'set'))}">条件をリセット</a>` : '') + `<p class="s-count"><b data-testid="set-count">${hit.length}件</b></p>` : ''}
      ${sale.length && !hit.length ? empty('あてはまる商品はありません') : sale.length ? table([['商品'], ['報酬額（1件）', 'n'], ['紹介報酬'], ['紹介できる人'], ['']], hit.map(i => [`${esc(i.name)}<br><small>商品番号 ${i.no}</small>`, i.aff ? '¥' + yen(per(i)) : '—', rateText(i), `<select data-change="s-who" data-id="${i.id}" aria-label="${esc(i.name)}を紹介できる人">${Object.entries(S.WHO).map(([k, t]) => `<option value="${k}"${k === (i.aff ? i.who : 'none') ? ' selected' : ''}>${t}</option>`).join('')}</select>`, link('報酬を変える', url('s-reward', { id: i.id }))]), '商品ごとの紹介の設定') : empty('販売中の商品はまだありません')}</section>
      <section class="s-sec"><div class="s-box__h"><h2>紹介素材（バナー）</h2>${btn({ label: '＋ 素材を追加する', href: url('s-material'), variant: 'sub', size: 's' })}</div><p class="u-note">アフィリエイターが紹介リンクと一緒に使える画像です。紹介リンクを作る画面に出ます</p>
      ${mats.length ? table([['素材'], ['サイズ'], ['対象の商品'], ['']], mats.map(m => [esc(m), esc(mx(m).size), esc(DATA.product(mx(m).p) ? DATA.product(mx(m).p).name : S.nameOf(S.item(mx(m).p) || {})), act('削除', 's-mat-del', { m })]), '紹介素材') : '<p>まだ素材はありません。</p>'}</section>`;
  });

  /* S23 アフィリエイターの詳細 */
  page('s-affiliate', 'アフィリエイターの詳細', () => {
    const a = S.affs().find(x => x.id === (q().get('id') || 'a1')); if (!a) return none('アフィリエイターの詳細');
    const ids = [...new Set(a.by.map(b => b.p).concat(['p01', 'p27', 'p28']))];
    const now = i => { const n = (a.by.find(b => b.p === i.id) || { l: [] }).l.length, tot = n + (a.before[i.id] || 0), sp = S.special(a.id, i.id); if (sp) return `<b>${esc(sp.rate)}%</b>（特別報酬${sp.end ? '・' + sp.end.replace(/-/g, '/') + 'まで' : ''}）`; if (!n) return 'リンクを作っていません'; let r = S.num(i.rate), nx = ''; i.ups.forEach(([k, p]) => { if (tot >= S.num(k)) r = S.num(i.rate) + S.num(p); else if (!nx) nx = `累計${tot}件。あと${S.num(k) - tot}件で${S.num(i.rate) + S.num(p)}%`; }); return `${r}%${nx ? `<small>（${nx}）</small>` : ''}`; };
    return `${up('アフィリエイター', url('s-affiliates'))}${top(a.name, `紹介している商品：${a.by.length}点　／　はじめて紹介した日：${a.since}`, btn({ label: 'この人にメッセージを送る', href: url('s-message-new', { to: a.id }), variant: 'sub', testid: 'aff-msg' }))}
      ${stats([['今月の成約', a.n + '件'], ['今月の売上', '¥' + yen(a.sales)], ['支払う報酬', '¥' + yen(a.pay)]])}
      <section class="s-sec"><h2>紹介している商品と、売れた数</h2>${table([['商品'], ['クリック', 'n'], ['成約', 'n'], ['売上', 'n'], ['今の報酬'], ['特別報酬']], ids.map(id => { const i = S.item(id), b = a.by.find(x => x.p === id); return [esc(i.name), a.click[id] ? yen(a.click[id]) : '—', b ? b.l.length + '件' : '—', b ? '¥' + yen(S.sum(b.l)) : '—', now(i), link(S.special(a.id, id) ? '変える' : '設定する', url('s-special', { id: a.id, item: id }))]; }), '紹介している商品')}
      <p class="u-note">クリックと成約は12月分です。「あと1件で35%」は、商品に設定した自動報酬UPまでの残りです</p><p>${link('この人の紹介で売れた注文を見る', url('s-orders', { via: a.id }))}</p></section>`;
  });

  /* S24 特別報酬（この人・この商品だけ）*/
  const spView = (i, r) => { const c = S.calc(i, r), n = S.calc(i); return bill([['販売価格', yen(c.p) + '円'], ['Shelfyの手数料', '− ' + yen(c.fee) + '円'], [`特別報酬 ${r}%（通常 ${yen(n.aff)}円）`, '− ' + yen(c.aff) + '円'], [`2ティア報酬 ${c.t}%（連れてきた人がいるとき）`, '− ' + yen(c.tier) + '円'], [`受け取り見込み（通常 ${yen(n.via)}円）`, yen(c.via) + '円', 1]]); };
  page('s-special', '特別報酬を設定する', () => {
    const a = S.affs().find(x => x.id === (q().get('id') || 'a1')), i = S.item(q().get('item') || 'p01'); if (!a || !i) return none('特別報酬を設定する');
    const x = S.special(a.id, i.id) || {}, max = 100 - S.FEE * 100 - (S.num(i.tier) || 2); tbd('特別報酬の上限（86%）と、通常の紹介報酬の上限（50%）の関係');
    return `${up(a.name, url('s-affiliate', { id: a.id }))}${top('特別報酬を設定する', `${a.name}にだけ、通常より高い報酬を設定します`)}
      <form class="s-narrow" data-submit="s-special" data-id="${a.id}" novalidate>${field({ name: 'item', label: '商品', type: 'select', value: i.id, change: 's-special-item', options: onSale().filter(p => p.aff).map(p => [p.id, `${p.name}（${S.priceText(p)}）`]) })}
      ${field({ name: 'sp', label: '特別報酬（販売価格に対する割合）', required: 1, rule: 's-special', mode: 'numeric', unit: '%', value: x.rate || '', ph: `例：${S.num(i.rate) + 10}`, hint: `通常は${i.rate}%。通常より高い率だけ設定できます（${max}%まで。2ティア報酬と合わせて100%まで）`, sample: String(S.num(i.rate) + 10) })}
      ${field({ name: 'end', label: '終わりの日', optional: 1, type: 'date', value: x.end || '', hint: '空にすると、取り消すまで続きます' })}${field({ name: 'memo', label: 'メモ', optional: 1, value: x.memo || '', hint: '自分だけに見えます', ph: '例：12月にたくさん紹介してくれたお礼' })}
      <section class="s-calc"><h2>この人の紹介で1件売れたとき</h2><div id="spbill">${spView(i, S.num(x.rate) || S.num(i.rate) + 10)}</div></section>
      <ul class="c-dots u-note"><li>設定した後の注文から使います。すでに入った注文の報酬は変わりません</li><li>設定すると、相手の「紹介する商品を探す」と紹介リンクの画面に「特別報酬」と出ます</li><li>取り消すと、次の注文から通常の報酬に戻ります</li><li>自動報酬UPと重なったときは、高いほうの率を使います</li></ul>
      <div class="s-edit__b">${btn({ label: '‹ 戻る', href: url('s-affiliate', { id: a.id }), variant: 'sub' })}<span class="c-btns">${x.rate ? btn({ label: '特別報酬を取り消す', action: 's-special-del', data: { id: a.id, item: i.id }, variant: 'danger' }) : ''}${btn({ label: '設定する', submit: true, testid: 'sp-do' })}</span></div></form>`;
  }, { input(el) { if (el.name === 'sp') { const i = S.item(document.getElementById('f-item').value); document.getElementById('spbill').innerHTML = spView(i, S.num(el.value) || 0); } } });

  /* S25 商品の紹介報酬（自動報酬UP）*/
  page('s-reward', '商品の紹介報酬を設定する', () => {
    const i = S.item(q().get('id') || 'p01'); if (!i) return none('商品の紹介報酬を設定する');
    if (!ED.cur) { ED.cur = JSON.parse(JSON.stringify(Object.assign({}, S.blank, i))); if (!i.aff) ED.cur.who = 'none'; } const c = S.calc(ED.cur); ED.step = 'reward';
    tbd('自動報酬UPの段数と数え方が現行と同じか（開発時に確認）');
    return `${up('アフィリエイター', url('s-affiliates'))}${top('商品の紹介報酬を設定する', `${esc(i.name)}（${S.priceText(i)}）`)}
      <form class="s-narrow" data-submit="s-reward" data-rewards novalidate>${field({ name: 'rate', label: '通常の紹介報酬', required: 1, rule: 's-rate', value: ED.cur.rate, mode: 'numeric', unit: '%', hint: `1件あたり ${yen(c.aff)}円。50%まで`, sample: '30' })}${field({ name: 'tier', label: '2ティア報酬', rule: 's-tier', value: ED.cur.tier, mode: 'numeric', unit: '%', hint: `1件あたり ${yen(c.tier)}円。0〜10%`, sample: '2' })}
      <div class="c-field"><p class="s-lab">自動報酬UP<span class="c-tag">任意</span></p><p class="u-note">たくさん紹介してくれた人の報酬を、成約数に合わせて自動で上げます</p>${ups(ED.cur.ups, i.price, ED.cur.rate, true)}<p class="u-note">アフィリエイターごとの、この商品の成約数（累計）で数えます。返金になった分は数えません。2ティア報酬は上がりません</p></div>
      ${choice('who', '紹介できる人', [['all', '誰でも紹介できる'], ['buyer', '購入した人だけ'], ['pick', '特別報酬を設定した人だけ', '自分が選んだ人だけに紹介してもらえます'], ['none', '紹介を受け付けない']], ED.cur.who, 's-choice--1')}
      <div class="s-edit__b">${btn({ label: '‹ 戻る', href: url('s-affiliates'), variant: 'sub' })}${btn({ label: '保存する', submit: true, testid: 'reward-do' })}</div></form>`;
  }, { input() { ED.collect(); ED.side(); const c = S.calc(ED.cur); document.getElementById('f-rate-h').textContent = `1件あたり ${yen(c.aff)}円。50%まで`; document.getElementById('f-tier-h').textContent = `1件あたり ${yen(c.tier)}円。0〜10%`; }, check: () => [['f-rate', APP.$('#f-rate-e').textContent || ED.upsError(ED.cur)]] });

  /* S26 メッセージ */
  const SENT = [['12/10', '年末の報酬アップのお知らせ', '紹介している人全員', '3人'], ['11/28', '紹介用の画像を追加しました', '紹介している人全員', '2人']];
  const sentAll = () => (Store.sel().sent || []).concat(S.fresh() ? [] : SENT);
  const sentTable = l => table([['送った日'], ['件名'], ['相手'], ['読んだ人', 'n']], l.map(x => [x[0], esc(x[1]), esc(x[2]), x[3]]), '送ったもの');
  page('s-messages', 'メッセージ', () => {
    const l = S.messages(), k = q().get('kind') || '', cnt = f => l.filter(f).length, F = { '': m => m.from === 'buyer', aff: m => m.from === 'aff', open: m => m.open }, f = F[k] || F[''], sent = sentAll();
    const list = l.filter(f);
    return `${top('メッセージ', '購入者からの問い合わせと、アフィリエイターとのやりとりをここで返せます', btn({ label: 'アフィリエイターに送る', href: url('s-message-new'), variant: 'sub' }))}
      ${tabs([['', `購入者（${cnt(F[''])}）`], ['aff', `アフィリエイター（${cnt(F.aff)}）`], ['open', `返事がまだ（${cnt(F.open)}）`], ['sent', '送ったもの']].map(([x, t]) => [t, url('s-messages', { kind: x }), x === k]), 'メッセージの種類')}
      ${k === 'sent' ? (sent.length ? sentTable(sent) : empty('送ったものはまだありません')) : list.length ? table([['状態'], ['相手'], ['件名'], ['商品'], ['届いた日'], ['']], list.map(m => [m.open ? status('返事がまだ', 'wait') : !m.l.some(e => e[0] === 'you') ? status('送信済み') : m.pre ? status('購入前', 'plain') + '　返事済み' : status('返事済み', 'on'), m.who, `<b>${esc(m.t)}</b>`, m.p ? DATA.product(m.p).name : '—', m.day, link(m.open ? '返事' : '見る', url('s-message', { id: m.id }))]), 'メッセージ') : empty(k === 'open' ? '返事がまだのメッセージはありません' : 'まだメッセージはありません')}
      <p class="u-note">お支払い・返金・ログインの問い合わせは、Shelfyに届きます（ここには出ません）</p>`;
  });

  /* S27 メッセージの返事。注文から開いたときは、新しく送る */
  page('s-message', 'メッセージの返事', () => {
    const o = q().get('order') && S.order(q().get('order')), m = o ? S.messages().find(x => x.order === o.id) : S.messages().find(x => x.id === (q().get('id') || 'g1')); tbd('購入者が、販売者の返事をマイページで読めるようにするか');
    const form = (o2, first) => `<form class="c-box" data-submit="s-reply" ${m ? `data-id="${m.id}"` : `data-order="${o2.id}"`} novalidate><h2>${first ? '新しいメッセージ' : '返事を書く'}</h2>${first ? field({ name: 'subj', label: '件名', required: 1, sample: 'ご購入のお礼' }) : ''}${field({ name: 'body', label: first ? '本文' : '返事', required: 1, type: 'textarea', ph: first ? '本文を書いてください' : '返事を書いてください', sample: 'お問い合わせありがとうございます。3章も同じ考え方で大丈夫です。' })}${attach()}${btn({ label: first ? '送る' : '返事を送る', submit: true, testid: 'reply' })}<p class="u-note">相手の「メッセージ」の画面とメールに届きます。あなたのメールアドレスは相手に表示されません</p></form>`;
    if (!m && !o) return `${top('メッセージ')}${empty('このメッセージは見つかりませんでした', '', btn({ label: 'メッセージの一覧へ', href: url('s-messages') }))}`;
    if (!m) return `${up('注文の詳細', url('s-order', { id: o.id }))}${top('購入者に連絡する')}${box('', dl([['相手', o.who + '（購入者）'], ['商品', DATA.product(o.p).name], ['注文', link(o.id, url('s-order', { id: o.id }))]]))}${form(o, 1)}`;
    return `${up('メッセージ', url('s-messages', { kind: m.from === 'aff' ? 'aff' : '' }))}${top(m.t)}${box('', dl([['相手', m.who + (m.from === 'aff' ? '（アフィリエイター）' : m.pre ? '（購入前の質問）' : '（購入者）')], ['商品', m.p ? DATA.product(m.p).name : '—']].concat(m.order ? [['注文', link(m.order, url('s-order', { id: m.order }))]] : [])))}
      ${talk(m.l, 'me', ['山田コンテンツ（あなた）', esc(m.who)])}${form()}`;
  });


  /* S28 アフィリエイターに送る */
  page('s-message-new', 'アフィリエイターに送る', () => {
    const all = S.affs(), d = Store.sel().mail || {}, one = all.find(a => a.id === q().get('to')); tbd('1日に送れる回数と、受け取りを止める設定');
    if (!all.length) return `${up('メッセージ', url('s-messages'))}${top('アフィリエイターに送る')}${empty('まだ紹介してくれている人はいません')}`;
    const ps = [...new Set(all.flatMap(a => a.by.map(b => b.p)))], to = one ? 'one' : 'all';
    return `${up('メッセージ', url('s-messages'))}${top('アフィリエイターに送る', '紹介してくれている人に、お知らせや素材の案内を送れます')}
      <form class="c-box" data-submit="s-mail" novalidate>${choice('to', '送る相手', [['all', `商品を紹介している人全員（${all.length}人）`], ['item', '商品で選ぶ'], ['one', '1人を選ぶ']], to, 's-choice--1')}
      <div data-to="item" hidden>${field({ name: 'titem', label: '商品', type: 'select', options: ps.map(p => [p, `${DATA.product(p).name}（${all.filter(a => a.by.some(b => b.p === p)).length}人）`]) })}</div><div data-to="one"${one ? '' : ' hidden'}>${field({ name: 'tone', label: '相手', type: 'select', value: one ? one.id : '', options: all.map(a => [a.id, a.name]) })}</div>
      ${field({ name: 'subj', label: '件名', required: 1, value: d.subj || '', ph: '例：新しいバナーを追加しました', sample: '新しいバナーを追加しました' })}${field({ name: 'body', label: '本文', required: 1, type: 'textarea', value: d.body || '', ph: '本文を書いてください', sample: '紹介用の画像を追加しました。ご利用ください。' })}${attach()}
      <div class="c-btns">${btn({ label: '下書き保存', action: 's-mail-save', variant: 'sub' })}${btn({ label: `${one ? 1 : all.length}人に送る`, submit: true, testid: 'mail-do' })}</div></form>
      ${note('送る前に', ['相手にはメールと、アフィリエイター画面の「メッセージ」で届きます', '相手のメールアドレスは表示されません'])}
      <section class="s-sec"><h2>送ったもの</h2>${sentTable(sentAll())}</section>`;
  }, { input(el) { const f = el.form; if (!f || !f.to) return; const to = f.to.value, all = S.affs(); APP.$$('[data-to]', f).forEach(d => { if (d.tagName === 'DIV') d.hidden = d.dataset.to !== to; }); const n = to === 'all' ? all.length : to === 'one' ? 1 : all.filter(a => a.by.some(b => b.p === f.titem.value)).length; APP.$('[data-testid=mail-do] span').textContent = `${n}人に送る`; } });

  /* S35 紹介素材を追加する */
  page('s-material', '紹介素材を追加する', () => {
    const ps = onSale(), back = up('アフィリエイター', url('s-affiliates')); tbd('紹介素材を運営が確認するか');
    if (!ps.length) return `${back}${top('紹介素材を追加する')}${empty('販売中の商品がありません', '<p>紹介素材は、販売中の商品に付けます</p>', btn({ label: '商品の一覧へ', href: url('s-products') }))}`;
    return `${back}${top('紹介素材を追加する', 'アフィリエイターが、紹介リンクと一緒に使える画像です')}<form class="c-box s-narrow" data-submit="s-material" novalidate>${field({ name: 'mname', label: '素材の名前', required: 1, max: 40, ph: '例：バナーC（縦長）', hint: 'アフィリエイターの画面に表示されます', sample: 'バナーC（縦長）' })}${field({ name: 'item', label: '対象の商品', required: 1, type: 'select', options: [['', '選んでください']].concat(ps.map(i => [i.id, i.name])) })}${field({ name: 'size', label: '大きさ', required: 1, type: 'select', options: [['', '選んでください'], ['728×90', '728×90（横長）'], ['300×250', '300×250（四角）'], ['160×600', '160×600（縦長）'], ['1080×1080', '1080×1080（SNS用）']] })}${slot('mfile', '画像', 'JPG・PNG（2MBまで）')}
      <div class="s-edit__b">${btn({ label: '‹ 戻る', href: url('s-affiliates'), variant: 'sub' })}${btn({ label: '追加する', submit: true, testid: 'mat-do' })}</div></form>${note('画像を作るとき', ['「必ず稼げる」など、成果を約束する表現は使えません', '追加すると、すぐにアフィリエイターの画面に出ます'])}`;
  }, { check: () => [['f-mfile', picked('mfile') ? '' : '画像を選んでください']] });
})();
