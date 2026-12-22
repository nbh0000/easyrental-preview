(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const D = window.SITE_DATA, esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // 상담 신청서의 관심 제품 이름(원본 순서와 같다)
  const opts = $$('#prod option').slice(1).map(o => o.text);

  // 첫 상품은 크게, 정수기가 아닌 공기청정기·비데는 가로형
  $('#goods').innerHTML = D.products.map((p, i) => `<button type="button" class="good ${i === 0 ? 'lead' : i > 4 ? 'wide' : ''}" data-i="${i}" aria-label="${esc(p.name)} 월 ${p.promo}원, 무료 상담 신청">
    <span class="badge">프로모션</span><span class="in"><img src="${p.img}" alt="" width="640" height="640" loading="lazy">
    <span class="tx"><span class="nm">${esc(p.name)}</span><span class="was num">월 ${p.price}원</span><span class="now num">월<b>${p.promo}</b>원</span></span></span></button>`).join('');
  $('#goods').addEventListener('click', e => {
    const b = e.target.closest('.good'); if (!b) return;
    $('#prod').value = opts[b.dataset.i]; $('#consult').scrollIntoView();
  });

  $('#gifts').innerHTML = D.gifts.map(g => {
    const m = g.name.match(/^\[(.+?)\]\s*(.+)$/);
    return `<div class="gift"><img src="${g.img}" alt="" width="480" height="480" loading="lazy">${m ? `<span class="br">${esc(m[1])}</span>` : ''}<span class="gn">${esc(m ? m[2] : g.name)}</span></div>`;
  }).join('');
  $('#reviews').innerHTML = D.reviews.map(r => `<article class="review"><img src="${r.img}" alt="${esc(r.product)} 설치 사진" width="560" height="560" loading="lazy"><div class="tx">
    <div class="meta"><b>BEST</b><span class="stars" role="img" aria-label="별점 5점">${'<i class="ph-fill ph-star" aria-hidden="true"></i>'.repeat(5)}</span><span class="num">${r.date}</span></div>
    <p class="pd">${esc(r.product)}</p><p class="bd">${esc(r.text)}</p></div></article>`).join('');

  // 넘기는 목록: 화살표와 진행 막대
  $$('.rail').forEach(rail => {
    const sec = rail.closest('section'), bar = $('.bar-now span', sec), btns = $$('[data-rail]', sec);
    let t = 0;
    const sync = () => { t = 0; const max = rail.scrollWidth - rail.clientWidth;
      bar.style.transform = `scaleX(${Math.min(1, (rail.scrollLeft + rail.clientWidth) / rail.scrollWidth)})`;
      btns[0].disabled = rail.scrollLeft < 4; btns[1].disabled = rail.scrollLeft > max - 4; };
    const ask = () => { t ||= requestAnimationFrame(sync); };
    rail.addEventListener('scroll', ask, { passive: true }); new ResizeObserver(ask).observe(rail);
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    btns.forEach(b => b.addEventListener('click', () => {
      const w = rail.firstElementChild.offsetWidth + 14, n = Math.max(1, Math.floor(rail.clientWidth * .8 / w));
      rail.scrollBy({ left: b.dataset.dir * w * n, behavior: calm.matches ? 'auto' : 'smooth' });
    }));
  });

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  io.observe($('.terms'));

  // 하단 바: 첫 화면과 신청서에서는 숨긴다(같은 버튼이 이미 보인다)
  const seen = new Set(), dock = $('.dock');
  const dio = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); dock.classList.toggle('off', seen.size > 0); });
  [$('.hero .btn'), $('#end')].forEach(el => dio.observe(el));

  $$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close],a')) d.close(); }));
  $('[data-menu]').addEventListener('click', () => $('#menu').showModal());
  $$('[data-privacy]').forEach(b => b.addEventListener('click', () => $('#privacy').showModal()));

  // 시안이라 실제 접수처로 보내지 않는다
  const f = $('#f'), rules = [['name', '성함을 입력해주세요'], ['tel', '연락처를 010-0000-0000 형식으로 입력해주세요'], ['agree', '개인정보 수집·이용 동의가 필요합니다']];
  const check = ([id, msg]) => { const el = $('#' + id), ok = el.checkValidity(); $('#e-' + id).textContent = ok ? '' : msg; el.setAttribute('aria-invalid', !ok); return ok; };
  // 오류 문구는 입력하는 동안 바로 지운다. 칸을 떠날 때 지우면 화면이 밀려 다음 클릭이 빗나간다
  rules.forEach(r => $('#' + r[0]).addEventListener('input', e => { if (e.target.checkValidity()) check(r); }));
  f.addEventListener('submit', e => { e.preventDefault(); const bad = rules.filter(r => !check(r)); $('.done').textContent = '';
    if (bad.length) return $('#' + bad[0][0]).focus();
    $('.done').textContent = '디자인 시안이라 실제로 접수되지 않습니다'; });
})();
