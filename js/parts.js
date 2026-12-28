/* ===== 共通部品 =====
   1種類につき1つの実装。画面ごとの違いは引数（variant など）で渡す。
   行き先は必ず url() で作る。画面側で部品の中身を書き換えない。 */
window.UI = (function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const yen = n => Number(n).toLocaleString('ja-JP');
  const q = () => new URLSearchParams(location.search);

  // お問い合わせ・お知らせ・通知は、使っている役割（販売者・アフィリエイター）の枠のまま開く
  const BYP = ['notices', 'contact', 'news', 'news-detail', 'support'];
  const byNow = () => { const n = document.body.dataset.page || '', r = n.startsWith('s-') ? 'seller' : n.startsWith('a-') ? 'aff' : BYP.includes(n) ? q().get('by') : ''; return r === 'seller' && Store.isSeller() ? r : r === 'aff' && Store.isAff() ? r : ''; };
  function url(page, params, hash) {
    const u = new URLSearchParams();
    if (BYP.includes(page) && !(params && (params.to || 'by' in params)) && byNow()) params = Object.assign({}, params, { by: byNow() });
    Object.entries(params || {}).forEach(([k, v]) => { if (v !== '' && v != null && !(Array.isArray(v) && !v.length)) u.set(k, Array.isArray(v) ? v.join(',') : v); });
    const s = u.toString();
    return page + '.html' + (s ? '?' + s : '') + (hash ? '#' + hash : '');
  }
  // 戻り先として受け付けるのは、このモックの中の画面だけ
  function safe(u) {
    const m = /^([a-z-]+)\.html(\?[^#\s]*)?(#[\w-]+)?$/.exec(u || '');
    return m && window.SCREEN_FILES.includes(m[1]) ? u : '';
  }
  function here() {
    const p = q(); p.delete('from');
    const s = p.toString();
    return document.body.dataset.page + '.html' + (s ? '?' + s : '');
  }

  /* --- リンクとボタン：移動は a、画面内の操作は button --- */
  function btn(o) {
    const cls = 'c-btn c-btn--' + (o.variant || 'main') + (o.size ? ' c-btn--' + o.size : '') + (o.block ? ' c-btn--block' : '');
    const data = Object.entries(o.data || {}).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('');
    const tid = o.testid ? ` data-testid="${o.testid}"` : '';
    const label = `${o.icon ? icon(o.icon) : ''}<span>${esc(o.label)}</span>${o.arrow ? '<i aria-hidden="true">→</i>' : ''}`;
    if (o.href && !o.disabled) return `<a class="${cls}" href="${esc(o.href)}"${o.blank ? ' target="_blank" rel="noopener"' : ''}${data}${tid}>${label}</a>`;
    return `<button class="${cls}" type="${o.submit ? 'submit' : 'button'}"${o.action ? ` data-action="${o.action}"` : ''}${o.disabled ? ' disabled' : ''}${data}${tid}>${label}</button>`;
  }
  const link = (label, href, o = {}) => `<a class="c-link${o.cls ? ' ' + o.cls : ''}" href="${esc(href)}"${o.blank ? ' target="_blank" rel="noopener"' : ''}${o.testid ? ` data-testid="${o.testid}"` : ''}>${esc(label)}</a>`;
  const act = (label, action, data = {}, cls = '') => `<button type="button" class="c-link ${cls}" data-action="${action}"${Object.entries(data).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('')}>${esc(label)}</button>`;

  /* --- 商品 --- */
  // 月額は単位を金額と一体にする（G案）。kind を渡すと「買い切り」も付ける
  function price(p, size, kind) {
    const body = p.billing === 'free' ? '<b class="c-price__free">無料</b>' : `<b class="c-price__n">${p.billing === 'month' ? '月額' : ''}¥${yen(p.price)}</b>${p.times ? `<small>${kind ? '総額' : p.times + '回払い'}</small>` : kind && p.billing === 'once' ? '<small>買い切り</small>' : ''}`;
    return `<span class="c-price${size ? ' c-price--' + size : ''}">${body}</span>`;
  }
  const taxNote = p => p.billing === 'month' ? '税込　／　毎月のお支払い' : p.billing === 'free' ? '' : p.times ? `税込（総額）　／　${p.times}回に分けて毎月お支払い` : '税込　／　買い切り';
  const icon = (k, cls) => `<span class="c-icon${cls ? ' ' + cls : ''}" aria-hidden="true">${ICON[k]}</span>`;
  const mark = (id, size) => icon(DATA.sellers[id].icon, 'c-mark' + (size ? ' c-mark--' + size : ''));   // 販売者の印
  // 商品写真（5:3）。plate を付けると左下に濃紺のタイトル面を重ねる
  function cover(p, o = {}) {
    if (!p.photo) return '<span class="c-cover c-cover--none"><span>画像なし</span></span>';
    const d = (DATA.detail[p.id] || {}).plate || [p.cover, tag(p, 1)];
    return `<span class="c-cover" aria-hidden="true"><img src="img/${p.photo}.jpg" alt="">${o.plate ? `<span class="c-plate"><small>${esc(DATA.sellers[p.seller].name)}　／　${DATA.formats[p.format]}</small><b>${d[0].split('/').map(esc).join('<br>')}</b><i>${esc(d[1])}</i></span>` : ''}</span>`;
  }
  const tag = (p, plain) => { const t = DATA.formats[p.format] + ' · ' + DATA.volume[p.format]; return plain ? t : `<span class="c-label">${t}</span>`; };
  const rate = p => p.reviews ? `<span class="c-rate"><span aria-hidden="true">★ ${p.rate.toFixed(1)} (${yen(p.reviews)})</span><span class="u-sr">評価${p.rate.toFixed(1)}、レビュー${yen(p.reviews)}件</span></span>` : '<span class="c-rate c-rate--none">レビューなし</span>';
  // 数量限定・販売期間のひとこと（一覧と商品ページで共通）
  const limText = id => { const l = Store.limit(id), d = s => s.slice(5).replace(/^0/, ''); return [l.out ? '売り切れました' : l.few ? `残りわずか（あと${l.left}点）` : l.total ? `数量限定 ${yen(l.total)}点` : '', l.ended ? '' : l.end ? `${d(l.end)}まで販売` : '', l.raise ? `${d(l.raise.at)}から ¥${yen(l.raise.price)}` : ''].filter(Boolean); };
  const productUrl = (p, from) => p.id === 'p20' ? url('offer') : url('product', { id: p.id, from });
  // variant: card（棚・一覧）/ row（行の一覧）/ line（カートや確認の1行）/ pick（おすすめ教材）
  function product(id, o = {}) {
    const p = DATA.product(id), s = DATA.sellers[p.seller], v = o.variant || 'card';
    if (v === 'card' || v === 'row') {
      const key = 'item-' + (o.place || 'list') + '-' + p.id;
      return `<article class="c-item c-item--${v}" data-testid="item-${p.id}">
        <a class="c-item__a" id="${key}" data-remember href="${esc(productUrl(p, o.from === false ? '' : here() + '#' + key))}">
          <span class="c-item__pic">${cover(p)}${o.rank ? `<span class="c-rank"><span class="u-sr">第</span>${o.rank}<span class="u-sr">位</span></span>` : ''}</span>
          ${tag(p)}<span class="c-item__name" title="${esc(p.name)}">${esc(p.name)}</span></a>
        <p class="c-item__by">${esc(s.name)}${p.times ? `<b class="c-item__lim">分割払い（${p.times}回）</b>` : ''}${limText(p.id).length ? `<b class="c-item__lim">${limText(p.id).join('　｜　')}</b>` : ''}</p>
        <p class="c-item__foot">${price(p, '', 1)}${rate(p)}</p>${o.extra || ''}
      </article>`;
    }
    if (v === 'pick') return `<li class="c-pick"><span class="c-pick__pic">${cover(p)}</span>
        <span class="c-pick__t">${link(p.name + ' ↗', url('product', { id }), { blank: true })}<small>${esc(s.name)}</small></span>
        ${price(p, 's')}${o.add ? btn({ label: o.inCart ? '追加済み' : o.add === 'order' ? '注文に追加' : 'カートに追加', action: o.add === 'order' ? 'order-add' : 'pick-add', data: { id }, variant: 'sub', size: 's', disabled: o.inCart }) : ''}</li>`;
    return `<li class="c-line"><span class="c-line__pic">${cover(p)}</span>
        <span class="c-line__t"><small>${DATA.formats[p.format]}</small>${link(p.name + (o.blank === false ? '' : ' ↗'), url('product', { id }), { blank: o.blank !== false, cls: 'c-line__name' })}
        <small>${link(s.name, url('seller', { id: p.seller }), { blank: true })}</small>${Store.blocked(id) && o.remove ? `<small>${status(Store.blocked(id), 'wait')}</small>` : o.note ? `<small>${esc(o.note)}</small>` : ''}</span>
        ${price(p, 's')}${o.remove ? act('削除', o.remove === 'order' ? 'order-remove' : 'cart-remove', { id }, 'c-line__del') : ''}</li>`;
  }

  /* --- 見出し（左に青い縦線。ランキングは橙）--- */
  function head(t, o = {}) {
    const g = 'h' + (o.level || 2), arrow = (d, n, c) => `<button type="button" class="c-arrow" data-action="shelf" data-dir="${d}" data-for="${o.arrows}" aria-label="${esc(t)}を${n}へ送る"><span>${c}</span></button>`;
    return `<div class="c-head${o.accent ? ' c-head--' + o.accent : ''}"><div><${g} class="c-head__t">${esc(t)}${o.after || ''}</${g}>${o.sub ? `<p>${esc(o.sub)}</p>` : ''}</div>${o.more || o.arrows ? `<div class="c-head__r">${o.more ? `<a class="c-more" href="${esc(o.more)}">すべて見る<span class="u-sr">（${esc(t)}）</span> ›</a>` : ''}${o.arrows ? arrow(-1, '前', '‹') + arrow(1, '次', '›') : ''}</div>` : ''}</div>`;
  }
  const title = (t, sub) => `<div class="c-title"><h1>${esc(t)}</h1>${sub ? `<p>${esc(sub)}</p>` : ''}</div>`;

  /* --- パンくず（階層）と、直前の一覧へ戻るリンク（閲覧経路）--- */
  function crumbs(list) {
    const from = safe(q().get('from'));
    const back = from ? `<a class="c-back" data-testid="back" href="${esc(from)}">‹ 前の画面に戻る</a>` : '';
    return `<div class="c-crumbs">${back}<nav aria-label="現在地"><ol>${list.map(([t, h]) => `<li>${h ? `<a href="${esc(h)}">${esc(t)}</a>` : `<span aria-current="page">${esc(t)}</span>`}</li>`).join('')}</ol></nav></div>`;
  }

  /* --- 入力とお知らせ --- */
  function field(o) {
    const id = 'f-' + (o.id || o.name), tag = o.required ? '<span class="c-tag c-tag--must">必須</span>' : (o.optional ? '<span class="c-tag">任意</span>' : '');
    const attrs = `id="${id}" name="${o.name}"${o.required ? ' data-required aria-required="true"' : ''}${o.rule ? ` data-rule="${o.rule}"` : ''}${o.sample ? ` data-sample="${esc(o.sample)}"` : ''} aria-describedby="${id}-h ${id}-e"${o.auto ? ` autocomplete="${o.auto}"` : ''}${o.readonly ? ' readonly' : ''}`;
    let ctl;
    if (o.type === 'textarea') ctl = `<textarea ${attrs} rows="${o.rows || 5}" placeholder="${esc(o.ph || '')}">${esc(o.value || '')}</textarea>`;
    else if (o.type === 'select') ctl = `<select ${attrs}${o.change ? ` data-change="${o.change}"` : ''}>${o.options.map(([v, t]) => `<option value="${esc(v)}"${v === o.value ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
    else ctl = `<input ${attrs}${o.mode ? ` inputmode="${o.mode}"` : ''}${o.max ? ` maxlength="${o.max}"` : ''} type="${o.type || 'text'}" placeholder="${esc(o.ph || '')}" value="${esc(o.value || '')}">`;
    if (o.unit) ctl = `<span class="c-unit">${ctl}<i>${o.unit}</i></span>`;
    return `<div class="c-field"><label for="${id}">${esc(o.label)}${tag}</label>${ctl}<p class="c-field__h" id="${id}-h">${esc(o.hint || '')}</p><p class="c-field__e" id="${id}-e"></p></div>`;
  }
  const check = o => `<div class="c-field c-field--check"><label><input type="checkbox" id="f-${o.name}" name="${o.name}"${o.checked ? ' checked' : ''}${o.required ? ' data-required aria-required="true"' : ''}${o.change ? ` data-change="${o.change}"` : ''} aria-describedby="f-${o.name}-e"><span>${o.html || esc(o.label)}</span></label><p class="c-field__e" id="f-${o.name}-e"></p></div>`;
  const alert = (kind, t, b, extra = '') => `<div class="c-alert c-alert--${kind}"${kind === 'error' ? ' role="alert" tabindex="-1"' : ''}><b>${esc(t)}</b>${b ? `<p>${esc(b)}</p>` : ''}${extra}</div>`;
  // 要確認の印。製品の画面には出さず、確認用の帯と未確定事項の一覧に出す
  window.TBD = []; const tbd = t => { if (!window.TBD.includes(t)) window.TBD.push(t); return ''; };
  const empty = (t, b, btns = '') => `<div class="c-empty"><p class="c-empty__t">${esc(t)}</p>${b ? `<div>${b}</div>` : ''}<div class="c-btns">${btns}</div></div>`;

  /* --- 表・折りたたみ・切り替え --- */
  const dl = rows => `<dl class="c-dl">${rows.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
  const acc = (t, b, o = {}) => `<details class="c-acc"${o.open ? ' open' : ''}${o.id ? ` id="${o.id}"` : ''}><summary>${esc(t)}</summary><div>${b}</div></details>`;
  const tabs = (list, label) => `<nav class="c-tabs" aria-label="${esc(label)}">${list.map(([t, h, on]) => `<a href="${esc(h)}"${on ? ' aria-current="true"' : ''}>${esc(t)}</a>`).join('')}</nav>`;
  const status = (t, kind) => `<span class="c-status c-status--${kind || 'plain'}">${esc(t)}</span>`;

  /* --- 確認の窓（Esc・フォーカスの移動と復帰はブラウザ標準の dialog に任せる）--- */
  const dialog = (id, t, body, foot, variant) => `<dialog class="c-dialog${variant ? ' c-dialog--' + variant : ''}" id="${id}" aria-labelledby="${id}-t"><div class="c-dialog__in"><div class="c-dialog__top"><h2 id="${id}-t">${esc(t)}</h2><button type="button" class="c-x" data-action="close" aria-label="閉じる">✕</button></div><div data-alert></div>${body}${foot ? `<div class="c-btns">${foot}</div>` : ''}</div></dialog>`;

  /* --- カード ---
     公開しているモックなので、本物の番号を打てないように見本を入れて固定する */
  const cardForm = () => `<div class="c-outside c-cardform"><p><b>決済会社の入力欄（仮）</b></p><p>入力した内容は決済会社に直接送られ、Shelfyには保存されません。モックでは見本が入っていて、書き換えられません。</p>
      ${field({ name: 'c1', label: 'カード番号', required: 1, value: Store.nextCard(), readonly: 1 })}<div class="s-two">${field({ name: 'c2', label: '有効期限', required: 1, value: 'MM / YY', readonly: 1 })}${field({ name: 'c3', label: 'セキュリティコード', required: 1, value: '***', readonly: 1 })}</div>${field({ name: 'c4', label: 'カードの名義', required: 1, value: 'TARO YAMADA', readonly: 1 })}</div>`;
  // 支払い方法の選択（登録済みのカード＋新しいカード＋ほかの方法）。新しいカードを選ぶと、その場に入力欄が出る
  function payPick(cur, other) {
    const g = Store.isGuest(), l = Store.myCards(), on = cur || (l[0] ? l[0].id : 'new'), add = Store.nextCard();
    const li = (v, t, s) => `<label><input type="radio" name="payway" value="${v}"${v === on ? ' checked' : ''} data-change="payway"><span><b>${esc(t)}</b>${s ? `<small>${s}</small>` : ''}</span></label>`;
    return `<fieldset class="c-radios c-ways"><legend>お支払い方法を選ぶ</legend>${l.map(c => li(c.id, c.l, g ? 'クレジットカード（入力済み）' : 'クレジットカード（登録済み）')).join('')}${add ? li('new', g ? (l.length ? '別のカードを使う' : 'クレジットカードを使う') : '新しいカードを登録して使う', '') : ''}${other ? li('b', '支払い方法B（例：コンビニ・銀行振込など）', '入金が確認できてから受け取れます') : ''}</fieldset>${add ? `<div data-newcard${on === 'new' ? '' : ' hidden'}>${cardForm()}</div>` : '<p class="u-note">登録できるカードは5枚までです</p>'}`;
  }

  /* --- 購入の段階 --- */
  const stepper = (list, now) => `<ol class="c-steps" aria-label="購入の手順">${list.map((t, i) => `<li class="${i < now ? 'is-done' : i === now ? 'is-now' : ''}"${i === now ? ' aria-current="step"' : ''}><i>${i < now ? '✓' : i + 1}</i><span>${t}</span></li>`).join('')}</ol>`;
  const STEPS = ['カート', 'ログイン・会員登録', 'お支払い', '購入完了'], GSTEPS = ['カート', 'ご購入方法', 'お支払い', '購入完了'];

  /* --- ヘッダー --- */
  const NAV = [['特集', url('features'), 'features'], ['ランキング', url('list', { kind: 'rank' }), 'rank'], ['新着', url('list', { kind: 'new' }), 'new']]
    .concat(Object.entries(DATA.cats).map(([k, c]) => [c.name, url('list', { cat: k }), k]));
  // 名前のメニュー：1つのIDで、購入者・販売者・アフィリエイターを切り替える
  const sellerUrl = () => (Store.isSeller() ? url('s-home') : url('start-seller'));
  const affUrl = () => (Store.isAff() ? url('a-home') : url('start-affiliate'));
  const ROLE = { seller: { name: '山田コンテンツ', label: '販売者管理', home: 's-home' }, aff: { name: 'ブログ研究所', label: 'アフィリエイター', home: 'a-home' } };
  // お問い合わせと通知は、使っている役割の枠のまま開く
  const by = role => (role === 'seller' || role === 'aff' ? { by: role } : {}), ask = role => url('contact', by(role));
  // 通知：押すと題名の一覧が開く。題名を押すと、その内容の画面へ移る（まだ読んでいないものを先に5件まで）
  const bell = role => {
    const l = NOTICE.list(role), n = l.filter(x => !x.read).length, top = l.filter(x => !x.read).concat(l.filter(x => x.read)).slice(0, 5);
    return `<details class="c-drop c-bellm"><summary class="c-bell" data-testid="bell">${icon('bell')}<span>通知${n ? `<b>${n}<span class="u-sr">件</span></b>` : ''}</span></summary><div class="c-bellm__m"><p class="c-bellm__h"><b>${n ? `まだ読んでいない通知 ${n}件` : '新しい通知はありません'}</b>${n ? act('すべて既読にする', 'notice-read', {}, '') : ''}</p>
        ${top.length ? `<ul>${top.map(x => `<li${x.read ? '' : ' class="is-new"'}><a href="${esc(x.href)}" data-action="notice-open" data-id="${esc(x.id)}"><small>${esc(x.kind)}${x.date ? '　' + x.date.slice(5) : ''}</small>${x.t}</a></li>`).join('')}</ul>` : ''}<p><a class="c-more c-bellm__all" href="${url('notices', by(role))}">通知をすべて見る　›</a></p></div></details>`;
  };
  function acct(role) {
    const on = Store.isSeller(), af = Store.isAff(), me = ROLE[role] ? ROLE[role].name : '山田 太郎 さん', page = document.body.dataset.page, buyer = role === 'buyer' && (page === 'mypage' || MY.some(m => m[1] === page && page !== 'contact'));
    // 3つの使い方を同じ形で並べる
    const li = (n, sub, h, now, start) => `<li${now ? ' class="is-now"' : ''}><a href="${h}"${now ? ' aria-current="true"' : ''}><span>${n}<small>${sub}</small></span>${now ? status('表示中', 'on') : (start ? 'はじめる' : '開く') + ' ›'}</a></li>`;
    const links = role === 'aff' ? [['登録情報・振込先', 'a-profile'], ['報酬・お支払い', 'a-payments'], ['メールの受け取り', 'a-profile', 'mails'], ['お問い合わせ', 'contact']] : role === 'seller' ? [['販売者情報・特商法の表記', 's-profile'], ['本人確認と振込口座', 's-identity'], ['メールの受け取り設定', 's-mails'], ['お問い合わせ', 'contact']] : [['購入した商品', 'library'], ['登録情報・パスワード', 'account'], ['メールの受け取り設定', 'mail-settings'], ['お問い合わせ', 'contact']];
    return `<details class="c-drop c-acct"><summary data-testid="account">${ROLE[role] ? me : `${icon('user-profile')}<span>${me}<small>マイページ</small></span>`}</summary><div class="c-acct__m">
        <p><b>${me}</b><small>会員番号 1234567</small></p>
        <p class="c-acct__h">マイページを開く</p>
        <ul>${li('購入者', '購入した商品・注文・お支払い', url('mypage'), buyer)}${li('販売者', on ? '山田コンテンツ' : 'まだ始めていません', sellerUrl(), role === 'seller', !on)}${li('アフィリエイター', af ? 'ブログ研究所' : 'まだ始めていません', affUrl(), role === 'aff', !af)}</ul>
        <ul>${links.map(([t, p, h]) => `<li><a href="${p === 'contact' ? ask(role) : url(p, {}, h)}">${t}</a></li>`).join('')}
        <li><button type="button" data-action="logout">ログアウト</button></li></ul></div></details>`;
  }

  /* --- 販売者の枠：左の案内は、せまい画面では「≡」から開く --- */
  const SNAV = [['ホーム', 's-home'], ['商品', 's-products'], ['商品を登録する', 's-edit-basic'], ['審査の状況', 's-review'], ['注文・購入者', 's-orders'], ['メッセージ', 's-messages'], ['売上・報酬', 's-sales'], ['アフィリエイター', 's-affiliates'], ['集客・販促'], ['無料オファー', 's-offers'], ['特典とお知らせ', 's-benefits'], ['広告を出す', 's-ads'], ['登録と設定'], ['販売者情報・特商法の表記', 's-profile'], ['本人確認と振込口座', 's-identity'], ['メールの受け取り設定', 's-mails'], ['お問い合わせ', 'contact']];
  // 案内で印を付ける親の画面
  const SUP = { 's-offer-edit': 's-offers', 's-offer-people': 's-offers', 's-deposit': 's-offers', 's-ad-apply': 's-ads', 's-material': 's-affiliates', 's-edit-price': 's-edit-basic', 's-edit-deliver': 's-edit-basic', 's-edit-page': 's-edit-basic', 's-edit-check': 's-edit-basic', 's-order': 's-orders', 's-unpaid': 's-orders', 's-payout': 's-sales', 's-fix': 's-review', 's-transfer': 's-identity', 's-consent': 's-identity', 's-affiliate': 's-affiliates', 's-special': 's-affiliates', 's-reward': 's-affiliates', 's-message': 's-messages', 's-message-new': 's-messages' };
  const ANAV = [['ホーム', 'a-home'], ['紹介する商品を探す', 'a-find'], ['紹介中の商品・リンク', 'a-link'], ['成果', 'a-results'], ['報酬・お支払い', 'a-payments'], ['メッセージ', 'a-messages'], ['登録情報・振込先', 'a-profile'], ['そのほかの紹介'], ['無料オファーを紹介する', 'a-offers'], ['アフィリエイターを招待する', 'a-invite'], ['サポート'], ['お問い合わせ', 'contact']];
  Object.assign(SUP, { 'a-identity': 'a-profile', 'a-consent': 'a-profile', 'a-message-new': 'a-messages', 'a-gift': 'a-link', 'a-payout': 'a-payments', 'a-transfer': 'a-profile', 'a-message': 'a-messages' });
  function sideNav(role) {
    const name = document.body.dataset.page, cur = SUP[name] || name, n = role === 'aff' ? { 'a-messages': AFL.unread().length } : { 's-review': SEL.fixes().length, 's-messages': SEL.unread().length };
    return `<ul>${(role === 'aff' ? ANAV : SNAV).map(([t, p]) => p ? `<li><a href="${p === 'contact' ? ask(role) : url(p)}"${p === cur ? ' aria-current="page"' : ''}>${t}${n[p] ? `<b>${n[p]}<span class="u-sr">件</span></b>` : ''}</a></li>` : `<li class="c-side__h">${t}</li>`).join('')}</ul>`;
  }
  const workHeader = role => `<header class="c-hd c-hd--seller"><div class="l-wrap c-hd__main"><button type="button" class="c-hd__menu" data-action="open" data-for="d-menu" aria-label="メニューを開く"><i></i><i></i><i></i></button>
      <a class="c-logo" href="${url(ROLE[role].home)}" aria-label="${role === 'aff' ? 'アフィリエイター' : '販売者'}のホーム">${LOGO}</a><span class="c-hd__role">${ROLE[role].label}</span><div class="c-hd__me">${bell(role)}<a class="c-hd__help" href="${url('support')}">ヘルプ</a>${acct(role)}</div></div></header>
    ${dialog('d-menu', ROLE[role].name, `<div class="c-side">${sideNav(role)}<ul><li><a href="${url('support')}">ヘルプ</a></li><li class="c-side__h">使い方を切り替える</li><li><a href="${url('mypage')}">購入者として使う（マイページ）</a></li>${role === 'aff' ? `<li><a href="${sellerUrl()}">${Store.isSeller() ? '販売者として使う' : '販売をはじめる'}</a></li>` : `<li><a href="${affUrl()}">アフィリエイターとして使う</a></li>`}<li><button type="button" data-action="logout">ログアウト</button></li></ul></div>`, '', 'left')}`;
  const work = (role, body) => `<div class="l-seller"><nav class="c-side" aria-label="${role === 'aff' ? 'アフィリエイター' : '販売者'}の画面">${sideNav(role)}</nav><div class="l-seller__main">${body}</div></div>`;

  function header(variant) {
    const s = Store.get();
    if (variant === 'seller' || variant === 'aff') return workHeader(variant);
    if (variant === 'checkout') return `<header class="c-hd c-hd--checkout"><div class="l-wrap"><a class="c-logo" href="top.html" aria-label="Shelfy トップ">${LOGO}</a><span class="c-hd__safe">安全な通信で送信しています</span></div></header>`;
    const cur = q().get('kind') || q().get('cat') || (document.body.dataset.page === 'features' ? 'features' : '');
    // ログインは、開いている画面の上に窓を出す（ログインの画面では出さない）
    const win = !s.user && document.body.dataset.page !== 'login', inBtn = (t, next, x) => win ? `<button type="button" data-action="login-open"${next ? ` data-next="${next}"` : ''}${x}>${t}</button>` : `<a href="${url('login', { next })}"${x}>${t}</a>`;
    const me = s.user ? acct('buyer') : inBtn('ログイン', '', ' data-testid="login"') + inBtn(icon('user-profile') + 'マイページ', 'mypage.html', ' class="c-hd__my"');
    return `<p class="c-news"><a href="${url('news')}">お知らせ：年末年始のサポート休業について（12/29〜1/3）</a></p>
    <header class="c-hd"><div class="l-wrap c-hd__main">
      <button type="button" class="c-hd__menu" data-action="open" data-for="d-menu" aria-label="メニューを開く"><i></i><i></i><i></i></button>
      <a class="c-logo" href="top.html" aria-label="Shelfy トップ">${LOGO}</a>
      <form class="c-search" role="search" data-submit="search">${icon('search')}<input type="search" name="q" aria-label="商品を探す" placeholder="キーワード・販売者名・商品番号で探す" value="${esc(document.body.dataset.page === 'list' ? q().get('q') : '')}"><button type="submit">検索</button></form>
      <div class="c-hd__me">${s.user ? bell('') : ''}${me}<a href="${url('cart')}" data-testid="cart">${icon('shopping-cart')}<span>カート (<span data-cart-count>${s.cart.length}</span>)</span></a></div></div>
      <nav class="c-nav" aria-label="商品を探す"><div class="l-wrap">${NAV.map(([t, h, k]) => `<a href="${h}"${k === cur ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</div></nav></header>
    ${dialog('d-menu', 'メニュー', `
      <p class="c-menu__me">${s.user ? `<b>山田 太郎 さん</b>${link('マイページ', url('mypage'))}` : `<b>ログインしていません</b>${inBtn('ログイン・会員登録', '', ' class="c-link"')}`}</p>
      ${[['探す', [['特集', url('features')], ['ランキング', url('list', { kind: 'rank' })], ['新着', url('list', { kind: 'new' })], ['カテゴリから探す', url('list')], ['レビューから探す', url('reviews')]]],
        ['お知らせ・サポート', [['はじめての方へ', url('guide')], ['お知らせ', url('news')], ['困りごと・よくある質問', url('support')], ['お問い合わせ', url('contact')]]],
        ['使い方を切り替える', [['販売者として使う', sellerUrl()], ['アフィリエイターとして使う', affUrl()]]]]
        .map(([h, l]) => `<h3>${h}</h3><ul class="c-menu">${l.map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join('')}</ul>`).join('')}
      ${s.user ? `<ul class="c-menu"><li><button type="button" data-action="logout">ログアウト</button></li></ul>` : ''}`, '', 'left')}${win ? loginWindow() : ''}`;
  }
  const loginWindow = () => dialog('d-login', 'ログイン', `<form data-submit="login" novalidate>${field({ id: 'w-mail', name: 'lmail', label: 'メールアドレス', required: 1, type: 'email', rule: 'mail', ph: 'example@mail.com' })}${field({ id: 'w-pass', name: 'lpass', label: 'パスワード', required: 1, type: 'password', rule: 'pass', ph: '8文字以上' })}${btn({ label: 'ログイン', submit: true, block: true, testid: 'window-login' })}<p>${link('パスワードを忘れた方', url('password-reset'))}</p></form>
      <div class="c-box c-box--in c-newuser"><h3>はじめての方</h3><p>会員登録は無料です。インフォトップのIDではログインできないので、新しく登録してください。</p>${btn({ label: '新規会員登録へ', href: url('register'), variant: 'sub', block: true, testid: 'to-register' })}<p>${link('会員登録せずに購入した方', url('guest-link'))}</p></div>`);

  // 入金待ちの注文の支払い方法（購入完了の画面と、マイページから見る画面で同じ内容を出す）
  const payInfo = o => dl([['お支払い方法', '支払い方法B（銀行振込の例）'], ['金額', '¥' + yen(o.total) + '（振込手数料はご負担ください）'], ['振込先', '○○銀行 △△支店 普通 1234567　シェルフィ（カ'], ['振込名義', `注文番号の数字「${o.id.slice(-6)}」をお名前の前に付けてください`], ['期限', `2026/${o.limit}（期限を過ぎると注文を取り消します）`]]) + tbd('振込先・期限は決済方式の決定後に反映');

  /* --- フッター --- */
  function footer(variant) {
    if (variant === 'checkout' || variant === 'seller' || variant === 'aff') return `<footer class="c-ft c-ft--checkout"><div class="l-wrap">${[['よくある質問', url('support')], ['お問い合わせ', url('contact')], ['特定商取引法に基づく表記', url('law')], ['利用規約', url('terms')], ['個人情報の取り扱い', url('privacy')]].map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}</div></footer>`;
    const cols = [
      ['お買い物について', [['はじめての方へ', url('guide')], ['よくある質問', url('support')], ['お問い合わせ', url('contact')], ['返金について', url('refund')]]],
      ['販売・アフィリエイトしたい方', [['商品を販売したい方へ', url('about-selling')], ['アフィリエイターの方へ', url('about-affiliate')], ['販売者の利用条件', url('seller-terms')], ['アフィリエイターの利用条件', url('aff-terms')]]],
      ['Shelfyについて', [['運営会社', url('company')], ['利用規約', url('terms')], ['個人情報の取り扱い', url('privacy')], ['特定商取引法に基づく表記', url('law')]]]
    ];
    return `<footer class="c-ft"><div class="l-wrap">${cols.map(([h, l]) => `<div><h2>${h}</h2><ul>${l.map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join('')}</ul></div>`).join('')}<div class="c-ft__logo"><span class="c-logo">${LOGO}</span><small>© Shelfy</small></div></div></footer>`;
  }

  /* --- マイページの枠 --- */
  const MY = [['マイページTOP', 'mypage'], ['購入した商品', 'library'], ['購入履歴・領収書', 'orders'], ['継続課金（月額）', 'subscriptions'], ['お気に入り', 'favorites'], ['特典・お知らせ', 'benefits'], ['メッセージ', 'messages'], ['登録情報・パスワード', 'account'], ['メールの受け取り設定', 'mail-settings'], ['お問い合わせ', 'contact']];
  const mypage = (cur, body) => { const n = BUY.unread().length; return `<div class="l-wrap l-my"><aside class="c-my"><p class="c-my__me"><b>山田 太郎 さん</b><small>会員番号 1234567</small></p><nav aria-label="マイページ"><ul>${MY.map(([t, p]) => `<li><a href="${url(p)}"${p === cur ? ' aria-current="page"' : ''}>${t}${p === 'messages' && n ? `<b>${n}<span class="u-sr">件</span></b>` : ''}</a></li>`).join('')}</ul></nav><button type="button" class="c-link" data-action="logout">ログアウト</button></aside><div class="l-my__main">${body}</div></div>`; };

  return { byNow, BYP, esc, yen, q, url, safe, here, btn, link, act, price, taxNote, icon, mark, tag, cover, rate, product, productUrl, head, title, crumbs, field, check, alert, tbd, empty, dl, acc, tabs, status, dialog, payInfo, cardForm, payPick, stepper, STEPS, GSTEPS, header, footer, mypage, work, affUrl };
})();
