/* ===== 確認用の帯 =====
   本番の画面には出ないもの。製品の部品（#app）とは別の場所に置く。?clean=1 を付けると隠れる。 */
window.CheckBar = (function () {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let opened = false;
  function info(name) {
    const all = SCREENS.flatMap(g => g[1]).filter(s => s[1] === name);
    if (name === 'contact') return all[new URLSearchParams(location.search).get('to') === 'seller' ? 1 : 0];
    return all[0] || ['P', name, name, '—', '—', '', '', [], []];
  }
  function render(name) {
    const box = document.getElementById('check'); if (new URLSearchParams(location.search).get('clean') === '1') { box.innerHTML = ''; return; }
    const s = info(name), st = Store.get(), opt = (l, v) => l.map(([k, t]) => `<option value="${k}"${k === (v || '') ? ' selected' : ''}>${t}</option>`).join('');
    box.innerHTML = `<details class="k-bar"${opened ? ' open' : ''}><summary><b>確認用モック</b>（デザインはG案・動くのは見た目だけ）<span>${s[0]} ${esc(s[2])}</span></summary><div class="k-bar__in">
      <div><h2>状態を切り替える</h2><label>利用者<select data-k="user">${opt([['', '未ログイン'], ['member', '会員（購入済みあり）'], ['new', '登録したばかり'], ['newseller', '販売をはじめたばかり'], ['newaff', 'アフィリエイトをはじめたばかり']], st.user === 'new' && document.body.dataset.page.startsWith('a-') && st.aff ? 'newaff' : st.user === 'new' && st.seller ? 'newseller' : st.user === 'new' && st.aff ? 'newaff' : st.user)}</select></label>
        <label>わざと失敗させる<select data-k="fail">${opt([['', 'しない'], ['net', '通信の失敗'], ['login', 'ログインの失敗'], ['card', 'カードが使えない']], st.fail)}</select></label>
        <p><button type="button" data-k="fill">入力欄に見本を入れる</button><button type="button" data-k="reset">はじめの状態に戻す</button></p></div>
      <div><h2>この画面のほかの状態</h2><ul>${s[7].map(([t, u]) => `<li><a href="${s[1]}.html${esc(u)}">${esc(t)}</a></li>`).join('') || '<li>なし</li>'}</ul></div>
      <div><h2>まだ決まっていないこと</h2><ul>${s[8].map(o => `<li><b>${o}</b> ${esc(OPENS[o][0])}<br><small>仮の動き：${esc(OPENS[o][1])}</small></li>`).join('') || (window.TBD.length ? '' : '<li>この画面にはありません</li>')}${window.TBD.map(t => `<li>${esc(t)}</li>`).join('')}</ul><p>WF：パソコン ${s[3]}　スマホ ${s[4]}</p></div></div></details><a class="k-bar__all" href="index.html">画面一覧</a>`;
  }
  document.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('k-bar')) opened = e.target.open; }, true);
  document.addEventListener('change', e => {
    const k = e.target.dataset.k; if (!e.target.closest('#check')) return;
    if (k === 'user') { e.target.value ? Store.prepare(e.target.value) : Store.set({ user: null }); location.reload(); }
    if (k === 'fail') Store.set({ fail: e.target.value });
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('#check button'); if (!b) return;
    if (b.dataset.k === 'reset') { Store.reset(); location.href = 'top.html'; }
    if (b.dataset.k === 'fill') (document.querySelector('dialog[open]') || document.querySelector('main')).querySelectorAll('form input, form textarea, form select').forEach(el => {
      if (el.readOnly || el.type === 'radio' || el.type === 'search' || el.closest('dialog:not([open])') || 'nofill' in el.dataset) return;
      if (el.type === 'checkbox') { if ('required' in el.dataset && !el.checked) el.click(); return; }
      if (!el.value) el.value = el.dataset.sample ? el.dataset.sample : el.tagName === 'SELECT' ? (el.options[1] || el.options[0]).value : el.dataset.rule === 'mail' ? 'yamada@example.com' : el.type === 'password' ? 'sample-0000' : el.tagName === 'TEXTAREA' ? '見本の文章です。' : '山田 太郎';
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
  });
  return { render };
})();
