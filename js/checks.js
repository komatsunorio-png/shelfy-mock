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
    ['b10', '困ったときに相談する', 'support.html?as=guest', ['よくある質問を、言葉で探せる', 'Shelfyへの問い合わせを送れる', '商品ページから「販売者に聞く」を送れる', '返金の条件と、相談のしかたがわかる']],
    ['b11', 'パスワードを忘れたとき', 'login.html?as=guest&seed=zero', ['ログインの画面から、再設定のリンクを送れる', 'メールのリンクから、新しいパスワードを決められる', '変えたあと、ログインに戻れる']],
    ['b12', 'いろいろな入口から商品を探す', 'top.html?as=member&seed=zero', ['ランキング・新着・特集から商品を選べる', 'レビューを、評価の高い順や★4以上で見られる', '販売者のページで、商品・レビュー・販売者の情報がわかる', '商品のお気に入りと、販売者のフォローを付けたり外したりできる']],
    ['b13', 'いろいろな形式の商品を受け取る', 'library.html?as=member', ['音声は、画面の中の再生とダウンロードを選べる', '会員用ページの商品は、目次から見たいところを開ける', '毎月届く商品は、月ごとに受け取れる', '受取期限が過ぎた商品で、販売者に延長を相談できる（画面一覧のB17「期限切れ」）', '販売者からの特典とお知らせを読める']],
    ['b14', '毎月のお支払いができなかったとき', 'card-update.html?as=member&state=failed', ['お支払いができなかったことと、いつまでに直せばよいかがわかる', 'どの商品のお支払いかがわかる', '別のカードか新しいカードに変えられる']],
    ['b15', '無料オファーに登録して、メルマガを止める', 'offer.html?as=guest&seed=zero', ['何がもらえるかと、登録した情報が誰に渡るかがわかる', '会員登録をしなくても受け取れる', '「メルマガの配信を止める」（画面一覧のB33）で、その販売者だけか、すべてかを選んで止められる']],
    ['b16', '販売者の連絡先の開示を請求する', 'product.html?as=guest&seed=zero&id=p01', ['商品ページの「特定商取引法に基づく表記」から、請求の画面へ進める', '請求すると、受付番号と期限がわかる', 'メールのリンクから、開示された情報を見られる']],
    ['b17', '案内と規約を読む', 'guide.html?as=guest', ['「はじめての方へ」で、買い方と受け取り方がわかる', '「販売したい方へ」「アフィリエイターの方へ」で、費用と始め方がわかる', '規約・個人情報の取り扱い・運営会社を、ページの下から開ける', 'お知らせを種類で絞り込み、内容を読める', 'ページが見つからないとき、トップや商品探しに戻れる']],
    ['b18', '数量限定・期間限定の商品を買う', 'product.html?as=member&seed=zero&id=p29', ['残りの数と「残りわずか」が、商品ページと一覧でわかる', '売り切れた商品は買えず、「再販売のお知らせを受け取る」を選べる（product.html?id=p30）', '販売終了日や値上げの日が、買う前にわかる（product.html?id=p12 と p18）', 'カートに売り切れた商品が入っていると、削除するまで手続きに進めない（cart.html?seed=cartout）']],
    ['b19', '毎月のお支払いの失敗に気づいて直す', 'mypage.html?as=member&seed=failed', ['マイページTOPを開くと、お支払いの失敗と、いつまでに直すかがわかる', '「継続課金（月額）」にも失敗の表示が出て、カードの変更へ進める', 'カードを変えると、未払いの分を払って元の状態に戻る', '失敗が続いて止まったときの表示と、再開のしかたがわかる（subscriptions.html?as=member&seed=paused）']]
  ]],
  ['販売者', [
    ['s1', 'はじめて商品を売り出す', 'start-seller.html?as=new&seed=zero', ['利用条件を読んで、販売をはじめられる', 'ホームで、売り出すまでに残っていることがわかる', '販売者情報・特商法の表記を登録できる', '生年月日・本人確認の書類・振込口座を出せる', '商品登録の5つの手順を、迷わず進められる', 'プレビューで、購入者にどう見えるか確かめられる', '審査に出すと、「審査の状況」に並ぶ']],
    ['s2', '18歳未満の人が保護者の同意書を出す', 's-identity.html?as=newseller', ['生年月日を18歳未満で入れて書類を出すと、同意書の画面へ進む', '印刷する書式・保護者の情報・出す書類がわかる', '出したあと、確認待ちであることと、できないことがわかる']],
    ['s3', '販売者のふだんの仕事', 's-home.html?as=member&seed=shop', ['ホームの「やること」から、すぐ作業に入れる', '修正のお願いを見て、商品を直して再申請できる', '注文を探して、詳細を確かめられる', 'ダウンロードの商品で、受取期限を延ばせる', 'メッセージに返事を書ける']],
    ['s4', '商品の販売を止める・再開する', 's-products.html?as=member&seed=shop&kind=on', ['「停止する」を押すと、何が起きるかがわかる', '止めると、購入者の商品ページで買えなくなる', '再開すると、また買える']],
    ['s5', '売上とお支払いを確かめる', 's-sales.html?as=member&seed=shop', ['今月の売上と、引かれる手数料・報酬がわかる', '次に、いつ・いくら支払われるかがわかる', '月ごとの明細を開ける']],
    ['s6', 'アフィリエイターに報酬を設定する', 's-affiliates.html?as=member&seed=shop', ['アフィリエイターごとの成果がわかる', '1人だけの特別報酬を設定できる', '自動報酬UPを設定できる', 'アフィリエイターにメッセージを送れる']],
    ['s7', '集客に使う機能', 's-offers.html?as=member&seed=shop', ['無料オファーを作り、デポジットに入金できる', '購入者への特典とお知らせを出せる', '広告を申し込める']],
    ['s8', '入金待ちの注文と返金', 's-unpaid.html?as=member&seed=shop', ['入金待ちの注文と、取り消しになる期限がわかる', '「振り込んだ」と連絡があったとき、Shelfyに確認を依頼できる', '注文の詳細から、返金を申し出られる', '注文と売上をCSVで書き出せる']],
    ['s9', '価格と売り方を細かく決める', 's-edit-price.html?as=member&seed=shop&id=m4', ['1回払い・継続課金（月額）・分割払いで、入力することが切り替わる', '月額で、初月の価格・無料期間・最低の期間・終わりの回数を決められる', '手数料と報酬を引いた、受け取りの見込みがわかる', '途中で下書き保存をして、あとから続きを書ける']],
    ['s10', '公開中の商品に修正のお願いが来た', 's-fix.html?as=member&seed=shop', ['直すところ・理由・直し方の例がわかる', '期限と、期限を過ぎたときにどうなるかがわかる', '直して、もう一度審査に出せる', '運営に質問できる']],
    ['s11', '開示の請求に答える', 's-profile.html?as=member&seed=shop', ['届いた請求の商品・理由・期限がわかる', '開示する前に、相手に見える内容を確かめられる', '開示したあと、状態が変わる']],
    ['s12', '販売者の登録と設定を変える', 's-identity.html?as=member&seed=shop', ['振込口座とインボイス登録番号を変えられる', '名義を別の人・法人へ変える手続きを申し込める', '受け取るメールを選べる。止められないメールもわかる', '特商法の表記を変えたあと、確認が終わるまで何が表示されるかがわかる']],
    ['s13', '紹介の条件・素材・デポジットを管理する', 's-affiliates.html?as=member&seed=shop', ['商品ごとに、紹介できる人を選べる', '紹介素材（バナー）を足したり消したりできる', '「無料オファー・デポジット」で、残高と入出金の履歴がわかる', 'デポジットの払い戻しを申請し、確認待ちの間は取り下げられる']],
    ['s14', '販売する数と期間を決める', 's-products.html?as=member&seed=shop', ['「数と期間」から、販売する数と終了日をすぐに変えられる', '売り切れた商品に気づき、数を増やして販売を再開できる', '商品の登録で、数量限定・販売終了日・値上げの日を決められる', '決めた数と期間が、確認の画面とプレビューに出る']],
    ['s15', '法人として本人確認の書類を出す', 's-identity.html?as=newseller', ['「個人・個人事業主」と「法人」を選べる', '法人を選ぶと、登記事項証明書と代表者の書類が必要だとわかる', '足りない書類があると、どれかがわかる']],
    ['s16', '無料オファーの登録者を確かめて、報酬を確定する', 's-offers.html?as=member&seed=shop', ['募集の期間と、報酬の確定のしかたを決めて作れる', '登録した人の一覧で、紹介した人と報酬の状態がわかる', '選んだ登録の報酬を確定すると、デポジットの残高が減る', '対象外にした登録がわかる', '募集が終わったオファーは、登録の画面で受け付けを止めている（offer.html?id=o3）']]
  ]],
  ['アフィリエイター', [
    ['a1', 'はじめて商品を紹介する', 'start-affiliate.html?as=new&seed=zero', ['利用条件を読んで、アフィリエイトをはじめられる', 'ホームで、次にすることがわかる', '紹介する商品を探して、紹介リンクを作れる', '振込先を登録できる', '本人確認の書類を出せる']],
    ['a2', '紹介する商品を探す', 'a-find.html?as=member&seed=aff', ['報酬・価格・形式などを組み合わせて絞り込める', '報酬の高い順などに並び替えられる', '商品ごとの報酬と実績を比べられる', '「購入した人だけ」の商品だとわかる']],
    ['a3', 'アフィリエイターのふだんの仕事', 'a-home.html?as=member&seed=aff', ['ホームで、今月の成果とやることがわかる', '成果を、期間と商品で絞り込める', 'クリックと成約の推移がグラフでわかる', '次のお支払い額と、源泉徴収などの内訳がわかる']],
    ['a4', '特典付きリンクを作る', 'a-gift.html?as=member&seed=aff&id=p05', ['ファイルかテキストの特典を登録できる', '通常のリンクとは別に、特典付きリンクが出る', 'リンクをコピーできる']],
    ['a5', '販売者とのメッセージと登録情報', 'a-messages.html?as=member&seed=aff', ['まだ読んでいないメッセージが見分けられる', '販売者に返事を書ける', '送信履歴を見られる', '登録情報は、「編集する」を押したときだけ変えられる']],
    ['a6', '無料オファーと紹介素材を使う', 'a-offers.html?as=member&seed=aff', ['1登録あたりの報酬と、いままでの登録数がわかる', '無料オファーの紹介リンクを作って、コピーできる', '紹介リンクの画面で、バナーをダウンロードし、HTMLタグをコピーできる', 'SNSやサイトへの共有のしかたがわかる']],
    ['a7', 'アフィリエイターを招待する', 'a-invite.html?as=member&seed=aff', ['自分の招待リンクをコピーできる', '招待した人と、2ティア報酬がわかる', '招待した人について、見えるものと見えないものがわかる']],
    ['a8', 'お支払いの明細と手続き', 'a-payments.html?as=member&seed=aff', ['月ごとの明細を開き、引かれた税金と手数料がわかる', '5,000円未満の月は、繰り越しになることがわかる', '明細（CSV）と支払調書（PDF）をダウンロードできる', '名義を別の人・法人へ変える手続きを申し込める', '受け取るメールを変えられる']],
    ['a9', '18歳未満の人がアフィリエイトを始める', 'a-identity.html?as=newaff', ['生年月日を18歳未満で入れて書類を出すと、同意書の画面へ進む', '確認を待つ間に、できることとできないことがわかる', '出し直しになったとき、理由がわかる（画面一覧のA17「出し直し」）']],
    ['a10', '法人として本人確認の書類を出す（アフィリエイター）', 'a-identity.html?as=newaff', ['法人を選ぶと、必要な書類が変わる', '出したあと、確認待ちであることがわかる']]
  ]],
  ['全体', [
    ['c1', '買った人と販売者がやりとりする', 'contact.html?as=member&seed=shop&to=seller&id=p01', ['販売者に聞いた内容が、マイページの「メッセージ」に残る', '販売者の画面に切り替えると、同じ質問が届いている', '販売者が返事をすると、購入者が通知で気づける']],
    ['c2', '3つの使い方を切り替える', 'mypage.html?as=member&seed=shop', ['名前のメニューから、購入者・販売者・アフィリエイターを切り替えられる', 'いまどの画面を使っているかがわかる', '通知の件数と一覧が、使い方ごとに出る']],
    ['c3', 'うまくいかないとき', 'login.html?as=guest', ['ログインに失敗したとき、次にすることがわかる（黒い帯の「わざと失敗させる」）', '通信に失敗しても、入力した内容が残り、やり直せる', 'カードが使えないとき、別の支払い方法を選べる']],
    ['c4', 'スマホで見る', 'top.html?as=guest&seed=zero', ['左から出るメニューで、行きたい画面へ行ける', '商品を絞り込める', '商品ページから購入完了まで進める', '販売者・アフィリエイターの画面も、文字や表がはみ出さない']],
    ['c5', 'どの使い方からもShelfyに相談する', 'contact.html?as=member&seed=shop&by=seller', ['販売者の画面から開くと、審査や売上についての相談を選べる', 'アフィリエイターの画面から開くと、報酬や紹介のルールについての相談を選べる', '送ったあと、返事がいつ・どこに届くかがわかる', '運営からのお知らせを、使い方ごとに見られる']],
    ['c6', '入力をまちがえたとき、どこを直せばよいかがわかる（画面ごと）', 'login.html?as=guest&seed=zero', ['ログイン：直すところがわかる', '新規会員登録：直すところがわかる', 'お支払い（ゲストのお客様情報）：直すところがわかる', 'お問い合わせ：直すところがわかる', 'レビューを書く：直すところがわかる', '商品登録：足りない項目がわかる', '販売者情報・特商法の表記：直すところがわかる', '本人確認と振込口座（販売者）：直すところがわかる', '本人確認の書類（アフィリエイター）：直すところがわかる', '特典を登録する（アフィリエイター）：直すところがわかる']]
  ]]
];

