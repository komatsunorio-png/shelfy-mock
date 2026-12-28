/* ===== チェックフロー =====
   画面一覧（index.html）の上に出す、人が試して確かめるための一覧。
   [ID, 流れの名前, はじめる画面, [確かめること, …]]
   チェックは localStorage の shelfy-mock-check に「ID|確かめること」で残す。
   文を直した項目はチェックが外れる（内容が変わったので、もう一度見てもらうため）。
   画面の「はじめの状態に戻す」では消えない。 */
window.CHECKS = [
  ['購入者', [
    ['b1', 'はじめての人が1つ買う', 'top.html?as=guest&seed=zero', ['トップから商品を選び、商品ページの内容がわかる', '「購入する」から会員登録に進み、確認メールのあとお支払いに戻れる', '支払い方法を選び、カードを入力できる', '確認画面で、商品・金額・支払い方法を確かめて注文できる', '購入完了の画面から、商品をすぐ受け取れる']],
    ['b2', '会員登録せずに買う（ゲスト購入）', 'product.html?as=guest&seed=zero&id=p01', ['「購入する」のあと、「ゲストとして進む」を選べる', 'お名前とメールアドレスを入れて、確認画面まで進める', '注文したあと、「メールのリンク」から商品と領収書を受け取れる', 'あとから会員登録すると、注文がマイページに引き継がれる', '「受け取りリンクの送り直し」で、もう一度リンクを受け取れる']],
    ['b3', '会員がまとめて買う', 'top.html?as=member&seed=zero', ['一覧で、カテゴリ・形式・価格から絞り込める', '商品ページから一覧へ戻ると、絞り込みと位置が残っている', 'カートに2つ入れて、合計を確かめられる', 'カートの商品を消したり、おすすめ教材を足したりできる', '注文すると、カートが空になり、購入履歴に出る']],
    ['b4', '確認画面で注文を直す', 'confirm.html?as=member&seed=checkout', ['商品を削除すると、合計が変わる', 'おすすめ教材を注文に追加できる', 'お支払い方法を、その場で変えられる', '新しいカードを登録して使える', '別のアカウントでログインし直しても、選んだ商品が残る']],
    ['b5', '月額の商品を申し込んで解約する', 'product.html?as=member&seed=zero&id=p07', ['商品ページで、毎月かかる金額と解約のしかたがわかる', '申し込みから購入完了まで進める', 'マイページの「継続課金（月額）」に出る', '「解約する」を押すと確認の窓が出て、解約を受け付ける']],
    ['b6', '分割払いの商品を買う', 'product.html?as=member&seed=zero&id=p32', ['回数・毎月の金額・合計がわかる', 'お支払いと確認画面で、今日払う額がわかる', '購入後、「継続課金（月額）」で何回目まで払ったかがわかる']],
    ['b7', '入金待ちの注文を確かめる', 'mypage.html?as=member&seed=wait', ['マイページTOPで、入金待ちがあることに気づける', '振込先・金額・期限を確かめられる', '購入した商品と購入履歴からも、同じ内容を開ける']],
    ['b8', '買った商品を受け取る', 'library.html?as=member&seed=done', ['動画は、画面の中で見られる', 'PDFはダウンロードで受け取り、受取期限がわかる', '領収書の宛名を変えて発行できる', 'レビューを書ける']],
    ['b9', 'マイページと登録情報', 'mypage.html?as=member&seed=done', ['お知らせ・利用の状況・最近の商品が見やすい', '左のメニューから、行きたい画面に迷わず行ける', '登録情報・パスワード・カードを変えられる', 'メールの受け取り設定を変えられる', '退会の手続きの場所と条件がわかる']],
    ['b10', '困ったときに相談する', 'support.html?as=guest', ['よくある質問を、言葉で探せる', 'Shelfyへの問い合わせを送れる', '商品ページから「販売者に聞く」を送れる', '返金の条件と、相談のしかたがわかる']]
  ]],
  ['販売者', [
    ['s1', 'はじめて商品を売り出す', 'start-seller.html?as=new&seed=zero', ['利用条件を読んで、販売をはじめられる', 'ホームで、売り出すまでに残っていることがわかる', '販売者情報・特商法の表記を登録できる', '生年月日・本人確認の書類・振込口座を出せる', '商品登録の5つの手順を、迷わず進められる', 'プレビューで、購入者にどう見えるか確かめられる', '審査に出すと、「審査の状況」に並ぶ']],
    ['s2', '18歳未満の人が保護者の同意書を出す', 's-identity.html?as=newseller', ['生年月日を18歳未満で入れて書類を出すと、同意書の画面へ進む', '印刷する書式・保護者の情報・出す書類がわかる', '出したあと、確認待ちであることと、できないことがわかる']],
    ['s3', '販売者のふだんの仕事', 's-home.html?as=member&seed=shop', ['ホームの「やること」から、すぐ作業に入れる', '修正のお願いを見て、商品を直して再申請できる', '注文を探して、詳細を確かめられる', 'ダウンロードの商品で、受取期限を延ばせる', 'メッセージに返事を書ける']],
    ['s4', '商品の販売を止める・再開する', 's-products.html?as=member&seed=shop&kind=on', ['「停止する」を押すと、何が起きるかがわかる', '止めると、購入者の商品ページで買えなくなる', '再開すると、また買える']],
    ['s5', '売上とお支払いを確かめる', 's-sales.html?as=member&seed=shop', ['今月の売上と、引かれる手数料・報酬がわかる', '次に、いつ・いくら支払われるかがわかる', '月ごとの明細を開ける']],
    ['s6', 'アフィリエイターに報酬を設定する', 's-affiliates.html?as=member&seed=shop', ['アフィリエイターごとの成果がわかる', '1人だけの特別報酬を設定できる', '自動報酬UPを設定できる', 'アフィリエイターにメッセージを送れる']],
    ['s7', '集客に使う機能', 's-offers.html?as=member&seed=shop', ['無料オファーを作り、デポジットに入金できる', '購入者への特典とお知らせを出せる', '広告を申し込める']]
  ]],
  ['アフィリエイター', [
    ['a1', 'はじめて商品を紹介する', 'start-affiliate.html?as=new&seed=zero', ['利用条件を読んで、アフィリエイトをはじめられる', 'ホームで、次にすることがわかる', '紹介する商品を探して、紹介リンクを作れる', '振込先を登録できる', '本人確認の書類を出せる']],
    ['a2', '紹介する商品を探す', 'a-find.html?as=member&seed=aff', ['報酬・価格・形式などを組み合わせて絞り込める', '報酬の高い順などに並び替えられる', '商品ごとの報酬と実績を比べられる', '「購入した人だけ」の商品だとわかる']],
    ['a3', 'アフィリエイターのふだんの仕事', 'a-home.html?as=member&seed=aff', ['ホームで、今月の成果とやることがわかる', '成果を、期間と商品で絞り込める', 'クリックと成約の推移がグラフでわかる', '次のお支払い額と、源泉徴収などの内訳がわかる']],
    ['a4', '特典付きリンクを作る', 'a-gift.html?as=member&seed=aff&id=p05', ['ファイルかテキストの特典を登録できる', '通常のリンクとは別に、特典付きリンクが出る', 'リンクをコピーできる']],
    ['a5', '販売者とのメッセージと登録情報', 'a-messages.html?as=member&seed=aff', ['まだ読んでいないメッセージが見分けられる', '販売者に返事を書ける', '送信履歴を見られる', '登録情報は、「編集する」を押したときだけ変えられる']]
  ]],
  ['全体', [
    ['c1', '買った人と販売者がやりとりする', 'contact.html?as=member&seed=shop&to=seller&id=p01', ['販売者に聞いた内容が、マイページの「メッセージ」に残る', '販売者の画面に切り替えると、同じ質問が届いている', '販売者が返事をすると、購入者が通知で気づける']],
    ['c2', '3つの使い方を切り替える', 'mypage.html?as=member&seed=shop', ['名前のメニューから、購入者・販売者・アフィリエイターを切り替えられる', 'いまどの画面を使っているかがわかる', '通知の件数と一覧が、使い方ごとに出る']],
    ['c3', 'うまくいかないとき', 'login.html?as=guest', ['入力をまちがえたとき、どこを直せばよいかがわかる', 'ログインに失敗したとき、次にすることがわかる（黒い帯の「わざと失敗させる」）', '通信に失敗しても、入力した内容が残り、やり直せる', 'カードが使えないとき、別の支払い方法を選べる']],
    ['c4', 'スマホで見る', 'top.html?as=guest&seed=zero', ['左から出るメニューで、行きたい画面へ行ける', '商品を絞り込める', '商品ページから購入完了まで進める', '販売者・アフィリエイターの画面も、文字や表がはみ出さない']]
  ]]
];

