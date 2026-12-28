/* ===== カート〜購入完了 ===== */
(function () {
  const { esc, yen, q, url, btn, link, act, product, head, title, crumbs, field, check, alert, tbd, cardForm, payPick, empty, dl, status, dialog, stepper, STEPS, GSTEPS } = UI;
  const P = window.PAGES;
  const sum = ids => ids.reduce((a, id) => a + DATA.product(id).price, 0);
  const step = (n, body) => `${stepper(Store.isGuest() || (n === 3 && !Store.get().user) ? GSTEPS : STEPS, n)}<div class="l-wrap l-wrap--c">${body}</div>`;
  // 一緒に選ばれている教材。how：'cart'＝カートに追加／'order'＝この注文に追加
  const picks = (ids, how, note) => `<section class="p-picks"><h2>${how === 'cart' && !note ? 'この商品と一緒に選ばれている教材' : '関連するおすすめ教材'}</h2><p class="u-note">${note || ''}商品ページは別ウィンドウで開きます</p><ul>${['p12', 'p13', 'p14'].filter(id => !Store.blocked(id)).map(id => product(id, { variant: 'pick', add: how, inCart: ids.includes(id) })).join('')}</ul></section>`;
  // 分割払いは、今日のお支払いと残りを分けて出す（割り切れない分は初回に足す）
  const split = ids => { const p = DATA.product(ids[0]); return p.times ? SEL.split({ times: p.times, price: p.price }) : null; };
  const splitNote = x => `毎月17日に、残り${x.n - 1}回（¥${yen(x.rest)}ずつ）を自動でお支払いします。途中で解約はできません。`;
  // 右側の注文内容
  function summary(ids, foot, month) {
    const sp = split(ids);
    return `<aside class="p-sum" aria-label="注文内容"><h2>注文内容（${ids.length}点）</h2><ul>${ids.map(id => { const p = DATA.product(id); return `<li>${link(p.name, url('product', { id }), { blank: true })}<span>${month ? '月額' : ''}¥${yen(p.price)}</span></li>`; }).join('')}</ul>
      <p class="p-sum__t"><span>${month ? '今日のお支払い' : '合計'}（税込）</span><b data-testid="total">¥${yen(sum(ids))}</b></p>${sp ? `<p class="p-sum__t"><span>今日のお支払い（1／${sp.n}回）</span><b data-testid="first">¥${yen(sp.first)}</b></p><p class="u-note">${splitNote(sp)}</p>` : ''}${month ? `<p class="u-note">次回から：毎月17日に ¥${yen(sum(ids))} を自動でお支払い。解約はマイページの「継続課金」から。次回の更新日で止まります。</p>` : ''}${foot}</aside>`;
  }
  const noOrder = () => empty('手続き中の商品がありません', '<p>注文が終わっているか、カートが空です。</p>', btn({ label: 'カートを見る', href: url('cart') }) + (Store.get().orders.length ? btn({ label: '購入履歴を見る', href: url('orders'), variant: 'sub' }) : btn({ label: '商品を探す', href: url('list'), variant: 'sub' })));

  // 購入者。名前やメールの変更ではなく、買う人を変えるときはログインし直す
  const buyer = () => `<p class="u-note">このアカウントで購入し、マイページで受け取ります。</p><p>${act('別のアカウントで購入する（ログインし直す）', 'switch-user', {}, '')}</p>`;

  // ゲスト購入：1回払いの商品だけ。月額と分割は、あとから解約や支払いの確認ができるよう会員だけにする
  const once = c => c.items.length && c.items.every(id => { const p = DATA.product(id); return p.billing !== 'month' && !p.times; });
  const guestBox = c => !c ? '' : `<section class="c-box p-guest"><div><h2>会員登録せずに購入する</h2>${once(c) ? '<p>お名前とメールアドレスだけで購入できます。商品は、メールのリンクから受け取ります。</p><p class="u-note">あとから同じメールアドレスで会員登録すると、この注文をマイページに引き継げます。</p>' : '<p>月額と分割払いの商品は、会員登録が必要です。お支払いの確認や解約を、マイページで行うためです。</p>'}</div>${once(c) ? btn({ label: 'ゲストとして進む', action: 'guest-go', variant: 'sub', testid: 'guest-go' }) : ''}</section>`;
  // ゲストの受け取り画面・領収書への行き先
  const verb = p => ({ video: '視聴する', audio: 'ダウンロード', pdf: 'ダウンロード', sub: 'ダウンロード', member: '会員用ページへ' }[p.format]);
  const bought = (o, x) => `<ul class="c-lines">${o.items.map(id => { const p = DATA.product(id); return `<li class="c-line"><span class="c-line__pic">${UI.cover(p)}</span><span class="c-line__t"><small>${DATA.formats[p.format]}</small><b>${esc(p.name)}</b></span>${o.status === 'wait' ? status('入金待ち', 'wait') : btn({ label: verb(p), href: url('receive', Object.assign({ id }, x)), size: 's', testid: 'receive-' + id })}</li>`; }).join('')}</ul>`;
  const joinBox = () => `<section class="c-box c-box--in p-guest"><div><h2>会員登録すると、マイページでいつでも受け取れます</h2><p>今回と同じメールアドレスで登録すると、この注文を引き継げます。販売者とのメッセージ、レビュー、お気に入りも使えます。</p></div>${btn({ label: '会員登録する（無料）', href: url('register'), testid: 'guest-join' })}</section>`;

  /* B07 カート */
  P.cart = { title: 'カート', shell: 'checkout', render() {
    const ids = Store.get().cart, ng = ids.filter(Store.blocked);
    if (!ids.length) return step(0, `<h1>カート</h1>${empty('カートに商品がありません', '', btn({ label: '商品を探す', href: url('list') }) + btn({ label: 'トップへ', href: 'top.html', variant: 'sub' }))}`);
    return step(0, `<div class="l-two"><div><h1>カート（${ids.length}点）</h1><p class="u-note">商品名を押すと、商品ページを別ウィンドウで開きます</p>${ng.length ? alert('warn', `いま買えない商品が${ng.length}点入っています`, '売り切れや販売の終了のためです。削除すると、購入手続きに進めます。') : ''}
      <ul class="c-lines">${ids.map(id => product(id, { variant: 'line', remove: true })).join('')}</ul>${picks(ids, 'cart')}
      <ul class="c-dots"><li>デジタル商品のため、購入後すぐにマイページで受け取れます。配送はありません。</li><li>継続課金（月額）と分割払いの商品は、カートに入りません。商品ページから、1つずつ手続きします。</li></ul>${link('‹ 買い物を続ける', 'top.html')}</div>
      ${summary(ids, btn({ label: '購入手続きへ進む', action: 'to-checkout', block: true, testid: 'to-checkout', disabled: !!ng.length }))}</div>`);
  } };

  const regForm = () => `<form data-submit="register" novalidate>
        ${field({ name: 'name', label: 'お名前', required: 1, ph: '山田 太郎' })}${field({ name: 'mail', label: 'メールアドレス', required: 1, type: 'email', rule: 'mail', ph: 'example@mail.com' })}${field({ name: 'pass', label: 'パスワード', required: 1, type: 'password', rule: 'pass', ph: '8文字以上' })}
        ${check({ name: 'agree', required: 1, html: `<a class="c-link" href="${url('terms')}" target="_blank" rel="noopener">利用規約</a>と<a class="c-link" href="${url('privacy')}" target="_blank" rel="noopener">個人情報の取り扱い</a>に同意する` })}
        ${btn({ label: '登録して進む', submit: true, block: true, testid: 'register-submit' })}</form>`;

  /* B59 新規会員登録（ログインの窓から）*/
  P.register = { title: '新規会員登録', render: () => `<div class="l-wrap l-wrap--s"><h1>新規会員登録</h1><p>登録は無料です。購入した商品は、マイページでいつでも確認できます。</p>${!Store.get().user && Store.get().gOrders.length ? alert('info', 'ゲストで購入した注文を引き継げます', '購入のときと同じメールアドレスで登録してください。') : ''}${Store.get().user ? alert('ok', 'ログインしています', '', btn({ label: 'マイページへ', href: url('mypage'), size: 's' })) : `<div class="c-box">${regForm()}</div><p>会員の方は、${link('ログイン', url('login'))}してください。</p>`}
      <div class="c-box c-box--in"><h2>インフォトップをご利用だった方</h2><p>Shelfyは、インフォトップとは別のサービスです。インフォトップのIDではログインできないので、新しく会員登録してください。</p></div></div>` };

  /* B08 ログイン・会員登録 */
  P.auth = { title: 'ログイン・会員登録', shell: 'checkout', render() {
    const c = Store.get().checkout, next = UI.safe(q().get('next'));
    return `${c ? stepper(STEPS, 1) : ''}<div class="l-wrap l-wrap--c"><h1 class="u-sr">ログイン・会員登録</h1>${Store.get().user ? alert('ok', 'ログインしています', '', btn({ label: c ? 'お支払いへ進む' : 'マイページへ', href: url(c ? 'payment' : 'mypage'), size: 's' })) : ''}
      <div class="l-half"><section class="c-box"><h2>会員の方はログイン</h2><form data-submit="login" data-next="${esc(next)}" novalidate>
        ${field({ name: 'lmail', label: 'メールアドレス', required: 1, type: 'email', rule: 'mail', ph: 'example@mail.com' })}${field({ name: 'lpass', label: 'パスワード', required: 1, type: 'password', rule: 'pass', ph: '8文字以上' })}
        ${btn({ label: c ? 'ログインして進む' : 'ログイン', submit: true, block: true, testid: 'login-submit' })}</form><p>${link('パスワードを忘れた方', url('password-reset'))}</p>
        <div class="c-box c-box--in"><h3>インフォトップをご利用だった方</h3><p>Shelfyは、インフォトップとは別のサービスです。インフォトップのIDではログインできないので、新しく会員登録してください。</p></div></section>
      <section class="c-box"><h2>はじめての方は会員登録</h2><p>購入した商品はマイページでいつでも受け取れます。登録は無料です。</p>${regForm()}</section></div>${Store.get().user ? '' : guestBox(c)}</div>`;
  } };

  /* B09・B10 会員登録のメール */
  const mid = b => `<div class="l-wrap l-wrap--s p-mid">${b}</div>`;
  P['mail-sent'] = { title: '確認のメールを送りました', shell: 'checkout', render: () => (Store.get().checkout ? stepper(STEPS, 1) : '') + mid(`<h1>確認のメールを送りました</h1><p>入力したメールアドレスに確認のメールを送りました。<br>メールのリンクを開くと会員登録が終わり、${Store.get().checkout ? 'お支払いに進めます' : 'マイページを使えます'}。</p><p>${tbd('リンクの有効期限は要確認')}</p>
      <div class="c-box"><h2>メールが届かないとき</h2><p>迷惑メールのフォルダも確かめてください。</p><p>${act('確認のメールを送り直す', 'toast', { t: '確認のメールを送り直しました（モックのため送信はしません）' })}　${link('メールアドレスを直す', url(Store.get().checkout ? 'auth' : 'register'))}</p></div>
      <div class="c-outside"><p>ここから先は、届いたメールの中の操作です</p>${btn({ label: '（モック用）メールのリンクを開く', action: 'verify-mail', variant: 'sub', testid: 'verify' })}</div>`) };
  P['mail-verified'] = { title: 'メールアドレスの確認が済みました', shell: 'checkout', render: () => (Store.get().checkout ? stepper(STEPS, 1) : '') + mid(`<h1>メールアドレスの確認が済みました</h1><p>会員登録が終わりました。${Store.get().checkout ? 'このままお支払いに進めます。' : ''}</p><p>購入した商品は、マイページでいつでも受け取れます。</p>${Store.get().orders.some(o => o.guest) ? alert('ok', `ゲストで購入した注文${Store.get().orders.filter(o => o.guest).length}件を、マイページに引き継ぎました`, 'これまでのメールのリンクは使えなくなります。マイページの「購入した商品」から受け取ってください。') : ''}${Store.get().checkout ? btn({ label: 'お支払いへ進む', href: url('payment'), testid: 'to-payment' }) : btn({ label: 'マイページへ', href: url('mypage') })}`) };

  /* B11 ログイン（マイページなどから）*/
  P.login = { title: 'ログイン', render() {
    const bad = q().get('state') === 'error', next = UI.safe(q().get('next'));
    return `<div class="l-wrap l-wrap--s"><h1>ログイン</h1>${bad ? alert('error', 'メールアドレスかパスワードが違います', '5回続けて間違えると、30分ログインできなくなります') : ''}<form class="c-box" data-submit="login" data-next="${esc(next)}" novalidate>
      ${field({ name: 'lmail', label: 'メールアドレス', required: 1, type: 'email', rule: 'mail', ph: 'example@mail.com' })}${field({ name: 'lpass', label: 'パスワード', required: 1, type: 'password', rule: 'pass', ph: '8文字以上' })}${btn({ label: 'ログイン', submit: true, block: true, testid: 'login-submit' })}</form>
      <p>${link('パスワードを忘れた方', url('password-reset'))}</p><p>インフォトップのIDではログインできません。はじめての方は、${link('会員登録', url('register'))}をしてください。</p><p>会員登録せずに購入した方は、${link('受け取りリンクの送り直し', url('guest-link'))}へ。</p></div>`;
  } };
  /* B12 パスワードの再設定 */
  P['password-reset'] = { title: 'パスワードの再設定', render: () => `<div class="l-wrap l-wrap--s"><h1>パスワードの再設定</h1><p>登録したメールアドレスに、再設定のリンクを送ります</p>${q().get('done') === '1' ? alert('ok', 'メールを送りました', '届いたメールのリンクを30分以内に開いてください。届かないときは迷惑メールのフォルダも見てください。') + `<p>${link('ログインに戻る', url('login'))}　${link('もう一度送る', url('password-reset'))}</p><div class="c-outside"><p>ここから先は、届いたメールの中の操作です</p>${btn({ label: '（モック用）メールのリンクを開く', href: url('password-new'), variant: 'sub', testid: 'to-new' })}</div>`
    : `<form class="c-box" data-submit="to-done" novalidate>${field({ name: 'mail', label: 'メールアドレス', required: 1, type: 'email', rule: 'mail', ph: 'example@mail.com' })}${btn({ label: 'リンクを送る', submit: true, block: true })}</form><p>${link('ログインに戻る', url('login'))}</p>`}</div>` };

  /* B13 お支払い */
  P.payment = { title: 'お支払い', shell: 'checkout', guard: 'auth', pass: Store.isGuest, check: () => { const a = document.getElementById('f-gmail'), b = document.getElementById('f-gmail2'); return a && b.value && a.value.trim() !== b.value.trim() ? [['f-gmail2', '上のメールアドレスと違います']] : []; }, render() {
    const c = Store.get().checkout, g = Store.isGuest(), cards = g ? [] : Store.get().cards, pc = Store.payCard(); if (!c || !c.items.length) return step(2, `<h1>お支払い</h1>${noOrder()}`);
    const month = c.src === 'sub', sp = split(c.items), m = (v, t, s, more = '') => `<div class="p-pay${c.method === v ? ' is-on' : ''}"><label><input type="radio" name="method" value="${v}"${c.method === v ? ' checked' : ''}${v === 'x' ? ' disabled' : ''} data-change="method"><span><b>${t}</b><small>${s}</small></span></label>${more}</div>`;
    return step(2, `${q().get('state') === 'carderror' ? alert('error', 'このカードではお支払いできませんでした', 'カード会社で止められている可能性があります。別のカードか、ほかの支払い方法を選んでください') : ''}
      <form class="l-two" data-submit="to-confirm" novalidate><div><h1>お支払い</h1>
        ${g ? `<section class="p-block"><div class="p-block__h"><h2>ご注文者（ゲスト）</h2>${link('会員の方はログイン', url('auth'))}</div>${field({ name: 'gname', label: 'お名前', required: 1, ph: '山田 太郎', auto: 'name', value: c.ginfo ? '山田 太郎' : '', sample: '山田 太郎' })}${field({ name: 'gmail', label: 'メールアドレス', required: 1, type: 'email', rule: 'mail', ph: 'example@mail.com', auto: 'email', value: c.ginfo ? 'yamada@example.com' : '', sample: 'yamada@example.com', hint: '購入完了のメールと、商品を受け取るリンクが届きます' })}${field({ name: 'gmail2', label: 'メールアドレス（確認）', required: 1, type: 'email', rule: 'mail', ph: 'もう一度入力してください', value: c.ginfo ? 'yamada@example.com' : '', sample: 'yamada@example.com' })}</section>` : `<section class="p-block"><div class="p-block__h"><h2>購入者</h2></div><p>山田 太郎<br>yamada@example.com（購入完了メールと受け取りの案内が届きます）</p>${buyer()}</section>`}
        <section class="p-block" role="radiogroup" aria-labelledby="pay-h"><div class="p-block__h"><h2 id="pay-h">支払い方法</h2>${tbd('決済方式の決定後に反映')}</div>
          ${m('card', 'クレジットカード', 'すぐに受け取れます', c.method === 'card' ? `<div class="p-cards">${cards.length ? `<fieldset class="c-radios"><legend>使うカード</legend>${cards.map(x => `<label><input type="radio" name="card" value="${x.id}"${pc.id === x.id ? ' checked' : ''} data-change="card-pick"><span>${esc(x.l)}</span></label>`).join('')}</fieldset>${Store.nextCard() ? link('＋ 新しいカードを使う（決済会社の画面へ）', url('card-entry', { next: 'payment.html' }), { testid: 'new-card' }) : ''}` : g ? (pc ? `<p>使うカード：<b>${esc(pc.l)}</b></p>${link('カードを入れ直す（決済会社の画面へ）', url('card-entry', { next: 'payment.html' }))}` : '<p>次に、決済会社の画面でカードを入力します。カードの情報はShelfyに残りません。</p>') : '<p>登録済みのカードはありません。次に、決済会社の画面でカードを入力します。</p>'}</div>` : '')}
          ${month || sp ? `<p class="u-note">${sp ? '分割払い' : '月額'}の商品は、クレジットカードでお支払いいただけます${tbd('月額の商品で使える支払い方法は要確認（今はカードのみの想定）')}</p>` : m('b', '支払い方法B（例：コンビニ・銀行振込など）', '入金が確認できてから受け取れます') + m('x', '支払い方法C', 'まだ決まっていないため選べません')}</section>
        <section class="c-box c-box--in"><h2>購入前にご確認ください</h2><ul class="c-dots"><li>デジタル商品のため、受け取り後の返品はできません（返金条件は各商品ページに記載）</li><li>販売者の${link('特定商取引法に基づく表記', url('seller', { id: DATA.product(c.items[0]).seller }, 'law'), { blank: true })}</li><li>領収書は購入後、${g ? 'メールのリンク' : 'マイページ'}から発行できます</li></ul></section>
        ${check({ name: 'agree', required: 1, checked: c.agree, change: 'agree', html: `上記と<a class="c-link" href="${url('terms')}" target="_blank" rel="noopener">利用規約</a>に同意して購入する` })}</div>
        ${summary(c.items, btn({ label: c.method === 'card' && !pc ? 'カードの入力へ進む' : '確認画面へ進む', submit: true, block: true, testid: 'to-confirm' }) + '<p class="u-note">まだ支払いは確定しません。次の画面で「注文を確定する」を押すと確定します。</p>', month)}</form>`);
  } };

  /* B14 ご注文内容の確認（WFどおり、通常のヘッダーと5段階の表示）*/
  P.confirm = { title: 'ご注文内容の確認', guard: 'auth', pass: Store.isGuest, render() {
    const c = Store.get().checkout, g = Store.isGuest(); if (!c) return `<div class="l-wrap l-wrap--c"><h1>ご注文内容の確認</h1>${noOrder()}</div>`;
    const ng = c.items.filter(Store.blocked).length, none = !c.items.length, pc = Store.payCard(), nocard = c.method === 'card' && !pc;
    const first = none ? null : DATA.product(c.items[0]), month = c.src === 'sub', sp = none ? null : split(c.items), alone = month || !!sp;
    const block = (t, h, b) => `<section class="c-box"><div class="p-block__h"><h2>${t}</h2>${h}</div>${b}</section>`;
    return `${stepper(['カート', g ? 'ご購入方法' : 'ログイン', 'お支払い', '確認', '完了'], 3)}<div class="l-wrap l-wrap--c"><h1>ご注文内容の確認</h1>${none ? alert('warn', '注文する商品がありません', '商品を追加すると、注文を確定できます。') : ng ? alert('warn', `いま買えない商品が${ng}点あります`, '手続きの間に、売り切れたか販売が終わりました。削除すると、注文を確定できます。') : alert('info', 'まだ注文は確定していません', '内容を確かめて「注文を確定する」を押してください。')}
      <div class="l-two"><div>${block('ご注文の商品', '', none ? empty('商品が1つも入っていません', '<p>すべて削除したため、このままでは注文できません。</p>', btn({ label: '商品を探す', href: url('list') }) + btn({ label: 'カートを見る', href: url('cart'), variant: 'sub' })) : `<ul class="c-lines">${c.items.map(id => product(id, { variant: 'line', note: '購入後すぐ見られます', remove: 'order' })).join('')}</ul>`)}
        ${block('お支払い方法', act('変更する', 'open', { for: 'd-pay' }, ''), `<p data-testid="payway">${nocard ? (g ? 'カードがまだ入力されていません。「変更する」から入力してください' : 'カードがまだ登録されていません。「変更する」から登録してください') : c.method === 'card' ? 'クレジットカード　' + esc(pc.l) + '（' + (sp ? `分割払い・${sp.n}回` : month ? '毎月' : '一括') + '）' : '支払い方法B（入金が確認できてから受け取れます）'}</p>`)}
        ${g ? block('ご注文者（ゲスト）', link('変更する', url('payment'), { testid: 'guest-edit' }), dl([['お名前', '山田 太郎'], ['メールアドレス', 'yamada@example.com']]) + '<p class="u-note">商品を受け取るリンクを、このアドレスに送ります。まちがいがないか確かめてください。</p>') : block('ご購入者', '', dl([['お名前', '山田 太郎'], ['メールアドレス', 'yamada@example.com']]) + buyer())}
        ${block('ご確認ください', '', `<ul class="c-dots"><li>デジタル商品のため、購入後のキャンセルはできません（返金の条件は各商品ページ）</li>${none ? '' : `<li>販売者は${esc(DATA.sellers[first.seller].name)}${c.items.length > 1 ? 'ほか' : ''}です（${link('特定商取引法に基づく表記', url('seller', { id: first.seller }, 'law'), { blank: true })}）</li>`}<li>${g ? '商品と領収書は、メールのリンクから受け取れます' : '領収書はマイページからいつでも発行できます'}</li></ul>`)}</div>
        <form class="p-sum p-sum--fix" data-submit="place" novalidate><h2>お支払い</h2>${dl([[`商品（${c.items.length}点）`, '¥' + yen(sum(c.items)) ], ['手数料', '¥0']])}<p class="p-sum__t"><span>${month || sp ? '今日の' : ''}お支払い${sp ? '' : '合計'}（税込）</span><b data-testid="total">¥${yen(sp ? sp.first : sum(c.items))}</b></p>${sp ? `<p class="u-note">${splitNote(sp)}</p>` : ''}
          ${month ? '<p class="u-note">次回から毎月17日に自動でお支払い</p>' : ''}${check({ name: 'ok', required: 1, checked: true, label: '上の内容と、利用規約・返金の条件に同意します' })}${btn({ label: '注文を確定する', submit: true, variant: 'buy', block: true, testid: 'place', disabled: none || nocard || !!ng })}${none || nocard || ng ? `<p class="u-note">${ng ? '買えない商品を削除すると、注文を確定できます' : none ? '商品がないため、注文を確定できません' : `カードを${g ? '入力' : '登録'}すると、注文を確定できます`}</p>` : ''}<p>${link('‹ お支払い方法に戻る', url('payment'), { testid: 'back-payment' })}</p></form></div>${alone ? picks(Store.get().cart, 'cart', `${month ? '月額' : '分割払い'}の商品は1つずつの手続きなので、この注文には足せません。カートに入れて、このあと続けて購入できます。`) : picks(c.items, 'order', 'この注文に足して、一緒に購入できます。')}</div>
      ${UI.dialog('d-pay', 'お支払い方法を変える', `<form id="f-pay" data-submit="pay-change" novalidate>${payPick(c.method === 'b' ? 'b' : pc ? pc.id : '', !alone)}${alone ? `<p class="u-note">${month ? '月額' : '分割払い'}の商品は、クレジットカードだけ使えます</p>` : ''}${btn({ label: 'この支払い方法にする', submit: true, block: true, testid: 'pay-do' })}</form>`)}`;
  } };

  /* B56 決済会社の画面（仮）*/
  P['card-entry'] = { title: '決済会社の画面（仮）', shell: 'bare', guard: 'login', pass: Store.isGuest, render() {
    const next = UI.safe(q().get('next')) || (Store.get().checkout ? 'payment.html' : 'account.html'), back = next === 'account.html' ? next : 'payment.html';
    return `<div class="l-wrap l-wrap--s p-psp"><p class="p-psp__by">決済会社の画面（仮）</p><h1>カード情報の入力</h1>${alert('info', 'ここから先は決済会社の画面です', '決済会社が決まるまでの仮の画面です。実際の見た目と項目は、決済会社によって変わります。')}
      ${Store.nextCard() ? `<form class="c-box" data-submit="card-add" data-next="${esc(next)}" novalidate>${cardForm()}${btn({ label: Store.isGuest() ? 'このカードで進む' : 'このカードを登録して進む', submit: true, block: true, testid: 'card-add' })}</form>` : `<div class="c-box"><p>登録できるカードは5枚までです。使わないカードを、登録情報の画面で削除してください。</p>${btn({ label: '登録情報へ', href: url('account') })}</div>`}<p>${link('‹ 入力をやめてShelfyに戻る', back, { testid: 'card-back' })}</p></div>`;
  } };

  /* B15 購入完了 */
  P.complete = { title: '購入完了', shell: 'checkout', guard: 'login', pass: () => !!Store.findGuest(q().get('key')), render() {
    const go = Store.findGuest(q().get('key'));
    if (go) return step(3, `<div class="p-done">${UI.icon(go.status === 'wait' ? 'receipt' : 'review', 'c-icon--done')}<h1>${go.status === 'wait' ? 'ご注文を受け付けました（入金待ち）' : 'ご購入ありがとうございます'}</h1><p>注文番号：<b data-testid="order-id">${esc(go.id)}</b><br>確認メールを yamada@example.com に送りました</p></div>
      <section class="c-box">${go.status === 'wait' ? `<h2>お振込み先</h2>${UI.payInfo(go)}<p>この内容は、メールのリンクからいつでも確認できます。</p><p>入金が確認でき次第、商品を受け取るリンクをメールで送ります。</p>` : `<h2>購入した商品</h2>${bought(go, { key: go.key })}<p class="u-note">この画面を閉じても、メールのリンクから受け取れます。</p>`}</section>${joinBox()}
      <div class="c-btns">${go.status === 'wait' ? '' : btn({ label: '領収書を発行する', href: url('receipt', { key: go.key }), variant: 'sub', testid: 'guest-receipt' })}${btn({ label: '買い物を続ける', href: 'top.html', variant: 'sub' })}</div>
      <div class="c-outside"><p>ここから先は、届いたメールの中の操作です</p>${btn({ label: '（モック用）メールのリンクを開く', href: url('guest-order', { key: go.key }), variant: 'sub', testid: 'guest-mail' })}</div>`);
    const o = Store.findOrder(q().get('order')) || (q().get('order') ? null : Store.get().orders[0]);
    if (!o) return step(3, `<h1>購入完了</h1>${empty('注文が見つかりません', '', btn({ label: '購入履歴を見る', href: url('orders') }))}`);
    const wait = o.status === 'wait';
    return step(3, `<div class="p-done">${UI.icon(wait ? 'receipt' : 'review', 'c-icon--done')}<h1>${wait ? 'ご注文を受け付けました（入金待ち）' : 'ご購入ありがとうございます'}</h1><p>注文番号：<b data-testid="order-id">${esc(o.id)}</b><br>確認メールを yamada@example.com に送りました</p></div>
      <section class="c-box">${wait ? `<h2>お振込み先</h2>${UI.payInfo(o)}<p>この内容は、マイページの「購入履歴」からいつでも確認できます。</p><p>入金が確認でき次第、マイページで受け取れるようになります。</p>`
        : `<h2>購入した商品</h2>${bought(o)}`}</section>
      <div class="c-btns">${btn({ label: 'マイページへ', href: url('mypage'), testid: 'to-mypage' })}${wait ? '' : btn({ label: '領収書を発行する', href: url('orders'), variant: 'sub' })}${btn({ label: '買い物を続ける', href: 'top.html', variant: 'sub' })}</div>`);
  } };

  /* B61 ゲストの注文（メールのリンクから開く）*/
  P['guest-order'] = { title: 'ご注文の内容（ゲスト購入）', render() {
    const o = Store.findGuest(q().get('key')), end = q().get('state') === 'expired', w = b => `<div class="l-wrap l-wrap--c p-gorder">${b}</div>`; tbd('ゲストの受け取りリンクの有効期間');
    if (Store.get().user && Store.get().orders.some(x => x.guest)) return w(`<h1>ご注文の内容</h1>${alert('ok', 'この注文は、マイページに引き継ぎました', '「購入した商品」から受け取ってください。', btn({ label: '購入した商品へ', href: url('library'), size: 's' }))}`);
    if (!o || end) return w(`<h1>ご注文の内容</h1>${empty(end ? 'このリンクは期限が切れています' : 'このリンクでは注文を開けません', `<p>${end ? '新しいリンクをメールで送り直せます。' : 'リンクが途中で切れていないか確かめてください。会員登録で引き継いだ注文は、マイページにあります。'}</p>`, btn({ label: 'リンクを送り直す', href: url('guest-link') }) + btn({ label: 'マイページへ', href: url('mypage'), variant: 'sub' }))}`);
    const wait = o.status === 'wait', s = DATA.product(o.items[0]);
    return w(`${title('ご注文の内容', 'このページは、購入した方だけに送ったリンクで開いています。ほかの人に渡さないでください')}
      <section class="c-box">${dl([['注文番号', `<span data-testid="order-id">${esc(o.id)}</span>`], ['注文日', o.date], ['お支払い方法', o.method], ['合計（税込）', '¥' + yen(o.total)], ['状態', wait ? status('入金待ち', 'wait') : status('支払い済み', 'on')]])}</section>
      <section class="c-box"><h2>購入した商品</h2>${bought(o, { key: o.key })}${wait ? '' : '<p class="u-note">ファイルを受け取れるのは、支払いの確認から14日間です。</p>'}</section>
      ${wait ? `<section class="c-box"><h2>お振込み先</h2>${UI.payInfo(o)}<p>入金が確認でき次第、このページで受け取れるようになります。メールでもお知らせします。</p></section>` : `<div class="c-btns">${btn({ label: '領収書を発行する', href: url('receipt', { key: o.key }), variant: 'sub', testid: 'guest-receipt' })}</div>`}
      ${joinBox()}<section class="c-box c-box--in"><h2>困ったときは</h2><p>内容についての質問は販売者へ、お支払い・返金・受け取りの不具合はShelfyのお問い合わせへ。</p><p>${link('販売者に聞く', url('contact', { to: 'seller', id: s.id }))}　${wait ? '' : link('返金を相談する', url('contact', { type: 'refund' })) + '　'}${link('Shelfyに問い合わせる', url('contact'))}</p></section>`);
  } };

  /* B62 受け取りリンクの送り直し。注文があるかどうかは、画面では答えない */
  P['guest-link'] = { title: '受け取りリンクの送り直し', render: () => { const o = Store.findGuest(); return `<div class="l-wrap l-wrap--s p-gorder">${title('受け取りリンクの送り直し', '会員登録せずに購入した方が、商品を受け取るリンクをもう一度受け取れます')}${q().get('done') === '1' ? alert('ok', '受け付けました', '入力した内容に合う注文があれば、購入のときのメールアドレスに新しいリンクを送ります。') + `<p class="u-note">届かないときは、迷惑メールのフォルダも見てください。前のリンクは使えなくなります。</p><p>${link('もう一度入力する', url('guest-link'))}　${link('Shelfyに問い合わせる', url('contact'))}</p>${o ? `<div class="c-outside"><p>ここから先は、届いたメールの中の操作です</p>${btn({ label: '（モック用）メールのリンクを開く', href: url('guest-order', { key: o.key }), variant: 'sub', testid: 'guest-mail' })}</div>` : ''}`
    : `<form class="c-box" data-submit="to-done" novalidate>${field({ name: 'no', label: '注文番号', required: 1, rule: 'order', ph: 'SH-20261217-000123', sample: 'SH-20261217-000123', hint: '購入完了のメールに書いてあります' })}${field({ name: 'mail', label: '購入のときのメールアドレス', required: 1, type: 'email', rule: 'mail', ph: 'example@mail.com', sample: 'yamada@example.com' })}${btn({ label: 'リンクを送り直す', submit: true, block: true, testid: 'link-send' })}</form><p>注文番号がわからないときは、${link('お問い合わせ', url('contact'))}ください。会員の方は、${link('マイページ', url('mypage'))}から受け取れます。</p>`}</div>`; } };
})();