/* 項目ごとの「見る画面」と「確かめ方」。上の項目と同じ順に並べる（項目の文は変えないので、付けたチェックは残る）。
   '画面.html?…' だけ、または ['画面.html?…', '確かめ方']。as= や seed= のない画面は、前の操作の続きから見る。 */
window.CHECK_AT = {
  b1: [['top.html?as=guest&seed=zero', '商品を押して、商品ページを開きます'], ['product.html?as=guest&seed=zero&id=p01', '「購入する」→ 新規会員登録 → 確認のメール → お支払いの順に進みます'], 'payment.html?as=new&seed=checkout', 'confirm.html?as=member&seed=checkout', 'complete.html?as=member&seed=done'],
  b2: [['product.html?as=guest&seed=zero&id=p01', 'ログインしていないときだけ、購入ボタンの下に「会員登録なしでも買えます」と出ます。1回払いの有料商品は、すべてゲストで買えます（月額と分割払いは買えません）'], 'payment.html?as=guest&seed=gcheckout', ['complete.html?as=guest&seed=gdone', '「メールのリンク」にあたるボタンを押します'], ['guest-order.html?as=guest&seed=gdone', '下のほうの会員登録の案内から進みます'], 'guest-link.html?as=guest&seed=zero'],
  b3: ['list.html?as=member&seed=zero&cat=biz', 'list.html?as=member&seed=zero&cat=biz&fmt=pdf', 'cart.html?as=member&seed=cart', 'cart.html?as=member&seed=cart', ['cart.html?as=member&seed=cart', '注文したあと、マイページの「購入履歴・領収書」を開きます']],
  b4: ['confirm.html?as=member&seed=checkout', 'confirm.html?as=member&seed=checkout', 'confirm.html?as=member&seed=checkout', ['confirm.html?as=member&seed=checkout', '「お支払い方法」の「変更する」から進みます'], 'confirm.html?as=member&seed=checkout'],
  b5: ['product.html?as=member&seed=zero&id=p07', 'payment.html?as=member&seed=sub', 'subscriptions.html?as=member&seed=active', 'subscriptions.html?as=member&seed=active'],
  b6: [['product.html?as=member&seed=zero&id=p32', '商品の一覧では「分割払い（回数）」と出ます。一覧の絞り込み「お支払いの回数」で、分割払いだけを出せます（list.html?pay=split）'], 'confirm.html?as=member&seed=split', 'subscriptions.html?as=member&seed=paying'],
  b7: ['mypage.html?as=member&seed=wait', 'pay-info.html?as=member&seed=wait', 'library.html?as=member&seed=wait'],
  b8: ['receive.html?as=member&seed=done&id=p01', 'receive.html?as=member&seed=done&id=p02', 'orders.html?as=member&seed=done', 'review-write.html?as=member&seed=done&id=p01'],
  b9: ['mypage.html?as=member&seed=done', 'mypage.html?as=member&seed=done', 'account.html?as=member', 'mail-settings.html?as=member', ['account.html?as=member', '場所は、この画面のいちばん下の「退会する」です。押した先の画面に、退会の前に済ませること（月額の解約、分割払いの残りなど）が出ます。残っている間は、退会のボタンを押せません']],
  b10: ['support.html?as=guest', 'contact.html?as=guest', 'contact.html?as=guest&to=seller&id=p01', ['refund.html', '条件は「返金の条件」の表（形式ごとの日数など）で確かめます。相談のしかたは、同じ画面の申し込みの流れと「返金を申し込む」です']],
  b11: ['login.html?as=guest&seed=zero', 'password-new.html', 'password-new.html'],
  b12: ['top.html?as=member&seed=zero', 'reviews.html', 'seller.html?id=s01', 'favorites.html?as=member'],
  b13: ['receive.html?as=member&id=p06', 'receive.html?as=member&id=p03', 'receive.html?as=member&id=p07', ['receive.html?as=member&seed=done&id=p02&state=expired', '「販売者に延長を相談する」を押します'], 'benefits.html?as=member'],
  b14: ['card-update.html?as=member&state=failed', 'card-update.html?as=member&state=failed', 'card-update.html?as=member&state=failed'],
  b15: ['offer.html?as=guest&seed=zero', 'offer.html?as=guest&seed=zero', 'unsubscribe.html'],
  b16: ['product.html?as=guest&seed=zero&id=p01', 'disclosure.html?id=p01', 'disclosure-info.html'],
  b17: ['guide.html?as=guest', ['about-selling.html?as=new', 'アフィリエイターの方へは、ページの下の案内から開きます'], ['guide.html?as=guest', 'どの画面でも、いちばん下に並んでいます'], 'news.html', 'not-found.html'],
  b18: ['product.html?as=member&seed=zero&id=p29', 'product.html?as=member&seed=zero&id=p30', ['product.html?as=member&seed=zero&id=p12', '値上げの日は、product.html?id=p18 で見られます'], 'cart.html?as=member&seed=cartout'],
  b19: ['mypage.html?as=member&seed=failed', 'subscriptions.html?as=member&seed=failed', 'card-update.html?as=member&seed=failed&state=failed', 'subscriptions.html?as=member&seed=paused'],
  s1: ['start-seller.html?as=new&seed=zero', 's-home.html?as=newseller', 's-profile.html?as=newseller', 's-identity.html?as=newseller', 's-edit-basic.html?as=member&seed=shop', 's-preview.html?as=member&seed=shop&id=p01', ['s-edit-check.html?as=member&seed=shop&id=p27', '審査に出したあと、左のメニューの「審査の状況」を開きます']],
  s2: ['s-identity.html?as=newseller', 's-consent.html?as=newseller&seed=minor', ['s-consent.html?as=newseller&seed=minorsent', '同意書を出したあとの画面です。「確認の状況」が「確認中」になり、「確認を待っている間」に、できることと、まだできないこと（販売・報酬の受け取り）が出ます']],
  s3: ['s-home.html?as=member&seed=shop', 's-review.html?as=member&seed=shop', ['s-orders.html?as=member&seed=shop', '「くわしい条件」を開くと、商品番号・支払い方法・金額・アフィリエイター・受取期限・購入の回数でも絞り込めます'], ['s-orders.html?as=member&seed=shop', '「受取期限」の列の「延ばす」→ 注文の詳細の「受取期限を延長する（＋14日）」を押します。ダウンロードの商品だけに出ます'], 's-messages.html?as=member&seed=shop'],
  s4: ['s-products.html?as=member&seed=shop&kind=on', ['product.html?id=p01', '「売れる文章の書き方講座」を止めてから開きます。止めると、検索・一覧・ランキングにも出なくなります'], 's-products.html?kind=stop'],
  s5: ['s-sales.html?as=member&seed=shop', 's-sales.html?as=member&seed=shop', 's-payout.html?as=member&seed=shop&m=2026-11'],
  s6: ['s-affiliates.html?as=member&seed=shop', 's-special.html?as=member&seed=shop&id=a1&item=p01', 's-reward.html?as=member&seed=shop&id=p01', ['s-affiliates.html?as=member&seed=shop', '全員へは右上の「メッセージを送る」、1人へは表の「メッセージを送る」から送ります']],
  s7: ['s-offers.html?as=member&seed=shop', 's-benefits.html?as=member&seed=shop', ['s-ads.html?as=member&seed=shop', '「広告を出すまでの流れ」を読んで、「広告を申し込む」から進みます。枠と料金は仮のものです']],
  s8: ['s-unpaid.html?as=member&seed=shop', 's-unpaid.html?as=member&seed=shop', 's-order.html?as=member&seed=shop', 's-orders.html?as=member&seed=shop'],
  s9: ['s-edit-price.html?as=member&seed=shop&id=m4', 's-edit-price.html?as=member&seed=shop&id=p28', 's-edit-price.html?as=member&seed=shop&id=p01', ['s-edit-price.html?as=member&seed=shop&id=m4', '下書き保存のあと、「商品」の「下書き」から続きを開きます']],
  s10: ['s-fix.html?as=member&seed=shop', 's-fix.html?as=member&seed=shop', 's-fix.html?as=member&seed=shop', 's-fix.html?as=member&seed=shop'],
  s11: ['s-profile.html?as=member&seed=shop', 's-profile.html?as=member&seed=shop', 's-profile.html?as=member&seed=shop'],
  s12: ['s-identity.html?as=member&seed=shop', 's-transfer.html?as=member&seed=shop', 's-mails.html?as=member&seed=shop', 's-profile.html?as=member&seed=shop'],
  s13: [['s-affiliates.html?as=member&seed=shop#set', '「商品ごとの紹介の設定」で変えます。商品・紹介できる人・報酬額・報酬率で絞り込めます'], 's-affiliates.html?as=member&seed=shop', 's-offers.html?as=member&seed=shop', 's-offers.html?as=member&seed=shop'],
  s14: ['s-products.html?as=member&seed=shop', 's-home.html?as=member&seed=shop', 's-edit-price.html?as=member&seed=shop&id=p29', 's-edit-check.html?as=member&seed=shop&id=p29'],
  s15: ['s-identity.html?as=newseller', 's-identity.html?as=newseller&who=corp', ['s-identity.html?as=newseller&who=corp', '書類を選ばずに「保存して審査に出す」を押します']],
  s16: ['s-offer-edit.html?as=member&seed=shop', 's-offer-people.html?as=member&seed=shop&id=o1', 's-offer-people.html?as=member&seed=shop&id=o1&st=open', 's-offer-people.html?as=member&seed=shop&id=o1&st=ng', 'offer.html?id=o3'],
  a1: ['start-affiliate.html?as=new&seed=zero', 'a-home.html?as=newaff', 'a-find.html?as=newaff', 'a-profile.html?as=newaff', 'a-identity.html?as=newaff'],
  a2: ['a-find.html?as=member&seed=aff', 'a-find.html?as=member&seed=aff', 'a-find.html?as=member&seed=aff', ['a-find.html?as=member&seed=aff&who=buyer', '商品名の上に「購入した人だけ」の印が付きます。「くわしい条件」の「紹介できる人」で、その商品だけを出せます。まだ買っていない商品は、リンクを作るボタンの代わりに「購入すると紹介できます」と出ます']],
  a3: ['a-home.html?as=member&seed=aff', 'a-results.html?as=member&seed=aff', 'a-results.html?as=member&seed=aff', 'a-payout.html?as=member&seed=aff&m=2026-11'],
  a4: ['a-gift.html?as=member&seed=aff&id=p05', ['a-link.html?as=member&seed=aff&id=p01', '特典を登録すると、すぐに発行されます。この画面の「特典付きリンク」に出ます'], 'a-link.html?as=member&seed=aff&id=p01'],
  a5: ['a-messages.html?as=member&seed=aff', 'a-message.html?as=member&seed=aff&id=g5', 'a-messages.html?as=member&seed=aff&kind=sent', 'a-profile.html?as=member&seed=aff'],
  a6: ['a-offers.html?as=member&seed=aff', 'a-offers.html?as=member&seed=aff', 'a-link.html?as=member&seed=aff&id=p01', 'a-link.html?as=member&seed=aff&id=p01'],
  a7: ['a-invite.html?as=member&seed=aff', 'a-invite.html?as=member&seed=aff', 'a-invite.html?as=member&seed=aff'],
  a8: ['a-payout.html?as=member&seed=aff&m=2026-11', 'a-payout.html?as=member&seed=aff&m=2026-10', 'a-payments.html?as=member&seed=aff', 'a-transfer.html?as=member&seed=aff', 'a-profile.html?as=member&seed=aff&edit=mails'],
  a9: ['a-identity.html?as=newaff', 'a-consent.html?as=newaff&seed=minorsent', 'a-consent.html?as=newaff&seed=minorback'],
  a10: ['a-identity.html?as=newaff&who=corp', ['a-identity.html?as=newaff&seed=idn', '見出しが「書類を受け付けました」に変わり、いまどの段階かが出ます。ホームにも「確認しています」と出ます']],
  c1: [['contact.html?as=member&seed=shop&to=seller&id=p01', '質問を送ってから、マイページの「メッセージ」を開きます'], ['s-messages.html', '上の質問を送ったあとに開きます。モックで切り替えられる販売者は「山田コンテンツ」だけなので、ほかの販売者の商品への質問や、ログインせずに送った質問は、ここには届きません'], ['s-messages.html', '質問を開いて返事を送り、名前のメニューから購入者に切り替えて「通知」を押します']],
  c2: ['mypage.html?as=member&seed=shop', 'mypage.html?as=member&seed=shop', 'notices.html?as=member&seed=shop'],
  c3: [['login.html?as=guest&fail=login', 'メールとパスワードを入れて「ログイン」を押すと、わざと失敗します'], ['contact.html?as=member&seed=zero&fail=net', '入力して送ると、わざと「通信できませんでした」になります。入力が残っていることを見てから、「もう一度試す」を押します。ほかの画面では、上の黒い帯の「わざと失敗させる」を「通信の失敗」にします'], ['confirm.html?as=member&seed=checkout&fail=card', '注文を確定すると、わざと「カードが使えない」になり、お支払いの画面に戻ります。そこで別のカードか、ほかの支払い方法を選びます']],
  c4: [['top.html?as=guest&seed=zero', 'スマホで開くか、ブラウザの幅をせまくします'], 'list.html?cat=biz', 'product.html?as=guest&seed=zero&id=p01', 's-home.html?as=member&seed=shop'],
  c5: ['contact.html?as=member&seed=shop&by=seller', 'contact.html?as=member&seed=aff&by=aff', 'contact.html?as=member&seed=shop&by=seller', 'news.html?as=member&by=seller&kind=販売者向け'],
  c6: [['login.html?as=guest&seed=zero', '空のまま「ログイン」を押します'], ['register.html?as=guest&seed=zero', '空のまま進むボタンを押します'], ['payment.html?as=guest&seed=gcheckout', 'お名前とメールアドレスを空のまま進みます'], ['contact.html?as=guest', '空のまま送ります'], ['review-write.html?as=member&seed=done&id=p01', '空のまま送ります'], ['s-edit-check.html?as=member&seed=shop&id=m1', '足りない項目の一覧から、その入力欄へ進めます'], ['s-profile.html?as=newseller', '空のまま保存します'], ['s-identity.html?as=newseller', '書類を選ばず、空のまま出します'], ['a-identity.html?as=newaff', '書類を選ばず、空のまま出します'], ['a-gift.html?as=member&seed=aff&id=p05', '空のまま登録します']]
};

