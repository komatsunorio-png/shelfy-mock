// docs/ の台帳・遷移表・実施結果を作る（点検を2つ動かしたあとに）：  node tools/build-docs.cjs
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '..'), c = {}; c.window = c;
for (const f of ['data', 'screens']) vm.runInNewContext(fs.readFileSync(`${root}/js/${f}.js`, 'utf8'), c.__ctx = c.__ctx || c);
const { out, cta } = JSON.parse(fs.readFileSync(root + '/tools/.screens.json')), flows = JSON.parse(fs.readFileSync(root + '/tools/.flows.json'));
const csv = (f, rows) => fs.writeFileSync(`${root}/docs/${f}`, '\ufeff' + rows.map(r => r.map(x => /[",\n]/.test(x = String(x ?? '')) ? `"${x.replace(/"/g, '""')}"` : x).join(',')).join('\r\n') + '\r\n');
const all = c.SCREENS.flatMap(g => g[1].map(s => [g[0], s])), B = all.filter(x => x[1][0][0] === 'B'), S = all.filter(x => x[1][0][0] === 'S'), A = all.filter(x => x[1][0][0] === 'A'), O = all.filter(x => x[1][0][0] === 'O');
const NG = id => out.filter(o => o[0] === id && o[4] !== 'OK').length;
csv('画面台帳.csv', [['画面ID', '画面名', 'URL', 'Figma', '入口', '出口', '状態', '実装状況', '未確定事項'],
  ...all.map(([, s]) => [s[0], s[2], s[1] + '.html', `PC ${s[3]}／SP ${s[4]}`, s[5], s[6], s[7].map(x => x[0]).join('・'), (NG(s[0]) ? '不具合あり' : 'PC実装済み') + '／SPは表示と主な操作のみ（未完成扱い）', s[8].join(' ')])]);
// 遷移表：前半は通しの操作、後半は全画面のリンクとボタン（同じ画面の同じ操作は1行）
const byFile = f => (B.concat(S, A).find(x => x[1][1] === f) || [])[1], ACT = { restock: '同じ画面で切り替わる（未ログインはO06）', 's-limit-open': '同じ画面で窓が開く', 's-people-do': '同じ画面（状態が「確定」に変わる）', 's-people-ng': '同じ画面（状態が「対象外」に変わる）', 'a-gift-link': '同じ画面（特典付きリンクが出る）', 'login-open': 'O06', open: '同じ画面で窓が開く', close: '窓が閉じて元のボタンへ', toast: '同じ画面で完了の知らせ', download: '同じ画面で知らせ（保存はしない）', print: '印刷の窓', play: '同じ画面で表示が切り替わる', shelf: '棚が横に動く', 'cart-add': 'B07', 'pick-add': 'B07（1点増える）', 'cart-remove': 'B07（1点減る）', 'to-checkout': 'B13（未ログインはB08）', buy: 'B13（未ログインはB08）', fav: '同じ画面で切り替わる（未ログインはB11）', follow: '同じ画面で切り替わる（未ログインはB11）', logout: 'B01', 'verify-mail': 'B10', 'cancel-open': 'O04', 'cancel-do': 'B20（受付後）', 'filter-clear': '選択がすべて外れる', 'filter-apply': 'B02（絞り込み後）', 'order-remove': '同じ画面（注文から1点減る。0点になると確定できない）', 'order-add': '同じ画面（注文に1点増える）', 'switch-user': 'B08（選んだ商品は残る）', 'card-remove': '同じ画面で1枚消える', 'guest-go': 'B13（ゲスト）', back: '前の画面', retry: 'やり直し',
    's-save': '同じ画面で保存の知らせ', 's-step': '押した手順の画面（S03〜S07）', 's-preview': 'S08（別ウィンドウ）', 's-preview-close': '登録の画面', 's-stop-open': 'S30', 's-resume': '同じ画面で販売中に戻る', 's-del-open': '同じ画面で窓が開く', 's-ask': '同じ画面で「確認を依頼しました」になる', 's-gift-open': '同じ画面で窓が開く', 's-gift-del': '同じ画面で1件消える', 's-special-del': 'S23', 's-mat-del': '同じ画面で1件消える', 's-disc': '同じ画面で状態が変わる', 's-mail-save': '同じ画面で保存の知らせ', 's-pick': '同じ画面で選んだ表示になる',
    'a-copy': '同じ画面でコピーの知らせ', 'a-share': '端末の共有の窓（使えないときはコピー）', 'a-make': 'A03', 'a-gift-del': 'A03', 'a-bank-same': '同じ画面（はじめたばかりの人はA01）', 'notice-open': '通知の行き先の画面（既読になる）', 'notice-read': '同じ画面ですべて既読になる' },
  SUB = { 's-limit': 'S02（数と期間が変わる）', 's-people': '同じ画面で窓が開く（確定の確認）', consent: '同じ画面（確認待ちの表示）', search: 'B02', help: 'B30', login: '元の画面・B13・B16', register: 'B09', 'to-confirm': 'B14（カード未登録ならB56）', 'pay-change': '同じ画面（支払い方法が変わる）', 'card-add': 'お支払い・確認・登録情報のうち、来た画面', place: 'B15', 'to-done': '同じ画面の完了表示', save: '同じ画面で完了の知らせ', card: 'B20', receipt: '同じ画面（宛名が変わる）', disclosure: 'B36', withdraw: 'B27', go: '次の画面', 'be-seller': 'S01', 's-next': '次の手順（S07からはS09）', 's-filter': '同じ画面（絞り込み後）', 's-law': 'S01（登録済みの人は同じ画面）', 's-identity': 'S01（18歳未満はS37。登録済みの人は同じ画面）', 's-transfer': '同じ画面の完了表示', 's-special': 'S23', 's-reward': 'S22', 's-reply': '同じ画面（注文から開いたときはS19）', 's-mail': 'S26（送ったもの）', 'be-aff': 'A01', 'ask-shelfy': '同じ画面（送信完了）', 'a-gift': 'A03', 'a-info': '同じ画面で保存の知らせ', 'a-bank': 'A05（はじめたばかりの人はA01。登録済みの人は同じ画面）', 'a-mails': '同じ画面で保存の知らせ', 'a-transfer': '同じ画面の完了表示', 'a-reply': '同じ画面（返事が増える）', 'ask-seller': '同じ画面の完了表示（ログイン中はB53にも残る）', 'b-reply': '同じ画面（返事が増える）', review: '同じ画面の完了表示', 'password-new': 'B11', 's-offer': 'S14', 's-dep': 'S14', 's-ad': 'S16', 's-material': 'S22', 's-mails': '同じ画面で保存の知らせ', 'a-identity': '同じ画面の完了表示（18歳未満はA17）', 'a-ask': 'A13' };
const dest = h => { if (h[0] === '#') return '同じ画面の中'; const [f, r = ''] = h.split('.html'); if (f === 'contact') return r.includes('to=seller') ? 'B32' : 'B31'; return byFile(f)[0]; };
const m = new Map();
cta.forEach(([id, state, label, h]) => { const isBtn = /^(操作|送信):/.test(h), [k, v] = isBtn ? h.split(':') : []; const to = h === '押せない' ? '—（押せない理由を表示）' : k === '操作' ? ACT[v] || '同じ画面' : k === '送信' ? SUB[v] || '同じ画面' : dest(h); const key = [id, label, to].join('|'); if (!m.has(key)) m.set(key, [id, label, new Set([state]), to, isBtn || h === '押せない']); else m.get(key)[2].add(state); });
const rows = [...m.values()];
csv('遷移表.csv', [['遷移ID', '起点', '操作', '条件', '到達画面', '期待状態', '戻り先', '結果'],
  ...flows.flatMap(([n, l], i) => l.map(([t, v], j) => [`F${String(i + 1).padStart(2, '0')}-${String(j + 1).padStart(2, '0')}`, n.slice(4), '通しの操作', '', '', t, '', v + '（実際に操作して確認）'])),
  ...rows.map((r, i) => ['T' + String(i + 1).padStart(4, '0'), r[0], r[1], [...r[2]].join('・'), r[3], '', r[0], r[4] ? '反応する操作につながることを確認（1件ずつの操作は未検証）' : '行き先の画面があることを確認（1件ずつの操作は未検証）'])]);
csv('未確定事項.csv', [['ID', '内容', 'モックでの仮の動き', '関係する画面'], ...Object.entries(c.OPENS).map(([k, v]) => [k, v[0], v[1], all.filter(x => x[1][8].includes(k)).map(x => x[1][0]).join(' ') || '全体'])]);
const fl = flows.flatMap(x => x[1]), good = l => l.filter(x => x === 'OK').length;
const n = { B: B.length, S: S.length, A: A.length, O: O.length };
fs.writeFileSync(root + '/docs/実施結果.md', `# 実施結果

最後に動かした日：${new Date().toLocaleDateString('ja-JP')}（パソコン版Chrome。画面を直接開く形で確認）

| 項目 | 数 |
|---|---|
| 対象（第1フェーズの画面。パソコン版で数える） | ${n.B + n.S + n.A} |
| 作った画面（購入者） | ${n.B}（ほかに画面の中で開くもの ${n.O}） |
| 作った画面（販売者。窓の3つを含む） | ${n.S} |
| 作った画面（アフィリエイター） | ${n.A} |

## 全画面の点検：${out.length}状態のうち OK ${good(out.map(x => x[4]))}

直接開く・再読込・行き先のないリンク・反応しないボタン・見出しの順・入力欄のラベル・画面のエラー・横はみ出し（1280／1366／1440／1920／375px）を見た。長い商品名と画像なしの状態も含む。

${out.filter(x => x[4] !== 'OK').map(x => `- NG ${x[0]} ${x[2]}：${x[5]}`).join('\n') || 'NGはなし。'}

点検そのものが働いていることは、わざと壊した複製（見出しなし・行き先なし・反応しないボタン・横はみ出し）で4種類とも見つかることで確かめた。

## 通しの操作：${fl.length}項目のうち OK ${good(fl.map(x => x[1]))}

${flows.map(([t, l]) => `### ${t}\n${l.map(x => `- ${x[1]} ${x[0]}`).join('\n')}`).join('\n\n')}

## 未検証

- スマホの実機と、Safari・Edge・Firefox。スマホは幅375pxでの表示の点検と F07・F14・F18 の操作だけのため、**完成扱いにしない**
- 遷移表の T から始まる行を1件ずつ押すこと（行き先があることだけを確認）
- 全画面の「ブラウザの戻る」（一覧・商品・購入完了では確認）
- 販売者とアフィリエイターの画面で、ファイルや画像を実際に選ぶこと（モックでは見本が入る）と、プレビューの別ウィンドウを開いたまま行き来すること
- 読み上げソフトでの利用、文字を大きくしたときの表示
- WFとの1画面ずつの見比べ（作るときにWFの文と並びを写したが、完成後の全画面の突き合わせはしていない）
`);
console.log(n, '遷移', rows.length, 'OPEN', Object.keys(c.OPENS).length);
