/* ===== アフィリエイターの画面 =====
   枠・表・入力は販売者の画面と同じ部品（SUI）を使う。数字は aff.js（AFL）で計算する。 */
window.PAGES = window.PAGES || {};
(function () {
  const { esc, yen, q, url, btn, link, act, field, check, alert, tbd, empty, status, dialog, dl, cover } = UI, A = AFL, P = window.PAGES;
  const { table, top, up, stats, bill, box, note, choice, filter, sel, inp, pager, bank, papers, talk, attach, picked } = SUI, minus = SEL.minus;
  const page = (k, title, render, x) => { P[k] = Object.assign({ title, shell: 'aff', guard: 'aff', render }, x); };
  const name = id => esc(DATA.product(id).name), y = n => '¥' + yen(n), pct = (a, b) => b ? (a / b * 100).toFixed(2) + '%' : '—';
  const per = o => `${o.month ? '毎月' : ''}${y(o.per)}`, rate = o => `<b>${o.rate}%</b>（${per(o)}）${o.special ? ' ' + status('特別報酬', 'on') : ''}`;
  const day = s => s.slice(5), SAMPLE = [A.TODAY.slice(0, 8) + '01', A.TODAY];
  // クリック（折れ線・左の目盛り）と成約（棒・右の目盛り）を1つに重ねたグラフ。日数が多いときは7日ずつまとめる
  function combo(list) {
    const week = list.length > 31; let l = list; if (week) { l = []; for (let i = 0; i < list.length; i += 7) { const g = list.slice(i, i + 7), s = k => g.reduce((a, x) => a + x[k], 0); l.push([g[0][0] + '〜', s(1), s(2)]); } }
    const nice = hi => { if (hi <= 4) return 4; const e = Math.pow(10, Math.floor(Math.log10(hi))); return [1, 1.2, 1.6, 2, 3, 4, 5, 6, 8, 10].map(x => Math.round(x * e)).find(x => x >= hi && x % 2 === 0); }, h1 = Math.max(0, ...l.map(x => x[1])), h2 = Math.max(0, ...l.map(x => x[2])), c1 = nice(h1), c2 = nice(h2 * 1.5), step = Math.ceil(l.length / 5), n = l.length;
    const axis = (c, u, k) => `<span class="s-bars__y a-combo__${k}"><i>${yen(c)}${u}</i><i>${yen(c / 2)}</i><i>0</i></span>`;
    return `<p class="a-key"><span class="a-key__l">クリック（折れ線・左の目盛り）</span><span class="a-key__b">成約（棒・右の目盛り）</span>${week ? '<small>1週間ごとの合計</small>' : ''}</p><div class="s-bars a-combo" role="img" aria-label="クリックと成約の推移。いちばん多い${week ? '週' : '日'}は、クリック${yen(h1)}回、成約${h2}件">${axis(c1, '回', 'l')}<ul>${l.map(([d, v, s], i) => `<li data-tip="${d}　クリック ${yen(v)}回／成約 ${s}件"><i style="height:${s / c2 * 100}%"></i><b style="bottom:${v / c1 * 100}%"></b>${i % step === 0 ? `<small>${d.replace('〜', '')}</small>` : ''}</li>`).join('')}<li class="a-combo__p" aria-hidden="true"><svg viewBox="0 0 ${n} 100" preserveAspectRatio="none"><polyline points="${l.map((x, i) => `${i + .5},${100 - x[1] / c1 * 100}`).join(' ')}"/></svg></li></ul>${axis(c2, '件', 'r')}</div>`;
  }
  // 期間の指定。カレンダーで選ぶか、よく使う期間のボタンを押す
  const dash = s => s.replace(/\//g, '-'), dates = (t, n1, n2, a, b) => `<div class="s-f a-pair a-pair--d"><span>${t}</span><div><input type="date" name="${n1}" value="${esc(a)}" min="${dash(A.FIRST)}" max="${dash(A.TODAY)}" aria-label="${t}のはじめの日"><i>〜</i><input type="date" name="${n2}" value="${esc(b)}" min="${dash(A.FIRST)}" max="${dash(A.TODAY)}" aria-label="${t}の終わりの日"></div></div>`;
  const cal = (p, c, def, body) => { const [a, b, key] = A.span(c, def), keep = Object.assign({}, c, { from: '', to: '', per: '', p: '' }); return `<div class="a-cal">${filter(p, `${dates('期間（カレンダーで選ぶ）', 'from', 'to', key === 'all' ? '' : dash(a), key === 'all' ? '' : dash(b))}${body || ''}`, '絞り込む')}<p class="a-quick">${[['all', '全期間'], ['1', '今日'], ['7', '最近7日'], ['month', '今月'], ['last', '先月'], ['q3', '過去3か月']].map(([k, t]) => `<a href="${esc(url(p, Object.assign({}, keep, { per: k === def ? '' : k })))}"${k === key ? ' aria-current="true"' : ''}>${t}</a>`).join('')}</p></div>`; };
  const spanText = c => { const [a, b, k] = A.span(c, 'all'); return k === 'all' ? '全期間' : `${a}〜${b}`; };
  const copyRow = (u, id, t) => `<div class="a-url"><input type="text" readonly value="${esc(u)}" aria-label="${t || '紹介リンク'}" id="${id}">${btn({ label: 'コピーする', action: 'a-copy', data: { for: id }, testid: 'copy-' + id })}${btn({ label: '共有する', action: 'a-share', data: { for: id }, variant: 'sub' })}</div>`;
  // 紹介の条件。探す画面とリンクの画面で同じ見せ方にする
  const upText = o => o.ups.map(([n, r]) => `${n}件で${o.base + SEL.num(r)}%`).join(' → ');
  const terms = (o, per) => `<dl class="a-terms"><div class="is-main"><dt>報酬（${o.month ? '毎月' : '1件'}）</dt><dd>${y(o.per)}<small>${o.rate}%</small></dd></div><div><dt>${o.month ? '価格（月額）' : '販売価格'}</dt><dd>${y(o.price)}</dd></div><div><dt>EPC</dt><dd>${y(A.epc(o, per))}</dd></div><div><dt>購入率</dt><dd>${A.rateOf(o, per).toFixed(2)}%</dd></div><div><dt>2ティア報酬</dt><dd>${o.tier ? y(o.tierPay) : 'なし'}</dd></div></dl>`;
  const extra = o => [o.special ? ['特別報酬', `あなただけ${o.rate}%${o.end ? `（${o.end.replace(/-/g, '/')}まで）` : ''}`] : '', o.ups.length ? ['自動報酬UP', upText(o)] : '', o.month ? ['継続課金', '続いている間、毎月報酬'] : ''].filter(Boolean).map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('');
  const RULE = ['「必ず稼げる」など、成果を約束する表現は使えません', '広告であることがわかるように表示してください（ステマ規制）', '販売者が禁止している方法（リスティング広告など）は使えません'];
  const go = o => A.has(o.id) ? btn({ label: 'リンクを見る', href: url('a-link', { id: o.id }), variant: 'sub', size: 's' }) : A.can(o) ? btn({ label: 'リンクを作る', action: 'a-make', data: { id: o.id }, size: 's', testid: 'make-' + o.id }) : link('購入すると紹介できます', url('product', { id: o.id, from: UI.here() }));

  /* A01 ホーム */
  page('a-home', 'ホーム', () => {
    const idn = !A.fresh() ? '' : Store.af().idn || Store.sel().idn ? alert('info', '本人確認の書類を確認しています', '2〜3営業日で終わります。終わるとメールでお知らせします。', btn({ label: '確認の状況を見る', href: url('a-identity'), variant: 'sub', size: 's', testid: 'idn-see' })) : alert('info', '本人確認の書類を出してください', '報酬を受け取るために必要です。', btn({ label: '書類を出す', href: url('a-identity'), variant: 'sub', size: 's' }));
    const news = box('運営からのお知らせ', `<ul class="s-news"><li><time>12/15</time>${link('年末年始のお支払いスケジュールについて', url('news-detail', { id: 'n8' }))}</li><li><time>12/01</time>${link('紹介するときの表現のルール（誇大な表現の禁止）を更新しました', url('news-detail', { id: 'n9' }))}</li></ul>`, { cls: 'c-box--in', side: `<a class="c-more" href="${url('news', { kind: 'アフィリエイター向け' })}">すべて見る ›</a>` });
    const l = A.good(), made = A.made(), fresh3 = A.catalog().filter(o => !A.has(o.id) && A.can(o)).sort((a, b) => b.p.listed.localeCompare(a.p.listed)).slice(0, 3);
    if (A.fresh() && !(A.bank() && made.length)) {
      const steps = [[true, 'アフィリエイターの登録', '利用条件への同意が終わりました'], [made.length > 0, '商品を探してリンクを作る', '誰でも紹介できる商品と、購入した人だけの商品があります', url('a-find'), '商品を探す'], [A.bank(), '振込先を登録する', '報酬を受け取るために必要です', url('a-profile', {}, 'bank'), '登録する']], now = steps.findIndex(x => !x[0]);
      return `${top('ようこそ、ブログ研究所さん', `紹介をはじめるまでに、あと${steps.filter(x => !x[0]).length}つです`)}${idn}${SUI.minorBar('a')}<ol class="s-start">${steps.map(([ok, t, b, h, a], n) => `<li class="${ok ? 'is-ok' : ''}"><i aria-hidden="true">${ok ? '✓' : n + 1}</i><div><h2>${t}</h2><p>${b}</p></div>${ok ? status('済み', 'on') : btn({ label: a, href: h, variant: n === now ? 'main' : 'sub' })}</li>`).join('')}</ol>${news}`;
    }
    const nx = A.next(), cl = A.days(...SAMPLE).reduce((a, d) => a + A.clicks(d), 0), before = A.days('2026/11/01', '2026/11/17').reduce((a, d) => a + A.clicks(d), 0), gap = before ? Math.round((cl / before - 1) * 100) : 0;
    const todo = A.todo();
    const best = made.map(p => ({ p, l: l.filter(o => o.p === p) })).filter(x => x.l.length).sort((a, b) => b.l.length - a.l.length || A.sum(b.l) - A.sum(a.l)).slice(0, 3);
    return `${top('こんにちは、ブログ研究所さん', '', btn({ label: '紹介する商品を探す', href: url('a-find') }))}${idn}${SUI.minorBar('a')}
      ${box(`やること（${todo.length}件）`, todo.length ? `<ul class="s-todo">${todo.map(([t, b, a, h]) => `<li><a href="${esc(h)}"><span><b>${t}</b><small>${b}</small></span><em>${a} ›</em></a></li>`).join('')}</ul>` : '<p>いま、やることはありません。</p>')}
      ${stats([['今月のクリック', yen(cl) + '回', before ? `先月同日比 ${gap < 0 ? '−' : '+'}${Math.abs(gap)}%` : ''], ['今月の成約', l.length + '件', '成約率 ' + pct(l.length, cl)], ['今月の報酬見込み', y(A.open()), '確定前（返金があれば差し引き）'], ['次回のお支払い', nx ? y(nx.paid) : '¥0', nx ? `${nx.pay}（${nx.t.slice(5)}確定分）` : 'まだありません']])}
      <div class="s-half">${box('成約の多い商品（今月）', best.length ? `<ul class="s-recent a-best">${best.map(x => `<li><a href="${url('a-link', { id: x.p })}">${name(x.p)}</a><small>${x.l.length}件</small><b>${y(A.sum(x.l))}</b></li>`).join('')}</ul>` : '<p>まだ成約はありません。</p>', { side: `<a class="c-more" href="${url('a-results', { view: 'item' })}">すべて見る ›</a>` })}
      ${box('新しく紹介できる商品', `<ul class="s-recent a-best">${fresh3.map(o => `<li><a href="${url('a-find', { q: o.p.name })}">${name(o.id)}</a><small>報酬${o.rate}%</small><b>${per(o)}</b></li>`).join('')}</ul>`, { side: `<a class="c-more" href="${url('a-find')}">すべて見る ›</a>` })}</div>${news}`;
  });

  /* A02 紹介する商品を探す */
  page('a-find', '紹介する商品を探す', () => {
    const c = Object.fromEntries(['q', 'maker', 'name', 'no', 'cat', 'fmt', 'pmin', 'pmax', 'rmin', 'rmax', 'from', 'to', 'term', 'who', 'easy', 'hide', 'sort', 'dir', 'n'].map(k => [k, (q().get(k) || '').trim()])), has = (a, b) => !b || a.toLowerCase().includes(b.toLowerCase()), num = v => v.replace(/[０-９]/g, x => String.fromCharCode(x.charCodeAt(0) - 65248)).replace(/[^0-9]/g, ''), fm = c.fmt.split(',').filter(x => DATA.formats[x]), ids = c.no.split(/[\s,、　]+/).filter(Boolean), at = (v, a, b) => (!num(a) || v >= +num(a)) && (!num(b) || v <= +num(b));
    const l = A.catalog().filter(o => has(o.p.name + ' ' + o.seller, c.q) && has(o.seller, c.maker) && has(o.p.name, c.name) && (!ids.length || ids.includes(o.no)) && (!c.cat || o.p.cat === c.cat) && (!fm.length || fm.includes(o.p.format)) && at(o.price, c.pmin, c.pmax) && at(o.per, c.rmin, c.rmax) && (!c.from || dash(o.p.listed) >= c.from) && (!c.to || dash(o.p.listed) <= c.to) && (!c.who || o.who === c.who) && (!c.easy || A.can(o)) && (!c.hide || !A.has(o.id)));
    const AX = { new: ['登録日', o => +o.p.listed.replace(/\//g, ''), '新しい順', '古い順'], pay: ['報酬額', o => o.per, '高い順', '低い順'], price: ['販売価格', o => o.price, '高い順', '低い順'], cv: ['購入率', o => A.rateOf(o, c.term), '高い順', '低い順'] }, key = AX[c.sort] ? c.sort : 'new', asc = c.dir === 'up';
    l.sort((a, b) => (AX[key][1](b) - AX[key][1](a)) * (asc ? -1 : 1) || (a.id < b.id ? -1 : 1));
    const size = +c.n === 10 || +c.n === 50 ? +c.n : 20, n = Math.max(1, Math.min(Math.ceil(l.length / size) || 1, +q().get('p') || 1)), show = l.slice((n - 1) * size, n * size), u = x => esc(url('a-find', Object.assign({}, c, x)));
    const more = ['maker', 'name', 'no', 'fmt', 'pmin', 'pmax', 'rmin', 'rmax', 'from', 'to', 'term', 'who', 'easy', 'hide'].filter(k => c[k]).length;
    const pair = (t, a, b) => `<div class="s-f a-pair"><span>${t}</span><div><input type="text" inputmode="numeric" name="${a}" value="${esc(c[a])}" aria-label="${t}（下限）" data-nofill><i>円〜</i><input type="text" inputmode="numeric" name="${b}" value="${esc(c[b])}" aria-label="${t}（上限）" data-nofill><i>円</i></div></div>`, tick = (k, v, t, on) => `<label class="a-easy"><input type="checkbox" name="${k}" value="${v}"${on ? ' checked' : ''}><span>${t}</span></label>`;
    tbd('EPCと購入率の計算のしかた（数が少ない商品の表示）'); tbd('継続課金の報酬を、続いている間ずっと払うか');
    return `${top('紹介する商品を探す', '販売者が紹介を受け付けている商品だけが並びます')}
      ${filter('a-find', `${inp('q', 'フリーワード（商品名・販売者名）', c.q, '例：文章', 's-f--w')}${sel('cat', 'カテゴリ', [['', 'すべて']].concat(Object.entries(DATA.cats).map(([k, x]) => [k, x.name])), c.cat)}
      <details class="a-more"${more || innerWidth > 767 ? ' open' : ''}><summary>くわしい条件${more ? `（${more}件）` : ''}</summary><div>
        ${inp('maker', '販売者名', c.maker)}${inp('name', '商品名', c.name)}${inp('no', '商品ID', c.no, 'スペースで区切ると複数')}
        <fieldset class="a-ticks"><legend>商品の形式</legend>${Object.entries(DATA.formats).map(([k, t]) => tick('fmt', k, t, fm.includes(k))).join('')}</fieldset>
        ${pair('販売価格', 'pmin', 'pmax')}${pair('報酬額', 'rmin', 'rmax')}
        <div class="s-f a-pair a-pair--d"><span>商品の登録日</span><div><input type="date" name="from" value="${esc(c.from)}" max="${dash(A.TODAY)}" aria-label="登録日のはじめの日"><i>〜</i><input type="date" name="to" value="${esc(c.to)}" max="${dash(A.TODAY)}" aria-label="登録日の終わりの日"></div></div>
        ${sel('term', 'EPC・購入率の集計期間', [['w', '直近1週間'], ['m', '直近1か月'], ['', '直近3か月']], c.term)}
        ${sel('who', '紹介できる人', [['', 'すべて'], ['all', '誰でも紹介できる'], ['buyer', '購入した人だけ'], ['pick', '販売者が選んだ人だけ']], c.who)}
        <div class="a-ticks">${tick('easy', 1, 'すぐ紹介できるものだけ', c.easy)}${tick('hide', 1, 'リンクを作った商品は表示しない', c.hide)}</div>
      </div></details><input type="hidden" name="sort" value="${esc(c.sort)}"><input type="hidden" name="dir" value="${esc(c.dir)}"><input type="hidden" name="n" value="${esc(c.n)}">`, '探す', `<a class="c-link a-reset" href="${url('a-find')}">条件をリセット</a>`)}
      <div class="a-sort"><p><b data-testid="count">${l.length}件</b>${l.length > size ? `　${(n - 1) * size + 1}〜${Math.min(n * size, l.length)}件を表示` : ''}</p><nav aria-label="並び替え"><span>並び替え</span>${Object.entries(AX).map(([k, [t, , hi, lo]]) => { const on = k === key; return `<a href="${u({ sort: k === 'new' ? '' : k, dir: on && !asc ? 'up' : '' })}"${on ? ' aria-current="true"' : ''} data-testid="sort-${k}" aria-label="${t}${on ? `（いまは${asc ? lo : hi}。押すと${asc ? hi : lo}）` : `の${hi}`}">${t}<i aria-hidden="true">${on && asc ? '▲' : '▼'}</i></a>`; }).join('')}</nav><nav aria-label="表示する件数"><span>表示件数</span>${[10, 20, 50].map(x => `<a href="${u({ n: x === 20 ? '' : x })}"${x === size ? ' aria-current="true"' : ''}>${x}件</a>`).join('')}</nav></div>
      ${l.length ? `<ul class="a-list">${show.map(o => `<li class="c-box a-item" data-id="${o.id}"><div class="a-item__h">${cover(o.p)}<div><p class="a-tags">${o.out ? status('売り切れ', 'wait') : ''}${A.has(o.id) ? status('リンク作成済み', 'on') : ''}${o.who === 'buyer' ? status('購入した人だけ', 'wait') : o.who === 'pick' ? status('販売者が選んだ人だけ', 'on') : ''}<span>${DATA.cats[o.p.cat].name}</span><span>${DATA.formats[o.p.format]}</span></p>${link(o.p.name, url('product', { id: o.id, from: UI.here() }), { cls: 'a-item__n' })}<small>${esc(o.seller)}　｜　商品ID ${o.no}　｜　登録日 ${o.p.listed}</small></div>${go(o)}</div>${terms(o, c.term)}${extra(o) ? `<ul class="a-extra">${extra(o)}</ul>` : ''}</li>`).join('')}</ul>${pager('a-find', c, l.length, size, n)}` : empty('あてはまる商品はありません', '', btn({ label: '条件をはずす', href: url('a-find'), variant: 'sub' }))}
      ${note('数字の見方と報酬の決まり方', ['EPC ＝ 発生した報酬の合計 ÷ クリックの合計（1クリックあたりの報酬）', '購入率 ＝ アフィリエイト経由の購入数 ÷ クリックの合計。どちらも、すべてのアフィリエイターを合わせた数字です', '報酬は販売価格（税込）に対する割合で、販売者が商品ごとに決めます', '継続課金の商品は、続いている間、毎月報酬が発生します', '「購入した人だけ」の商品は、購入すると紹介できるようになります'])}`;
  });

  /* A03 紹介リンク。商品を選ばずに開いたときは、紹介中の商品の一覧 */
  const NAV = '紹介中の商品・リンク';
  page('a-link', NAV, () => {
    const id = q().get('id'), c = Object.fromEntries(['id', 'per', 'from', 'to'].map(k => [k, q().get(k) || ''])), [a, b] = A.span(c, 'all'), when = { per: c.per, from: c.from, to: c.to }, l = A.rows(a, b).filter(A.isGood);
    if (!id) {
      const made = A.made(), t = made.map(p => [p, A.hits(a, b, p), l.filter(r => r.p === p)]), sum = t.reduce((x, r) => [x[0] + r[1], x[1] + r[2].length, x[2] + A.sum(r[2])], [0, 0, 0]);
      return `${top(NAV, '紹介リンクを作った商品です。商品を選ぶと、リンクと成果を確かめられます', btn({ label: '紹介する商品を探す', href: url('a-find'), variant: made.length ? 'sub' : 'main' }))}
      ${made.length ? `${cal('a-link', c, 'all')}${stats([['クリック', yen(sum[0]) + '回', spanText(c)], ['成約', sum[1] + '件', '成約率 ' + pct(sum[1], sum[0])], ['報酬', y(sum[2]), '確定前を含む']])}${table([['商品'], ['今の報酬'], ['クリック', 'n'], ['成約', 'n'], ['成約率', 'n'], ['報酬', 'n'], ['']], t.map(([p, h, x]) => { const o = A.offer(p); return [`<span class="s-prod">${cover(DATA.product(p))}<span><b>${name(p)}</b><small>${DATA.sellers[DATA.product(p).seller].name}</small></span></span>`, o && o.open ? rate(o) : status(o && o.stop ? '販売停止中' : '受け付け終了', 'off'), yen(h) + '回', x.length + '件', pct(x.length, h), y(A.sum(x)), link('リンクを見る', url('a-link', Object.assign({ id: p }, when)), { testid: 'link-' + p })]; }), NAV)}` : empty('まだ紹介している商品はありません', '<p>商品を選ぶと、あなた専用の紹介リンクが作れます</p>', '')}`;
    }
    const o = A.offer(id), back = up(NAV, url('a-link', when));
    if (!o || (!A.has(id) && !o.open)) return `${back}${top('紹介リンク')}${empty('この商品は、いま紹介できません', '', btn({ label: '紹介する商品を探す', href: url('a-find') }))}`;
    const head = `${back}${top(o.p.name, `<a class="c-link" href="${url('seller', { id: o.p.seller })}">${esc(o.seller)}</a>　｜　商品ID ${o.no}`, btn({ label: '商品ページを見る ↗', href: url('product', { id }), variant: 'sub', blank: true }))}`;
    const cond = box('アフィリエイトの条件', `${terms(o, '')}<ul class="a-extra">${extra(o)}<li><b>紹介できる人</b>${A.WHO[o.who]}</li><li><b>成果になる期間</b>クリックから30日以内の購入</li></ul>${o.next && A.has(id) ? `<p class="a-next"><b>あと${o.next.left}件</b>売れると、次の注文から報酬が<b>${o.next.rate}%</b>になります（いままで${o.total}件）</p>` : ''}`, { cls: 'a-cond', side: o.special ? status('特別報酬', 'on') : '' });
    if (!A.has(id)) return `${head}${cond}${box('紹介リンクを作る', A.can(o) ? `<p>あなた専用の紹介リンクを作ります。</p><ul class="c-dots">${RULE.map(x => `<li>${x}</li>`).join('')}</ul>${btn({ label: 'リンクを作る', action: 'a-make', data: { id }, testid: 'make-' + id })}` : `<p>この商品は、購入した人だけが紹介できます。</p>${btn({ label: '商品ページへ', href: url('product', { id }) })}`)}`;
    const hits = A.hits(a, b, id), my = l.filter(r => r.p === id), g = A.gift(id), mats = A.mats(id), tag = (u, t) => `<a href="${u}">${t}</a>`;
    tbd('クリックから30日の数え方（別のリンクを踏んだときは、どちらの成果か）'); tbd('紹介するときのルールの文面（審査部・法務）');
    // 販売者が登録した画像。サイズの比率のまま小さく見せる
    const ban = ([m, s]) => { const [w, h] = s.split('×').map(Number), k = Math.min(420 / (w || 300), 210 / (h || 250), 1), W = Math.round((w || 300) * k); return `<li><span class="a-ban${W < 110 ? ' is-slim' : ''}" style="width:${W}px;aspect-ratio:${w || 300}/${h || 250}" role="img" aria-label="${esc(m)}の画像"><img src="img/${o.p.photo}.jpg" alt=""><b>${name(id)}</b></span><div><b>${esc(m)}</b><small>${s}px　PNG</small><p>${act('ダウンロード', 'download', { f: m + '.png' })}${act('画像つきリンクのタグをコピー', 'a-copy', { u: tag(o.url, `<img src="https://shelfy.example/banner/${o.no}-${(s || '').replace('×', 'x')}.png" alt="${o.p.name}">`) })}</p></div></li>`; };
    return `${head}${o.stop ? alert('warn', 'この商品は、いま販売を止めています', '紹介リンクを開いても購入できません。販売が再開すると、同じリンクがそのまま使えます。') : !o.open ? alert('warn', '紹介の受け付けが終わりました', 'これからの購入は成果になりません。すでに成約した分の報酬は変わりません。') : ''}
      ${cond}
      ${box('紹介リンク（通常）', `${copyRow(o.url, 'u0')}<p>${act('サイト用のHTMLタグをコピー', 'a-copy', { u: tag(o.url, o.p.name) })}</p><p class="u-note">このリンクから購入されると成果になります。${g ? '特典は付きません' : ''}</p>`)}
      ${box('特典付きリンク', !g ? `<p>あなたが用意した特典（プレゼント）を、購入した人に渡せます。特典を登録すると、通常のリンクとは別の「特典付きリンク」が自動で発行されます。</p>${btn({ label: '特典を登録する', href: url('a-gift', { id }), variant: 'sub', testid: 'gift-new' })}`
        : `<div class="a-gift"><p><b>${esc(g.t)}</b><br><small>${esc(g.b)}</small></p>${btn({ label: '特典を直す・消す', href: url('a-gift', { id }), variant: 'sub', size: 's' })}</div>${copyRow(o.url + '&gift=1', 'u1', '特典付きリンク')}<p>${act('サイト用のHTMLタグをコピー', 'a-copy', { u: tag(o.url + '&gift=1', o.p.name) })}</p><p class="u-note">このリンクから購入した人だけに、特典が付きます。報酬と成果の数え方は、通常のリンクと同じです</p>`, { id: 'gift', side: g ? status('発行済み', 'on') : status('特典なし', 'off') })}
      ${box('紹介用の素材', `<h3>画像</h3>${mats.length ? `<ul class="a-mats">${mats.map(ban).join('')}</ul>` : '<p>販売者が登録した画像は、まだありません。</p>'}<h3>紹介文の例</h3><p id="phrase">${esc(A.phrase[id] || o.p.lead)}</p><p>${act('紹介文をコピー', 'a-copy', { u: A.phrase[id] || o.p.lead })}</p>`)}
      <section class="s-sec" id="stat"><h2>この商品の成果</h2>${cal('a-link', c, 'all', `<input type="hidden" name="id" value="${id}">`)}${stats([['クリック', yen(hits) + '回', spanText(c)], ['成約', my.length + '件', '成約率 ' + pct(my.length, hits)], ['報酬', y(A.sum(my)), '確定前を含む']])}<p>${link('成約を1件ずつ見る', url('a-results', { item: id, per: c.from || c.to ? '' : c.per || 'all', from: c.from, to: c.to }))}</p></section>
      ${note('紹介するときのルール', RULE)}`;
  });

  /* A04 成果 */
  page('a-results', '成果', () => {
    const c = Object.fromEntries(['per', 'item', 'view', 'from', 'to'].map(k => [k, q().get(k) || ''])), [a, b] = A.span(c, 'month');
    const all = A.rows(a, b).filter(o => !c.item || o.p === c.item), ok = all.filter(A.isGood), ds = A.days(a, b), cl = ds.map(d => [day(d), A.clicks(d, c.item), ok.filter(o => o.ym === d).length]), hits = cl.reduce((x, r) => x + r[1], 0);
    const wait = ok.filter(o => o.st !== 'done'), done = ok.filter(o => o.st === 'done'), n = Math.max(1, Math.min(Math.ceil(all.length / 8) || 1, +q().get('p') || 1));
    const group = (key, label) => { const m = new Map(); all.forEach(o => { const k = key(o); if (!m.has(k)) m.set(k, { o, l: [] }); if (A.isGood(o)) m.get(k).l.push(o); }); return [...m.values()].sort((x, z) => z.l.length - x.l.length).map(x => label(x.o, x.l)); };
    tbd('報酬が確定するまでの日数'); tbd('クリックの数え方（同じ人の2回目以降を数えるか）');
    const tbl = c.view === 'item' ? table([['商品'], ['クリック', 'n'], ['成約', 'n'], ['成約率', 'n'], ['報酬', 'n']], group(o => o.p, (o, l) => { const k = ds.reduce((x, d) => x + A.clicks(d, o.p), 0); return [link(DATA.product(o.p).name, url('a-link', { id: o.p })), yen(k) + '回', l.length + '件', pct(l.length, k), y(A.sum(l))]; }), '商品ごとの成果')
      : table([['成約日時'], ['商品'], ['売上', 'n'], ['報酬', 'n'], ['状態']], all.slice((n - 1) * 8, n * 8).map(o => [`${o.date} ${o.time}`, link(DATA.product(o.p).name, url('a-link', { id: o.p })) + (o.st === 'keep' ? '<br><small>1回目</small>' : ''), y(o.price), y(o.pay), status(...A.ST[o.st])]), '成約の一覧') + pager('a-results', c, all.length, 8, n);
    return `${top('成果', '紹介リンクからのクリックと成約です', btn({ label: 'CSVで書き出す', action: 'download', data: { f: '成果.csv' }, variant: 'sub' }))}
      ${cal('a-results', c, 'month', sel('item', '商品', [['', 'すべての商品']].concat(A.made().map(p => [p, DATA.product(p).name])), c.item) + sel('view', '表示', [['', '成約ごと'], ['item', '商品ごと']], c.view))}
      ${stats([['クリック', yen(hits) + '回', `${day(a)}〜${day(b)}`], ['成約', ok.length + '件', '成約率 ' + pct(ok.length, hits)], done.length && !wait.length ? ['報酬（確定）', y(A.sum(done))] : ['報酬（未確定）', y(A.sum(wait)), done.length ? `ほかに確定 ${y(A.sum(done))}` : '返金期間が過ぎると確定'], ['取り消し', all.length - ok.length + '件', '返金・キャンセルによる']])}
      ${all.length || hits ? `${box('クリックと成約の推移', `${combo(cl)}${UI.acc('数字で見る', table([['日'], ['クリック', 'n'], ['成約', 'n']], cl.map(([d, v, s]) => [d, yen(v) + '回', s + '件']), '日別のクリックと成約'))}`)}<section class="s-sec"><h2>${c.view === 'item' ? '商品ごと' : '成約の一覧'}</h2>${all.length ? tbl : empty('この期間の成約はありません')}</section>` : empty('まだ成果はありません', '<p>紹介リンクからクリックや購入があると、ここに出ます</p>', btn({ label: '紹介中の商品・リンクへ', href: url('a-link') }))}
      <p class="u-note">無料オファーと2ティア報酬は、ここには入りません。合計は${link('報酬・お支払い', url('a-payments'))}で見られます</p>
      ${note('報酬が確定するまで', ['成約 → 未確定（返金を受け付ける期間）→ 確定 → 月末で締めて、翌々月25日にお支払い', '返金になった場合は取り消しになり、報酬は発生しません'])}`;
  });

  /* A05 報酬・お支払い */
  const payBill = x => bill([[`商品の紹介（${x.n}件）`, y(x.goods)], x.off && [`無料オファーの紹介（${x.offN}登録）`, y(x.off)], x.tier && ['2ティア報酬', y(x.tier)], x.carry && ['前の月からの繰り越し', y(x.carry)], ['源泉徴収税（10.21%）', A.corp() ? '対象外（法人）' : minus(x.tax)], ['振込手数料', '¥0'], ['お支払い額', y(x.paid), 1]].filter(Boolean));
  page('a-payments', '報酬・お支払い', () => {
    const l = A.pays(), nx = A.next(), bk = A.bank(); tbd('締め日・最低額と、販売者の売上と合わせて払うか'); tbd('源泉徴収は「する」前提。対象になる報酬と税額の出し方');
    return `${top('報酬・お支払い', '確定した報酬を月末で締めて、翌々月25日にお支払いします', l.length ? btn({ label: '支払明細をダウンロード', action: 'download', data: { f: '支払明細_2026.csv' }, variant: 'sub' }) : '')}
      ${SUI.minorBar('a')}${bk || !l.length ? '' : alert('warn', '振込先が未登録のため、確定した報酬をお支払いできません', '12/20までに登録すると、12/25のお支払いに間に合います。', btn({ label: '振込先を登録する', href: url('a-profile', {}, 'bank'), size: 's' }))}
      ${stats([['確定済み・未払い', y(A.owed()), nx ? `次回は${nx.pay}` : ''], ['未確定', y(A.open()), '今月の報酬見込み'], ['振込先', bk ? '登録済み' : '未登録', bk ? link('確かめる・変更する', url('a-profile', {}, 'bank')) : '登録しないとお支払いできません']])}
      ${nx ? box(`次回のお支払いの内訳（${nx.t.slice(5)}確定分）`, `<p>${status(nx.pay + ' お支払い予定', 'wait')}</p>${payBill(nx)}`) : ''}
      ${box('未確定の内訳（12月）', bill([[`商品の紹介（${A.good().length}件）`, y(A.sum(A.good()))], [`無料オファーの紹介（${A.offers().reduce((a, o) => a + o.n, 0)}登録）`, y(A.offerPay())], ['2ティア報酬', y(A.tierOpen())], ['合計', y(A.open()), 1]]))}
      <section class="s-sec"><h2>月ごとのお支払い</h2>${l.length ? table([['確定した月'], ['報酬', 'n'], ['差し引き', 'n'], ['お支払い額', 'n'], ['支払日'], ['']], l.slice().reverse().map(x => [x.t, y(x.got), x.over ? '—' : A.corp() ? '¥0' : minus(x.tax), x.over ? '—' : y(x.paid) + (x.carry ? '<br><small>繰り越し分を含む</small>' : ''), x.over ? '繰り越し（5,000円未満のため）' : x.pay + '（予定）', x.over ? '—' : link('明細を見る', url('a-payout', { m: x.k }))]), '月ごとのお支払い') : empty('まだお支払いはありません', '<p>報酬が確定すると、ここにお支払い額が出ます</p>')}</section>
      ${note('お支払いについて', ['報酬が5,000円未満の月は、翌月に繰り越します', '販売もしている場合、販売者の売上とは別にお支払いします', '個人の方は、報酬から源泉徴収税を差し引きます'])}`;
  });

  /* A09 お支払いの明細 */
  page('a-payout', 'お支払いの明細', () => {
    const x = A.pays().find(m => m.k === (q().get('m') || '2026-11') && !m.over), back = up('報酬・お支払い', url('a-payments')); if (!x) return `${back}${top('お支払いの明細')}${empty('この月のお支払いはありません', '', btn({ label: '報酬・お支払いへ', href: url('a-payments') }))}`;
    const l = A.month(x.k), n = Math.max(1, Math.min(Math.ceil(l.length / 8), +q().get('p') || 1)); tbd('支払調書を出す対象と時期');
    return `${back}${top(x.t + '確定分の明細')}<p class="s-under">${status(x.pay + ' お支払い予定', 'wait')}</p>${box('', payBill(x))}
      <section class="s-sec"><h2>商品の紹介の明細（${l.length}件）</h2>${table([['成約日'], ['商品'], ['売上', 'n'], ['報酬', 'n']], l.slice((n - 1) * 8, n * 8).map(o => [o.date, name(o.p), y(o.price), y(o.pay)]), '成約ごとの明細')}${pager('a-payout', { m: x.k }, l.length, 8, n)}</section>
      <div class="c-btns">${btn({ label: '明細をダウンロード（CSV）', action: 'download', data: { f: `支払明細_${x.k}.csv` }, variant: 'sub' })}${btn({ label: '支払調書（PDF）', action: 'download', data: { f: '支払調書_2026.pdf' }, variant: 'sub' })}</div>`;
  });

  /* A06 登録情報・振込先 */
  page('a-profile', '登録情報・振込先', () => {
    const bk = A.bank(), fr = A.fresh(), idn = fr && (Store.af().idn || Store.sel().idn), sb = Store.isSeller() && (!SEL.fresh() || Store.sel().idn), v = x => fr ? '' : x, m = Object.assign({ sale: 1, offer: 1, msg: 1 }, Store.af().mails), edit = q().get('edit'), KEPT = '登録済み（モックでは、入力した内容を保存しません）', MAIL = [['sale', '成約の速報'], ['offer', '無料オファーの登録の速報'], ['msg', '販売者からのメッセージ']], LAST = '<p class="u-note">お支払いや本人確認など、大事なお知らせは止められません</p>';
    // 登録済みの項目は見るだけにして、「編集する」を押したときだけ入力欄を出す
    const sec = (id, t, on, done, show, form) => box(t, on ? form() : show(), { id, side: on ? (done ? status('編集中', 'wait') : status('未登録', 'wait')) : btn({ label: '編集する', href: url('a-profile', { edit: id }, id), variant: 'sub', size: 's', testid: 'edit-' + id }) }), save = (id, t, k) => `<div class="c-btns">${edit === id ? btn({ label: 'やめる', href: url('a-profile', {}, id), variant: 'sub' }) : ''}${btn({ label: t, submit: true, testid: k })}</div>`;
    tbd('成約の速報は1件ごとか、まとめて送るか'); tbd('アフィリエイターだけの人の本人確認をいつ求めるか');
    return `${top('登録情報・振込先')}${SUI.minorBar('a')}${stats([['本人確認', idn ? '確認中' : fr ? '未提出' : '確認済み', fr ? link(idn ? '確認の状況を見る' : '書類を出す', url('a-identity')) : ''], ['振込先', bk ? '登録済み' : '未登録'], ['インボイス登録番号', '未入力', '任意（販売者と共通）']])}
      ${sec('info', 'アフィリエイターの情報', edit === 'info' || (fr && !Store.af().info), fr && !Store.af().info ? '' : 1, () => dl([['表示名', 'ブログ研究所'], ['個人・法人', A.corp() ? '法人' : '個人・個人事業主'], ['紹介に使うサイト・媒体', fr ? KEPT : 'https://blog.example.com'], ['インボイス登録番号', '未入力']]), () => `<form data-submit="a-info" novalidate><div class="s-two">${field({ name: 'dname', label: '表示名', required: 1, value: 'ブログ研究所', hint: '販売者の画面で、アフィリエイターとして表示されます' })}${field({ name: 'kind', label: '個人・法人', required: 1, type: 'select', value: A.corp() ? 'c' : 'p', options: [['p', '個人・個人事業主'], ['c', '法人']], hint: '個人の方は、報酬から源泉徴収します' })}</div>${field({ name: 'site', label: '紹介に使うサイト・媒体', required: 1, rule: 's-url', value: v('https://blog.example.com'), ph: 'https://', sample: 'https://blog.example.com' })}${field({ name: 'inv', label: 'インボイス登録番号', optional: 1, rule: 's-inv', ph: 'T1234567890123', sample: 'T1234567890123' })}${save('info', '保存する', 'info-do')}</form>`)}
      ${sec('bank', '報酬の振込先', !bk || edit === 'bank', bk, () => dl(fr ? [['振込先', KEPT]] : [['金融機関', '○○銀行'], ['支店', '△△支店'], ['口座の種類', '普通'], ['口座番号', '＊＊＊＊000（下3桁だけ表示）'], ['口座名義', 'サンプル メイギ']]), () => `<form data-submit="a-bank" novalidate>${sb && !bk ? `<p>販売者として登録した振込先（○○銀行 △△支店）を、そのまま使えます　${act('販売者と同じ振込先にする', 'a-bank-same')}</p>` : ''}${bank(bk && !fr)}${save('bank', bk ? '振込先を変更する' : '振込先を登録する', 'bank-do')}</form>`)}
      ${sec('mails', 'メールの受け取り', edit === 'mails', 1, () => dl(MAIL.map(([k, t]) => [t, m[k] ? '受け取る' : '受け取らない'])) + LAST, () => `<form data-submit="a-mails" novalidate>${MAIL.map(([k, t]) => check({ name: k, label: t, checked: m[k] })).join('')}${LAST}${save('mails', '保存する', 'mails-do')}</form>`)}
      ${note('そのほかの手続き', [`登録の名義を別の人・法人へ変えるときは、${link('名義譲渡の手続き', url('a-transfer'))}へ`, Store.isSeller() ? `同じアカウントで販売者としても使えます。${link('販売者の画面へ', url('s-home'))}` : `同じアカウントで販売者としても登録できます。${link('販売をはじめる', url('start-seller'))}`])}`;
  });

  /* A10 名義譲渡 */

  page('a-transfer', '名義譲渡の手続き', () => {
    tbd('名義譲渡の確認にかかる日数'); const back = up('登録情報・振込先', url('a-profile')), flow = '<p class="s-flow">流れ：① 申し込む → ② 名義譲渡合意書を郵送 → ③ Shelfyが書類を確認（不備があればお知らせ）→ ④ 名義を変更</p>';
    if (Store.af().trans) return `${back}${top('名義譲渡の手続き')}${alert('ok', '申し込みを受け付けました', '次は、名義譲渡合意書を郵送してください。書類が届くと、確認を始めます。')}${flow}<div class="c-btns">${btn({ label: '合意書のひな形をダウンロード', action: 'download', data: { f: '名義譲渡合意書.pdf' }, variant: 'sub' })}${btn({ label: 'ホームへ', href: url('a-home') })}</div>`;
    return `${back}${top('名義譲渡の手続き', '登録している名義を、別の個人・法人へ変える手続きです。表示名や振込先だけの変更は「登録情報・振込先」から行えます')}
      <form data-submit="a-transfer" novalidate>${box('いまの名義', `<div class="s-two">${field({ name: 'okind', label: '名義の区分', readonly: 1, value: '個人・個人事業主' })}${field({ name: 'oname', label: '名義（登録している名前・法人名）', readonly: 1, value: '山田 太郎' })}</div><p class="u-note">いまの登録内容が入っています</p>`)}
      ${box('新しい名義', `<div class="s-two">${field({ name: 'nkind', label: '名義の区分', required: 1, type: 'select', options: [['', '選んでください'], ['c', '法人'], ['p', '個人・個人事業主']] })}${field({ name: 'nname', label: '新しい名義（名前・法人名）', required: 1, ph: '例：合同会社ヤマダ', sample: '合同会社ヤマダ' })}<div class="c-field"><p class="s-lab">新しい名義の人の本人確認書類・登記簿<span class="c-tag c-tag--must">必須</span></p><div class="s-slot"><button type="button" class="s-drop" id="f-doc" data-label="本人確認書類・登記簿" data-action="s-pick"><b>ファイルを選ぶ</b><small>スマホで撮影も可</small></button><p class="c-field__e" id="f-doc-e"></p></div></div>${field({ name: 'sent', label: '名義譲渡合意書を郵送した日', type: 'date', hint: '送ったら入力' })}</div>`)}
      ${flow}${check({ name: 'agree', required: 1, html: `<a class="c-link" href="${url('terms')}" target="_blank" rel="noopener">規約</a>と<a class="c-link" href="${url('privacy')}" target="_blank" rel="noopener">プライバシーポリシー</a>に同意して申し込みます` })}${btn({ label: '申し込む', submit: true, testid: 'trans-do' })}</form>`;
  }, { check: () => [['f-doc', picked('doc') ? '' : '書類を選んでください']] });

  /* A07 無料オファー */
  page('a-offers', '無料オファーを紹介する', () => {
    const l = A.offers(), stop = l.some(o => o.stop); tbd('同じ人の重複登録など、報酬にしない登録の判定基準');
    return `${top('無料オファーを紹介する', '販売者が作った無料オファーを紹介して、登録1件ごとに報酬を受け取れます')}
      ${stop ? alert('warn', '山田コンテンツの無料オファーは、報酬の付与が止まっています', '販売者の前払い残高がなくなったためです。止まっている間の登録は、報酬になりません。') : ''}
      ${stats([['今月の登録', l.reduce((a, o) => a + o.n, 0) + '件'], ['今月の報酬見込み', y(A.offerPay()), '確定前']])}
      ${table([['オファー'], ['販売者'], ['募集期間'], ['報酬', 'n'], ['今月の登録', 'n'], ['']], l.map(o => [link(o.t, url('offer', { id: o.id, from: UI.here() })), o.s, `${o.from.slice(5)}〜${o.to.slice(2)}`, o.pay ? `1登録 ${y(o.pay)}<br><small>${o.how === 'auto' ? '自動で確定' : '販売者が確かめて確定'}</small>` : 'なし', o.n || '—', A.over(o) ? status('募集終了', 'off') : o.stop ? status('報酬の付与を停止中', 'wait') : o.pay ? btn({ label: 'リンクを作る', action: 'open', data: { for: 'd-' + o.id }, size: 's', testid: 'offer-' + o.id }) : '報酬なし']), '無料オファー')}
      ${note('無料オファーについて', ['無料オファーを作るのは販売者です。アフィリエイターは、リンクを作って紹介します', '商品の購入につながらなくても、登録されれば報酬になります', '販売者の前払い残高がなくなると、報酬の付与が止まります（この画面でお知らせします）', '同じ人の重複登録や、自分での登録は報酬になりません'])}
      ${l.filter(o => o.pay && !o.stop).map(o => dialog('d-' + o.id, '紹介リンク', `<p><b>${o.t}</b>（1登録 ${y(o.pay)}）</p>${copyRow(o.url, 'u-' + o.id)}<ul class="c-dots">${RULE.map(x => `<li>${x}</li>`).join('')}</ul>`, btn({ label: '閉じる', action: 'close', variant: 'sub' }))).join('')}`;
  });

  /* A11 特典を付ける */
  page('a-gift', '特典を付ける', () => {
    const id = q().get('id') || 'p01', o = A.offer(id); if (!o || !A.has(id)) return `${up(NAV, url('a-link'))}${top('特典を付ける')}${empty('先に紹介リンクを作ってください', '', btn({ label: '紹介する商品を探す', href: url('a-find') }))}`;
    const g = A.gift(id), how = g ? g.how : 'file'; tbd('特典の事前確認（審査）をするか'); tbd('特典についての問い合わせを、だれが受けるか');
    return `${up(o.p.name, url('a-link', { id }))}${top(g ? '特典を直す' : '特典を登録する', '登録すると、通常のリンクとは別の「特典付きリンク」が自動で発行されます。1つの商品に1つ登録できます')}
      <form class="c-box" data-submit="a-gift" data-id="${id}" novalidate>${field({ name: 'gt', label: '特典の名前', required: 1, max: 100, value: g ? g.t : '', ph: '例：見出しの型 30選', hint: '100文字まで', sample: '見出しの型 30選' })}${field({ name: 'gb', label: '説明', required: 1, type: 'textarea', rows: 3, value: g ? g.b : '', ph: '何が手に入るか', hint: '購入した人に表示されます', sample: 'すぐ使える見出しの例を30個まとめました。' })}
      ${choice('how', '渡し方', [['file', 'ファイル'], ['text', 'テキスト（URL・合言葉など）']], how, 's-choice--2')}
      <div data-how="file"${how === 'file' ? '' : ' hidden'}><p class="s-lab">ファイル<span class="c-tag c-tag--must">必須</span></p><div class="s-slot"><button type="button" class="s-drop" id="f-gfile" data-label="ファイル" data-action="s-pick"${g && g.how === 'file' ? ' data-on="1"' : ''}><b>ファイルを選ぶ</b><small>${g && g.how === 'file' ? `✓ ${esc(g.t)}.pdf（登録済み。選び直すと入れ替わります）` : 'PDF・画像・ZIP（100MBまで）'}</small></button><p class="c-field__e" id="f-gfile-e"></p></div></div>
      <div data-how="text"${how === 'text' ? '' : ' hidden'}><div class="c-field"><label for="f-gx">渡す内容<span class="c-tag c-tag--must">必須</span></label><textarea id="f-gx" name="gx" rows="3" aria-describedby="f-gx-e" data-sample="https://example.com/gift　合言葉：みだし30">${esc(g && g.how === 'text' ? g.x : '')}</textarea><p class="c-field__e" id="f-gx-e"></p></div></div>
      <div class="s-edit__b">${g ? btn({ label: '特典を消す', action: 'open', data: { for: 'd-gdel' }, variant: 'danger', testid: 'gift-del' }) : '<span></span>'}${btn({ label: g ? '保存する' : '特典を登録する', submit: true, testid: 'gift-do' })}</div></form>
      ${note('特典の届き方', ['「特典付きリンク」から購入した人だけに届きます。通常のリンクから購入した人には届きません', '支払いが確認できると、購入者の「購入した商品」に「アフィリエイターからの特典」として出ます', '販売者が付けた特典とは分けて表示されます', '内容を変えると、すでに買った人にも新しい内容が出ます'])}
      ${g ? dialog('d-gdel', '特典を消しますか？', `<p><b>${esc(g.t)}</b></p><p>特典付きリンクは、特典の付かない通常のリンクとして働くようになります。すでに買った人の画面からも特典が消えます。元に戻せません。</p>`, btn({ label: 'やめる', action: 'close', variant: 'sub' }) + btn({ label: '消す', action: 'a-gift-del', data: { id }, variant: 'danger', testid: 'gift-del-do' })) : ''}`;
  }, { input(el) { if (el.name === 'how') APP.$$('[data-how]').forEach(e => { e.hidden = e.dataset.how !== el.value; }); }, check: () => { const f = document.querySelector('[data-submit=a-gift]'); if (!f) return []; const t = f.how.value === 'text'; return [['f-gfile', !t && !picked('gfile') ? 'ファイルを選んでください' : ''], ['f-gx', t && !f.gx.value.trim() ? '入力してください' : '']]; } });

  /* A12 招待 */
  page('a-invite', 'アフィリエイターを招待する', () => {
    const l = A.invites(), now = l.filter(x => x[1].startsWith('2026/12')).length; tbd('2ティア報酬が続く期間と、招待した人が退会したときの扱い');
    return `${top('アフィリエイターを招待する', '招待した人が商品を紹介して売れると、あなたにも2ティア報酬が入ります')}
      ${box('あなた専用の招待リンク', `${copyRow('https://shelfy.example/invite/' + (A.fresh() ? 'nw-3c71' : 'blog-lab'), 'u-inv')}<p class="u-note">このリンクから登録した人が、あなたの招待した人になります</p>`)}
      ${stats([['招待したアフィリエイター', l.length + '人', now ? `今月 +${now}人` : ''], ['2ティア報酬（確定）', y(A.tierDone()), '返金を引いた額'], ['2ティア報酬（未確定）', y(A.tierOpen()), '今月分']])}
      <section class="s-sec"><h2>招待した人</h2>${l.length ? table([['アフィリエイター'], ['登録した日'], ['直近30日の成約', 'n'], ['これまでの成約', 'n']], l.map(x => [`<b>${x[0]}</b>`, x[1], x[2] + '件', x[3] + '件']), '招待した人') : empty('まだ招待した人はいません')}</section>
      ${note('2ティア報酬について', ['割合は、販売者が商品ごとに決めます（0〜10%）', '招待した人の名前と件数だけが見えます。売上や報酬の額は見えません'])}`;
  });

  /* A13 メッセージ */
  page('a-messages', 'メッセージ', () => {
    const out = q().get('kind') === 'sent', l = A.inbox(), s = A.sent(), un = A.unread().length, w = (m, t) => m.open ? `<b>${t}</b>` : `<span class="a-read">${t}</span>`;
    return `${top('メッセージ', '販売者からのお知らせとやりとり、Shelfyへの問い合わせの履歴です', (A.made().length ? btn({ label: '販売者に送る', href: url('a-message-new'), variant: 'sub', testid: 'aff-ask' }) : '') + btn({ label: 'Shelfyに問い合わせる', href: url('contact'), variant: 'sub', testid: 'to-shelfy' }))}
      ${UI.tabs([[`受信（${un ? `未読${un}` : l.length}件）`, url('a-messages'), !out], [`送信履歴（${s.length}件）`, url('a-messages', { kind: 'sent' }), out]], 'メッセージの種類')}
      ${out ? (s.length ? table([['送った日時'], ['宛先'], ['件名'], ['内容'], ['']], s.map(m => [m.at, m.shelfy ? 'Shelfy（運営）' : `${esc(m.who)}<br><small>販売者</small>`, (m.re ? '返事：' : '') + esc(m.t), `<span class="a-cut">${esc(m.body)}</span>`, link('見る', url('a-message', { id: m.id }), { testid: 'sent-' + m.id })]), '送信履歴') : empty('送ったメッセージはまだありません', '<p>販売者への連絡と、Shelfyへの問い合わせが、ここに残ります</p>'))
        : l.length ? table([['状態'], ['販売者'], ['件名'], ['届いた日'], ['']], l.map(m => [m.open ? status('未読', 'on') : m.back ? status('返事済み') : status('既読', 'off'), w(m, esc(m.who)), w(m, esc(m.t)), w(m, m.day), link('読む', url('a-message', { id: m.id }), { testid: 'msg-' + m.id })]), '受信したメッセージ') : empty('まだメッセージはありません', '<p>紹介している商品の販売者からお知らせが届くと、ここに出ます</p>')}
      <p class="u-note">${out ? 'Shelfyからのお返事は、メールで届きます' : `メールで受け取るかどうかは、${link('登録情報・振込先', url('a-profile', {}, 'mails'))}で変えられます`}</p>`;
  });

  /* A14 メッセージを読む・返事 */
  page('a-message', 'メッセージを読む', () => {
    const m = A.messages().concat(A.toShelfy()).find(x => x.id === (q().get('id') || 'm1')), back = up('メッセージ', url('a-messages')); if (!m) return `${back}${top('メッセージ')}${empty('このメッセージは見つかりませんでした', '', btn({ label: 'メッセージの一覧へ', href: url('a-messages') }))}`;
    if (m.shelfy) return `${up('送信履歴', url('a-messages', { kind: 'sent' }))}${top(m.t)}${box('', dl([['宛先', 'Shelfy（運営）'], ['送った日時', m.l[0][1]]]))}${talk(m.l, 'you', ['ブログ研究所（あなた）', 'Shelfy'])}<p class="u-note">Shelfyからのお返事は、2営業日以内にメールで届きます</p><div class="c-btns">${btn({ label: '送信履歴へ戻る', href: url('a-messages', { kind: 'sent' }) })}${btn({ label: 'もう一度問い合わせる', href: url('contact'), variant: 'sub' })}</div>`;
    if (m.open) Store.af({ read: Object.assign({}, Store.af().read, { [m.id]: m.got }) });   // 開いたら既読にする
    return `${back}${top(m.t)}${box('', dl([['相手', m.who + '（販売者）'], ['商品', m.p ? link(DATA.product(m.p).name, url('a-link', { id: m.p })) : '—']]))}
      ${talk(m.l, 'you', ['ブログ研究所（あなた）', esc(m.who)])}
      <form class="c-box" data-submit="a-reply" data-id="${m.id}" novalidate><h2>返事を書く</h2>${field({ name: 'body', label: '返事', required: 1, type: 'textarea', ph: '返事を書いてください', sample: 'ご連絡ありがとうございます。新しいバナーを使って紹介します。' })}${attach()}${btn({ label: '返事を送る', submit: true, testid: 'reply' })}<p class="u-note">返事は、この販売者だけに届きます</p></form>`;
  });

  /* A15 本人確認の書類を出す。販売者で確認が済んでいれば要らない */
  page('a-identity', '本人確認の書類を出す', () => {
    const back = up('登録情報・振込先', url('a-profile')), sent = A.fresh() && !q().get('edit') ? Store.af().idn || Store.sel().idn : 0; tbd('アフィリエイターだけの人の本人確認をいつ求めるか'); tbd('本人確認の外部サービスは第2フェーズ');
    if (!A.fresh()) return `${back}${top('本人確認の書類を出す')}${alert('ok', '本人確認は済んでいます', '販売者として確認が済んでいるため、アフィリエイターの書類は要りません。')}<div class="c-btns">${btn({ label: '登録情報・振込先へ', href: url('a-profile') })}</div>`;
    // 出したあとは、入力の画面と見分けがつくように、見出しから変える
    if (sent) return `${back}${top('書類を受け付けました', '確認には2〜3営業日かかります。終わるとメールでお知らせします')}${SUI.minorBar('a')}
      <ol class="s-start"><li class="is-ok"><i aria-hidden="true">✓</i><div><h2>書類を出す</h2><p>2026/12/17 に受け付けました</p></div>${status('済み', 'on')}</li><li><i aria-hidden="true">2</i><div><h2>Shelfyが確認する</h2><p>いまはここです。することはありません</p></div>${status('確認中', 'wait')}</li><li><i aria-hidden="true">3</i><div><h2>確認が終わる</h2><p>足りないところがあるときは、メールとホームでお知らせします</p></div>${status('まだです', 'off')}</li></ol>
      ${note('確認を待っている間', ['商品を探すこと、紹介リンクを作ること、振込先を登録することはできます', '報酬の受け取りは、確認が終わってから始まります。待っている間に発生した報酬も、あとで受け取れます'])}<div class="c-btns">${SUI.minor() && SUI.minor() !== 'ok' ? btn({ label: '生年月日を直す', href: url('a-identity', { edit: 1 }), variant: 'sub' }) : ''}${btn({ label: '登録情報・振込先へ', href: url('a-profile'), variant: 'sub' })}${btn({ label: 'ホームへ', href: url('a-home'), testid: 'idn-home' })}</div>`;
    return `${back}${top('本人確認の書類を出す', '報酬を受け取るために必要です。確認には2〜3営業日かかります')}<form data-submit="a-identity" novalidate>${box('本人確認の書類', SUI.idForm())}${btn({ label: '書類を出す', submit: true, testid: 'id-send' })}</form>
      ${note('本人確認について', ['販売者としても使うときは、同じ書類で確認します。もう一度出す必要はありません', '振込先の口座は、本人確認と同じ名義にしてください'])}`;
  }, { check: () => (document.getElementById('f-front') ? SUI.birthNg().concat(SUI.idNg()) : []) });

  /* A17 保護者の同意書（18歳未満の方）。販売者の画面と共通 */
  page('a-consent', '保護者の同意書', () => SUI.consent('a'), { check: SUI.consentNg });

  /* A16 販売者に送る */
  page('a-message-new', '販売者に送る', () => {
    const l = A.made(), back = up('メッセージ', url('a-messages'));
    if (!l.length) return `${back}${top('販売者に送る')}${empty('まだ紹介している商品はありません', '<p>紹介リンクを作った商品の販売者に、メッセージを送れます</p>', btn({ label: '紹介する商品を探す', href: url('a-find') }))}`;
    return `${back}${top('販売者に送る', '紹介している商品について、販売者に質問や相談ができます')}<form class="c-box" data-submit="a-ask" novalidate>${field({ name: 'item', label: '商品（販売者）', required: 1, type: 'select', value: l.includes(q().get('id')) ? q().get('id') : '', options: [['', '選んでください']].concat(l.map(p => [p, `${DATA.product(p).name}（${DATA.sellers[DATA.product(p).seller].name}）`])) })}${field({ name: 'subj', label: '件名', required: 1, max: 60, ph: '例：紹介文の確認のお願い', sample: '紹介文の確認のお願い' })}${field({ name: 'body', label: '本文', required: 1, type: 'textarea', ph: '本文を書いてください', sample: '紹介文に受講者の声を引用してもよいですか。' })}${attach()}${btn({ label: '送る', submit: true, testid: 'ask-do' })}<p class="u-note">相手の「メッセージ」の画面とメールに届きます。あなたのメールアドレスは相手に表示されません</p></form>`;
  });
})();
