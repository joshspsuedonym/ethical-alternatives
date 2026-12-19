(() => {
  'use strict';
  const D = window.EA;
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const ext = (url, text) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>`;
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

  // score: ownership and commitments add up, serious problems take points off
  const score = c => Math.max(0, Math.min(10, Object.keys(c.tags).reduce((p, t) => p + D.tags[t].pts, 0) - (c.catches || []).reduce((p, x) => p + x.minus, 0)));
  const rating = n => n >= 6 ? 'Excellent' : n >= 4 ? 'Strong' : 'Good';
  const owner = c => Object.keys(c.tags).find(t => D.tags[t].own);
  const OWN_LABEL = { wcoop: 'Owned by its workers', fcoop: 'Owned by farmers', esop100: 'Owned by its employees', esopmaj: 'Mostly owned by its employees', steward: 'Owned for a mission', ccoop: 'Owned by its customers', union: 'Part-owned by a union' };

  const state = { q: '', cat: '', own: '' };
  const isPrivate = c => Object.keys(c.tags).some(t => D.tags[t].privacy);
  const privPts = c => Object.keys(c.tags).filter(t => D.tags[t].privacy).length;
  const PC = D.privacyCats;
  const catName = k => D.categories[k] || (PC[k] && PC[k].name) || '';
  const privacyView = () => state.cat === 'privacy' || !!PC[state.cat];

  function matches(c, words) {
    if (state.cat === 'privacy' ? !isPrivate(c) : state.cat && !c.cat.includes(state.cat)) return false;
    if (PC[state.cat] && !isPrivate(c)) return false;
    if (state.own && owner(c) !== state.own) return false;
    if (!words) return true;
    const hay = ' ' + norm([c.name, c.what, ...c.instead, ...c.cat.map(catName)].join(' ')) + ' ';
    const terms = norm(words).split(' ').filter(w => w && !['my', 'a', 'the', 'an', 'for', 'to', 'buy', 'buying', 'replace', 'instead', 'of'].includes(w));
    if (!terms.length) return true;
    // a phrase match ("bank of america") or every remaining word matches the start of a word
    if (hay.includes(' ' + norm(words) + ' ')) return true;
    return terms.every(t => hay.includes(' ' + t) || hay.includes(' ' + t.replace(/s$/, '')));
  }

  function card(c) {
    const n = score(c), o = owner(c);
    const why = Object.entries(c.tags).map(([t, text]) => `<li><span class="tag">${esc(D.tags[t].name)} <em>+${D.tags[t].pts}</em></span><span>${esc(text)}</span></li>`).join('');
    const know = (c.catches || []).map(x => `<p>${esc(x.text)}${x.minus ? ` <span class="muted">(−${x.minus})</span>` : ''}</p>`).join('');
    return `<article class="co" id="co-${esc(c.id)}">
      <div class="co-h">
        <div>
          <h3><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.name)}</a></h3>
          <p class="sub">${esc(c.what)} · ${esc(c.where)}</p>
        </div>
        <div class="score" aria-label="Score ${n} out of 10, ${rating(n)}"><b>${n}<small>/10</small></b><span>${rating(n)}</span>
          <div class="meter" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div></div>
      </div>
      ${o ? `<div><span class="own">${esc(OWN_LABEL[o])}</span></div>` : ''}
      <ul class="why">${why}</ul>
      ${know ? `<div class="know"><b>Worth knowing</b>${know}</div>` : ''}
      <details class="src"><summary>Sources (${c.sources.length})</summary><ul>${c.sources.map(([u, t]) => `<li>${ext(u, t)}</li>`).join('')}</ul></details>
    </article>`;
  }

  function render() {
    const words = state.q.trim();
    // in privacy views, the most private come first; otherwise the highest score
    const list = D.companies.filter(c => matches(c, words)).sort((a, b) => (privacyView() ? privPts(b) - privPts(a) : 0) || score(b) - score(a) || a.name.localeCompare(b.name));
    const nw = norm(words);
    const loc = D.local.filter(l => (state.cat && l.cat === state.cat) || (nw && l.words.some(w => nw.includes(w))));
    let html = '';
    if (list.length) {
      const what = words ? `for “${esc(words)}”` : state.cat === 'privacy' ? 'that put privacy first' : state.cat ? `in ${esc(catName(state.cat))}` : '';
      const clear = PC[state.cat] ? ` <button type="button" class="lnk" data-clear>Show everything</button>` : '';
      html += `<p class="count">${list.length} ${list.length === 1 ? 'alternative' : 'alternatives'}${what ? ' ' + what : ''}, ${privacyView() ? 'most private first' : 'best first'}.${clear}</p>`;
      html += list.map(card).join('');
    } else {
      html += `<div class="empty"><h3>Nothing listed for “${esc(words || catName(state.cat) || 'privacy first')}” yet</h3>
        <p>This list is small on purpose: every company has to be checked against sources. Try a broader word like “food” or “clothes”, look in the directories below, or use the five questions to check a company yourself.</p></div>`;
    }
    if (loc.length) html += `<p class="count">Also worth a look: ${loc.map(l => `${esc(l.name.toLowerCase())} near you (${ext(l.url, l.link)})`).join('; ')}.</p>`;
    $('#results').innerHTML = html;
  }
  const setCat = k => {
    state.cat = k;
    cats.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.cat === k || (!!PC[k] && x.dataset.cat === 'privacy'))));
    render();
  };
  $('#results').addEventListener('click', e => { if (e.target.closest('[data-clear]')) setCat(''); });

  // controls
  const cats = $('#cats');
  cats.innerHTML = `<button type="button" class="chip" data-cat="" aria-pressed="true">All</button><button type="button" class="chip" data-cat="privacy" aria-pressed="false">Privacy first</button>` +
    Object.entries(D.categories).filter(([k]) => D.companies.some(c => c.cat.includes(k))).map(([k, v]) => `<button type="button" class="chip" data-cat="${k}" aria-pressed="false">${esc(v)}</button>`).join('');
  cats.addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) setCat(b.dataset.cat); });
  const ownSel = $('#own');
  const OWN_OPT = { wcoop: 'Its workers', fcoop: 'Farmers', esop100: 'Its employees (all)', esopmaj: 'Its employees (most)', steward: 'A nonprofit or mission trust', ccoop: 'Its customers', union: 'A union (in part)' };
  ownSel.innerHTML += Object.entries(OWN_OPT).filter(([k]) => D.companies.some(c => owner(c) === k)).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('');
  ownSel.addEventListener('change', () => { state.own = ownSel.value; render(); });
  $('#q').addEventListener('input', e => { state.q = e.target.value; render(); });

  // privacy first: one card per need, with its most private picks
  const privList = k => D.companies.filter(c => c.cat.includes(k) && isPrivate(c)).sort((a, b) => privPts(b) - privPts(a) || score(b) - score(a) || a.name.localeCompare(b.name));
  $('#privacy-list').innerHTML = Object.entries(PC).filter(([k]) => privList(k).length).map(([k, p]) => {
    const all = privList(k), top = all.slice(0, 3);
    return `<div class="loc"><h3>${esc(p.name)}</h3><p class="muted">Instead of ${esc(p.instead)}</p>
    <ul class="picks">${top.map(c => `<li><b>${esc(c.name)}</b><span class="muted">${Object.keys(c.tags).filter(t => D.tags[t].privacy).map(t => esc(D.tags[t].name)).join(', ')}</span></li>`).join('')}</ul>
    <p><button type="button" class="lnk" data-pcat="${k}">${all.length > top.length ? `See all ${all.length}` : 'See the details'}</button></p></div>`;
  }).join('');
  $('#privacy-count').textContent = D.companies.filter(isPrivate).length;
  $('#privacy-list').addEventListener('click', e => {
    const b = e.target.closest('[data-pcat]'); if (!b) return;
    $('#q').value = state.q = '';
    setCat(b.dataset.pcat);
    $('#results').scrollIntoView();
  });

  // static sections
  $('#local-list').innerHTML = D.local.map(l => `<div class="loc"><h3>${esc(l.name)}</h3><p>${esc(l.text)}</p><p>${ext(l.url, l.link)}</p></div>`).join('');
  $('#check-list').innerHTML = D.checks.map(([h, p]) => `<li><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('');
  $('#pts').innerHTML = Object.values(D.tags).sort((a, b) => b.pts - a.pts).map(t => `<tr><td>${esc(t.name)}</td><td>+${t.pts}</td><td>${esc(t.blurb)}</td></tr>`).join('');
  const d = new Date(D.checked + 'T12:00:00');
  $('#checked').textContent = d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  $('#checked').dateTime = D.checked;

  render();
})();
