/* ===== お知らせ・サポート・そのほか ===== */
(function () {
  const { esc, q, url, btn, link, act, product, title, crumbs, field, check, alert, tbd, empty, dl, acc, tabs, status, mypage } = UI;
  const P = window.PAGES;
  const wrap = (c, b) => `<div class="l-wrap l-wrap--m">${crumbs([['トップ', 'top.html']].concat(c))}${b}</div>`;

  P.news = { title: 'お知らせ', render() {
    const ks = ['すべて', '重要', 'サービス', 'メンテナンス', '販売者向け', 'アフィリエイター向け'], k = ks.includes(q().get('kind')) ? q().get('kind') : 'すべて';
    return wrap([['お知らせ']], `<h1>お知らせ</h1>${tabs(ks.map(x => [x, url('news', { kind: x === 'すべて' ? '' : x }), x === k]), 'お知らせの種類')}<ul class="p-news">${DATA.news.filter(n => k === 'すべて' || n.kind === k).map(n => `<li><a href="${url('news-detail', { id: n.id, from: UI.here() })}"><time>${n.date}</time>${status(n.kind, n.kind === '重要' ? 'wait' : '')}<span>${n.t}</span></a></li>`).join('')}</ul>`);
  } };
  P['news-detail'] = { title: 'お知らせの詳細', render() {
    const n = DATA.news.find(x => x.id === (q().get('id') || 'n1')); if (!n) return wrap([['お知らせ', url('news')]], `<h1>お知らせ</h1>${empty('このお知らせは見つかりませんでした', '', btn({ label: 'お知らせの一覧へ', href: url('news') }))}`);
    return wrap([['お知らせ', url('news')], [n.t]], `<p>${n.date}　${status(n.kind)}</p><h1>${n.t}</h1>${n.b.map(x => `<p>${x}</p>`).join('')}<p>${link('‹ お知らせの一覧へ', url('news'))}</p>`);
  } };

  P.support = { title: 'サポート', render() {
    const w = (q().get('q') || '').slice(0, 60), l = [['商品が届かない・見られない', 'ダウンロード・視聴の方法', url('library')], ['お支払いについて', '支払い方法・入金の確認・カード', url('contact', { type: 'pay' })], ['領収書がほしい', '発行・再発行・宛名の変更', url('orders')], ['解約したい', '継続課金の止め方', url('subscriptions')], ['返金について', '返金の条件と申し込み', url('refund')], ['ログインできない', 'パスワードの再設定', url('password-reset')]].filter(x => !w || (x[0] + x[1]).includes(w));
    return wrap([['サポート']], `${title('困りごとを解決する', 'よくある困りごとから探すか、お問い合わせください')}<form class="c-search c-search--in" role="search" data-submit="help"><input type="search" name="q" aria-label="困っていることを探す" placeholder="困っていることを入力（例：ダウンロード）" value="${esc(w)}"><button type="submit">探す</button></form>
      ${l.length ? `<ul class="p-goals p-goals--3">${l.map(([a, b, h]) => `<li><a href="${h}"><span><b>${a}</b><small>${b}</small></span><i aria-hidden="true">›</i></a></li>`).join('')}</ul>` : empty('あてはまる困りごとが見つかりませんでした', '', btn({ label: 'すべての困りごとを見る', href: url('support') }))}
      <h2>よくある質問</h2>${acc('Q. 購入した商品はどこで見られますか？', `<p>${link('マイページの「購入した商品」', url('library'))}から見られます。</p>`)}${acc('Q. 銀行振込の入金が反映されません', `<p>確認に時間がかかることがあります。${tbd('反映までの日数は決済方式の決定後に反映')}</p>`)}${acc('Q. 販売者に直接質問したい', '<p>商品ページや、購入した商品の「販売者に聞く」から送れます。返事は、マイページの「メッセージ」とメールで届きます。</p>')}${acc('Q. 受取期限が過ぎてしまいました', '<p>ファイルを受け取れるのは、支払いの確認から14日間です。購入した商品の「販売者に聞く」から、販売者に延長を相談してください。</p>')}${acc('Q. 分割払いを途中でやめられますか？', '<p>分割払いは、途中で解約できません。</p>')}${acc('Q. 販売者・アフィリエイターとして使いたい', `<p>いまのアカウントのまま使えます。${link('販売したい方へ', url('about-selling'))}　${link('アフィリエイターの方へ', url('about-affiliate'))}</p>`)}
      <section class="c-box c-box--in p-ask"><div><h2>解決しないときは</h2><p>受付：平日10:00〜18:00　2営業日以内にお返事します</p></div>${btn({ label: 'お問い合わせ', href: url('contact') })}</section>`);
  } };

  /* B31 Shelfy宛て ／ B32 販売者宛て */
  P.contact = { title: 'お問い合わせ', render() {
    const p = DATA.product(q().get('id')), sel = q().get('to') === 'seller' && p, s = sel && DATA.sellers[p.seller], u = Store.get().user, role = UI.byNow();
    const path = sel ? [[s.name, url('seller', { id: p.seller })], ['販売者に問い合わせる']] : [['サポート', url('support')], ['Shelfyへのお問い合わせ']];
    if (q().get('done') === '1') return wrap(path, `<h1>お問い合わせを送りました</h1>${alert('ok', '受け付けました', sel ? (u ? `お返事は、マイページの「メッセージ」とメールで届きます。` : `お返事は${s.name}からメールで届きます。`) : '2営業日以内にメールでお返事します。')}<div class="c-btns">${btn(role ? { label: 'ホームへ', href: url(role === 'aff' ? 'a-home' : 's-home') } : sel && u ? { label: 'メッセージを見る', href: url('messages'), testid: 'to-messages' } : { label: u ? 'マイページへ' : 'トップへ', href: u ? url('mypage') : 'top.html' })}${role === 'aff' && !sel ? btn({ label: '送信履歴を見る', href: url('a-messages', { kind: 'sent' }), variant: 'sub', testid: 'to-sent' }) : ''}${sel ? btn({ label: '商品ページに戻る', href: url('product', { id: p.id }), variant: 'sub' }) : btn({ label: 'サポートへ', href: url('support'), variant: 'sub' })}</div>`);
    const types = sel ? [['use', '商品の内容・使い方'], ['before', '購入前の質問'], ['limit', '受取期限の延長'], ['pay', 'お支払い・返金・ログイン（Shelfyへ）']] : [['', '選んでください'], ['pay', 'お支払い'], ['refund', '返金'], ['login', 'ログイン'], ['site', 'サイトの使い方']].concat(role === 'seller' ? [['review', '商品の審査'], ['payout', '売上・お支払い（販売者）']] : role === 'aff' ? [['payout', '報酬・お支払い（アフィリエイター）'], ['rule', '紹介のルール']] : [], [['other', 'その他']]);
    const own = q().get('order') || '', sold = role === 'seller' ? SEL.order(own) : null, orders = role ? (sold ? [{ id: sold.id, items: [sold.p] }] : []) : u ? Store.allOrders().filter(o => !sel || o.items.includes(p.id)) : [];
    return wrap(path, `${title(sel ? '販売者に問い合わせる' : 'Shelfyへのお問い合わせ', sel ? (u ? 'お返事は、マイページの「メッセージ」とメールで届きます' : 'お返事は販売者からメールで届きます') : '2営業日以内にメールでお返事します')}${q().get('moved') ? alert('info', '宛先をShelfyに切り替えました', 'お支払い・返金・ログインは、Shelfyがお答えします。') : ''}
      <form class="c-box" data-submit="${sel ? 'ask-seller' : role === 'aff' ? 'ask-shelfy' : 'to-done'}"${sel ? ` data-id="${p.id}"` : ''} novalidate><div class="c-box c-box--in"><b>宛先：${sel ? `${s.name}（販売者）` : 'Shelfy（運営）'}</b><p>${sel ? `商品：${esc(p.name)}` : 'お支払い・返金・ログイン・サイトの使い方。商品の内容についての質問は、商品ページや購入した商品の「販売者に聞く」から送れます'}</p></div>
      ${field({ name: 'type', label: 'お問い合わせの種類', required: 1, type: 'select', options: types, value: q().get('type') || (sel ? 'use' : ''), change: sel ? 'contact-type' : '', hint: sel ? '「お支払い・返金・ログイン」を選ぶと、宛先がShelfyに切り替わります' : '' })}
      ${u && (!role || sold) ? field({ name: 'order', label: '対象の注文', optional: 1, type: 'select', options: [['', '選ばない']].concat(orders.map(o => [o.id, `${o.id}（${DATA.product(o.items[0]).name}）`])), value: orders.some(o => o.id === own) ? own : sel && orders[0] ? orders[0].id : '' }) : ''}
      ${field({ name: 'mail', label: 'メールアドレス', required: 1, type: 'email', rule: 'mail', value: u ? 'yamada@example.com' : '', ph: 'example@mail.com' })}${field({ name: 'body', label: '内容', required: 1, type: 'textarea', ph: 'できるだけくわしくお書きください' })}
      ${SUI.attach()}
      ${check({ name: 'agree', required: 1, html: `<a class="c-link" href="${url('privacy')}" target="_blank" rel="noopener">個人情報の取り扱い</a>に同意する` })}${btn({ label: '送信する', submit: true, block: true, testid: 'send' })}</form>${sel ? '<p class="u-note">販売者には、お名前・注文番号・内容が届きます。' + (u ? 'メールアドレスは、相手の画面に表示されません' : 'ログインしていないときは、お返事のためにメールアドレスも届きます') + '</p>' : ''}`);
  } };

  P.unsubscribe = { title: 'メルマガの配信を止める', render: () => `<div class="l-wrap l-wrap--s">${title('メルマガの配信を止める', 'メールのリンクから開いたページです（ログイン不要）')}${q().get('done') === '1' ? alert('ok', '配信を止めました', '反映まで最大3日かかることがあります。再開はマイページの「メールの受け取り設定」からできます。') + `<p>${link('メールの受け取り設定へ', url('mail-settings'))}　${link('トップへ', 'top.html')}</p>`
    : `<form class="c-box" data-submit="to-done" novalidate><p>yamada@example.com 宛て</p><h2>山田コンテンツ のメルマガ</h2><fieldset class="c-radios"><legend class="u-sr">止める範囲</legend><label><input type="radio" name="scope" value="one" checked><span>この販売者からのメルマガを止める</span></label><label><input type="radio" name="scope" value="all"><span>すべての販売者からのメルマガを止める</span></label></fieldset>${btn({ label: '配信を止める', submit: true, block: true })}</form><p class="u-note">注文・お支払いのお知らせなど、大事なメールは止まりません</p>`}</div>` };

  const OFFER = Object.fromEntries(AFL.OFFERS.map(o => [o.id, o]));
  P.offer = { title: '無料オファーの登録', render() {
    const o = OFFER[q().get('id')] || OFFER.o1, p = DATA.product(o.p), s = DATA.sellers[p.seller], u = Store.get().user;
    if (AFL.over(o)) return wrap([['無料オファー']], `<div class="p-offer"><div class="p-item__pic">${UI.cover(p)}</div><div><p>${status('募集終了', 'off')}</p><h1>【無料】${o.t}</h1><p>${link(s.name, url('seller', { id: p.seller }))}</p></div></div>${alert('info', 'この無料オファーの募集は終わりました', `募集期間：${o.from}〜${o.to}。登録した方は、メールのリンクから今までどおり受け取れます。`)}<div class="c-btns">${btn({ label: 'この販売者の商品を見る', href: url('seller', { id: p.seller }, 'items') })}</div>`);
    return wrap([['無料オファー']], q().get('done') === '1' ? `<h1>登録しました</h1>${alert('ok', '受け取りの案内をメールで送りました', 'メールのリンクから受け取れます。')}<div class="c-btns">${btn({ label: u ? 'マイページへ' : 'トップへ', href: u ? url('mypage') : 'top.html' })}</div>`
      : `<div class="p-offer"><div class="p-item__pic">${UI.cover(p)}</div><div><p>${status('無料', 'on')}</p><h1>【無料】${o.t}</h1><p>${link(s.name, url('seller', { id: p.seller }))}</p><p>メールアドレスを登録すると、すぐに受け取れます。</p><p class="u-note">募集期間：${o.to} 23:59まで</p></div></div>
      <form class="c-box" data-submit="to-done" novalidate>${field({ name: 'name', label: 'お名前', required: 1, ph: '山田 太郎', value: u ? '山田 太郎' : '' })}${field({ name: 'mail', label: 'メールアドレス', required: 1, type: 'email', rule: 'mail', ph: 'example@mail.com', value: u ? 'yamada@example.com' : '' })}${check({ name: 'mm', checked: 1, label: s.name + 'からのメール（メルマガ）を受け取る' })}${btn({ label: '無料で受け取る', submit: true, block: true })}</form><p class="u-note">登録した情報は販売者に渡ります　${tbd('個人情報の扱いは要確認')}</p>`);
  } };

  P.disclosure = { title: '事業者情報の開示を請求する', render() {
    const p = DATA.product(q().get('id')) || DATA.product('p01'), s = DATA.sellers[p.seller];
    return wrap([[s.name, url('seller', { id: p.seller })], ['開示を請求する']], `${title('所在地・電話番号の開示を請求する', '「請求があれば開示します」としている販売者の情報を請求できます')}<form class="c-box" data-submit="disclosure" data-id="${p.id}" novalidate><div class="c-box c-box--in"><b>相手：${s.name}（販売者）</b><p>商品：${esc(p.name)}</p></div>${field({ name: 'mail', label: 'メールアドレス', required: 1, type: 'email', rule: 'mail', ph: 'example@mail.com', hint: '開示の結果をこのアドレスに送ります' })}${field({ name: 'why', label: '請求の理由', required: 1, type: 'textarea', ph: '例：購入の前に連絡先を確かめたい' })}${check({ name: 'agree', required: 1, html: `<a class="c-link" href="${url('privacy')}" target="_blank" rel="noopener">個人情報の取り扱い</a>に同意する` })}${btn({ label: '請求する', submit: true, block: true })}</form><p class="u-note">会員でなくても請求できます。販売者には、理由とメールアドレスが届きます　${tbd('販売者にメールアドレスを見せるかは要確認')}</p>`);
  } };
  P['disclosure-done'] = { title: '開示の請求を受け付けました', render() {
    const p = DATA.product(q().get('id')) || DATA.product('p01'), s = DATA.sellers[p.seller];
    return wrap([[s.name, url('seller', { id: p.seller })], ['開示を請求する']], `${title('請求を受け付けました', '入力したアドレスに確認のメールを送りました')}<section class="c-box">${dl([['受付番号', 'D-20261217-0004'], ['相手', s.name], ['開示の期限', '2026/12/22 まで（受付から3営業日）']])}</section><ul class="c-dots"><li>期限までに販売者が開示しないときは、Shelfyが登録されている内容を開示します</li><li>開示されると、専用ページのリンクがメールで届きます</li></ul><p>${tbd('期限の日数と、Shelfyが代わりに開示することは法務に要確認')}</p>${btn({ label: '商品ページに戻る', href: url('product', { id: p.id }) })}
      <div class="c-outside"><p>ここから先は、届いたメールの中の操作です</p>${btn({ label: '（モック用）メールのリンクを開く', href: url('disclosure-info'), variant: 'sub' })}</div>`);
  } };
  P['disclosure-info'] = { title: '開示された情報', render: () => wrap([['開示された情報']], `${title('開示された情報', 'このページは、請求した人だけに送ったリンクで開いています。ほかの人に渡さないでください')}<section class="c-box"><h2>山田コンテンツ</h2>${dl([['販売業者', '株式会社山田コンテンツ'], ['運営責任者', '山田 一郎'], ['所在地', '東京都〇〇区△△1-2-3'], ['電話番号', '03-xxxx-xxxx'], ['開示した日', '2026/12/18（販売者が開示）']])}</section><p class="u-note">このページを開いた記録は、Shelfyに残ります</p>${link('トップへ', 'top.html')}`) };

  const start = (o) => ({ title: o.t, guard: 'login', render: () => mypage('', `${title(o.t, `いまのアカウント（会員番号 1234567）のまま、${o.who}として使えます。新しいIDは要りません。`)}<section class="c-box"><h2>できること</h2><ul class="c-dots">${o.can.map(x => `<li>${x}</li>`).join('')}</ul></section><section class="c-box"><div class="p-block__h"><h2>はじめる前に確かめてください</h2>${tbd(o.tbd)}</div><ul class="c-dots">${o.rule.map(x => `<li>${x}</li>`).join('')}</ul>${link('利用条件の全文を読む', url(o.terms))}</section><form class="c-box" data-submit="${o.submit || 'go'}" data-to="${o.home}" novalidate>${check({ name: 'agree', required: 1, checked: 1, label: o.agree })}${btn({ label: o.go, submit: true, block: true })}<p class="u-note">${o.after}</p></form>`) });
  P['start-seller'] = start({ t: '販売をはじめる', who: '販売者', can: ['教材・講座・テンプレートなどを登録して販売する', '無料オファーで集客する', '売上と振込を販売者の画面で確かめる'], tbd: '手数料率は要確認', rule: ['販売手数料は売上の12%（仮。お支払いのときに差し引き）', '商品は公開の前に審査があります（通常3営業日以内）', '販売には特定商取引法に基づく表記が必要です', '成果を約束する表現など、禁止の表現があります'], terms: 'seller-terms', home: 's-home.html', submit: 'be-seller', agree: '販売者の利用条件に同意します', go: '販売者になる', after: 'このあと販売者の画面で、本人確認・振込口座・特商法の表記を進めます。済むまで商品は公開できません。' });
  P['start-affiliate'] = start({ t: 'アフィリエイトをはじめる', who: 'アフィリエイター', can: ['紹介リンクを作って、ブログやSNSで商品を紹介する', '売れたら報酬を受け取る（無料オファーは登録ごと）', '成果と報酬をアフィリエイターの画面で確かめる'], tbd: '報酬の確定時期は要確認', rule: ['自分で買った注文は報酬になりません', '誇大な表現・成果を約束する表現は使えません', '報酬は返金期間のあとに確定し、月ごとにまとめて払います', '個人の方は源泉徴収をします'], terms: 'aff-terms', home: 'a-home.html', submit: 'be-aff', agree: 'アフィリエイターのルールに同意します', go: 'アフィリエイターになる', after: 'このあとアフィリエイターの画面で振込先を登録すると、報酬を受け取れます。' });

  P['not-found'] = { title: 'ページが見つかりません', render: () => `<div class="l-wrap l-wrap--s p-mid"><p class="p-404">404</p><h1>ページが見つかりませんでした</h1><p>URLが変わったか、販売が終了した可能性があります。</p><div class="c-btns">${btn({ label: 'トップへ', href: 'top.html' })}${btn({ label: '商品を探す', href: url('list'), variant: 'sub' })}</div></div>` };

})();
