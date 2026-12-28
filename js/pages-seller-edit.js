/* ===== 販売者：商品を登録する（1〜5）とプレビュー =====
   入力の途中は CUR に持ち、「下書き保存」「次へ」で記録する。 */
window.PAGES = window.PAGES || {};
(function () {
  const { esc, yen, q, url, btn, link, act, field, check, alert, tbd, empty, status, dialog } = UI, S = SEL, P = window.PAGES;
  const { top, bill, choice, ups } = SUI;
  const STEP = [['basic', '基本情報'], ['price', '価格・売り方'], ['deliver', '受け取り方法'], ['page', '商品ページ'], ['check', '確認して審査へ']];
  const ED = window.ED = { cur: null, step: '' };
  const u = (k, x) => url('s-edit-' + k, Object.assign({ id: ED.cur.id }, x));
  ED.url = u;

  // 開いた商品を読む。tmp=1 はプレビューから戻ったとき（保存前の入力を使う）
  function load() {
    if (ED.cur) return ED.cur;
    const id = q().get('id') || '', tmp = q().get('tmp') === '1' && Store.sel().tmp;
    const i = tmp ? tmp : id ? S.item(id, true) : Object.assign({ id: '' }, S.blank);
    ED.cur = i ? JSON.parse(JSON.stringify(Object.assign({}, S.blank, i))) : null;
    return ED.cur;
  }
  const lock = i => i.status === 'review' || i.rev === 'review';

  // 右の欄：一覧での見え方と、審査の前に確かめること
  const seen = i => `<span class="c-cover${i.thumb ? '' : ' c-cover--none'}">${S.thumb(i)}</span><b>${esc(S.nameOf(i))}</b><small>山田コンテンツ</small><p>${S.priceText(i)}</p>`;
  const chk = i => S.checks(i).map(([ok, t]) => `<li class="${ok ? 'is-ok' : ''}"><i aria-hidden="true">${ok ? '✓' : ''}</i><span class="u-sr">${ok ? '済み：' : 'まだ：'}</span>${t}</li>`).join('');
  function frame(step, body, next) {
    const i = load(); ED.step = step;
    if (!i) return `${top('商品を登録する')}${empty('この商品は見つかりませんでした', '', btn({ label: '商品の一覧へ', href: url('s-products') }))}`;
    if (lock(i) && step !== 'check') return `${top('商品を登録する', esc(S.nameOf(i)))}${alert('warn', '審査中のため、いまは直せません', '結果が出るまでお待ちください。審査は通常3営業日以内です。')}<div class="c-btns">${btn({ label: '審査の状況を見る', href: url('s-review') })}${btn({ label: 'プレビュー ↗', action: 's-preview', variant: 'sub' })}</div>`;
    const at = STEP.findIndex(x => x[0] === step), edit = i.id && S.item(i.id) && S.live(S.item(i.id));
    return `${top(edit ? '商品を直す' : '商品を登録する', edit ? '承認されるまでは、いまの内容のまま販売を続けます。' : '入力が終わったら審査に出します。審査は通常3営業日以内です。', btn({ label: 'プレビュー ↗', action: 's-preview', variant: 'sub', testid: 'preview' }) + btn({ label: '下書き保存', action: 's-save', variant: 'sub', testid: 'save' }))}
      <ol class="s-steps" aria-label="登録の手順">${STEP.map(([k, t], n) => { const ok = S.steps[k] && S.steps[k](i), inner = `<i aria-hidden="true">${ok ? '✓' : n + 1}</i><span>${t}</span>${ok ? '<span class="u-sr">（入力済み）</span>' : ''}`; return `<li class="${ok ? 'is-ok' : ''}${n === at ? ' is-now' : ''}"${n === at ? ' aria-current="step"' : ''}>${i.id && n !== at ? `<button type="button" data-action="s-step" data-k="${k}">${inner}</button>` : `<span>${inner}</span>`}</li>`; }).join('')}</ol>
      <div class="s-edit"><form class="s-edit__f" data-submit="s-next" novalidate>${body(i)}<div class="s-edit__b">${at ? btn({ label: '‹ 戻る', action: 's-step', data: { k: STEP[at - 1][0] }, variant: 'sub' }) : '<span></span>'}${next || btn({ label: '次へ：' + STEP[at + 1][1] + ' ›', submit: true, testid: 'next' })}</div></form>
        <aside class="s-edit__s"><section class="c-box"><h2>一覧での見え方</h2><div class="s-seen" id="seen">${seen(i)}</div></section><section class="c-box c-box--in"><h2>審査の前に確認</h2>${tbd('「審査の前に確認」の項目は、審査部の基準を反映する')}<ul class="s-chk" id="chk">${chk(i)}</ul></section></aside></div>`;
  }
  // 入力のたびに CUR と右の欄を直す
  function collect() {
    const i = ED.cur, f = document.querySelector('.s-edit__f') || document.querySelector('[data-rewards]'); if (!i || !f) return;
    [...f.elements].forEach(e => {
      if (!e.name) return;
      const m = /^u([np])(\d)$/.exec(e.name);
      if (m) { if (i.ups[m[2]]) i.ups[m[2]][m[1] === 'n' ? 0 : 1] = e.value; } else if (e.type === 'radio') { if (e.checked) i[e.name] = e.value; } else if (e.type === 'checkbox') i[e.name] = e.checked; else if (e.name in S.blank) i[e.name] = e.value.trim();
    });
    const ed = document.getElementById('f-body'); if (ed) i.body = clean(ed.innerHTML);
  }
  ED.collect = collect;
  const REDO = ['bill', 'aff', 'deliver', 'who', 'lim', 'fin'];
  function input(el) {
    if (el.closest('dialog')) return; collect();
    if (REDO.includes(el.name) && (el.type === 'radio' || el.type === 'checkbox')) { APP.rerender(el.type === 'radio' ? `[name=${el.name}][value=${el.value}]` : `[name=${el.name}]`); return; }
    side();
  }
  function side() {
    const i = ED.cur, set = (id, h) => { const e = document.getElementById(id); if (e) e.innerHTML = h; };
    set('seen', seen(i)); set('chk', chk(i));
    if (ED.step === 'price') { const t = hints(i); Object.keys(t).forEach(k => set(k, t[k])); }
    document.querySelectorAll('[data-up]').forEach(e => { const x = i.ups[e.dataset.up], r = (S.num(i.rate) || 0) + (S.num(x[1]) || 0); e.textContent = `（${r}%・¥${yen(Math.round((S.num(i.price) || 0) * r / 100))}）`; });
  }
  ED.side = side;

  /* S03 基本情報 */
  const basic = i => `${field({ name: 'name', label: '商品名', required: 1, value: i.name, max: 40, hint: '一覧や検索結果に出ます（40文字まで）', sample: '伝わる企画書の作り方 実践講座' })}
    ${field({ name: 'cat', label: 'ジャンル', required: 1, type: 'select', value: i.cat, options: [['', '選んでください']].concat(Object.entries(DATA.cats).map(([k, c]) => [k, c.name])) })}
    ${choice('kind', '商品の種類', Object.entries(S.KIND).map(([k, v]) => [k, v[0], v[1]]), i.kind)}
    ${field({ name: 'catch', label: 'ひとこと紹介', value: i.catch, ph: '例：3か月で伝わる文章が書けるようになる講座', hint: '商品ページの一番上と一覧に出ます', sample: '企画の目的から数字の見せ方までを、順番に学ぶ講座です。' })}
    <div class="c-field"><p class="s-lab">サムネイル画像<span class="c-tag c-tag--must">必須</span></p>
      ${i.thumb ? `<div class="s-file s-file--pic" id="f-thumb" tabindex="-1" data-label="サムネイル画像"><span class="c-cover">${S.thumb(i)}</span><div><p>thumbnail.jpg　1280×768</p><p>${act('別の画像に変える', 's-thumb')}　${act('外す', 's-thumb-del')}</p></div></div>`
        : `<button type="button" class="s-drop" id="f-thumb" data-label="サムネイル画像" data-action="s-thumb"><b>画像を選ぶ</b><span>またはここに画像をドラッグ＆ドロップ</span><small>横1280×縦768px（5:3）がおすすめ／PNG・JPEG・WebP・GIF／5MBまで</small></button>`}
      <p class="c-field__e" id="f-thumb-e"></p><p class="c-field__h">一覧と商品ページの一番上に出ます。「一覧での見え方」にもすぐ反映します</p></div>`;
  P['s-edit-basic'] = { title: '商品を登録する（基本情報）', shell: 'seller', guard: 'seller', render: () => frame('basic', basic), input, check: () => [['f-thumb', ED.cur.thumb ? '' : '画像を選んでください']] };

  /* S04 価格・売り方（1回払い・継続課金・分割払い）*/
  function hints(i) {
    const c = S.calc(i), m = i.bill === 'month', y = m ? '（毎月）' : '', s = S.split(i);
    const first = S.num(i.first), tr = i.trial ? i.trial + '日間は無料で、そのあと' : '', p = yen(c.p);
    return {
      'f-price-h': `100円〜50万円。手数料を引いた受け取り見込み：${yen(c.direct)}円${m ? '／月' : ''}`,
      'f-rate-h': `アフィリエイター1人あたり：${yen(c.aff)}円${y}。50%まで`,
      'f-tier-h': `紹介した人をShelfyに連れてきたアフィリエイターに払う報酬です。0〜10%（入れないと2%）　1件あたり：${yen(c.tier)}円${y}`,
      'f-times-h': `2〜24回。初回 ${yen(s.first)}円／2回目から ${yen(s.rest)}円（割り切れない分は初回に足します）`,
      said: `${tr}${first && first !== c.p ? `初月 ¥${yen(first)}、2か月目から月額 ¥${p}。` : `月額 ¥${p}。`}${i.minm ? `${i.minm}か月は解約できません。` : ''}${i.endn ? `${i.endn}回のお支払いで自動的に終わります。` : ''}`,
      bill: bill([[m ? '毎月の価格' : '販売価格', yen(c.p) + '円'], [`Shelfyの手数料 ${S.FEE * 100}%`, '− ' + yen(c.fee) + '円']].concat(i.aff ? [[`紹介報酬 ${c.r}%（紹介で売れたとき）`, '− ' + yen(c.aff) + '円'], [`2ティア報酬 ${c.t}%（連れてきた人がいるとき）`, '− ' + yen(c.tier) + '円'], ['受け取り見込み（紹介で売れたとき）', yen(c.via) + '円', 1]] : [], [['受け取り見込み（直接売れたとき）', yen(c.direct) + '円', 1]]))
    };
  }
  const price = i => {
    const m = i.bill === 'month', sp = i.bill === 'split', h = hints(i), opt = (l, f) => [['', 'なし']].concat(l.map(x => [String(x), f(x)]));
    tbd('手数料率（12%）は仮');
    return `${choice('bill', '売り方', Object.entries(S.BILL).map(([k, v]) => [k, v[0], v[1]]), i.bill)}
    ${field({ name: 'price', label: m ? '毎月の価格（税込）' : sp ? '販売価格（税込・総額）' : '販売価格（税込）', required: 1, rule: 's-price', value: i.price, mode: 'numeric', unit: '円', ph: '例：14800', hint: h['f-price-h'], sample: m ? '2980' : '9800' })}
    ${sp ? `${field({ name: 'times', label: '分割の回数', required: 1, rule: 's-times', value: i.times, mode: 'numeric', unit: '回', hint: h['f-times-h'], sample: '3' })}
      <fieldset class="s-sub"><legend>分割で使える支払い方法</legend>${check({ name: 'card', label: 'クレジットカード', checked: i.card })}${check({ name: 'bank', label: '銀行振込（購入した人が毎月振り込みます）', checked: i.bank })}</fieldset>
      <p class="u-note">初回のあと、毎月同じ日にお支払いいただきます。途中の解約や回数の変更はできません。売上と紹介報酬も、お支払いのたびに分けて確定します。</p>${tbd('分割は決済方式の決定後に確定。現行のカード分割は2〜10回・1万円以上・1回3,000円以上')}` : ''}
    ${m ? `<fieldset class="s-sub"><legend>月額の設定</legend>
      ${field({ name: 'first', label: '初月の価格', optional: 1, rule: 's-first', value: i.first, mode: 'numeric', unit: '円', ph: '例：980', hint: '入れないと、初月も毎月の価格になります', sample: '980' })}
      ${field({ name: 'trial', label: '無料で使える期間', optional: 1, type: 'select', value: i.trial, options: opt([7, 14, 30], x => x + '日'), hint: '無料期間のあと、はじめて請求します' })}${tbd('無料期間のあとの初回の決済が失敗したら、再請求せずに退会（現行と同じでよいか要確認）')}
      ${field({ name: 'minm', label: '続けてもらう期間（最低）', optional: 1, type: 'select', value: i.minm, options: opt([2, 3, 6, 12], x => x + 'か月'), hint: '期間中は、購入者の画面で解約を受け付けません' })}${tbd('最低期間の決め方は法務に要確認')}
      ${field({ name: 'endn', label: '終わりの回数', optional: 1, type: 'select', value: i.endn, options: [['', '決めない']].concat([3, 6, 12, 24].map(x => [String(x), x + '回'])), hint: '決めた回数を支払うと、自動で終わります' })}</fieldset>
      <div class="c-alert c-alert--ok"><b>購入者に出る内容</b><p id="said">${h.said}</p><p class="u-note">商品ページとお支払いの確認画面に、同じ文で出ます</p></div>` : ''}
    <fieldset class="s-sub"><legend>販売する数と期間<span class="c-tag">任意</span></legend>${check({ name: 'lim', label: '販売する数を決める（数量限定）', checked: i.lim })}
    ${i.lim ? field({ name: 'qty', label: '販売する数', required: 1, rule: 's-qty', value: i.qty, mode: 'numeric', unit: '点', ph: '例：50', hint: '売り切れると、自動で販売が止まります。あとから増やせます。入金待ちの注文も、売れた数に入ります', sample: '50' }) : ''}
    ${choice('fin', '販売の終わり', [['none', '決めない', 'ずっと販売します'], ['end', '終了日を決める', 'その日の23:59で販売を終えます']].concat(m ? [] : [['raise', '値上げする日を決める', 'その日の0:00から新しい価格になります']]), m && i.fin === 'raise' ? 'none' : i.fin)}
    ${i.fin === 'end' || (i.fin === 'raise' && !m) ? field({ name: 'finAt', label: i.fin === 'end' ? '販売終了日' : '値上げする日', required: 1, type: 'date', rule: i.fin === 'end' ? 's-until' : 's-from', value: i.finAt, hint: '商品ページにも出ます', sample: '2026-12-31' }) : ''}
    ${i.fin === 'raise' && !m ? field({ name: 'finP', label: '値上げ後の価格（税込）', required: 1, rule: 's-raise', value: i.finP, mode: 'numeric', unit: '円', ph: '例：19800', sample: '49800' }) : ''}</fieldset>${tbd('数や期間の表示（残りの数・「残りわずか」）が、購入をあおる表現にあたらないかの確認')}
    <fieldset class="s-sub"><legend>アフィリエイターに紹介してもらう</legend>${check({ name: 'aff', label: '紹介を受け付ける', checked: i.aff })}
    ${i.aff ? `${field({ name: 'rate', label: '紹介報酬（販売価格に対する割合）', required: 1, rule: 's-rate', value: i.rate, mode: 'numeric', unit: '%', hint: h['f-rate-h'], sample: '30' })}
      ${field({ name: 'tier', label: '2ティア報酬（販売価格に対する割合）', rule: 's-tier', value: i.tier, mode: 'numeric', unit: '%', hint: h['f-tier-h'], sample: '2' })}
      <p class="s-lab">自動報酬UP<span class="c-tag">任意</span></p>${ups(i.ups, i.price, i.rate, true)}<p class="c-field__e" id="f-ups-e"></p><p class="u-note">アフィリエイターごとの、この商品の成約数で数えます。2ティア報酬は上がりません</p>` : ''}</fieldset>
    <section class="s-calc"><h2>${m ? '1か月分の内訳' : '1件売れたときの内訳'}</h2><div id="bill">${h.bill}</div></section>
    ${field({ name: 'refund', label: '返金の条件', required: 1, value: i.refund, ph: m ? '例：請求日から8日以内なら、その月の分を返金' : '例：購入から14日以内・視聴30%未満なら返金', hint: '商品ページの「この商品の中身」の表に表示されます', sample: '購入から14日以内・視聴30%未満なら返金' })}`;
  };
  // 自動報酬UP：件数は前の段より多く、紹介報酬と合わせて50%まで
  ED.upsError = i => { let a = 0, b = 0; for (const [n, p] of i.ups) { const x = S.num(n), y = S.num(p); if (!(x > a) || !(y > b)) return '件数と上げ幅は、1以上で、前の段より大きい数字にしてください'; if ((S.num(i.rate) || 0) + y > 50) return '紹介報酬と合わせて50%までにしてください'; a = x; b = y; } return ''; };
  P['s-edit-price'] = { title: '商品を登録する（価格・売り方）', shell: 'seller', guard: 'seller', render: () => frame('price', price), input, check: () => ED.cur.aff && ED.cur.ups.length ? [['f-rate', APP.$('#f-rate-e').textContent || ED.upsError(ED.cur)]] : [] };

  /* S05 受け取り方法 */
  const deliver = i => {
    const st = (f, n) => f[2] === 'up' || (q().get('state') === 'uploading' && n === 1) ? '<span class="s-prog"><i></i>アップロード中 62%</span>' : '<span class="s-okk">✓ 登録済み</span>';
    return `${choice('deliver', '届け方', [['member', '会員用ページで見てもらう', 'Shelfyの中で動画・PDF・テキストを見る'], ['dl', 'ダウンロードで渡す', 'ファイルを受け取ってもらう']], i.deliver, 's-choice--2')}
    <div class="c-field"><p class="s-lab">販売する商品ファイル<span class="c-tag c-tag--must">必須</span></p>
      <button type="button" class="s-drop" id="f-files" data-label="販売する商品ファイル" data-action="s-file"><b>ファイルを選ぶ（複数可）</b><span>またはここにファイルをドラッグ＆ドロップ</span><small>PDF・テキスト・ZIP・音声・動画・画像／1つ200MB・動画は1GBまで／20点まで</small></button><p class="c-field__e" id="f-files-e"></p>
      ${i.files.length ? `<ol class="s-files">${i.files.map((f, n) => `<li><b>${esc(f[0])}</b><small>${f[1]}</small>${st(f, n)}<span class="s-mv"><button type="button" data-action="s-file-mv" data-i="${n}" data-d="-1" aria-label="${esc(f[0])}を上へ"${n ? '' : ' disabled'}>↑</button><button type="button" data-action="s-file-mv" data-i="${n}" data-d="1" aria-label="${esc(f[0])}を下へ"${n < i.files.length - 1 ? '' : ' disabled'}>↓</button></span>${act('外す', 's-file-del', { i: n })}</li>`).join('')}</ol>` : ''}
      <p class="c-field__h">「登録済み」は、ファイルのアップロードが終わった印です。並び順は購入した人の画面と同じです</p></div>
    <section class="s-calc"><h2>受け取りの期限</h2><ul class="c-dots"><li>ファイルのダウンロード：支払いの確認から14日間（全商品で共通。商品ごとには変えられません）</li><li>会員用ページで見る動画・PDF：一度受け取れば期限なし</li><li>期限を過ぎた注文は「注文・購入者」の画面から、1件ずつ14日延ばせます</li></ul></section>${tbd('受け取りの期限を商品ごとに変えられるようにするか（元の作りは14日で固定）')}
    ${field({ name: 'msg', label: '購入後に出すメッセージ', type: 'textarea', rows: 3, value: i.msg, hint: '購入完了の画面と、購入した商品の画面に出ます', sample: 'ご購入ありがとうございます。まずは第1章からご覧ください。' })}`;
  };
  P['s-edit-deliver'] = { title: '商品を登録する（受け取り方法）', shell: 'seller', guard: 'seller', render: () => frame('deliver', deliver), input, check: () => [['f-files', !ED.cur.files.length ? 'ファイルを1つ以上選んでください' : ED.cur.files.some(f => f[2] === 'up') ? 'アップロードが終わるまでお待ちください' : '']] };

  /* S06 商品ページの本文。使える書式だけを残す */
  function clean(html) {
    const d = new DOMParser().parseFromString(html, 'text/html'), ok = { H3: 'h3', P: 'p', DIV: 'p', UL: 'ul', LI: 'li', B: 'b', STRONG: 'b', BR: 'br' };
    const walk = n => [...n.childNodes].map(c => {
      if (c.nodeType === 3) return esc(c.textContent); if (c.nodeType !== 1) return '';
      if (c.tagName === 'FIGURE') { if (c.dataset.video) return /^https:\/\/(www\.youtube\.com|youtu\.be)\//.test(c.dataset.video) ? `<figure data-video="${esc(c.dataset.video)}"></figure>` : ''; return /^[a-z]+$/.test(c.dataset.img || '') ? `<figure data-img="${c.dataset.img}" data-size="${/^[sml]$/.test(c.dataset.size) ? c.dataset.size : 'l'}" data-alt="${esc(c.dataset.alt)}"></figure>` : ''; }
      if (c.tagName === 'A') return /^https?:\/\//.test(c.getAttribute('href') || '') ? `<a href="${esc(c.getAttribute('href'))}">${walk(c)}</a>` : walk(c);
      const t = ok[c.tagName]; return t === 'br' ? '<br>' : t ? `<${t}>${walk(c)}</${t}>` : walk(c);
    }).join('');
    return walk(d.body);
  }
  const fig = (h, edit) => h.replace(/<figure data-img="([a-z]+)" data-size="(\w)" data-alt="([^"]*)"><\/figure>/g, (m, a, s, t) => `<figure data-img="${a}" data-size="${s}" data-alt="${t}" class="s-fig s-fig--${s}"${edit ? ' contenteditable="false" tabindex="0" role="button" aria-label="入れた画像を直す"' : ''}><img src="img/${a}.jpg" alt="${t}"></figure>`)
    .replace(/<figure data-video="([^"]*)"><\/figure>/g, (m, v) => `<figure data-video="${v}" class="s-fig s-fig--v"${edit ? ' contenteditable="false" tabindex="0" role="button" aria-label="入れた動画を直す"' : ''}><span>▶ 入れた動画（YouTube）</span></figure>`);
  ED.clean = clean; ED.fig = fig;
  const body = i => `<div class="c-field"><h2 class="s-lab" id="l-body">商品ページの本文<span class="c-tag c-tag--must">必須</span></h2>
      <div class="s-rich"><div class="s-rich__t" role="toolbar" aria-label="本文の書式">${[['h3', '見出し'], ['bold', '太字'], ['list', '箇条書き'], ['link', 'リンク'], ['img', '画像'], ['video', '▶ 動画']].map(([k, t]) => `<button type="button" data-action="s-rich" data-k="${k}">${t}</button>`).join('')}</div>
      <div class="s-rich__b s-text" id="f-body" contenteditable="true" role="textbox" aria-multiline="true" aria-labelledby="l-body" aria-describedby="f-body-e" data-label="商品ページの本文">${fig(clean(i.body), true) || '<p><br></p>'}</div></div><p class="c-field__e" id="f-body-e"></p></div>
    <ul class="c-dots u-note"><li>画像：入れたい場所にカーソルを置いて「画像」を押します（PNG・JPEG・WebP・GIF／5MBまで）。入れた画像を押すと、大きさ・説明文・並び順を変えられます</li><li>動画：「動画」を押して、YouTubeのURLを貼ります（ファイルは直接入れられません）</li><li>誇大な表現は、審査で修正をお願いします</li></ul>`;
  const dialogs = () => dialog('d-link', 'リンクを入れる', `<form data-submit="s-rich-link" novalidate>${field({ name: 'href', label: 'リンク先のURL', required: 1, rule: 's-url', ph: 'https://', sample: 'https://example.com/' })}${field({ name: 'txt', label: '表示する文字', required: 1, sample: '詳しくはこちら' })}<div class="c-btns">${btn({ label: 'やめる', action: 'close', variant: 'sub' })}${btn({ label: '入れる', submit: true })}</div></form>`)
    + dialog('d-video', '動画を入れる', `<form data-submit="s-rich-video" novalidate>${field({ name: 'yt', label: 'YouTubeのURL', required: 1, rule: 's-yt', ph: 'https://www.youtube.com/watch?v=…', sample: 'https://www.youtube.com/watch?v=sample' })}<div class="c-btns">${btn({ label: 'やめる', action: 'close', variant: 'sub' })}${btn({ label: '入れる', submit: true })}</div></form>`)
    + dialog('d-fig', '入れたものを直す', `<div id="figform"></div>`);
  P['s-edit-page'] = { title: '商品を登録する（商品ページ）', shell: 'seller', guard: 'seller', render: () => frame('page', body) + dialogs(), input, check: () => { collect(); return [['f-body', S.steps.page(ED.cur) ? '' : '本文を入力してください']]; } };

  /* S07 確認して審査へ */
  const confirm = i => {
    const n = i.body.split('<figure data-img').length - 1, v = i.body.split('<figure data-video').length - 1, no = '<span class="s-ng">まだ入力していないところがあります</span>';
    const pr = i.bill === 'split' ? `分割払い　¥${yen(S.num(i.price) || 0)}（${S.split(i).n}回）` : i.bill === 'month' ? `継続課金　${S.priceText(i)}` : `1回払い　${S.priceText(i)}`;
    const rows = [['basic', '1. 基本情報', [S.nameOf(i), (DATA.cats[i.cat] || {}).name, S.KIND[i.kind][0]].filter(Boolean).map(esc).join('／')], ['price', '2. 価格・売り方', `${pr}／${i.aff ? `紹介報酬 ${esc(i.rate)}%・2ティア ${esc(i.tier || '2')}%` : '紹介は受け付けない'}${S.limOf(i).map(x => '／' + x).join('')}／返金の条件${i.refund ? 'あり' : 'なし'}`], ['deliver', '3. 受け取り方法', `ファイル${i.files.length}点／${i.deliver === 'dl' ? 'ダウンロードは支払い確認から14日' : '会員用ページ（期限なし）'}`], ['page', '4. 商品ページ', `本文${S.plain({ name: '', catch: '', body: i.body }).trim() ? 'あり' : 'なし'}／画像${n}点・動画${v}点`]];
    return `<p>入力した内容を確かめて、審査に出してください。審査は通常3営業日以内です。</p><ul class="s-conf">${rows.map(([k, t, x]) => `<li><b>${t}</b><span>${x}${S.steps[k](i) ? '' : no}</span><button type="button" class="c-link" data-action="s-step" data-k="${k}">直す<span class="u-sr">（${t}）</span></button></li>`).join('')}<li><b>特商法の表記</b><span>${S.lawDone() ? '登録済み（登録は1回だけ。すべての商品で共通です）' : '<span class="s-ng">まだ登録していません</span>'}</span>${link(S.lawDone() ? '見る' : '登録する', url('s-profile'))}</li><li><b>本人確認</b><span>${S.idDone() ? '提出済み' : '<span class="s-ng">まだ提出していません（公開までに必要です）</span>'}</span>${link(S.idDone() ? '見る' : '提出する', url('s-identity'))}</li>${SUI.minor() ? `<li><b>保護者の同意書</b><span>${SUI.minor() === 'ok' ? '確認済み' : `<span class="s-ng">${SUI.MST[SUI.minor()][0]}（確認が終わるまで販売は始まりません）</span>`}</span>${link('見る', url('s-consent'))}</li>` : ''}</ul>${check({ name: 'agree', required: 1, html: `${'<a class="c-link" href="seller-terms.html" target="_blank" rel="noopener">利用規約と審査の基準</a>'}に同意して、審査に出します` })}`;
  };
  const ready = i => ['basic', 'price', 'deliver', 'page'].every(k => S.steps[k](i)) && S.lawDone();
  ED.ready = ready;
  P['s-edit-check'] = { title: '商品を登録する（確認して審査へ）', shell: 'seller', guard: 'seller', render() {
    const i = load(); if (i && lock(i)) return `${top('商品を登録する', esc(S.nameOf(i)))}${alert('ok', '審査に出しています', '結果が出るとメールでお知らせします。審査は通常3営業日以内です。')}<div class="c-btns">${btn({ label: '審査の状況を見る', href: url('s-review') })}</div>`;
    return frame('check', confirm, i && btn({ label: '審査に出す', submit: true, disabled: !ready(i), testid: 'submit-review' })) + (i && !ready(i) ? '<p class="u-note s-right">赤い文字のところを入力すると、審査に出せます。</p>' : '');
  }, input };

  /* S08 プレビュー（別ウィンドウ）*/
  P['s-preview'] = { title: '商品ページのプレビュー', shell: 'preview', guard: 'seller',
    top() { const i = pv(); return `<div class="s-pv"><div><b>プレビュー（購入する人にはまだ見えません）</b><p>まだ設定していないところは「設定なし」と出ます。下書き保存をしなくても、いまの入力のまま見られます</p></div>${btn({ label: '登録の画面に戻る', action: 's-preview-close', variant: 'sub', size: 's', data: { to: i ? url('s-edit-' + (Store.sel().tmpStep || 'basic'), { id: i.id, tmp: i.tmp ? '1' : '' }) : 's-products.html' } })}</div><div inert>${UI.header('normal')}</div>`; },
    render() {
      const i = pv(); if (!i) return `<div class="l-wrap">${empty('表示する商品がありません', '', btn({ label: '商品の一覧へ', href: url('s-products') }))}<h1 class="u-sr">プレビュー</h1></div>`;
      const none = (t, k) => `<section class="s-none"><p>${t}：設定なし</p>${lock(i) ? '' : link('設定する', url('s-edit-' + k, { id: i.id, tmp: i.tmp ? '1' : '' }))}</section>`, or = x => x || '設定なし', video = i.kind === 'video';
      const b = fig(clean(i.body));
      return `<div class="l-wrap"><div class="p-item"><div class="p-item__face"><div class="p-item__head"><p class="p-item__kind"><b>${S.typeName(i)}</b>${i.cat ? DATA.cats[i.cat].name : 'ジャンル：設定なし'}</p><h1>${esc(i.name || '商品名：設定なし')}</h1><p class="p-item__lead">${esc(i.catch || 'ひとこと紹介：設定なし')}</p><p class="p-item__meta"><span>山田コンテンツ</span><small>本人確認済み</small></p></div><div class="p-item__pic"><span class="c-cover${i.thumb ? '' : ' c-cover--none'}">${i.thumb ? S.thumb(i) : '<span>サムネイル画像：設定なし</span>'}</span></div></div>
        <aside class="p-buy" aria-label="購入"><p class="p-buy__p"><span class="c-price c-price--l"><b class="c-price__n">${i.price ? S.priceText(i) : '価格：設定なし'}</b></span><small>${i.bill === 'month' ? '税込　／　毎月のお支払い' : i.bill === 'split' ? `税込・総額　／　${S.split(i).n}回払い` : '税込　／　買い切り'}</small></p>
          ${i.bill === 'month' && i.price ? `<p class="p-buy__note">${hints(i).said}</p>` : i.bill === 'split' && i.price ? `<p class="p-buy__note">初回 ¥${yen(S.split(i).first)}、2回目から ¥${yen(S.split(i).rest)}</p>` : ''}
          ${S.limOf(i).length ? `<p class="p-buy__lim">${S.limOf(i).join('<br>')}</p>` : ''}
          <div class="p-buy__btns">${btn({ label: i.bill === 'month' ? '申し込む' : '購入する', disabled: true, block: true, variant: 'buy' })}${i.bill === 'month' ? '' : btn({ label: 'カートに入れる', disabled: true, block: true, variant: 'sub' })}</div><p class="u-note">プレビューではボタンは押せません</p>
          <h2>この商品の中身</h2>${UI.dl([['形式', S.typeName(i)], ['受け取り方', i.files.length ? i.deliver === 'dl' ? 'ダウンロード' : '会員用ページで見る' : '設定なし'], ['視聴できる期間', i.deliver === 'dl' ? '支払い確認から14日' : '無期限'], ['対応する端末', 'パソコン・スマホ'], ['返金', esc(or(i.refund))], ['領収書', 'マイページで発行']])}</aside>
        <div class="p-item__body">${tbd('G案の「この講座で得られること」「目次」を、販売者がどこで入力するか')}
          ${b ? `<section class="s-text">${b}</section>` : none('商品ページの本文（文章・画像・動画）', 'page')}
          <section>${UI.head('内容・目次')}${i.files.length ? `<ul class="s-toc">${i.files.map(f => `<li>${esc(f[0].replace(/\.[^.]+$/, ''))}</li>`).join('')}</ul>` : none('商品ファイル', 'deliver')}</section>
          <section class="p-maker">${UI.mark('s01', 'xl')}<div><h2>この商品をつくった人</h2><p class="p-maker__n">山田コンテンツ</p><p>${DATA.sellers.s01.maker}</p></div></section>
          <section>${UI.head('購入の前に')}<div class="p-rules"><div class="p-rule"><h3>返金・キャンセルについて</h3><p>${esc(or(i.refund))}</p></div><div class="p-rule"><h3>特定商取引法に基づく表記</h3><p>${S.lawDone() ? '販売業者：山田コンテンツ' : '設定なし'}</p></div></div></section></div></div></div>`;
    } };
  function pv() { const t = Store.sel().tmp; if (q().get('tmp') === '1' && t) return Object.assign({ tmp: 1 }, S.blank, t); const id = q().get('id'); return id ? S.item(id, true) : null; }
})();
