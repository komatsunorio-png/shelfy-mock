/* ===== ご案内・規約・メッセージ・通知・レビューを書く ===== */
(function () {
  const { esc, yen, q, url, btn, link, act, title, crumbs, field, check, alert, tbd, empty, dl, acc, status, mypage, cover } = UI, P = window.PAGES;
  const { talk, attach, table } = SUI;
  const wrap = (t, b) => `<div class="l-wrap l-wrap--m p-guide">${crumbs([['トップ', 'top.html'], [t]])}${b}</div>`;
  const steps = l => `<ol class="p-steps">${l.map(([t, b], i) => `<li><i aria-hidden="true">${i + 1}</i><div><h3>${t}</h3><p>${b}</p></div></li>`).join('')}</ol>`;
  const sec = (t, b) => `<section><h2>${t}</h2>${b}</section>`, dots = l => `<ul class="c-dots">${l.map(x => `<li>${x}</li>`).join('')}</ul>`;

  /* B41 はじめての方へ */
  P.guide = { title: 'はじめての方へ', render: () => wrap('はじめての方へ', `${title('はじめての方へ', '商品を探してから、受け取るまでの流れです')}
    ${sec('買い方', steps([['商品を探す', `カテゴリやキーワードから探せます。${link('商品を探す', url('list'))}`], ['内容を確かめる', '商品ページで、目次・受け取り方・返金の条件・レビューを確かめます。わからないことは、買う前に販売者へ質問できます。'], ['購入する', '会員登録（無料）をして、お支払い方法を選びます。1回払いの商品は、会員登録をせずに購入することもできます。'], ['マイページで受け取る', `お支払いが確認できると、${link('マイページの「購入した商品」', url('library'))}から見られます。会員登録せずに購入した方は、メールのリンクから受け取れます（${link('リンクの送り直し', url('guest-link'))}）。配送はありません。`]]))}
    ${sec('受け取り方', dots(['動画・会員用ページ：マイページから開いて見ます。一度受け取れば、期限はありません', 'ファイル：支払いの確認から14日以内に、マイページからダウンロードします。過ぎたときは、販売者に延長を相談できます', '継続課金：契約している間、毎月の新しい号をダウンロードできます']))}
    ${sec('お支払い', `<p>クレジットカードなどが使えます。</p>${dots(['銀行振込などは、入金が確認できてから受け取れます', '分割払いの商品は、毎月決まった日に自動でお支払いします', '継続課金は、マイページからいつでも解約を申し込めます'])}${tbd('使える支払い方法は決済方式の決定後に反映')}`)}
    ${sec('インフォトップをご利用だった方', '<p>Shelfyは、インフォトップとは別のサービスです。インフォトップのIDではログインできないので、新しく会員登録してください。インフォトップで購入した商品は、インフォトップのマイページで受け取れます。</p>')}
    <section class="c-box c-box--in p-ask"><div><h2>困ったときは</h2><p>よくある質問から探すか、お問い合わせください</p></div>${btn({ label: 'サポートを見る', href: url('support') })}</section>`) };

  /* B42 返金について */
  P.refund = { title: '返金について', render: () => wrap('返金について', `${title('返金について', '返金の条件と、申し込みの手順です')}
    ${sec('返金の条件', `<p>条件は、販売者が商品ごとに決めています。商品ページの「この商品の中身」で確かめられます。よくある条件は次のとおりです。</p>${table([['商品の形式'], ['よくある条件']], [['動画講座', '購入から14日以内・視聴30%未満'], ['PDF・音声', '購入から14日以内・未ダウンロード'], ['継続課金（月額）', '確認中'], ['分割払い', '確認中（途中の解約はできません）']], '返金の条件')}${tbd('返金の条件を全体で決めるか、商品ごとにするか')}`)}
    ${sec('申し込みの流れ', steps([['Shelfyに申し込む', '返金の窓口はShelfyです。注文番号と理由をお知らせください。'], ['Shelfyが確認する', '条件に合うかを確かめ、必要なときは販売者に確認します。'], ['結果をメールで知らせる', '返金が決まると、お支払い方法に合わせて返金します。返金した商品は、見られなくなります。']]))}
    <div class="c-btns">${btn({ label: '返金を申し込む', href: url('contact', { type: 'refund' }), testid: 'refund-go' })}${btn({ label: '購入履歴を見る', href: url('orders'), variant: 'sub' })}</div>`) };

  /* B43・B44 販売したい方・アフィリエイターの方へ */
  const about = o => ({ title: o.t, render: () => { const on = o.on(); return wrap(o.t, `${title(o.t, o.sub)}
    ${sec('できること', dots(o.can))}${sec('はじめるまでの流れ', steps(o.steps))}${sec('費用とお支払い', `${dl(o.cost)}${o.tbd.map(tbd).join('')}`)}${sec('よくある質問', o.faq.map(([a, b]) => acc('Q. ' + a, `<p>${b}</p>`)).join(''))}
    <section class="c-box c-box--in p-ask"><div><h2>${on ? 'すでにご利用中です' : 'はじめる'}</h2><p>${on ? '同じアカウントのまま、画面を切り替えられます' : '登録は無料です。いまのアカウントのまま使えます'}</p></div>${btn({ label: on ? o.home[0] : o.go, href: url(on ? o.home[1] : o.start), testid: 'about-go' })}</section><p>${link(o.terms[0], url(o.terms[1]))}</p>`); } });
  P['about-selling'] = about({ t: '商品を販売したい方へ', sub: '教材・講座・テンプレートなど、あなたの知識を商品にして販売できます', on: Store.isSeller, go: '販売をはじめる', start: 'start-seller', home: ['販売者の画面へ', 's-home'], terms: ['販売者の利用条件を読む', 'seller-terms'],
    can: ['動画・PDF・音声・会員用ページの商品を販売する', '1回払い・分割払い・継続課金（月額）を選ぶ', 'アフィリエイターに紹介してもらう', '購入者に特典やお知らせを届ける', '無料オファーでメールアドレスを集める'],
    steps: [['販売者になる', '会員登録のあと、利用条件に同意します。'], ['販売者情報と本人確認', '特定商取引法の表記・本人確認の書類・振込口座を登録します。'], ['商品を登録する', '価格・受け取り方・商品ページを入力します。'], ['審査', '通常3営業日以内に結果をお知らせします。承認されると販売が始まります。']],
    cost: [['登録料・月額', '¥0'], ['販売手数料', '売れたときだけ、販売価格の12%（仮）'], ['売上のお支払い', '月末で締めて、翌々月25日に振り込みます（5,000円未満は翌月に繰り越し）']], tbd: ['手数料率・締め日・最低額は要確認'],
    faq: [['個人でも販売できますか？', 'できます。本人確認の書類が必要です。'], ['住所や電話番号は公開されますか？', '「請求があれば開示します」と表示できます。請求があったときは、請求した人だけに知らせます。'], ['販売できない商品はありますか？', '成果を約束する表現など、禁止の表現や商品があります。くわしくは利用条件をご覧ください。']] });
  P['about-affiliate'] = about({ t: 'アフィリエイターの方へ', sub: 'ブログやSNSで商品を紹介し、売れたら報酬を受け取れます', on: Store.isAff, go: 'アフィリエイトをはじめる', start: 'start-affiliate', home: ['アフィリエイターの画面へ', 'a-home'], terms: ['アフィリエイターの利用条件を読む', 'aff-terms'],
    can: ['商品を選んで、あなた専用の紹介リンクを作る', 'クリックと成約を、期間を選んで確かめる', '特典を登録して、特典付きリンクから購入した人に渡す', '無料オファーを紹介して、登録ごとに報酬を受け取る', 'アフィリエイターを招待して、2ティア報酬を受け取る'],
    steps: [['アフィリエイターになる', '会員登録のあと、利用条件に同意します。'], ['商品を選んでリンクを作る', '報酬と条件を見て、紹介する商品を選びます。'], ['紹介する', '広告であることがわかるように表示して、紹介します。'], ['報酬を受け取る', '振込先を登録すると、確定した報酬を振り込みます。']],
    cost: [['登録料・月額', '¥0'], ['報酬', '販売者が商品ごとに決めます（販売価格に対する割合）'], ['お支払い', '月末で締めて、翌々月25日に振り込みます（5,000円未満は翌月に繰り越し）'], ['源泉徴収', '個人の方は、報酬から差し引きます']], tbd: ['報酬が確定するまでの日数は要確認'],
    faq: [['販売者と両方できますか？', 'できます。同じアカウントのまま、画面を切り替えて使います。'], ['いつ報酬が確定しますか？', '返金を受け付ける期間が過ぎると確定します。返金になった分は、報酬になりません。'], ['どの商品でも紹介できますか？', '「誰でも」の商品はすぐに紹介できます。「購入した人だけ」の商品は、購入すると紹介できます。']] });

  /* B45〜B50 規約と会社の情報。文面は法務で決めるため、見出しだけを置く */
  const legal = (t, sub, heads, more) => ({ title: t, render: () => { tbd(`${t}の文面は法務で確定`); return wrap(t, `${title(t, sub)}<p class="c-box c-box--in">見出しは仮です。本文は、法務で確定した文章が入ります。</p>${more ? more() : ''}<ol class="p-legal">${heads.map(h => `<li><h2>${h}</h2><p>（法務で確定した文章が入ります）</p></li>`).join('')}</ol>`); } });
  P.terms = legal('利用規約', 'Shelfyを使うすべての方に共通の規約です', ['この規約について', '会員登録とアカウントの管理', '商品の購入とお支払い', '商品の受け取りと利用の範囲', '返金・キャンセル', '禁止すること', '退会と利用の停止', 'サービスの変更・中断', '責任の範囲', '規約の変更', '準拠する法律と裁判所'], () => `<p>販売者・アフィリエイターとして使う方は、${link('販売者の利用条件', url('seller-terms'))}・${link('アフィリエイターの利用条件', url('aff-terms'))}もあわせてご確認ください。</p>`);
  P.privacy = legal('個人情報の取り扱い', 'お預かりする情報と、その使い方です', ['お預かりする情報', '使う目的', '販売者・アフィリエイターへ渡す情報', '外部の会社への委託', 'クッキーなどの利用', '安全に管理するための対応', '内容の確認・訂正・削除の請求', 'お問い合わせの窓口']);
  P['seller-terms'] = legal('販売者の利用条件', '商品を販売する方に適用される条件です', ['販売者の登録と本人確認', '販売できる商品・できない商品', '商品の審査', '表現のルール', '販売手数料とお支払い', '返金の対応', '購入者の個人情報の扱い', 'アフィリエイターへの報酬', '無料オファーとデポジット', '利用の停止']);
  P['aff-terms'] = legal('アフィリエイターの利用条件', '商品を紹介する方に適用される条件です', ['アフィリエイターの登録', '紹介の方法', '表現のルールと広告の表示', '成果の数え方', '報酬の確定とお支払い', '報酬にならない場合', '2ティア報酬', '特典を付けるとき', '利用の停止']);
  const COMPANY = [['会社名', '（運営会社名）'], ['代表者', '（確定後に記載）'], ['所在地', '（確定後に記載）']];
  P.company = { title: '運営会社', render: () => wrap('運営会社', `${title('運営会社', 'Shelfyを運営している会社の情報です')}<section class="c-box"><h2 class="u-sr">会社の情報</h2>${dl(COMPANY.concat([['設立', '（確定後に記載）'], ['事業の内容', 'デジタルコンテンツの販売サービスの運営']]))}</section><p>${link('特定商取引法に基づく表記', url('law'))}　${link('お問い合わせ', url('contact'))}</p>${tbd('運営会社の表記は確定後に反映')}`) };
  P.law = { title: '特定商取引法に基づく表記', render: () => wrap('特定商取引法に基づく表記', `${title('特定商取引法に基づく表記', 'Shelfy（運営）の表記です')}<section class="c-box"><h2 class="u-sr">表記</h2>${dl(COMPANY.concat([['お問い合わせ', link('お問い合わせの画面へ', url('contact'))], ['商品の価格', '各商品ページに、税込で表示します'], ['お支払い方法・時期', '（決済方式の決定後に記載）'], ['商品の引き渡し', 'お支払いの確認後、マイページで受け取れます'], ['返金・キャンセル', link('返金について', url('refund'))], ['動作環境', 'パソコン・スマホの新しいブラウザ']]))}</section><p class="u-note">商品を販売しているのは、それぞれの販売者です。販売者の表記は、商品ページと販売者のページで確かめられます。</p>${tbd('運営の表記の内容と、販売者の表記との分け方は法務に要確認')}`) };

  /* B51 新しいパスワード（メールのリンクから開く）*/
  P['password-new'] = { title: '新しいパスワードを決める', render: () => `<div class="l-wrap l-wrap--s">${title('新しいパスワードを決める', 'メールのリンクから開いたページです')}<form class="c-box" data-submit="password-new" novalidate>${field({ name: 'pass', label: '新しいパスワード', required: 1, type: 'password', rule: 'pass', ph: '8文字以上', hint: '英字と数字をまぜてください' })}${field({ name: 'pass2', label: '新しいパスワード（もう一度）', required: 1, type: 'password' })}${btn({ label: 'パスワードを変える', submit: true, block: true, testid: 'pass-do' })}</form><p>リンクの期限（30分）が過ぎたときは、${link('もう一度送って', url('password-reset'))}ください。</p></div>`,
    check: () => { const g = n => document.getElementById(n).value; return g('f-pass2') ? [['f-pass2', g('f-pass') === g('f-pass2') ? '' : '上のパスワードと違います']] : []; } };

  /* B52 レビューを書く */
  P['review-write'] = { title: 'レビューを書く', guard: 'login', render() {
    const id = q().get('id') || 'p01', p = DATA.product(id), own = p && Store.library().find(x => x.id === id && x.order.status === 'paid'), r = (Store.bm().rev || {})[id];
    const back = `<p><a class="c-back" href="${url('library')}">‹ 購入した商品</a></p>`; tbd('レビューを載せる前に運営が確認するか'); tbd('販売者がレビューに返事をできるようにするか');
    if (!own) return mypage('library', `${back}<h1>レビューを書く</h1>${empty('この商品のレビューは書けません', '<p>レビューは、購入してお支払いが済んだ人だけが書けます。</p>', btn({ label: '購入した商品へ', href: url('library') }))}`);
    if (q().get('done') === '1' && r) return mypage('library', `${back}<h1>レビューを受け付けました</h1>${alert('ok', 'ありがとうございます', '内容を確認してから、商品ページに載せます。')}<section class="c-box"><h2>${esc(r.t)}</h2><p>${'★'.repeat(r.r)}${'☆'.repeat(5 - r.r)}<span class="u-sr">評価${r.r}</span></p><p>${esc(r.b).replace(/\n/g, '<br>')}</p></section><div class="c-btns">${btn({ label: '購入した商品へ', href: url('library') })}${btn({ label: '内容を直す', href: url('review-write', { id }), variant: 'sub' })}</div>`);
    return mypage('library', `${back}${title(r ? 'レビューを直す' : 'レビューを書く', '買った人の感想は、これから選ぶ人の参考になります')}<section class="c-box p-sub"><span class="p-own__pic">${cover(p)}</span><div><h2>${esc(p.name)}</h2><small>${DATA.sellers[p.seller].name}</small></div></section>
      <form class="c-box" data-submit="review" data-id="${id}" novalidate>${field({ name: 'rate', label: '評価', required: 1, type: 'select', value: r ? String(r.r) : '', options: [['', '選んでください'], ['5', '★★★★★　とても良い'], ['4', '★★★★☆　良い'], ['3', '★★★☆☆　ふつう'], ['2', '★★☆☆☆　いまひとつ'], ['1', '★☆☆☆☆　良くない']] })}${field({ name: 'rt', label: '題名', required: 1, max: 40, value: r ? r.t : '', ph: '例：とても実践的でした', hint: '40文字まで', sample: 'とても実践的でした' })}${field({ name: 'rb', label: '感想', required: 1, type: 'textarea', value: r ? r.b : '', ph: 'よかったところ、気になったところをお書きください', sample: '例が多く、すぐに試せました。' })}${field({ name: 'who', label: '年代・お仕事', optional: 1, type: 'select', value: r ? r.w : '', options: [['', '表示しない'], ['20代・会社員', '20代・会社員'], ['30代・会社員', '30代・会社員'], ['40代・会社員', '40代・会社員'], ['50代・自営業', '50代・自営業'], ['その他', 'その他']], hint: 'お名前は表示されません。選んだ内容だけが出ます' })}${btn({ label: r ? '直した内容を送る' : 'レビューを送る', submit: true, block: true, testid: 'review-do' })}</form>
      <ul class="c-dots u-note"><li>商品の内容についての質問は、${link('販売者に聞く', url('contact', { to: 'seller', id }))}から送ってください</li><li>個人の連絡先や、ほかの人を傷つける内容は載せられません</li></ul>`);
  } };

  /* B53・B54 メッセージ */
  P.messages = { title: 'メッセージ', guard: 'login', render() {
    const l = BUY.messages(); tbd('購入者が、販売者の返事をマイページで読めるようにするか');
    return mypage('messages', `${title('メッセージ', '販売者への質問と、その返事をまとめて見られます')}${l.length ? table([['状態'], ['販売者'], ['件名'], ['商品'], ['日付'], ['']], l.map(m => [m.open ? status('新着', 'on') : m.back ? status('既読', 'off') : status('返事待ち'), esc(m.seller), `<b>${esc(m.t)}</b>`, m.p ? esc(DATA.product(m.p).name) : '—', m.day, link('読む', url('message', { id: m.id }), { testid: 'msg-' + m.id })]), 'メッセージ') : empty('まだメッセージはありません', '<p>商品ページや購入した商品の「販売者に聞く」から質問できます</p>', btn({ label: '購入した商品へ', href: url('library') }))}
      <p class="u-note">お支払い・返金・ログインの問い合わせは、${link('Shelfyのお問い合わせ', url('contact'))}へ。お返事はメールで届きます</p>`);
  } };
  P.message = { title: 'メッセージを読む', guard: 'login', render() {
    const m = BUY.find(q().get('id') || 'y1'), back = `<p><a class="c-back" href="${url('messages')}">‹ メッセージ</a></p>`; if (!m) return mypage('messages', `${back}<h1>メッセージ</h1>${empty('このメッセージは見つかりませんでした', '', btn({ label: 'メッセージの一覧へ', href: url('messages') }))}`);
    if (m.open) Store.bm({ read: Object.assign({}, Store.bm().read, { [m.id]: m.got }) });   // 開いたら既読にする
    return mypage('messages', `${back}<h1>${esc(m.t)}</h1><section class="c-box">${dl([['相手', link(m.seller, url('seller', { id: m.s })) + '（販売者）'], ['商品', m.p ? link(DATA.product(m.p).name, url('product', { id: m.p, from: UI.here() })) : '—']])}</section>${talk(m.l, 'you', [BUY.NAME + '（あなた）', esc(m.seller)])}
      <form class="c-box" data-submit="b-reply" data-id="${esc(m.id)}" novalidate><h2>返事を書く</h2>${field({ name: 'body', label: '返事', required: 1, type: 'textarea', ph: '返事を書いてください', sample: 'ありがとうございます。よくわかりました。' })}${attach()}${btn({ label: '返事を送る', submit: true, testid: 'reply' })}<p class="u-note">返事は、この販売者だけに届きます。あなたのメールアドレスは相手の画面に表示されません</p></form>`);
  } };

  /* B55 通知。使っている役割の枠で開く */
  P.notices = { title: '通知', guard: 'login', render() {
    const role = ['seller', 'aff'].includes(P.notices.shell) ? P.notices.shell : '', l = NOTICE.list(role), n = l.filter(x => !x.read).length;
    tbd('通知に出す出来事と、残しておく期間'); const set = { '': ['mail-settings'], seller: ['s-mails'], aff: ['a-profile', {}, 'mails'] }[role];
    const row = x => `<li${x.read ? '' : ' class="is-new"'}><a href="${esc(x.href)}" data-action="notice-open" data-id="${esc(x.id)}">${status(x.kind, x.read ? 'off' : 'on')}<span><b>${x.t}</b>${x.b ? `<small>${x.b}</small>` : ''}</span><em>${x.date ? x.date.slice(5) + '　' : ''}${x.a} ›</em></a></li>`;
    const body = `<div class="s-top"><div><h1>通知</h1><p>${n ? `まだ読んでいない通知が${n}件あります` : '新しい通知はありません'}</p></div>${n ? `<div class="c-btns">${btn({ label: 'すべて既読にする', action: 'notice-read', variant: 'sub', size: 's', testid: 'notice-read' })}</div>` : ''}</div>${l.length ? `<ul class="p-notices">${l.map(row).join('')}</ul>` : empty('まだ通知はありません')}<p class="u-note">${link('お知らせの一覧', url('news'))}　${link('メールの受け取りを変える', url(...set))}</p>`;
    return role ? body : mypage('', body);
  } };
})();
