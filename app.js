(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const br = t => esc(t).replace(/\r?\n/g, '<br>');
  let S = window.SITE;

  // 깃페이지스 체험판: 관리자 데모에서 저장한 내용이 이 브라우저에 있으면 덧입힌다
  if (window.DEMO) {
    try { S = JSON.parse(localStorage.getItem('site-demo')) || S; } catch { /* 저장된 값이 깨졌으면 기본값 사용 */ }
    if (S !== window.SITE) {
      const at = p => p.split('.').reduce((o, k) => o?.[k], S) ?? '';
      $$('[data-k]').forEach(el => { const v = at(el.dataset.k); el.hidden = v === ''; el.innerHTML = br(v); });
      $$('[data-ph]').forEach(el => { el.placeholder = at(el.dataset.ph); });
      $$('[data-srcset]').forEach(el => { el.srcset = at(el.dataset.srcset); });
      $$('[data-src]').forEach(el => { el.src = at(el.dataset.src); });
      $$('[data-bg]').forEach(el => el.style.setProperty('--photo', `url("${at(el.dataset.bg)}")`));
      $$('[data-tel]').forEach(el => { el.href = 'tel:' + S.site.phone.replace(/[^0-9+]/g, ''); });
      if (/^https?:/.test(S.site.kakao)) $$('[data-kakao]').forEach(el => { el.href = S.site.kakao; el.target = '_blank'; el.rel = 'noopener'; });
      ['best', 'gift', 'why', 'faq', 'review'].forEach(k => { $('#' + k).hidden = !S[k].show; });
      (S.order || []).forEach(k => $('#main').append($('#' + k)));
      $('#main').append($('#sale'), $('#consult')); $('#sale-en').innerHTML = esc(S.best.saleLabel).replace(/ (\S+)$/, ' <b>$1</b>');
      document.title = S.site.title; document.documentElement.style.setProperty('--accent', S.site.color);
    }
  }
  const on = list => list.filter(x => x.show !== false);
  const products = on(S.products), gifts = S.gift.wait ? [] : on(S.gifts), reviews = on(S.reviews);

  $('#prod').innerHTML = on(S.needs).map(n => n.text).map(n => `<option>${esc(n)}</option>`).join('');

  // 상품을 누르면 신청서에 그 제품의 사진과 요금을 적어 둔다
  const picked = $('#picked'); $('span', picked).textContent = S.form.picked;
  const choose = p => { $('b', picked).textContent = $('input', picked).value = p?.name || ''; $('em', picked).textContent = p ? `월 ${p.promo}원` : ''; const im = $('img', picked); im.hidden = !p?.img; if (p?.img) im.src = p.img; picked.hidden = !p;
    $$('.item').forEach(el => el.classList.toggle('on', products[el.dataset.i] === p)); };
  $('button', picked).addEventListener('click', () => { choose(); $('#prod').focus(); });

  // 첫 상품은 크게, 나머지는 사진 카드로. 카드 전체가 신청서로 이어진다
  const price = p => `<span class="pr">${p.price ? `<span class="was num">월 ${esc(p.price)}원</span>` : ''}<span class="now num">월<b>${esc(p.promo)}</b>원</span></span>`;
  const off = p => { const n = t => +String(t).replace(/[^0-9]/g, ''), d = n(p.price) - n(p.promo); return n(p.price) && n(p.promo) && d > 0 ? `<span class="off num">월 ${d.toLocaleString('ko-KR')}원 할인</span>` : ''; };
  const pic = (p, first) => p.img ? `<img src="${esc(p.img)}" alt="" width="640" height="640"${first ? ' fetchpriority="high"' : ''}>` : '<span class="slot-box"></span>';
  $('#goods').innerHTML = products.map((p, i) => { const B = S.best;
    return i ? `<a class="item" href="#consult" data-i="${i}">${pic(p)}<span class="tx"><small>${esc(p.group)}</small><span class="nm">${esc(p.name)}</span>${off(p)}${price(p)}</span><span class="ask">${esc(S.dock.form)}</span></a>`
      : `<a class="item first" href="#consult" data-i="0"><span class="tx"><small>${esc(p.group)}</small><span class="nm">${esc(p.name)}</span>${off(p)}${price(p)}</span>${pic(p, true)}<span class="btn btn-main">${esc(B.button)}</span></a>`; }).join('');
  $('#goods').style.setProperty('--rows', Math.max(1, Math.ceil((products.length - 1) / 3))); // PC 에서 첫 상품이 차지할 줄 수
  $('#goods').addEventListener('click', e => { const c = e.target.closest('.item'); if (c) choose(products[c.dataset.i]); });

  // 사은품이 정해지기 전에는 빈 틀을 보여 주고, 관리자에서 올리면 그 자리에 채워진다
  const slot = '<span class="slot-box" aria-hidden="true"><i class="ph ph-gift"></i></span>';
  $('#gifts').innerHTML = !gifts.length ? Array.from({ length: 7 }, () => `<div class="gift wait">${slot}<span class="gn">${esc(S.gift.empty)}</span></div>`).join('') : gifts.map(g => {
    const m = g.name.match(/^\[(.+?)\]\s*(.+)$/);
    return `<div class="gift">${g.img ? `<img src="${esc(g.img)}" alt="" width="480" height="480" loading="lazy">` : slot}${m ? `<span class="br">${esc(m[1])}</span>` : ''}<span class="gn">${esc(m ? m[2] : g.name)}</span></div>`;
  }).join('');
  // 후기: 옆으로 계속 흐른다. 손을 대거나 마우스를 올리면 멈추고, 직접 넘길 수도 있다
  const card = r => `<article class="review">${r.img ? `<img${/^img\/p_/.test(r.img) ? ' class="cut"' : ''} src="${esc(r.img)}" alt="${esc(r.product)} 설치 사진" width="560" height="420">` : slot}<div class="tx">
    ${S.review.badge ? `<b class="bdg">${esc(S.review.badge)}</b>` : ''}<span class="stars" role="img" aria-label="별점 ${+r.star || 5}점">${'<i class="ph-fill ph-star" aria-hidden="true"></i>'.repeat(Math.min(5, +r.star || 5))}</span>
    <p class="pd">${esc([r.product, r.date].filter(Boolean).join(', '))}</p><p class="bd">${br(r.text)}</p></div></article>`;
  const flow = $('#reviews'), hold = $('#hold');
  if (reviews.length) {
    // 화면을 채울 만큼 되풀이한 묶음을 두 번 이어 붙여, 끝에서 처음으로 돌아가도 이음매가 보이지 않는다
    const half = Array.from({ length: Math.ceil(6 / reviews.length) }, () => reviews).flat();
    flow.innerHTML = [...half, ...half].map(card).join('');
    $$('.review', flow).forEach((el, i) => { if (i >= reviews.length) el.setAttribute('aria-hidden', 'true'); });
    let on = !matchMedia('(prefers-reduced-motion: reduce)').matches, seen = false, busy = false, pos = 0, last = 0, raf = 0, wait = 0;
    const loop = () => flow.children[half.length].offsetLeft - flow.children[0].offsetLeft;
    const step = t => { raf = 0; if (!on || !seen || busy) { last = 0; return; }
      if (last) { pos += Math.min(t - last, 50) * .04; const w = loop(); if (pos >= w) pos -= w; flow.scrollLeft = pos; } last = t; raf = requestAnimationFrame(step); };
    const run = () => { if (!raf) { pos = flow.scrollLeft; raf = requestAnimationFrame(step); } };
    const stop = () => { clearTimeout(wait); busy = true; }, go = ms => { clearTimeout(wait); wait = setTimeout(() => { busy = false; run(); }, ms); };
    flow.addEventListener('pointerenter', stop); flow.addEventListener('pointerleave', e => go(e.pointerType === 'mouse' ? 0 : 1500));
    flow.addEventListener('touchstart', stop, { passive: true }); flow.addEventListener('touchend', () => go(1500), { passive: true }); flow.addEventListener('touchcancel', () => go(1500), { passive: true });
    flow.addEventListener('focus', stop); flow.addEventListener('blur', () => go(0));
    const draw = () => { hold.innerHTML = `<i class="ph ph-${on ? 'pause' : 'play'}" aria-hidden="true"></i>`; hold.setAttribute('aria-label', on ? '후기 움직임 멈추기' : '후기 움직이기'); };
    hold.addEventListener('click', () => { on = !on; draw(); if (on) { busy = false; run(); } }); draw();
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) run(); }).observe(flow);
  }
  $('#benefits').innerHTML = on(S.benefits).map((b, i) => `<li style="--i:${i}"><i class="ph ph-${esc(b.icon)}" aria-hidden="true"></i><h3>${br(b.title)}</h3><p>${br(b.text)}</p></li>`).join('');
  $('#faqs').innerHTML = on(S.faqs).map((f, i) => `<details${i ? '' : ' open'}><summary>${esc(f.q)}<i class="ph ph-caret-down" aria-hidden="true"></i></summary><p>${br(f.a)}</p></details>`).join('');
  $('#pvbody').innerHTML = on(S.privacy).map(p => `<h3>${esc(p.title)}</h3><p>${br(p.text)}</p>`).join('');

  // 내용이 하나도 없는 섹션은 보이지 않는다
  if (!reviews.length) $('#review').hidden = true;
  if (!products.length) $('#best').hidden = true;

  // 넘기는 목록: 화살표와 진행 막대
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  $$('.rail').forEach(rail => {
    const sec = rail.closest('section'), bar = $('.bar-now span', sec), btns = $$('[data-dir]', sec);
    let t = 0;
    const sync = () => { t = 0; if (!rail.scrollWidth) return; const max = rail.scrollWidth - rail.clientWidth;
      sec.classList.toggle('fits', max < 4); // 한 화면에 다 들어오면 화살표와 진행 막대를 감춘다
      bar.style.transform = `scaleX(${Math.min(1, (rail.scrollLeft + rail.clientWidth) / rail.scrollWidth)})`;
      btns[0].disabled = rail.scrollLeft < 4; btns[1].disabled = rail.scrollLeft > max - 4; };
    const ask = () => { t ||= requestAnimationFrame(sync); };
    rail.addEventListener('scroll', ask, { passive: true }); new ResizeObserver(ask).observe(rail);
    btns.forEach(b => b.addEventListener('click', () => rail.scrollBy({ left: b.dataset.dir * (rail.clientWidth + parseFloat(getComputedStyle(rail).columnGap)), behavior: calm.matches ? 'auto' : 'smooth' })));
  });

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .1 });
  io.observe($('.terms'));

  // 하단 바: 첫 화면과 신청서에서는 숨긴다(같은 버튼이 이미 보인다)
  const seen = new Set(), dock = $('.dock');
  const dio = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); dock.classList.toggle('off', seen.size > 0); });
  [$('#consult'), $('#end')].forEach(el => dio.observe(el));

  $$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close],a')) d.close(); }));
  $$('[data-privacy]').forEach(b => b.addEventListener('click', () => $('#privacy').showModal()));

  const f = $('#f'), done = $('.done'), rules = [['name', S.form.errName], ['tel', S.form.errTel], ['agree', S.form.errAgree]];
  const check = ([id, msg]) => { const el = $('#' + id), ok = el.checkValidity() && (el.type === 'checkbox' || el.value.trim() !== ''); $('#e-' + id).textContent = ok ? '' : msg; el.setAttribute('aria-invalid', !ok); return ok; };
  // 오류 문구는 입력하는 동안 바로 지운다. 칸을 떠날 때 지우면 화면이 밀려 다음 클릭이 빗나간다
  rules.forEach(r => $('#' + r[0]).addEventListener('input', e => { if (e.target.checkValidity()) check(r); }));
  const say = (msg, bad) => { done.textContent = msg; done.classList.toggle('bad', !!bad); };
  f.addEventListener('submit', async e => {
    e.preventDefault(); const bad = rules.filter(r => !check(r)); say('');
    if (bad.length) return $('#' + bad[0][0]).focus();
    if (window.DEMO) return say('디자인 시안이라 실제로 접수되지 않습니다');
    const btn = $('button[type=submit]', f); if (btn.disabled) return; btn.disabled = true;
    const q = new URLSearchParams(location.search), body = Object.fromEntries(new FormData(f));
    body.page = location.href.slice(0, 500); body.source = q.get('utm_source') || document.referrer.slice(0, 300) || '직접 방문'; body.campaign = q.get('utm_campaign') || '';
    try {
      const r = await fetch('api/inquiry.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), d = await r.json();
      if (!r.ok) throw new Error(d.error); f.reset(); choose(); say(S.form.done);
    } catch (err) { say(S.form.errSend, true); } finally { btn.disabled = false; }
  });
})();