/* 一覧の表示と、チェックの保存 */
window.CheckList = (function () {
  const KEY = 'shelfy-mock-check', all = CHECKS.flatMap(g => g[1]);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let on = new Set(), saved = true, box;
  function load() { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); on = new Set(Array.isArray(v) ? v : []); } catch (e) { on = new Set(); } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify([...on])); saved = true; } catch (e) { saved = false; } }
  const html = () => `<section class="k-check" id="checks"><h2>チェックフロー</h2>
    <p>上から順に試して、確かめたらチェックを付けてください。流れの名前を押すと、はじめの画面が別のタブで開きます。</p>
    <p>チェックは<b>このパソコンの、いま使っているブラウザの中だけ</b>に残ります。ほかの人には見えず、別のブラウザやパソコンには引き継がれません。</p>
    <p class="k-check__warn" role="alert" hidden>このブラウザの設定では、チェックを保存できません。画面を閉じると消えます。</p>
    <div class="k-check__bar"><p role="status"></p><progress max="1" value="0" aria-label="チェックした割合"></progress><label><input type="checkbox" data-left>残りだけ表示する</label><button type="button" data-clear>チェックをすべて外す</button></div>
    ${CHECKS.map(([g, l]) => `<div class="k-check__g"><h3>${g}</h3><ul class="k-check__l">${l.map(([id, t, u, s]) => `<li data-flow="${id}"><div class="k-check__h"><input type="checkbox" data-all="${id}" aria-label="「${esc(t)}」をすべてチェックする"><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a><span data-n></span></div><ul>${s.map(x => `<li><label><input type="checkbox" value="${esc(id + '|' + x)}"><span>${esc(x)}</span></label></li>`).join('')}</ul></li>`).join('')}</ul></div>`).join('')}
    <p class="k-check__done" hidden>残っている項目はありません。</p></section>`;
  function paint() {
    let n = 0, sum = 0; const left = box.querySelector('[data-left]').checked;
    all.forEach(([id, , , s]) => {
      const li = box.querySelector(`[data-flow="${id}"]`), items = [...li.querySelectorAll('input[value]')]; let k = 0;
      items.forEach(i => { i.checked = on.has(i.value); if (i.checked) k++; i.closest('li').hidden = left && i.checked; });
      const a = li.querySelector('[data-all]'); a.checked = k === s.length; a.indeterminate = k > 0 && k < s.length;
      li.querySelector('[data-n]').textContent = k === s.length ? '済み' : `${k}／${s.length}`; li.classList.toggle('is-done', k === s.length); li.hidden = left && k === s.length; n += k; sum += s.length;
    });
    box.querySelectorAll('.k-check__g').forEach(g => { g.hidden = ![...g.querySelectorAll('[data-flow]')].some(x => !x.hidden); });
    box.querySelector('[role=status]').textContent = `チェック済み ${n}／${sum}項目（流れ ${box.querySelectorAll('.is-done').length}／${all.length}）`;
    const p = box.querySelector('progress'); p.max = sum; p.value = n;
    box.querySelector('[data-clear]').disabled = !n; box.querySelector('.k-check__done').hidden = !(left && n === sum); box.querySelector('.k-check__warn').hidden = saved;
  }
  const change = f => { if (saved) load(); f(); save(); paint(); };
  function start(el) {
    box = el; load(); paint();
    box.addEventListener('change', e => {
      const i = e.target, put = (v, y) => (y ? on.add(v) : on.delete(v));
      if ('left' in i.dataset) paint();
      else if (i.dataset.all) change(() => i.closest('[data-flow]').querySelectorAll('input[value]').forEach(x => put(x.value, i.checked)));
      else change(() => put(i.value, i.checked));
      if (!i.getClientRects().length) box.querySelector('[data-left]').focus();   // 付けた項目が隠れたとき
    });
    box.querySelector('[data-clear]').addEventListener('click', () => { if (confirm('チェックをすべて外しますか？元には戻せません。')) { change(() => on.clear()); box.querySelector('[data-left]').focus(); } });
    addEventListener('storage', e => { if (e.key === KEY || e.key === null) { load(); paint(); } });   // 別のタブで付けたチェックもそろえる
  }
  return { html, start };
})();