/* 一覧の表示と、チェックの保存 */
window.CheckList = (function () {
  const KEY = 'shelfy-mock-check', all = CHECKS.flatMap(g => g[1]);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // 「見る画面」の名前は、画面の一覧（screens.js）から引く
  const nameOf = u => { const f = u.split('.html')[0], l = SCREENS.flatMap(g => g[1]).filter(s => s[1] === f); return (f === 'contact' && /to=seller/.test(u) ? l[1] : l[0] || ['', '', f])[2]; };
  const at = (id, n) => { const x = (CHECK_AT[id] || [])[n]; if (!x) return ''; const [u, how] = Array.isArray(x) ? x : [x]; return `<p class="k-at">見る画面：<a href="${esc(u)}" target="_blank" rel="noopener">${esc(nameOf(u))} ↗</a></p>${how ? `<p class="k-how" id="how-${id}-${n}">${esc(how)}</p>` : ''}`; };
  let on = new Set(), saved = true, box;
  function load() { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); on = new Set(Array.isArray(v) ? v : []); } catch (e) { on = new Set(); } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify([...on])); saved = true; } catch (e) { saved = false; } }
  const html = () => `<section class="k-check" id="checks"><h2>チェックフロー</h2>
    <p>上から順に試して、確かめたらチェックを付けてください。流れの名前を押すと、はじめの画面が別のタブで開きます。</p>
    <p>項目ごとの「見る画面」を押すと、その項目を確かめられる状態で開きます。確かめ方がわかりにくい項目には、手順を添えています。</p>
    <p>チェックは<b>このパソコンの、いま使っているブラウザの中だけ</b>に残ります。ほかの人には見えず、別のブラウザやパソコンには引き継がれません。</p>
    <p class="k-check__warn" role="alert" hidden>このブラウザの設定では、チェックを保存できません。画面を閉じると消えます。</p>
    <div class="k-check__bar"><p role="status"></p><progress max="1" value="0" aria-label="チェックした割合"></progress><label><input type="checkbox" data-left>残りだけ表示する</label><button type="button" data-clear>チェックをすべて外す</button></div>
    ${CHECKS.map(([g, l]) => `<div class="k-check__g"><h3>${g}</h3><ul class="k-check__l">${l.map(([id, t, u, s]) => `<li data-flow="${id}"><div class="k-check__h"><input type="checkbox" data-all="${id}" aria-label="「${esc(t)}」をすべてチェックする"><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a><span data-n></span></div><ul>${s.map((x, n) => `<li>${at(id, n)}<label><input type="checkbox" value="${esc(id + '|' + x)}"${Array.isArray((CHECK_AT[id] || [])[n]) ? ` aria-describedby="how-${id}-${n}"` : ''}><span>${esc(x)}</span></label></li>`).join('')}</ul></li>`).join('')}</ul></div>`).join('')}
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
