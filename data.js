/* 이지렌탈 기본 데이터 — 시트 주소가 비었거나 시트를 못 읽을 때 이 내용이 보입니다(예비용).
   시트의 '기존 사진' 칸(img/…)은 이 폴더의 사진 파일 이름입니다. */
window.SITE_DATA = {
  // 코웨이 베스트상품 (위에서부터 보이는 순서)
  products: [
    { name: '스위치 정수기',   img: 'img/p_switch.jpg',      price: '18,900', promo: '900' },
    { name: '아이콘3',         img: 'img/p_icon3.jpg',       price: '27,810', promo: '1,810' },
    { name: '아이콘 프로',     img: 'img/p_iconpro.jpg',     price: '28,710', promo: '2,710' },
    { name: '얼음 미니',       img: 'img/p_ice_mini.jpg',    price: '40,410', promo: '14,410' },
    { name: '얼음 스탠다드',   img: 'img/p_ice_std.jpg',     price: '43,110', promo: '17,110' },
    { name: '노블 공기청정기', img: 'img/p_noble_air.jpg',   price: '31,900', promo: '5,900' },
    { name: '프라임 비데',     img: 'img/p_prime_bidet.jpg', price: '20,400', promo: '400' }
  ],
  // 50여가지 사은품 사진 (img 경로, 이름) — 비어 있으면 '준비 중' 자리가 보입니다.
  // 9개씩 한 화면(3×3). 첫 화면 9개는 고객 요청으로 두 번째 묶음(21~35)에서 고름.
  gifts: [
    { img: 'img/g_22.jpg', name: '[폰티악] 테스 메탈PC 여행용캐리어 3종 세트 (레디백+20인치+24인치)_색상 택1' },
    { img: 'img/g_23.jpg', name: '[임진한클라스] 어썸블 골프 보스턴백 3종 세트 LJH-C01_색상 택1' },
    { img: 'img/g_24.jpg', name: '[쿠비녹스] 무선 진공청소기 CX-248PV' },
    { img: 'img/g_25.jpg', name: '[오토모] 에비뉴콜렉션 BLDC 무선청소기 AVC-A22' },
    { img: 'img/g_26.jpg', name: '[카우프만] 바이브 인덕션 주방 9P 세트(G형) KVIC-G9P' },
    { img: 'img/g_27.jpg', name: '삼성 파워모션 4100 VC33M2100LB' },
    { img: 'img/g_30.jpg', name: '로얄그래프톤 크레마 IH 세라믹냄비 3종 세트 (RG1025)' },
    { img: 'img/g_21.jpg', name: '[APLAIME] 에이플라임 넉넉한 2L 데코포켓 초음파 가습기 HM200HJ_색상 택1' },
    { img: 'img/g_31.jpg', name: '[쉐모아] 순면 차렵이불 3종 단품/세트(Q)' },
    { img: 'img/g_01.jpg', name: '[Hamptons] 햄튼 비스타 풀인덕션 C3코팅 후라이팬 2종 세트 - C' },
    { img: 'img/g_02.jpg', name: '휴라이프 EMS 포스 바디 마사지기 JSK-N4082_색상 택1' },
    { img: 'img/g_03.jpg', name: '[에브리빙] 다용도멀티팬 화이트 (Lime-1588W)' },
    { img: 'img/g_04.jpg', name: '[리앤쿡] 노르딕 2단 스텐304 찜기 멀티쿠커 LCYB-SM928H' },
    { img: 'img/g_05.jpg', name: '[카우프만] 올리브 인덕션 프라이팬 4종 세트(GB형) KOIF-GB4P' },
    { img: 'img/g_06.jpg', name: '[리앤쿡] 솔리드 TPU 항균99.9 도마 4종+노르딕 나이프플러스 5종' },
    { img: 'img/g_07.jpg', name: '[캣티컬렉션] 퓨어화이트 디지털포트 KTY-7001EKT' },
    { img: 'img/g_08.jpg', name: '[디라이프] 슬림쿡 1구 인덕션 DLA-ID2000LD' },
    { img: 'img/g_09.jpg', name: '[홈바이홈] 프로웨이브 스타일러 HBH-HD2000X' },
    { img: 'img/g_10.jpg', name: '[디라이프] 데일리윙 날개없는 PTC히터 DLA-HT2000W' },
    { img: 'img/g_11.jpg', name: '[Hamptons] 햄튼 벨라 세라믹 IH 프라이팬 4종 세트 HT-BL-0F4F8F8W' },
    { img: 'img/g_12.jpg', name: '[보랄] IH 분리형 후라이팬&냄비 멀티핸들 프리미엄 5종세트 BR-FP500S' },
    { img: 'img/g_13.jpg', name: '[독일 보랄] 더 데일리 구강세정기 / BR-TC05A' },
    { img: 'img/g_14.jpg', name: '[코코에르] 뽀송 바디 드라이어 JNSB-BD238H' },
    { img: 'img/g_15.jpg', name: '[보랄] 멀티 UV 수저 살균건조기 BR-S700FK' },
    { img: 'img/g_16.jpg', name: '로얄그래프톤 코라 인덕션레인지 FS-IC005' },
    { img: 'img/g_17.jpg', name: '[라이녹스] 14인치 전자식 데일리 쿨링팬 RXKL-FC14D' },
    { img: 'img/g_18.jpg', name: '셰퍼 미라클 전해수기 JSK-20017' },
    { img: 'img/g_19.jpg', name: '스퀘어가든 접이식 2단 카트 JSK-N3029' },
    { img: 'img/g_20.jpg', name: '[벅칼] 캔들 패밀리set 1호 BCF-01' },
    { img: 'img/g_28.jpg', name: '[쿠비녹스] 분리형 날개없는 선풍기 CX-266LF_색상 택1' },
    { img: 'img/g_29.jpg', name: '[보랄] BLDC 리모컨형 스탠드 팬 (전자식) BR-590RND' },
    { img: 'img/g_32.jpg', name: '[쉐모아] 타피스 세미워싱 차렵이불 3종세트' },
    { img: 'img/g_33.jpg', name: '[쉐모아] 익스트림 쿨 패드 (SS/Q)' },
    { img: 'img/g_34.jpg', name: '[온더온] 소이드림 플러스 두유제조기_25년형_색상 택1' },
    { img: 'img/g_35.jpg', name: '로얄그래프톤 아델라 인덕션레인지 RG-IR1001' }
  ],
  // 실제 설치 후기 (사진, 날짜, 제품, 후기 글 — 고객 후기 원문 그대로) — 비어 있으면 '준비 중' 자리가 보입니다.
  // 이지렌탈 실제 설치 후기를 넣으면 후기 섹션이 자동으로 나타난다: { img, date, product, text }
  reviews: []
};
