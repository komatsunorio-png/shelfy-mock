// 通しの操作の検証：  node tools/check-flows.cjs   （流れごとに別のブラウザで、4つずつ同時に動かす）
const path = require('path'), fs = require('fs'), { pathToFileURL } = require('url'), root = path.join(__dirname, '..'), base = pathToFileURL(root).href + '/';
const T = t => `[data-testid="${t}"]`, st = 'JSON.parse(localStorage.getItem("shelfy-mock-1")||"{}")';
const pay = async b => { await b.click('input[name=agree]'); await b.click(T('to-confirm')); await b.at('confirm'); };
const FLOWS = {
  'F01 はじめての人が1つ買う': async (b, ok) => {
    await b.go(base + 'top.html?as=guest&seed=zero'); await b.click(T('item-p01') + ' a'); await b.at('product'); await b.click(T('buy')); await b.at('auth');
    await b.click(T('register-submit')); await b.until(`document.querySelectorAll('main [aria-invalid=true]').length===4`); ok('空のまま送ると4か所を案内', await b.ev(`document.activeElement.name`) === 'name');
    await b.type('input[name=name]', '見本 花子'); await b.type('input[name=mail]', 'mail'); await b.type('input[name=pass]', 'sample-0000'); await b.click('input[name=agree]'); await b.click(T('register-submit'));
    ok('メールの形だけを指摘し、ほかの入力は残る', await b.ev(`document.querySelectorAll('main [aria-invalid=true]').length===1&&document.activeElement.name==='mail'&&document.querySelector('[name=name]').value==='見本 花子'`));
    await b.type('input[name=mail]', 'hanako@example.com'); await b.click(T('register-submit')); await b.at('mail-sent');
    ok('入力した名前・メール・パスワードを保存していない', !/花子|hanako|sample-0000/.test(await b.ev(`JSON.stringify(localStorage)+JSON.stringify(sessionStorage)+location.href`)));
    await b.click(T('verify')); await b.at('mail-verified'); await b.click(T('to-payment')); await b.at('payment');
    await b.click(T('to-confirm')); await b.until(`document.querySelector('[name=agree]').getAttribute('aria-invalid')==='true'`); ok('同意がないと進まない', (await b.ev('location.pathname')).endsWith('payment.html'));
    await b.click('input[name=method][value=b]'); await b.until(`document.querySelector('.is-on [value=b]')`); await pay(b); ok('選んだ支払い方法が確認画面に出る', await b.ev(`document.querySelector('main').innerText.includes('支払い方法B')`));
    await b.click(T('back-payment')); await b.at('payment'); ok('確認から戻っても入力が残る', await b.ev(`document.querySelector('[value=b]').checked&&document.querySelector('[name=agree]').checked`));
    await b.click('input[name=method][value=card]'); await b.until(`document.querySelector('.is-on [value=card]')`); await b.click(T('to-confirm')); await b.at('confirm'); await b.click(T('place'), 2); await b.at('complete');
    ok('注文ボタンを2回押しても注文は1件', await b.ev(`${st}.orders.length`) === 1); const id = await b.ev(`document.querySelector('${T('order-id')}').textContent`);
    await b.reload(); ok('完了画面を再読込しても注文は増えない', await b.ev(`${st}.orders.length`) === 1 && await b.ev(`document.querySelector('${T('order-id')}').textContent`) === id);
    await b.ev('history.back()'); await b.at('payment'); ok('完了から戻っても二重に買えない', await b.ev(`document.querySelector('main').innerText.includes('手続き中の商品がありません')`));
    await b.go(base + 'complete.html?order=' + id); await b.click(T('receive-p01')); await b.at('receive'); await b.click(T('next')); await b.sleep(400); await b.go(base + 'mypage.html'); ok('マイページに買った1点だけが並ぶ', await b.ev(`document.querySelectorAll('.p-own').length`) === 1);
    await b.go(base + 'top.html'); await b.click(T('account')); await b.click('.c-acct [data-action=logout]'); await b.until(`!${st}.user`); await b.go(base + 'login.html'); await b.type('[name=lmail]', 'hanako@example.com'); await b.type('[name=lpass]', 'sample-0000'); await b.click(T('login-submit')); await b.at('mypage');
    ok('ログインし直しても同じ人の1点が出る', await b.ev(`document.querySelectorAll('.p-own').length`) === 1);
  },
  'F02 一覧で探して戻る': async (b, ok) => {
    await b.go(base + 'list.html?cat=biz'); const all = await b.ev(`parseInt(document.querySelector('${T('count')}').textContent)`);
    await b.click('#pc-fmt-pdf'); await b.until(`location.search.includes('fmt=pdf')`); await b.at('list'); const n = await b.ev(`parseInt(document.querySelector('${T('count')}').textContent)`);
    ok('形式で絞ると件数が減り、URLに残る', n > 0 && n < all); ok('絞り込んだあともフォーカスが元の項目にある', await b.ev(`document.activeElement.id`) === 'pc-fmt-pdf');
    const last = await b.ev(`[...document.querySelectorAll('[data-testid^=item-]')].pop().dataset.testid`); await b.click(T(last) + ' a'); await b.at('product'); await b.click(T('back')); await b.at('list');
    ok('「前の画面に戻る」で条件・位置・フォーカスが戻る', await b.ev(`location.search.includes('fmt=pdf')&&document.querySelector('${T(last)}').contains(document.activeElement)&&(r=>r.top>=0&&r.bottom<=innerHeight)(document.activeElement.getBoundingClientRect())`));
    await b.click(T(last) + ' a'); await b.at('product'); await b.ev('history.back()'); await b.at('list'); await b.sleep(150);
    ok('ブラウザの「戻る」でも同じ', await b.ev(`location.search.includes('fmt=pdf')&&document.querySelector('${T(last)}').contains(document.activeElement)`));
    await b.reload(); ok('再読込しても条件が残る', await b.ev(`document.querySelector('#pc-fmt-pdf').checked&&parseInt(document.querySelector('${T('count')}').textContent)===${n}`));
    await b.go(base + 'list.html?cat=biz'); await b.click('.c-pager a[href*="p=2"]'); await b.until(`location.search.includes('p=2')`); await b.at('list'); ok('2ページ目は残りの件数', await b.ev(`document.querySelectorAll('[data-testid^=item-]').length`) === all - 12);
    await b.ev('history.back()'); await b.until(`!location.search.includes('p=2')`); await b.at('list'); ok('戻ると1ページ目', await b.ev(`document.querySelectorAll('[data-testid^=item-]').length`) === 12);
    await b.go(base + 'list.html?cat=biz&sort=cheap'); await b.go(base + 'top.html'); await b.type('header [name=q]', '<img src=x onerror=window.bad=1>'); await b.key('Enter', 13); await b.at('list');
    ok('検索語のタグは文字として出て、0件の案内になる', await b.ev(`!window.bad&&!document.querySelector('main img:not([src^="img/"])')&&!!document.querySelector('.c-empty')`));
    await b.type('header [name=q]', '英語'); await b.key('Enter', 13); await b.until(`document.querySelectorAll('[data-testid^=item-]').length>0`); ok('検索し直せる', true);
  },
  'F03 会員がカートで買う・カートと「購入する」の区別': async (b, ok) => {
    await b.go(base + 'product.html?as=member&seed=zero&id=p01'); await b.click('.p-buy ' + T('cart-add')); await b.at('cart'); await b.click('[data-action=pick-add]'); await b.until(`${st}.cart.length===2`); const t = await b.ev(`document.querySelector('${T('total')}').textContent`);
    ok('一緒に選ばれている教材を足すと合計が変わる', /^¥[\d,]+$/.test(t) && t !== '¥14,800'); await b.click('[data-action=cart-remove]'); await b.until(`${st}.cart.length===1`); ok('削除で1点に戻る', true); const keep = await b.ev(`${st}.cart[0]`);
    await b.go(base + 'product.html?id=p04'); await b.click('.p-buy ' + T('buy')); await b.at('payment'); ok('「購入する」はその商品だけ', await b.ev(`${st}.checkout.items.join()`) === 'p04'); await pay(b); await b.click(T('place')); await b.at('complete'); ok('カートの中身は残る', await b.ev(`${st}.cart.join()`) === keep);
    await b.go(base + 'cart.html'); await b.click(T('to-checkout')); await b.at('payment'); await pay(b); await b.click(T('place')); await b.at('complete'); ok('カートから買うとカートは空になる', await b.ev(`${st}.cart.length`) === 0);
    await b.go(base + 'orders.html'); ok('購入履歴に2件増える', await b.ev(`document.querySelectorAll('tbody tr').length>=2&&${st}.orders.length===2`));
  },
  'F04 失敗と再試行': async (b, ok) => {
    const fail = f => b.ev(`Store.set({fail:'${f}'})`);
    await b.go(base + 'auth.html?as=guest&seed=checkout'); await fail('net'); await b.type('[name=lmail]', 'a@example.com'); await b.type('[name=lpass]', 'sample-0000'); await b.click(T('login-submit')); await b.until(`document.querySelector('${T('retry')}')`);
    ok('通信の失敗で入力が残る', await b.ev(`document.querySelector('[name=lmail]').value`) === 'a@example.com'); await b.click(T('retry')); await b.at('payment'); ok('再試行で先へ進む', true);
    await pay(b); await fail('card'); await b.click(T('place')); await b.at('payment'); ok('カードが使えないとき、注文を作らずお支払いへ戻す', await b.ev(`!!document.querySelector('.c-alert--error')&&${st}.orders.length===0`));
    await b.click(T('to-confirm')); await b.at('confirm'); await b.click(T('place')); await b.at('complete'); ok('やり直すと買える', await b.ev(`${st}.orders.length`) === 1);
    await b.go(base + 'login.html?as=guest'); await fail('login'); await b.type('[name=lmail]', 'a@example.com'); await b.type('[name=lpass]', 'sample-0000'); await b.click(T('login-submit')); await b.until(`document.querySelector('.c-alert--error')`); ok('ログインの失敗：メールは残り、パスワードだけ消える', await b.ev(`document.querySelector('[name=lmail]').value==='a@example.com'&&!document.querySelector('[name=lpass]').value`));
  },
  'F05 月額の申し込み・解約・退会': async (b, ok) => {
    await b.go(base + 'product.html?as=new&seed=zero&id=p07'); await b.click('.p-buy ' + T('buy')); await b.at('payment'); await pay(b); await b.click(T('place')); await b.at('complete'); await b.go(base + 'withdraw.html'); ok('契約中は退会できない', await b.ev(`!document.querySelector('${T('withdraw')}')||document.querySelector('${T('withdraw')}').disabled`));
    await b.go(base + 'subscriptions.html'); await b.click(T('cancel-p07')); ok('確認の窓が開く', await b.ev(`document.querySelector('#d-cancel').open`));
    for (let i = 0; i < 12; i++) await b.key('Tab', 9); ok('Tabを続けても、後ろの画面へフォーカスが行かない', await b.ev(`document.activeElement===document.body||document.querySelector('#d-cancel').contains(document.activeElement)`));
    await b.key('Escape', 27); ok('Escで閉じ、元のボタンに戻る', await b.ev(`!document.querySelector('#d-cancel').open&&document.activeElement.dataset.testid==='cancel-p07'`));
    await b.click(T('cancel-p07')); await b.click(T('cancel-do')); await b.until(`location.search.includes('done=1')`); await b.at('subscriptions'); ok('解約の受付後の表示になる', await b.ev(`${st}.sub.p07==='stopping'&&!document.querySelector('${T('cancel-p07')}')`));
    await b.go(base + 'withdraw.html'); await b.click(T('withdraw')); await b.until(`document.activeElement.name==='pass'`); ok('パスワードがないと退会できない', true); await b.type('[name=pass]', 'sample-0000'); await b.click(T('withdraw')); await b.at('withdraw-done'); ok('退会すると未ログインになり、見本の記録も消える', await b.ev(`!${st}.user&&!(${st}.orders||[]).length`));
  },
  'F06 ログインが必要な画面と戻り先': async (b, ok) => {
    const login = async () => { await b.type('[name=lmail]', 'a@example.com'); await b.type('[name=lpass]', 'sample-0000'); await b.click(T('login-submit')); };
    await b.go(base + 'orders.html?as=guest'); await b.at('login'); await login(); await b.at('orders'); ok('ログイン後、見ようとした画面へ', true);
    await b.go(base + 'login.html?as=guest&next=' + encodeURIComponent('https://example.com/')); await login(); await b.at('mypage'); ok('外のURLへは送らない', true);
    await b.go(base + 'login.html?as=guest&next=' + encodeURIComponent('javascript:alert(1)')); await login(); await b.at('mypage'); ok('スクリプトの行き先を使わない', true);
    await b.go(base + 'product.html?as=guest&id=p11'); await b.click(T('fav')); await b.at('login'); await login(); await b.at('product', `location.search.includes('p11')`); await b.click(T('fav')); await b.until(`${st}.fav.includes('p11')`); ok('お気に入り：ログイン後に元の商品へ戻って登録できる', true);
    await b.go(base + 'favorites.html'); ok('お気に入りに並ぶ', await b.ev(`!!document.querySelector('${T('item-p11')}')`));
    await b.go(base + 'top.html'); await b.click(T('account')); await b.key('Escape', 27); ok('アカウントのメニューはEscで閉じ、名前に戻る', await b.ev(`!document.querySelector('.c-acct').open&&document.activeElement.dataset.testid==='account'`));
  },
  'F07 スマホ幅の操作（375px）': async (b, ok) => {
    await b.size(375, 700); await b.go(base + 'top.html?as=guest&seed=zero'); await b.click('.c-hd__menu'); ok('左からメニューが開く', await b.ev(`document.querySelector('#d-menu').open`)); await b.click('#d-menu a[href="list.html"]'); await b.at('list');
    await b.click('.p-list__sp [data-action=open]'); await b.click('#d-filter [data-k=fmt][value=pdf]'); const n = await b.ev(`parseInt(document.querySelector('${T('filter-apply')}').textContent)`); await b.click(T('filter-apply')); await b.until(`location.search.includes('fmt=pdf')`); await b.at('list'); ok('絞り込みの予告の件数と結果が同じ', await b.ev(`parseInt(document.querySelector('${T('count')}').textContent)`) === n);
    await b.go(base + 'list.html?cat=biz'); await b.click('.p-list__more'); await b.until(`document.querySelectorAll('[data-testid^=item-]').length>12`); ok('「もっと見る」で続きが足される', true);
    await b.go(base + 'product.html?id=p01'); ok('下に固定の購入ボタンが最初から見える', await b.ev(`(r=>r.top<innerHeight&&r.bottom<=innerHeight+1)(document.querySelector('.p-bar').getBoundingClientRect())`)); await b.click('.p-bar [data-action=buy]'); await b.at('auth'); ok('固定ボタンから購入へ進む', true);
  },
  'F08 受け取り・領収書・問い合わせ': async (b, ok) => {
    await b.go(base + 'mypage.html?as=member&seed=done'); await b.type('[data-input=own-filter]', '英語'); ok('商品名で絞れる', await b.ev(`[...document.querySelectorAll('.p-own')].filter(e=>!e.hidden).length`) === 1); await b.reload(); ok('絞った状態が再読込後も残る', await b.ev(`[...document.querySelectorAll('.p-own')].filter(e=>!e.hidden).length`) === 1);
    await b.go(base + 'receipt.html'); await b.click('[data-action=open]'); await b.type('dialog[open] [name=to]', '<b>株式会社見本</b>'); await b.click('dialog[open] [type=submit]'); await b.until(`document.querySelector('.p-paper__to').innerText.includes('<b>株式会社見本</b>')`); ok('領収書の宛名が変わり、タグは文字として出る', true);
    await b.go(base + 'contact.html?to=seller&id=p01'); await b.click('main form [type=submit]'); await b.until(`document.querySelector('.c-alert--error')`); ok('問い合わせ：空のままでは送れない', true); await b.ev(`document.querySelector('[data-k=fill]').click()`); await b.click('main form [type=submit]'); await b.until(`location.search.includes('done=1')||location.search.includes('type=pay')`); ok('見本を入れて送ると次へ進む', true);
    await b.go(base + 'top.html'); for (const k of await b.ev(`Object.keys(DATA.placeholders)`)) { await b.go(base + 'placeholder.html?k=' + k); if (!await b.ev(`document.querySelector('main').innerText.includes('仮画面')&&document.querySelectorAll('main a[href],main [data-action=back]').length>0`)) ok('仮画面 ' + k, false); } ok('仮画面すべてに目的と戻り先がある', true);
  }
};
(async () => {
  const names = Object.keys(FLOWS), res = {}, t0 = Date.now();
  const one = async n => { const r = res[n] = [], b = await require('./chrome.cjs').open(); await b.size(1440); try { await FLOWS[n](b, (t, v) => r.push([t, v ? 'OK' : 'NG'])); } catch (e) { r.push(['途中で止まった：' + e.message, 'NG']); } if (b.errors.length) r.push(['画面のエラー：' + b.errors[0], 'NG']); await b.close(); };
  const q = names.slice(); await Promise.all([1, 2, 3, 4].map(async () => { while (q.length) await one(q.shift()); }));
  let ng = 0, all = 0; for (const n of names) { console.log(n); for (const [t, v] of res[n]) { all++; if (v === 'NG') ng++; console.log('  ' + v + ' ' + t); } }
  fs.writeFileSync(root + '/tools/.flows.json', JSON.stringify(names.map(n => [n, res[n]]))); console.log(`確認 ${all} / NG ${ng} / ${Math.round((Date.now() - t0) / 1000)}秒`); process.exit(ng ? 1 : 0);
})();
