/*!
 * 클린비서 (CleanBiz) · 24시간 상담 도우미 챗봇 위젯 v1.0
 * 외부 API·서버 없이 브라우저에서만 동작하는 무료 클라이언트 사이드 위젯입니다.
 * 사용법: 페이지에 아래 두 줄을 넣으면 됩니다.
 *   <script>window.CLEANBIZ_CONFIG = {"name":"OO클린","tel":"01012345678","region":"광주·화순","kakao":"","prices":{"wall":100000,"stand":150000,"twin":220000,"sys1":120000,"sys4":150000,"top":120000,"drum1":180000}};</script>
 *   <script src="https://gssmile3y-code.github.io/cleanbiz/widget.js" defer></script>
 */
(function () {
  'use strict';
  if (window.__cleanbizWidgetLoaded) return;
  window.__cleanbizWidgetLoaded = true;

/*!
 * 클린비서 (CleanBiz) 상담 챗봇 · 견적 문자 엔진 v1.0
 * 외부 서버·API·유료 서비스 없이 브라우저에서만 동작하는 클라이언트 사이드 엔진입니다.
 * 랜딩페이지의 실시간 데모 빌더와 임베드 위젯(widget.js)이 이 파일 하나를 함께 사용합니다.
 */
(function (root) {
  'use strict';

  var DEFAULT_NAME = '상담 도우미';
  var WIDGET_SRC = 'https://gssmile3y-code.github.io/cleanbiz/widget.js';

  /* ── 2026-12-19 통일 가격표 기준 기본값 (앞의 7종은 빌더에서 수정 가능) ── */
  var DEFAULT_PRICES = { wall: 100000, stand: 150000, twin: 220000, sys1: 120000, sys4: 150000, top: 120000, drum1: 180000 };

  var PRICE_DEFS = [
    { id: 'wall',   label: '벽걸이',        name: '벽걸이 에어컨 세척',        msg: '벽걸이 에어컨 분해세척',             unit: '대',   price: 100000, editable: true,  note: '일반 가정용 벽걸이 완전 분해 세척', keys: ['벽걸이'] },
    { id: 'stand',  label: '스탠드',        name: '스탠드 에어컨 세척',        msg: '스탠드 에어컨 분해세척',             unit: '대',   price: 150000, editable: true,  note: '거실용 스탠드(일반·무풍·스마트) 완전 분해 세척', keys: ['스탠드'] },
    { id: 'twin',   label: '2in1',          name: '2in1 세트 세척',           msg: '투인원(2in1) 에어컨 분해세척',         unit: '세트', price: 220000, editable: true,  note: '스탠드 1대 + 벽걸이 1대 세트', keys: ['2IN1', '투인원'] },
    { id: 'sys1',   label: '시스템 1way',   name: '시스템 1way 세척',         msg: '시스템 에어컨 1way 분해세척',         unit: '대',   price: 120000, editable: true,  note: '천장형 시스템 에어컨 1way', keys: ['1WAY', '1웨이', '시스템1', '천장형1'] },
    { id: 'sys4',   label: '시스템 4way',   name: '시스템 4way 세척',         msg: '시스템 에어컨 4way 분해세척',         unit: '대',   price: 150000, editable: true,  note: '천장형 시스템 에어컨 4way', keys: ['4WAY', '4웨이', '시스템4', '천장형4'] },
    { id: 'top',    label: '통돌이',        name: '통돌이 세탁기 세척',        msg: '통돌이 세탁기 분해세척',             unit: '대',   price: 120000, editable: true,  note: '통돌이 세탁기 완전 분해 세척', keys: ['통돌이', '일반세탁기'] },
    { id: 'drum1',  label: '드럼 1단',      name: '드럼세탁기 1단 세척',       msg: '드럼 세탁기(1단) 분해세척',           unit: '대',   price: 180000, editable: true,  note: '드럼 세탁기 1단', keys: ['드럼1단', '드럼세탁기', '드럼'] },
    { id: 'drum2',  label: '드럼 2단',      name: '드럼세탁기 2단 세척',       msg: '드럼 세탁기(2단/트윈워시) 분해세척',   unit: '대',   price: 220000, editable: false, note: '드럼 2단(트윈워시)', keys: ['드럼2단', '트윈워시', '2단'] },
    { id: 'air',    label: '공기청정기',    name: '공기청정기 세척',          msg: '공기청정기 분해세척',               unit: '대',   price: 100000, editable: false, note: '공기청정기 완전 분해 세척', keys: ['공기청정기'] },
    { id: 'dryer',  label: '건조기',        name: '건조기 세척',              msg: '건조기 분해세척',                   unit: '대',   price: 150000, editable: false, note: '건조기 완전 분해 세척', keys: ['건조기'] },
    { id: 'gas',    label: '냉매 충전',     name: '냉매충전',                 msg: '에어컨 냉매 충전',                  unit: '회',   price: 150000, editable: false, note: '기종과 상태를 확인한 뒤 충전합니다', keys: ['냉매', '가스충전'] },
    { id: 'matt',   label: '매트리스 체험', name: '매트리스 케어 무상체험',     msg: '매트리스 케어 무상체험',             unit: '건',   price: 0,      editable: false, note: '무상체험 1회 무료', keys: ['매트리스'] },
    { id: 'remove', label: '무상철거',      name: '에어컨 무상철거',           msg: '에어컨 무상철거',                   unit: '건',   price: 0,      editable: false, note: '조건은 전화 상담', keys: ['철거'] }
  ];

  /* ── 에러코드 안내 (제조사 공개 안내 기반 · 모델별 상이) ── */
  var CODES = {
    'E101': { maker: '삼성', title: '실내기·실외기 통신 이상',
      symptom: '실내기와 실외기가 서로 통신하지 못할 때 표시돼요. (1분 이상 통신이 이어지지 않은 경우)',
      checks: ['실외기 전원 코드가 빠져 있거나 누전차단기가 내려가지 않았는지 확인', '분전반의 에어컨 누전차단기를 내렸다가 다시 올려 초기화'],
      tip: '전원을 확인하고 초기화한 뒤에도 반복되면 통신선·기판 점검이 필요해요.' },
    'E121': { maker: '삼성', title: '실내 온도 센서 이상',
      symptom: '실내기 실내 온도 센서가 제대로 동작하지 않을 때 표시돼요.',
      checks: ['실내기 전원 코드를 뽑았다가 10초 뒤 다시 꽂아 초기화', '전원 코드가 없는 모델은 누전차단기를 내렸다가 다시 올리기'],
      tip: '초기화 후에도 반복되면 센서·기판 점검이 필요해요.' },
    'E122': { maker: '삼성', title: '배관(열교환기) 온도 센서 이상',
      symptom: '실내기 열교환기로 이어지는 배관의 온도 센서가 제대로 동작하지 않을 때 표시돼요.',
      checks: ['실내기 전원 코드를 10초 정도 뽑았다가 다시 꽂아 초기화', '필터가 막혀 있으면 청소 후 재가동'],
      tip: '반복되면 센서·기판 점검이 필요해요.' },
    'E154': { maker: '삼성', title: '실내기 팬모터 이상',
      symptom: '실내기 팬모터가 정상 속도로 돌지 못할 때 표시돼요.',
      checks: ['실내기 전원 코드를 뽑았다가 10초 뒤 다시 꽂아 초기화', '전원 코드가 없으면 누전차단기를 내렸다가 다시 올리기'],
      tip: '초기화 후에도 반복되면 팬모터·기판 점검이 필요해요.' },
    'E416': { maker: '삼성', title: '토출 온도 과열 보호',
      symptom: '압축기 토출(가스) 온도가 지나치게 높을 때 제품을 보호하려고 표시돼요.',
      checks: ['실외기 주변에 통풍을 막는 물건이 없는지 확인', '실내기 필터 청소 후 전원 초기화'],
      tip: '반복되면 냉매 상태·열교환기 점검이 필요해요.' },
    'E461': { maker: '삼성', title: '압축기 기동 실패',
      symptom: '압축기가 시동에 실패할 때 표시돼요.',
      checks: ['차단기를 내렸다가 5분 뒤 다시 올려 재가동'],
      tip: '재가동 후에도 반복되면 압축기·기판 점검이 필요해요.' },
    'E464': { maker: '삼성', title: 'IPM 과전류',
      symptom: '실외기 전력모듈(IPM)에 과전류가 흐를 때 표시돼요.',
      checks: ['전원을 초기화한 뒤 다시 가동'],
      tip: '반복되면 실외기 기판·압축기 점검이 필요해요.' },
    'E554': { maker: '삼성', title: '가스(냉매) 부족·누설 감지',
      symptom: '냉매가 부족하거나 새고 있다고 감지되면 표시돼요.',
      checks: ['새로 설치·이사한 직후라면 설치한 업체에 먼저 연락', '임의로 냉매만 보충하지 말고 누설 여부를 함께 점검'],
      tip: '누설 지점을 찾지 않고 냉매만 넣으면 같은 증상이 반복될 수 있어요.' },
    'CF': { maker: '삼성', title: '필터 청소 알림 (고장 아님)',
      symptom: '고장이 아니라 필터를 청소하라는 알림이에요. (약 14일 주기로 표시)',
      checks: ['실내기 필터를 꺼내 물로 청소하고 잘 말려서 다시 끼우기', '리모컨의 필터 리셋으로 알림 끄기'],
      tip: '필터를 청소해도 냄새·바람 약함이 계속되면 내부 분해 세척이나 점검이 필요할 수 있어요.' },
    'CH01': { maker: 'LG', title: '실내 공기 온도 센서 이상',
      symptom: '실내기 실내 공기 온도를 재는 센서에 이상이 있을 때 표시돼요.',
      checks: ['전용 차단기를 3~5분 내렸다가 다시 올려 초기화'],
      tip: '반복되면 센서·PCB 점검이 필요해요.' },
    'CH02': { maker: 'LG', title: '배관 온도 센서 이상',
      symptom: '실내기 열교환기(배관) 온도 센서에 이상이 있을 때 표시돼요.',
      checks: ['전용 차단기를 3~5분 내렸다가 다시 올려 초기화', '필터 청소 후 재가동'],
      tip: '반복되면 센서·PCB 점검이 필요해요.' },
    'CH03': { maker: 'LG', title: '유선 리모컨 통신 불량',
      symptom: '실내기 PCB와 유선 리모컨 사이에 통신이 되지 않을 때 표시돼요.',
      checks: ['전용 차단기를 5분 정도 내렸다가 다시 올려 초기화', '실내기 PCB 커넥터가 빠지거나 물기가 없는지 확인', '유선 리모컨을 다른 리모컨으로 바꿔 직결 테스트'],
      tip: '초기화 후에도 계속되면 PCB·유선 리모컨·통신선 점검이 필요해요.' },
    'CH05': { maker: 'LG', title: '실내기·실외기 통신 이상',
      symptom: '실내기와 실외기 사이 통신이 이어지지 않을 때 표시돼요.',
      checks: ['전원 코드를 뽑거나 전용 차단기를 내렸다가 5분 뒤 다시 올리기', '새로 설치·이사한 직후라면 설치한 업체에 먼저 연락'],
      tip: '전원 초기화 후에도 반복되면 통신선·기판 점검이 필요해요.' },
    'CH10': { maker: 'LG', title: '실내기 팬 구속',
      symptom: '실내기 팬이 돌지 못하거나 정상적으로 동작하지 않을 때 표시돼요.',
      checks: ['실내기 필터 청소', '팬 주변에 이물질이 없는지 확인'],
      tip: '팬이 손으로도 돌지 않으면 팬모터 점검이 필요해요.' },
    'CH21': { maker: 'LG', title: 'DC 피크 (압축기 과전류)',
      symptom: '압축기 과전류나 IPM 보호 동작 시 표시돼요.',
      checks: ['전용 차단기를 내렸다가 3~5분 뒤 다시 올려 재가동'],
      tip: '반복되면 실외기 기판·압축기·팬 점검이 필요해요.' },
    'CH38': { maker: 'LG', title: '냉매 부족·누설 감지',
      symptom: '냉매(가스)가 부족하거나 새고 있다고 감지되면 표시돼요.',
      checks: ['새로 설치·이사한 직후라면 설치한 업체에 먼저 연락', '사용 중 발생했다면 전원 초기화 후에도 반복되는지 확인'],
      tip: '반복되면 누설 지점 점검이 필요해요. 냉매만 보충하면 다시 새어 반복될 수 있어요.' },
    'CH41': { maker: 'LG', title: '압축기 토출 배관 센서 이상',
      symptom: '인버터 압축기 토출 배관 온도 센서에 단선·합선 등 이상이 있을 때 표시돼요.',
      checks: ['전용 차단기를 3~5분 내렸다가 다시 올려 초기화'],
      tip: '반복되면 센서·커넥터·기판 점검이 필요해요.' },
    'CH61': { maker: 'LG', title: '실외기·실내기 과열',
      symptom: '냉방 중에는 실외기 온도가 높을 때, 난방 중에는 실내기 내부 온도가 높을 때 표시돼요.',
      checks: ['실외기 주변 통풍을 막는 물건 치우기', '실내기 필터 청소 후 차단기를 내렸다가 3분 뒤 재가동'],
      tip: '자동으로 꺼지지 않으면 전원을 초기화해 주세요. 반복되면 점검이 필요해요.' },
    'CH67': { maker: 'LG', title: '실외기 팬 구속·모터 이상',
      symptom: '실외기 팬이 돌지 못하거나 팬모터가 고장 났을 때 표시돼요.',
      checks: ['실외기 토출구·흡입구 주변의 이물질이나 눈 치우기', '전원 초기화 후 재가동'],
      tip: '팬이 막혀 있지 않은데도 반복되면 팬모터 점검이 필요해요.' }
  };

  var CODE_ORDER = ['E101', 'E121', 'E122', 'E154', 'E416', 'E461', 'E464', 'E554', 'CF',
    'CH01', 'CH02', 'CH03', 'CH05', 'CH10', 'CH21', 'CH38', 'CH41', 'CH61', 'CH67'];

  /* ── 응대 템플릿 7종 (기능 소개용) ── */
  var TEMPLATES = ['방문 10분 전', '지연 양해', '일정 변경', '작업 완료·관리 팁', '리뷰 요청', '리뷰 감사 답글', 'AS 재방문 접수'];

  /* ── 현장 체크리스트 7단계 (기능 소개용) ── */
  var CHECK_STEPS = ['보양·마스킹', '완전 분해', '고압세척', '건조', '조립', '작동 테스트', '전·후 사진·현장 정리'];

  /* ── 챗봇 카드 공용 CSS (데모 미리보기와 임베드 위젯이 함께 사용) ── */
  var CSS = [
    '.cb-h{font-weight:800;font-size:14.5px;line-height:1.4;color:#0B2A36;margin:0 0 6px}',
    '.cb-code-name{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#0A6E8A}',
    '.cb-sub{font-weight:800;font-size:12.5px;color:#0B2A36;margin:10px 0 2px}',
    '.cb-p{margin:4px 0;font-size:13px;line-height:1.6;color:#173F4D}',
    '.cb-note{margin:8px 0 0;font-size:11.5px;line-height:1.55;color:#5B7682}',
    '.cb-tag{display:inline-block;font-size:10.5px;font-weight:800;padding:2px 8px;border-radius:999px;background:#E3F6F2;color:#0F766E;margin-right:6px;vertical-align:1px}',
    '.cb-price-big{font-size:22px;font-weight:800;color:#0A6E8A;letter-spacing:-.01em;margin:2px 0 4px}',
    '.cb-list{display:flex;flex-direction:column;gap:6px;margin-top:8px}',
    '.cb-btn{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;min-height:44px;padding:8px 12px;border:1px solid #D3E5EC;border-radius:12px;background:#fff;color:#0B2A36;font-family:inherit;font-weight:700;font-size:13px;line-height:1.3;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.cb-btn:active{transform:scale(.985);background:#F1F8FB}',
    '.cb-btn span:first-child{min-width:0}',
    '.cb-price{flex:0 0 auto;color:#0A6E8A;font-weight:800;white-space:nowrap}',
    '.cb-codes{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:8px}',
    '.cb-code{min-height:44px;border:1px solid #D3E5EC;border-radius:10px;background:#fff;color:#0B2A36;font:800 12.5px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.cb-code:active{background:#E3F6F2}',
    '.cb-checks{margin:6px 0 2px;padding-left:18px;font-size:13px;line-height:1.6;color:#173F4D}',
    '.cb-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}',
    '.cb-link{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 14px;border-radius:12px;background:#0A6E8A;color:#fff!important;font-weight:800;font-size:13px;text-decoration:none}',
    '.cb-link-2{background:#fff;color:#0A6E8A!important;border:1.5px solid #0A6E8A}'
  ].join('\n');

  /* ── 기본 도구 ── */
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function digits(s) { return String(s == null ? '' : s).replace(/[^0-9]/g, ''); }
  function cleanName(s) {
    return String(s == null ? '' : s).replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 30);
  }
  function comma(n) {
    var neg = n < 0; var s = String(Math.round(Math.abs(n)));
    s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (neg ? '-' : '') + s;
  }
  function fmtPrice(n) { n = Number(n) || 0; return n <= 0 ? '무료' : comma(n) + '원'; }
  function defById(id) {
    for (var i = 0; i < PRICE_DEFS.length; i++) { if (PRICE_DEFS[i].id === id) return PRICE_DEFS[i]; }
    return null;
  }
  function telDigits(cfg) { return digits(cfg && cfg.tel); }
  function telDisplay(cfg) {
    var d = telDigits(cfg);
    if (d.length === 11) return d.slice(0, 3) + '-' + d.slice(3, 7) + '-' + d.slice(7);
    if (d.length === 10) return d.slice(0, 3) + '-' + d.slice(3, 6) + '-' + d.slice(6);
    if (d.length === 9) return d.slice(0, 2) + '-' + d.slice(2, 5) + '-' + d.slice(5);
    return d;
  }
  function kakaoOf(cfg) {
    var k = String((cfg && cfg.kakao) || '').trim();
    return /^https?:\/\/[^\s"'<>]+$/i.test(k) ? k : '';
  }
  function validKakao(raw) { return kakaoOf({ kakao: raw }); }

  /* ── 설정 정규화 ── */
  function normalizeConfig(raw, fallbackName) {
    raw = raw || {};
    var src = raw.prices || {};
    var cfg = {
      name: cleanName(raw.name) || (fallbackName || DEFAULT_NAME),
      tel: digits(raw.tel),
      region: cleanName(raw.region),
      kakao: kakaoOf(raw),
      prices: {}
    };
    for (var i = 0; i < PRICE_DEFS.length; i++) {
      var d = PRICE_DEFS[i];
      if (!d.editable) continue;
      var v = src[d.id];
      if (typeof v === 'string') v = Number(String(v).replace(/[^0-9.]/g, ''));
      if (typeof v === 'number' && isFinite(v) && v >= 0) cfg.prices[d.id] = Math.min(Math.round(v), 99999999);
      else cfg.prices[d.id] = DEFAULT_PRICES[d.id];
    }
    return cfg;
  }

  function defaultConfig(fallbackName) {
    return normalizeConfig({ name: fallbackName || DEFAULT_NAME, tel: '', region: '', kakao: '', prices: DEFAULT_PRICES }, fallbackName);
  }

  function priceOf(cfg, id) {
    var def = defById(id);
    if (!def) return 0;
    if (def.editable) {
      var v = cfg && cfg.prices ? cfg.prices[id] : undefined;
      if (typeof v === 'number' && isFinite(v) && v >= 0) return Math.round(v);
    }
    return def.price;
  }

  /* ── 챗봇 응답 HTML ── */
  function smsBody(cfg, prefix) {
    var nm = (cfg && cfg.name) || DEFAULT_NAME;
    var body = '[' + nm + '] ' + (prefix || '상담 문의드립니다.') + '\n기기: \n지역: ' + ((cfg && cfg.region) || '');
    return encodeURIComponent(body);
  }

  function actionsHtml(cfg, intro) {
    var h = intro ? '<p class="cb-p">' + esc(intro) + '</p>' : '';
    h += '<div class="cb-actions">';
    if (telDigits(cfg)) {
      h += '<a class="cb-link" href="tel:' + esc(telDigits(cfg)) + '">📞 ' + esc(telDisplay(cfg)) + ' 전화</a>';
      h += '<a class="cb-link cb-link-2" href="sms:' + esc(telDigits(cfg)) + '?body=' + smsBody(cfg) + '">✉️ 문자 보내기</a>';
    }
    if (kakaoOf(cfg)) {
      h += '<a class="cb-link cb-link-2" href="' + esc(kakaoOf(cfg)) + '" target="_blank" rel="noopener">💬 카카오톡 채널</a>';
    }
    h += '</div>';
    return h;
  }

  function welcomeHtml(cfg) {
    var h = '<div class="cb-h">안녕하세요! ' + esc(cfg.name) + ' 상담 도우미입니다.</div>';
    h += '<p class="cb-p">가격·예약·에러코드를 24시간 바로 안내해 드려요. 아래 버튼을 눌러 보세요.</p>';
    if (cfg.region) h += '<p class="cb-note">서비스 지역: ' + esc(cfg.region) + '</p>';
    return h;
  }

  function priceButtonsHtml(cfg) {
    var h = '<div class="cb-list">';
    for (var i = 0; i < PRICE_DEFS.length; i++) {
      var d = PRICE_DEFS[i];
      h += '<button type="button" class="cb-btn" data-cb-act="item" data-cb-id="' + d.id + '"><span>' + esc(d.name) + '</span><span class="cb-price">' + fmtPrice(priceOf(cfg, d.id)) + '</span></button>';
    }
    h += '</div>';
    return h;
  }

  function pricesHtml(cfg) {
    var h = '<div class="cb-h">' + esc(cfg.name) + ' 기본 가격표</div>';
    h += '<p class="cb-p">' + (cfg.region ? esc(cfg.region) + ' 방문 기준' : '기본 가격') + ' · 궁금한 기기를 누르면 자세히 안내해 드려요.</p>';
    h += priceButtonsHtml(cfg);
    h += '<p class="cb-note">출장비와 추가 작업은 현장 확인 후 먼저 안내드립니다.</p>';
    return h;
  }

  function itemHtml(cfg, id) {
    var d = defById(id);
    if (!d) return fallbackHtml(cfg, '');
    var h = '<div class="cb-h">' + esc(d.name) + '</div>';
    h += '<div class="cb-price-big">' + fmtPrice(priceOf(cfg, d.id)) + '</div>';
    h += '<p class="cb-p">' + esc(d.note) + '</p>';
    h += actionsHtml(cfg, '예약 문의는 전화·문자로 편하게 연락 주세요.');
    return h;
  }

  function bookingHtml(cfg) {
    var h = '<div class="cb-h">예약·방문 안내</div>';
    h += '<p class="cb-p">아래 내용을 알려주시면 바로 예약을 잡아 드립니다.</p>';
    h += '<ol class="cb-checks"><li>기기 종류와 대수 (예: 벽걸이 2대)</li><li>방문 희망 날짜·시간</li><li>주소 (동·아파트명)</li></ol>';
    h += actionsHtml(cfg, '잠시 통화가 어려우면 문자로 남겨 주세요. 확인 후 바로 회신드립니다.');
    if (cfg.region) h += '<p class="cb-note">서비스 지역: ' + esc(cfg.region) + '</p>';
    return h;
  }

  function codesGridHtml() {
    var h = '<div class="cb-codes">';
    for (var i = 0; i < CODE_ORDER.length; i++) {
      var c = CODE_ORDER[i];
      h += '<button type="button" class="cb-code" data-cb-act="code" data-cb-code="' + c + '">' + c + '</button>';
    }
    h += '</div>';
    return h;
  }

  function codesHtml(cfg) {
    var h = '<div class="cb-h">에러코드 안내</div>';
    h += '<p class="cb-p">삼성·LG 에어컨 주요 에러코드 ' + CODE_ORDER.length + '종입니다. 코드를 누르면 원인과 확인 방법을 알려드려요.</p>';
    h += codesGridHtml();
    return h;
  }

  function codeHtml(cfg, code) {
    var c = CODES[code];
    if (!c) return codesHtml(cfg);
    var h = '<div class="cb-h"><span class="cb-code-name">' + esc(code) + '</span> · ' + esc(c.title) + '</div>';
    h += '<p class="cb-p"><span class="cb-tag">' + esc(c.maker) + '</span>' + esc(c.symptom) + '</p>';
    h += '<p class="cb-sub">직접 확인해 볼 것</p><ol class="cb-checks">';
    for (var i = 0; i < c.checks.length; i++) { h += '<li>' + esc(c.checks[i]) + '</li>'; }
    h += '</ol><p class="cb-p">' + esc(c.tip) + '</p>';
    h += actionsHtml(cfg, '직접 확인해도 계속되면 연락 주세요. 방문 점검 일정을 잡아 드립니다.');
    return h;
  }

  function fallbackHtml(cfg, raw) {
    var h = '<div class="cb-h">질문을 정확히 이해하지 못했어요</div>';
    h += '<p class="cb-p">가격·예약·에러코드는 위 버튼에서 바로 확인하실 수 있어요. 직접 상담이 필요하면 연락 주세요.</p>';
    h += actionsHtml(cfg, '');
    return h;
  }

  /* ── 자유 입력 의도 파악 ── */
  function resolve(cfg, raw) {
    var t = cleanName(raw);
    if (!t) return { kind: 'fallback', raw: '' };
    var up = t.toUpperCase().replace(/\s+/g, '');
    var i;
    for (i = 0; i < CODE_ORDER.length; i++) {
      var code = CODE_ORDER[i];
      if (up.indexOf(code) >= 0) {
        if (code === 'CF' && !/(^|[^A-Z0-9])CF($|[^A-Z0-9])/.test(t.toUpperCase())) continue;
        return { kind: 'code', code: code };
      }
    }
    if (/예약|방문|언제|가능한가|가능한지/.test(t)) return { kind: 'booking' };
    for (i = 0; i < PRICE_DEFS.length; i++) {
      var d = PRICE_DEFS[i];
      for (var j = 0; j < d.keys.length; j++) {
        if (up.indexOf(d.keys[j]) >= 0) return { kind: 'item', id: d.id };
      }
    }
    if (/가격|견적|얼마|비용|요금/.test(t)) return { kind: 'prices' };
    if (/에러|오류|코드|고장|문제/.test(t)) return { kind: 'codes' };
    return { kind: 'fallback', raw: t };
  }

  function botHtml(cfg, desc) {
    desc = desc || { kind: 'welcome' };
    switch (desc.kind) {
      case 'welcome': return welcomeHtml(cfg);
      case 'prices': return pricesHtml(cfg);
      case 'item': return itemHtml(cfg, desc.id);
      case 'booking': return bookingHtml(cfg);
      case 'codes': return codesHtml(cfg);
      case 'code': return codeHtml(cfg, desc.code);
      case 'fallback': return fallbackHtml(cfg, desc.raw);
      case 'text': return botHtml(cfg, resolve(cfg, desc.text));
      default: return welcomeHtml(cfg);
    }
  }

  function descLabel(cfg, desc) {
    if (!desc) return '';
    if (desc.kind === 'prices') return '가격·견적';
    if (desc.kind === 'booking') return '예약·방문';
    if (desc.kind === 'codes') return '에러코드';
    if (desc.kind === 'code') return desc.code;
    if (desc.kind === 'item') { var d = defById(desc.id); return d ? d.label : ''; }
    return '';
  }

  /* ── 사장님용 견적 문자 ── */
  function buildQuote(cfg, sel) {
    sel = sel || {};
    var qty = sel.qty || {};
    var lines = [];
    var total = 0;
    var i;
    for (i = 0; i < PRICE_DEFS.length; i++) {
      var d = PRICE_DEFS[i];
      var q = parseInt(qty[d.id], 10) || 0;
      if (q <= 0) continue;
      if (q > 99) q = 99;
      var p = priceOf(cfg, d.id);
      var amount = p * q;
      lines.push('· ' + d.msg + ' ' + q + d.unit + ' · ' + (amount <= 0 ? '무료' : comma(amount) + '원'));
      total += amount;
    }
    if (!lines.length) return '';
    var cname = cleanName(sel.name);
    var region = cleanName(sel.region);
    var date = cleanName(sel.date);
    var out = [];
    out.push('[' + cfg.name + '] 견적 안내');
    out.push('');
    out.push('안녕하세요, ' + (cname ? cname + ' 고객님' : '고객님') + '. ' + cfg.name + '입니다.');
    out.push('문의 주신 내용으로 견적 안내드립니다.');
    out.push('');
    for (i = 0; i < lines.length; i++) out.push(lines[i]);
    out.push('합계 ' + (total <= 0 ? '무료' : comma(total) + '원'));
    if (region || date) {
      out.push('');
      if (region) out.push('· 지역: ' + region);
      if (date) out.push('· 방문 일정: ' + date);
    }
    out.push('');
    out.push('추가 작업이 필요한 경우 작업 전에 먼저 금액을 말씀드리고 진행합니다.');
    if (telDigits(cfg)) out.push('예약 문의는 이 번호로 편하게 연락 주세요.');
    out.push('');
    out.push(cfg.name + (cfg.region ? ' · ' + cfg.region : ''));
    out.push(telDigits(cfg) ? telDisplay(cfg) : '전화번호 미입력');
    return out.join('\n');
  }

  function quoteTotal(cfg, sel) {
    var qty = (sel && sel.qty) || {};
    var total = 0;
    for (var i = 0; i < PRICE_DEFS.length; i++) {
      var d = PRICE_DEFS[i];
      var q = parseInt(qty[d.id], 10) || 0;
      if (q > 0) total += priceOf(cfg, d.id) * q;
    }
    return total;
  }

  /* ── 설정 파일(JSON) · 임베드 코드 ── */
  function configObject(cfg) {
    var o = { name: cfg.name, tel: telDigits(cfg), region: cfg.region || '', kakao: kakaoOf(cfg) || '', prices: {} };
    for (var i = 0; i < PRICE_DEFS.length; i++) {
      var d = PRICE_DEFS[i];
      if (d.editable) o.prices[d.id] = priceOf(cfg, d.id);
    }
    return o;
  }
  function configJson(cfg, pretty) {
    return JSON.stringify(configObject(cfg), null, pretty ? 2 : 0);
  }
  function safeJsonInline(cfg) {
    return JSON.stringify(configObject(cfg)).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  }
  function embedSnippet(cfg) {
    var open = '<' + 'script';
    var close = '<' + '/script>';
    return [
      '<!-- 클린비서 24시간 상담 챗봇 위젯 · 고객님 홈페이지의 </body> 바로 앞에 붙여넣으세요 -->',
      open + '>',
      'window.CLEANBIZ_CONFIG = ' + safeJsonInline(cfg) + ';',
      close,
      open + ' src="' + WIDGET_SRC + '" defer>' + close
    ].join('\n');
  }

  root.CleanBizEngine = {
    DEFAULT_NAME: DEFAULT_NAME,
    DEFAULT_PRICES: DEFAULT_PRICES,
    PRICE_DEFS: PRICE_DEFS,
    CODES: CODES,
    CODE_ORDER: CODE_ORDER,
    TEMPLATES: TEMPLATES,
    CHECK_STEPS: CHECK_STEPS,
    CSS: CSS,
    WIDGET_SRC: WIDGET_SRC,
    esc: esc,
    digits: digits,
    cleanName: cleanName,
    comma: comma,
    fmtPrice: fmtPrice,
    defById: defById,
    telDigits: telDigits,
    telDisplay: telDisplay,
    kakaoOf: kakaoOf,
    validKakao: validKakao,
    normalizeConfig: normalizeConfig,
    defaultConfig: defaultConfig,
    priceOf: priceOf,
    welcomeHtml: welcomeHtml,
    pricesHtml: pricesHtml,
    priceButtonsHtml: priceButtonsHtml,
    itemHtml: itemHtml,
    bookingHtml: bookingHtml,
    codesHtml: codesHtml,
    codeHtml: codeHtml,
    fallbackHtml: fallbackHtml,
    resolve: resolve,
    botHtml: botHtml,
    descLabel: descLabel,
    buildQuote: buildQuote,
    quoteTotal: quoteTotal,
    configObject: configObject,
    configJson: configJson,
    embedSnippet: embedSnippet,
    smsBody: smsBody
  };
})(typeof window !== 'undefined' ? window : this);


  var E = window.CleanBizEngine;
  if (!E) return;

  var raw = (window.CLEANBIZ_CONFIG && typeof window.CLEANBIZ_CONFIG === 'object') ? window.CLEANBIZ_CONFIG : {};
  var cfg = E.normalizeConfig(raw, '상담 도우미');

  var CSS_WIDGET = [
    '#cbw-root{position:relative;z-index:9990;font-family:\'Pretendard\',-apple-system,BlinkMacSystemFont,\'Apple SD Gothic Neo\',\'Malgun Gothic\',sans-serif;color:#0B2A36;line-height:1.5;text-align:left;-webkit-text-size-adjust:100%}',
    '#cbw-root *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}',
    '#cbw-root button,#cbw-root input{font-family:inherit}',
    '#cbw-launcher{position:fixed;right:16px;bottom:20px;z-index:9991;display:inline-flex;align-items:center;gap:8px;height:54px;padding:0 18px 0 14px;border:0;border-radius:999px;cursor:pointer;background:linear-gradient(135deg,#0A6E8A 0%,#0B2A36 100%);color:#fff;font-weight:800;font-size:14px;box-shadow:0 12px 28px rgba(8,34,44,.34)}',
    '#cbw-launcher .cbw-ico{font-size:19px;line-height:1}',
    '#cbw-launcher .cbw-on{width:8px;height:8px;border-radius:50%;background:#34D399;box-shadow:0 0 0 3px rgba(52,211,153,.25)}',
    '#cbw-launcher:active{transform:scale(.97)}',
    '#cbw-panel{position:fixed;right:20px;bottom:86px;z-index:9992;width:min(372px,calc(100vw - 24px));height:min(590px,calc(100vh - 110px));height:min(590px,calc(100dvh - 110px));display:flex;flex-direction:column;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 24px 60px rgba(8,34,44,.34);border:1px solid #D5E5EC}',
    '#cbw-panel[hidden]{display:none!important}',
    '#cbw-head{display:flex;align-items:center;gap:10px;padding:12px 12px 12px 14px;background:linear-gradient(135deg,#0B2A36,#0A6E8A);color:#fff;flex:0 0 auto}',
    '#cbw-ava{width:38px;height:38px;border-radius:12px;background:rgba(255,255,255,.16);display:grid;place-items:center;font-weight:800;font-size:16px;flex:0 0 auto}',
    '#cbw-title{display:block;font-size:14px;line-height:1.3}',
    '#cbw-sub{display:flex;align-items:center;gap:5px;font-size:11.5px;color:#BFE6F0}',
    '#cbw-sub i{width:7px;height:7px;border-radius:50%;background:#34D399;display:inline-block}',
    '#cbw-close{margin-left:auto;width:44px;height:44px;border:0;border-radius:12px;background:rgba(255,255,255,.12);color:#fff;font-size:16px;cursor:pointer;flex:0 0 auto}',
    '#cbw-msgs{flex:1 1 auto;overflow-y:auto;padding:14px 12px;display:flex;flex-direction:column;gap:10px;background:#F6FAFC}',
    '.cbw-msg{max-width:94%;padding:10px 13px;border-radius:16px;font-size:13px;line-height:1.55}',
    '.cbw-bot{align-self:flex-start;background:#fff;border:1px solid #DCEAF0;border-top-left-radius:6px;box-shadow:0 2px 6px rgba(11,42,54,.05)}',
    '.cbw-user{align-self:flex-end;background:#0A6E8A;color:#fff;border-top-right-radius:6px;font-weight:600}',
    '#cbw-chips{display:flex;flex-wrap:wrap;gap:6px;padding:10px 12px 4px;background:#F6FAFC;border-top:1px solid #E1EDF2;max-height:160px;overflow-y:auto;flex:0 0 auto}',
    '#cbw-chips:empty{display:none}',
    '.cbw-chip{min-height:44px;padding:0 12px;border-radius:999px;border:1.5px solid #BFDCE6;background:#fff;color:#0A6E8A;font-weight:700;font-size:12.5px;cursor:pointer;white-space:nowrap}',
    '.cbw-chip:active{background:#E3F6F2}',
    '#cbw-form{display:flex;gap:8px;padding:10px 12px 12px;background:#F6FAFC;flex:0 0 auto}',
    '#cbw-input{flex:1 1 auto;min-width:0;height:46px;border:1.5px solid #CFE0E8;border-radius:12px;padding:0 12px;font-weight:600;font-size:14px;color:#0B2A36;background:#fff}',
    '#cbw-input:focus{outline:none;border-color:#0A6E8A}',
    '#cbw-send{flex:0 0 auto;min-height:46px;padding:0 16px;border:0;border-radius:12px;background:#0A6E8A;color:#fff;font-weight:800;font-size:13.5px;cursor:pointer}',
    '@media (max-width:600px){#cbw-panel{right:0;left:0;bottom:0;width:100%;height:86vh;height:86dvh;border-radius:20px 20px 0 0;border-bottom:0}#cbw-launcher{right:14px;bottom:16px}}'
  ].join('\n');

  var priceChips = [];
  for (var pi = 0; pi < E.PRICE_DEFS.length; pi++) {
    priceChips.push({ id: 'item:' + E.PRICE_DEFS[pi].id, label: E.PRICE_DEFS[pi].label });
  }
  priceChips.push({ id: 'back', label: '◀ 처음으로' });

  var MAIN_CHIPS = [
    { id: 'prices', label: '💰 가격·견적' },
    { id: 'booking', label: '📅 예약·방문' },
    { id: 'error', label: '⚠️ 에러코드' }
  ];
  var BACK_CHIP = [{ id: 'back', label: '◀ 처음으로' }];

  var root, panel, msgs, chips, input, launcher;
  var isOpen = false;
  var started = false;

  function goBottom() {
    if (msgs) msgs.scrollTop = msgs.scrollHeight;
  }

  function addUser(text) {
    var d = document.createElement('div');
    d.className = 'cbw-msg cbw-user';
    d.textContent = text;
    msgs.appendChild(d);
    goBottom();
  }

  function addBot(html) {
    var d = document.createElement('div');
    d.className = 'cbw-msg cbw-bot';
    d.innerHTML = html;
    msgs.appendChild(d);
    goBottom();
  }

  function setChips(list) {
    var h = '';
    for (var i = 0; i < list.length; i++) {
      h += '<button type="button" class="cbw-chip" data-cbw-chip="' + E.esc(list[i].id) + '">' + E.esc(list[i].label) + '</button>';
    }
    chips.innerHTML = h;
    chips.scrollTop = 0;
  }

  function chipsAfter(desc) {
    if (desc.kind === 'prices') return priceChips;
    if (desc.kind === 'codes' || desc.kind === 'code') return BACK_CHIP;
    return MAIN_CHIPS;
  }

  function boot() {
    if (started) return;
    started = true;
    addBot(E.welcomeHtml(cfg));
    setChips(MAIN_CHIPS);
  }

  function onChip(id) {
    if (id === 'back') {
      addUser('처음으로');
      addBot(E.welcomeHtml(cfg));
      setChips(MAIN_CHIPS);
      return;
    }
    if (id === 'prices') {
      addUser('가격·견적');
      addBot(E.pricesHtml(cfg));
      setChips(priceChips);
      return;
    }
    if (id === 'booking') {
      addUser('예약·방문');
      addBot(E.bookingHtml(cfg));
      setChips(MAIN_CHIPS);
      return;
    }
    if (id === 'error') {
      addUser('에러코드');
      addBot(E.codesHtml(cfg));
      setChips(BACK_CHIP);
      return;
    }
    if (id.indexOf('item:') === 0) {
      var itemId = id.slice(5);
      var def = E.defById(itemId);
      if (!def) return;
      addUser(def.name);
      addBot(E.itemHtml(cfg, itemId));
      setChips(priceChips);
      return;
    }
    if (id.indexOf('code:') === 0) {
      var code = id.slice(5);
      addUser(code);
      addBot(E.codeHtml(cfg, code));
      setChips(BACK_CHIP);
    }
  }

  function onText(rawText) {
    var t = E.cleanName(rawText);
    if (!t) return;
    addUser(t);
    var desc = E.resolve(cfg, t);
    addBot(E.botHtml(cfg, desc));
    setChips(chipsAfter(desc));
  }

  function onMsgClick(ev) {
    var b = ev.target.closest ? ev.target.closest('[data-cb-act]') : null;
    if (!b) return;
    var act = b.getAttribute('data-cb-act');
    if (act === 'item') {
      var id = b.getAttribute('data-cb-id');
      var def = E.defById(id);
      if (!def) return;
      addUser(def.name);
      addBot(E.itemHtml(cfg, id));
    } else if (act === 'code') {
      var code = b.getAttribute('data-cb-code');
      addUser(code);
      addBot(E.codeHtml(cfg, code));
      setChips(BACK_CHIP);
    }
  }

  function openPanel() {
    start();
    boot();
    panel.hidden = false;
    isOpen = true;
    launcher.setAttribute('aria-expanded', 'true');
    launcher.style.display = 'none';
    goBottom();
  }

  function closePanel() {
    panel.hidden = true;
    isOpen = false;
    launcher.setAttribute('aria-expanded', 'false');
    launcher.style.display = '';
  }

  function start() {
    if (root) return;
    var css = document.createElement('style');
    css.id = 'cbw-style';
    css.textContent = E.CSS + '\n' + CSS_WIDGET;
    document.head.appendChild(css);

    var wrap = document.createElement('div');
    wrap.id = 'cbw-root';
    wrap.innerHTML =
      '<button id="cbw-launcher" type="button" aria-label="상담 도우미 열기" aria-expanded="false" aria-controls="cbw-panel">' +
        '<span class="cbw-ico" aria-hidden="true">💬</span><span>상담 도우미</span><span class="cbw-on" aria-hidden="true"></span>' +
      '</button>' +
      '<section id="cbw-panel" role="dialog" aria-modal="false" aria-label="상담 도우미" hidden>' +
        '<header id="cbw-head">' +
          '<div id="cbw-ava" aria-hidden="true"></div>' +
          '<div><b id="cbw-title"></b><span id="cbw-sub"><i></i>24시간 자동 응대</span></div>' +
          '<button id="cbw-close" type="button" aria-label="상담 창 닫기">✕</button>' +
        '</header>' +
        '<div id="cbw-msgs" aria-live="polite"></div>' +
        '<div id="cbw-chips" aria-label="빠른 질문"></div>' +
        '<form id="cbw-form" autocomplete="off">' +
          '<input id="cbw-input" type="text" maxlength="60" placeholder="궁금한 점을 입력해 보세요" aria-label="질문 입력">' +
          '<button id="cbw-send" type="submit">전송</button>' +
        '</form>' +
      '</section>';
    document.body.appendChild(wrap);

    root = document.getElementById('cbw-root');
    panel = document.getElementById('cbw-panel');
    msgs = document.getElementById('cbw-msgs');
    chips = document.getElementById('cbw-chips');
    input = document.getElementById('cbw-input');
    launcher = document.getElementById('cbw-launcher');

    document.getElementById('cbw-title').textContent = cfg.name + ' 상담 도우미';
    document.getElementById('cbw-ava').textContent = cfg.name.slice(0, 1);
    panel.setAttribute('aria-label', cfg.name + ' 상담 도우미');

    launcher.addEventListener('click', openPanel);
    document.getElementById('cbw-close').addEventListener('click', closePanel);
    document.getElementById('cbw-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var v = input.value;
      input.value = '';
      onText(v);
    });
    chips.addEventListener('click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('[data-cbw-chip]') : null;
      if (b) onChip(b.getAttribute('data-cbw-chip'));
    });
    msgs.addEventListener('click', onMsgClick);
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && isOpen) closePanel();
    });
  }

  function init() {
    if (document.body) start();
    else document.addEventListener('DOMContentLoaded', start);
  }

  window.CleanBizWidget = {
    open: openPanel,
    close: closePanel,
    config: E.configObject(cfg)
  };

  init();
})();
