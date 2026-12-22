(() => {
  const A = window.ADMIN, $ = (s, r = document) => r.querySelector(s), KEY = 'site-demo';
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const copy = o => JSON.parse(JSON.stringify(o));
  let S = A.content, saved, base = A.base, page, open = null, inq = [], filter = '전체', n = 0;
  if (A.demo) { try { S = JSON.parse(localStorage.getItem(KEY)) || S; } catch { /* 깨진 값은 무시 */ } }
  S.order ??= A.content.order;
  saved = JSON.stringify(S);

  // [칸 이름, 화면에 보일 이름, 종류]. 종류: 비움=한 줄, area, image, toggle, color, icon, star
  const show = ['show', '홈페이지에 보이기', 'toggle'];
  const head = [show, ['label', '제목 위 작은 글'], ['title', '제목', 'area']];
  const PAGES = [
    { id: 'inq', name: '상담 신청', icon: 'chat-text' },
    { id: 'order', name: '섹션 순서', icon: 'arrows-down-up', hint: '위에 있을수록 홈페이지에서 먼저 나옵니다. 렌탈 혜택은 렌탈상품 바로 아래에 붙어 나옵니다. 특가 문구와 상담 신청서는 항상 맨 아래에 있습니다.' },
    { id: 'best', name: '렌탈상품', icon: 'drop', parts: [['best', '섹션 문구', [...head, ['badge', '제목 옆 강조 문구'], ['button', '첫 상품 버튼']]], ['best', '신청서 위 특가', [['saleLabel', '영문 제목'], ['saleTitle', '제목', 'area'], ['salePrice', '월 요금 (숫자만)'], ['saleText', '요금 아래 문구', 'area']]]],
      list: ['products', '상품 목록', [['name', '상품 이름'], ['group', '묶음 이름'], ['promo', '할인 월 요금 (숫자)'], ['price', '원래 월 요금 (비우면 숨김)'], ['img', '상품 사진', 'image']], p => `${p.group}${p.promo ? `, 월 ${p.promo}원` : ''}`] },
    { id: 'gift', name: '사은품', icon: 'gift', parts: [['gift', '섹션 문구', [show, ['wait', '품목 확정 전이라 빈 틀로 보이기', 'toggle'], ...head.slice(1), ['text', '제목 아래 설명', 'area'], ['empty', '빈 틀에 보일 글']]]],
      list: ['gifts', '사은품 목록', [['name', '품목 이름. [브랜드] 를 앞에 쓰면 브랜드가 따로 보입니다'], ['img', '사진', 'image']], () => ''], many: true },
    { id: 'why', name: '렌탈 혜택', icon: 'percent', parts: [['why', '섹션 문구와 사진', [...head, ['text', '제목 아래 설명', 'area'], ['image', '사진', 'image']]]],
      list: ['benefits', '혜택 카드', [['title', '제목'], ['icon', '아이콘', 'icon'], ['text', '설명', 'area']], b => b.text] },
    { id: 'review', name: '설치 후기', icon: 'star', hint: '지금 들어 있는 것은 예시입니다. 실제 고객 후기로 바꾸고 예시는 지운 뒤 공개해야 합니다.', many: true, parts: [['review', '섹션 문구', [...head, ['badge', '후기에 붙는 표시']]]],
      list: ['reviews', '후기 목록', [['product', '설치한 상품'], ['star', '별점', 'star'], ['date', '날짜'], ['text', '후기 내용', 'area'], ['img', '설치 사진', 'image']], r => r.text] },
    { id: 'faq', name: '자주 묻는 질문', icon: 'question', parts: [['faq', '섹션 문구와 배경', [...head, ['text', '제목 아래 설명', 'area'], ['image', '배경 사진', 'image']]]],
      list: ['faqs', '질문 목록', [['q', '질문'], ['a', '답변', 'area']], f => f.a] },
    { id: 'form', name: '신청서', icon: 'note-pencil', parts: [
      ['form', '신청서 문구', [['title', '제목'], ['text', '전화번호 위 설명'], ['callButton', '전화 버튼'], ['kakaoButton', '카카오톡 버튼'], ['name', '이름 칸'], ['namePh', '이름 칸 안내'], ['tel', '연락처 칸'], ['telPh', '연락처 칸 안내'], ['product', '선택 칸'], ['picked', '상품에서 고른 제품 앞 글자'], ['agree', '동의 문구'], ['agreeView', '동의 내용 보기'], ['button', '신청 버튼'], ['note', '버튼 아래 안내'], ['done', '접수된 뒤 안내', 'area'], ['errSend', '접수 실패 안내', 'area'], ['errName', '이름 오류'], ['errTel', '연락처 오류'], ['errAgree', '동의 오류'], ['image', '배경 사진', 'image']]],
      ['dock', '휴대폰 아래 고정 버튼', [['call', '전화'], ['kakao', '카카오톡'], ['form', '상담 신청']]]],
      list: ['needs', '선택 칸 항목', [['text', '항목 문구']], () => ''] },
    { id: 'site', name: '기본 정보', icon: 'storefront', parts: [
      ['site', '이름과 연락처', [['brand', '상호'], ['tagline', '바닥글 상호 옆 설명'], ['phone', '전화번호'], ['kakao', '카카오톡 채널 주소 (https://)'], ['color', '포인트 색상', 'color'], ['index', '네이버·구글 검색에 노출', 'toggle'], ['title', '검색 결과 제목'], ['description', '검색 결과 설명', 'area']]],] },
    { id: 'footer', name: '바닥글·개인정보', icon: 'article', parts: [['footer', '사업자 정보', [['company', '상호'], ['ceo', '대표자'], ['bizno', '사업자등록번호'], ['email', '이메일'], ['address', '주소', 'area'], ['legal', '안내 문구', 'area'], ['privacy', '개인정보 안내 제목'], ['copyright', '저작권 표시']]]],
      list: ['privacy', '개인정보 수집·이용 안내', [['title', '제목'], ['text', '내용', 'area']], p => p.text] },
    { id: 'pw', name: '비밀번호', icon: 'lock-simple' }];
  const ICONS = { wallet: '지갑', percent: '퍼센트', gift: '선물', 'calendar-check': '달력', 'shield-check': '방패', stack: '겹친 판', drop: '물방울', wrench: '공구', truck: '트럭', phone: '전화', heart: '하트', star: '별', house: '집', users: '사람들', 'credit-card': '카드', 'thumbs-up': '엄지', clock: '시계', leaf: '잎', tag: '가격표', headset: '상담원' };

  let tt; const toast = (m, bad) => { const t = $('#toast'); t.textContent = m; t.className = 'toast on' + (bad ? ' bad' : ''); clearTimeout(tt); tt = setTimeout(() => { t.className = 'toast' + (bad ? ' bad' : ''); }, bad ? 6000 : 2600); };
  const call = async (act, body, form) => {
    let r, d; try { r = await fetch('api.php?do=' + act, body === undefined ? {} : { method: 'POST', headers: form ? { 'X-CSRF': A.csrf } : { 'X-CSRF': A.csrf, 'Content-Type': 'application/json' }, body: form ? body : JSON.stringify(body) }); d = await r.json(); } catch { throw new Error('서버에 연결하지 못했습니다. 잠시 뒤 다시 시도해 주세요'); }
    if (!r.ok) throw new Error(d.error); return d;
  };
  const dirty = () => JSON.stringify(S) !== saved;
  const mark = () => { $('#savebar').hidden = !dirty(); };
  const src = p => /^(data|https?):/.test(p) ? p : '../' + p;
  const thumb = (p, i = 'image') => p ? `<img class="th" src="${esc(src(p))}" alt="">` : `<span class="th" aria-hidden="true"><i class="ph ph-${esc(i)}"></i></span>`;

  // 휴대폰 사진은 용량이 커서 브라우저에서 먼저 줄여 보낸다
  const shrink = async (file, max) => {
    let b; try { b = await createImageBitmap(file); } catch { throw new Error(`${file.name}: JPG, PNG, WEBP 사진만 올릴 수 있습니다`); }
    const k = Math.min(1, max / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k);
    c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return c;
  };
  const upload = async file => {
    if (A.demo) return (await shrink(file, 640)).toDataURL('image/webp', .75);
    const c = await shrink(file, 1920), blob = await new Promise(r => c.toBlob(r, 'image/webp', .9)), fd = new FormData();
    fd.append('file', blob, 'photo'); return (await call('upload', fd, true)).path;
  };

  const field = (o, [k, label, type], bare) => {
    const id = 'f' + ++n, wrap = document.createElement('div'), v = o[k]; wrap.className = 'f' + (['area', 'image'].includes(type) ? ' wide' : '');
    if (type === 'toggle') { wrap.innerHTML = `<label class="sw"><input type="checkbox"${v ? ' checked' : ''}><span>${esc(label)}</span></label>`; $('input', wrap).onchange = e => { o[k] = e.target.checked; mark(); bare?.(); }; return wrap; }
    if (type === 'image') {
      const draw = () => { wrap.innerHTML = `<span class="lb">${esc(label)}</span><div class="pic">${thumb(o[k])}<label class="btn"><i class="ph ph-upload-simple" aria-hidden="true"></i><span>${o[k] ? '사진 바꾸기' : '사진 올리기'}</span><input type="file" accept="image/jpeg,image/png,image/webp" aria-label="${esc(label)}"></label></div>`;
        $('input', wrap).onchange = async e => { const f = e.target.files[0]; if (!f) return; $('.btn span', wrap).textContent = '올리는 중'; try { o[k] = await upload(f); mark(); bare?.(); } catch (x) { toast(x.message, true); } draw(); }; };
      draw(); return wrap;
    }
    const opts = type === 'icon' ? Object.entries(ICONS) : type === 'star' ? [5, 4, 3, 2, 1].map(x => [String(x), x + '점']) : null;
    wrap.innerHTML = `<label for="${id}">${esc(label)}</label>` + (opts ? `<select id="${id}">${opts.map(([a, b]) => `<option value="${a}"${a === v ? ' selected' : ''}>${b}</option>`).join('')}</select>`
      : type === 'area' ? `<textarea id="${id}" maxlength="3000">${esc(v)}</textarea>` : `<input id="${id}" type="${type === 'color' ? 'color' : 'text'}" maxlength="3000" value="${esc(v)}">`);
    wrap.lastElementChild.addEventListener('input', e => { o[k] = e.target.value; mark(); bare?.(); }); return wrap;
  };
  const card = (title, extra = '') => { const c = document.createElement('section'); c.className = 'card'; c.innerHTML = `<div class="hd"><h2>${esc(title)}</h2>${extra}</div>`; return c; };

  // 줄을 옮긴 뒤 화면을 다시 그리고, 옮긴 줄을 잠깐 표시하면서 누르던 버튼에 초점을 남긴다
  const settle = (j, sel) => { draw(); mark(); const el = document.querySelectorAll('.it')[j]; el.classList.add('moved'); const b = $(sel, el); (b.disabled ? $('.grip', el) : b).focus({ preventScroll: true }); el.scrollIntoView({ block: 'nearest' }); };
  const grip = name => `<button type="button" class="ic grip" aria-label="${esc(name)} 순서 옮기기. 끌거나 위아래 화살표 키를 누릅니다" title="끌어서 순서 바꾸기"><i class="ph ph-dots-six-vertical" aria-hidden="true"></i></button>`;
  const arrows = (i, len) => `<button type="button" class="ic" data-m="-1" aria-label="위로"${i ? '' : ' disabled'}><i class="ph ph-arrow-up" aria-hidden="true"></i></button><button type="button" class="ic" data-m="1" aria-label="아래로"${i < len - 1 ? '' : ' disabled'}><i class="ph ph-arrow-down" aria-hidden="true"></i></button>`;
  const sortable = (c, L) => c.querySelectorAll('.it').forEach((el, i) => {
    const g = $('.grip', el), step = (d, sel) => { const j = i + d; if (j < 0 || j >= L.length) return; L.splice(j, 0, L.splice(i, 1)[0]); settle(j, sel); };
    el.dataset.i = i;
    el.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => step(+b.dataset.m, `[data-m="${b.dataset.m}"]`); });
    g.onkeydown = e => { const d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (d) { e.preventDefault(); step(d, '.grip'); } };
    g.onpointerdown = e => {
      if (e.button) return; e.preventDefault(); g.focus({ preventScroll: true }); g.setPointerCapture(e.pointerId);
      let y = e.clientY, raf; const off = y - el.getBoundingClientRect().top; el.classList.add('drag');
      const near = d => { const n = d < 0 ? el.previousElementSibling : el.nextElementSibling; return n?.classList.contains('it') ? n : null; };
      // 끄는 줄은 그대로 두고 옆줄을 옮긴다. 끄는 줄을 떼었다 붙이면 손가락 추적이 끊긴다
      const place = () => {
        el.style.transform = ''; const h = el.offsetHeight, top = y - off; let n, r;
        while ((n = near(-1)) && (r = n.getBoundingClientRect(), top < r.top + r.height / 2)) c.insertBefore(n, el.nextSibling);
        while ((n = near(1)) && (r = n.getBoundingClientRect(), top + h > r.top + r.height / 2)) c.insertBefore(n, el);
        el.style.transform = `translateY(${top - el.getBoundingClientRect().top}px)`;
      };
      const tick = () => { const s = y < 130 ? -12 : y > innerHeight - 110 ? 12 : 0; if (s) { scrollBy(0, s); place(); } raf = requestAnimationFrame(tick); };
      const end = keep => { cancelAnimationFrame(raf); g.onpointermove = g.onpointerup = g.onpointercancel = null; const at = [...c.querySelectorAll('.it')], j = at.indexOf(el); if (keep) L.splice(0, L.length, ...at.map(x => L[x.dataset.i])); settle(keep ? j : i, '.grip'); };
      g.onpointermove = v => { y = v.clientY; place(); }; g.onpointerup = () => end(true); g.onpointercancel = () => end(false); tick();
    };
  });

  const ORDER = { best: 'products', review: 'reviews', gift: 'gifts', faq: 'faqs' };
  const orderCard = () => {
    const c = card('홈페이지에 나오는 순서'), L = S.order;
    L.forEach((id, i) => {
      const p = PAGES.find(x => x.id === id), el = document.createElement('div'); el.className = 'it' + (S[id].show ? '' : ' off');
      el.innerHTML = `<div class="bar">${grip(p.name)}<button type="button" class="op"><span class="th" aria-hidden="true"><i class="ph ph-${p.icon}"></i></span><span class="nm">${esc(p.name)}<small>${S[ORDER[id]].length}개, 눌러서 내용 고치기</small></span></button><label class="sw"><input type="checkbox"${S[id].show ? ' checked' : ''}><span>홈페이지에 보이기</span></label>${arrows(i, L.length)}</div>`;
      $('.op', el).onclick = () => { location.hash = id; };
      $('.sw input', el).onchange = e => { S[id].show = e.target.checked; el.classList.toggle('off', !S[id].show); mark(); };
      c.append(el);
    });
    sortable(c, L); return c;
  };

  const listCard = p => {
    const [key, title, fields, sub] = p.list, L = S[key], first = fields[0][0], pic = fields.some(f => f[2] === 'image'), noun = { products: '상품', gifts: '사은품', benefits: '혜택', reviews: '후기', faqs: '질문', privacy: '항목', needs: '항목' }[key];
    const c = card(`${title} ${L.length}개`, `<div class="tabs">${p.many ? '<label class="btn"><i class="ph ph-images" aria-hidden="true"></i><span>사진 여러 장 올리기</span><input type="file" multiple accept="image/jpeg,image/png,image/webp"></label>' : ''}<button class="btn" type="button" data-add><i class="ph ph-plus" aria-hidden="true"></i>${noun} 추가</button></div>`);
    if (!L.length) c.insertAdjacentHTML('beforeend', `<p class="empty">${key === 'gifts' ? '아직 올린 사은품이 없습니다. 홈페이지에는 빈 틀이 보입니다.' : `등록된 ${noun}이 없습니다.`}</p>`);
    L.forEach((o, i) => {
      const el = document.createElement('div'); el.className = 'it';
      el.innerHTML = `<div class="bar">${grip(o[first] || '이름 없음')}<button type="button" class="op" aria-expanded="${open === o}"><span class="t"></span><span class="nm"></span></button>
        <label class="sw"><input type="checkbox"${o.show ? ' checked' : ''}><span>홈페이지에 보이기</span></label>
        ${arrows(i, L.length)}
        <button type="button" class="ic del" aria-label="삭제"><i class="ph ph-trash" aria-hidden="true"></i></button></div>`;
      const sum = () => { el.classList.toggle('off', !o.show); $('.t', el).innerHTML = pic ? thumb(o.img) : o.icon ? thumb('', o.icon) : ''; $('.nm', el).innerHTML = `${esc(o[first] || '이름 없음')}${sub(o) ? `<small>${esc(sub(o))}</small>` : ''}`; };
      sum();
      $('.op', el).onclick = () => { open = open === o ? null : o; draw(); };
      $('.sw input', el).onchange = e => { o.show = e.target.checked; sum(); mark(); };
      $('.del', el).onclick = () => { L.splice(i, 1); draw(); mark(); toast('목록에서 뺐습니다. 저장하면 홈페이지에 반영됩니다'); };
      if (open === o) { const b = document.createElement('div'); b.className = 'bd fields'; fields.forEach(f => b.append(field(o, f, sum))); el.append(b); }
      c.append(el);
    });
    sortable(c, L);
    $('[data-add]', c).onclick = () => { const o = copy(A.items[key]); if (key === 'products' && L.length) o.group = L.at(-1).group; L.push(o); open = o; draw(); mark(); const x = $('.it .bd input,.it .bd textarea'); x?.focus(); };
    const many = $('input[multiple]', c); if (many) many.onchange = async () => {
      const files = [...many.files], bad = []; let ok = 0;
      for (const f of files) { $('.hd label span', c).textContent = `올리는 중 ${ok + bad.length + 1}/${files.length}`; try { L.push({ ...copy(A.items[key]), ...(key === 'gifts' ? { name: f.name.replace(/\.[^.]+$/, '') } : {}), img: await upload(f) }); ok++; } catch (x) { bad.push(x.message); } }
      draw(); mark(); toast(bad.length ? bad[0] : `${ok}장 올렸습니다. 내용을 확인하고 저장해 주세요`, !!bad.length);
    };
    return c;
  };

  const inquiries = v => {
    const c = card('들어온 신청', A.demo ? '' : '<a class="btn" href="api.php?do=csv"><i class="ph ph-download-simple" aria-hidden="true"></i>엑셀로 받기</a>'), tabs = document.createElement('div'); tabs.className = 'tabs'; tabs.style.marginBottom = '14px';
    ['전체', '새 신청', '연락 중', '완료'].forEach(s => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.setAttribute('aria-pressed', s === filter); b.textContent = `${s} ${s === '전체' ? inq.length : inq.filter(x => x.status === s).length}`; b.onclick = () => { filter = s; draw(); }; tabs.append(b); });
    c.append(tabs); const L = inq.filter(x => filter === '전체' || x.status === filter);
    if (!L.length) c.insertAdjacentHTML('beforeend', '<p class="empty">해당하는 상담 신청이 없습니다.</p>');
    L.forEach(r => {
      const el = document.createElement('div'); el.className = 'inq';
      el.innerHTML = `<div><p class="who"><b>${esc(r.name)}</b><a href="tel:${esc(r.tel.replace(/\D/g, ''))}">${esc(r.tel)}</a></p><p>${esc(r.product)}</p><p class="hint">${esc(r.at)}, ${esc(r.source)}</p></div>
        <div class="ct"><select aria-label="상태">${['새 신청', '연락 중', '완료'].map(s => `<option${s === r.status ? ' selected' : ''}>${s}</option>`).join('')}</select><textarea rows="1" aria-label="메모" placeholder="메모" maxlength="1000">${esc(r.memo)}</textarea><button type="button" class="ic del" aria-label="삭제"><i class="ph ph-trash" aria-hidden="true"></i></button></div>`;
      const put = async (ch, msg) => { try { if (!A.demo) await call('inquiry', { id: r.id, ...ch }); if (ch.delete) inq = inq.filter(x => x !== r); else Object.assign(r, ch); if (!('memo' in ch)) { nav(); draw(); } toast(msg); } catch (x) { toast(x.message, true); } };
      $('select', el).onchange = e => put({ status: e.target.value }, '상태를 바꿨습니다'); $('textarea', el).onchange = e => put({ memo: e.target.value }, '메모를 저장했습니다');
      // 되돌릴 수 없으므로 한 번 더 눌러야 지워진다
      const d = $('.del', el); d.onclick = () => { if (d.dataset.sure) return put({ delete: true }, '신청을 지웠습니다'); d.dataset.sure = 1; d.style.background = '#fde7e5'; toast('한 번 더 누르면 이 신청을 완전히 지웁니다'); setTimeout(() => { delete d.dataset.sure; d.style.background = ''; }, 4000); };
      c.append(el);
    });
    v.append(c);
  };
  const password = v => {
    if (A.demo) { v.innerHTML = '<p class="card">체험판에서는 비밀번호를 쓰지 않습니다.</p>'; return; }
    const c = card('비밀번호 바꾸기'), f = document.createElement('form');
    f.innerHTML = '<div class="fields"><div class="f"><label for="p1">지금 비밀번호</label><input id="p1" type="password" required autocomplete="current-password"></div><div class="f"><label for="p2">새 비밀번호 (8자 이상)</label><input id="p2" type="password" required minlength="8" maxlength="72" autocomplete="new-password"></div></div><p style="margin-top:16px"><button class="btn main">바꾸기</button></p>';
    f.onsubmit = async e => { e.preventDefault(); try { await call('password', { old: $('#p1').value, new: $('#p2').value }); f.reset(); toast('비밀번호를 바꿨습니다'); } catch (x) { toast(x.message, true); } }; c.append(f); v.append(c);
  };

  function nav() {
    const fresh = inq.filter(x => x.status === '새 신청').length;
    $('#nav').innerHTML = PAGES.map(p => `<button type="button" data-p="${p.id}"${p === page ? ' aria-current="page"' : ''}><i class="ph ph-${p.icon}" aria-hidden="true"></i>${esc(p.name)}${p.id === 'inq' && fresh ? `<span class="n" aria-label="새 신청 ${fresh}건">${fresh}</span>` : ''}</button>`).join('');
  }
  function draw() {
    const v = $('#view'), y = scrollY; v.innerHTML = ''; $('#title').textContent = page.name;
    if (page.id === 'inq') inquiries(v); else if (page.id === 'pw') password(v);
    else {
      if (page.hint && (!page.hintIf || page.hintIf())) v.insertAdjacentHTML('beforeend', `<p class="hint" style="margin-top:6px">${esc(page.hint)}</p>`);
      if (page.list) v.append(listCard(page));
      if (page.id === 'order') v.append(orderCard());
      (page.parts || []).forEach(([key, title, fields]) => { const c = card(title), g = document.createElement('div'); g.className = 'fields'; fields.forEach(f => g.append(field(S[key], f))); c.append(g); v.append(c); });
    }
    scrollTo(0, y);
  }
  const go = (id, focus) => { page = PAGES.find(p => p.id === id) || PAGES[0]; open = null; nav(); draw(); if (focus) { scrollTo(0, 0); $('#title').focus({ preventScroll: true }); } $('#nav [aria-current]').scrollIntoView({ block: 'nearest', inline: 'center' }); };
  $('#nav').onclick = e => { const b = e.target.closest('button'); if (b) location.hash = b.dataset.p; };
  addEventListener('hashchange', () => go(location.hash.slice(1), true));
  addEventListener('beforeunload', e => { if (dirty()) e.preventDefault(); });
  $('#undo').onclick = () => { S = JSON.parse(saved); open = null; draw(); mark(); };
  $('#save').onclick = async e => {
    const b = e.currentTarget, sent = JSON.stringify(S); b.disabled = true; b.textContent = '저장 중';
    try {
      if (A.demo) { try { localStorage.setItem(KEY, sent); } catch { throw new Error('체험판 저장 공간이 찼습니다. 사진 수를 줄여 주세요'); } } else base = (await call('save', { base, content: S })).base;
      saved = sent; mark(); toast('저장했습니다. 홈페이지에 반영되었습니다');
    } catch (x) { toast(x.message, true); } finally { b.disabled = false; b.textContent = '저장'; }
  };
  window.ADMIN_FIELDS = [...S.order.map(k => `order.${k}`), ...PAGES.flatMap(p => [...(p.parts || []).flatMap(([k, , f]) => f.map(x => `${k}.${x[0]}`)), ...(p.list ? [...p.list[2].map(x => `${p.list[0]}.${x[0]}`), `${p.list[0]}.show`] : [])])];
  if (A.demo) { inq = [{ id: '1', at: '2026-12-22 10:20:00', name: '예시 신청 1', tel: '010-0000-0000', product: '스위치 정수기, 냉수와 온수가 필요해요', source: '직접 방문', status: '새 신청', memo: '' }, { id: '2', at: '2026-12-21 16:05:00', name: '예시 신청 2', tel: '010-0000-0000', product: '상담 후 결정할게요', source: 'naver', status: '완료', memo: '예시 메모' }]; go(location.hash.slice(1)); }
  else { go(location.hash.slice(1)); call('inquiries').then(d => { inq = d.list; nav(); if (page.id === 'inq') draw(); }).catch(x => toast(x.message, true)); }
})();
