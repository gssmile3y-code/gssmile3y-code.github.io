/*!
 * 깨끗한 바람 (에어컨의 모든 것) · 24시간 상담 도우미 챗봇 위젯 v1.0
 * 외부 API·서버 없이 브라우저에서만 동작하는 무료 클라이언트 사이드 위젯입니다.
 * 사용법: 페이지 끝에 chat-widget.js 스크립트 태그 한 줄만 넣으면 됩니다.
 */
(function () {
  'use strict';
  if (window.__cleanwindChatWidget) return;
  window.__cleanwindChatWidget = true;

  var TEL = '01041175900';
  var TEL_LABEL = '010-4117-5900';
  var KAKAO = 'https://pf.kakao.com/_FxlxexmX';
  var MAP = 'https://place.map.kakao.com/1768507368';

  /* ── 2026-12-19 통일 가격표 (정확히 일치) ── */
  var PRICES = [
    { id: 'wall', label: '벽걸이', name: '벽걸이 에어컨 세척', price: '100,000원', note: '10만 원 · 일반 가정용 벽걸이 완전 분해 세척' },
    { id: 'stand', label: '스탠드', name: '스탠드 에어컨 세척', price: '150,000원', note: '15만 원 · 거실용 스탠드(일반·무풍·스마트) 완전 분해 세척' },
    { id: 'twoin', label: '2in1', name: '2in1 세트 세척', price: '220,000원', note: '22만 원 · 스탠드 1대 + 벽걸이 1대 세트' },
    { id: 'sys1', label: '시스템 1way', name: '천장형 시스템 에어컨 1way 세척', price: '120,000원', note: '12만 원 · 가정·소형 매장 1방향' },
    { id: 'sys4', label: '시스템 4way', name: '천장형 시스템 에어컨 4way 세척', price: '150,000원', note: '15만 원 · 사무실·매장 4방향' },
    { id: 'topload', label: '통돌이', name: '통돌이 세탁기 세척', price: '120,000원', note: '12만 원 · 통돌이 세탁기 완전 분해 세척' },
    { id: 'drum1', label: '드럼 1단', name: '드럼 세탁기 1단 세척', price: '180,000원', note: '18만 원 · 드럼 세탁기 1단' },
    { id: 'drum2', label: '드럼 2단', name: '드럼 세탁기 2단(트윈워시) 세척', price: '220,000원', note: '22만 원 · 드럼 2단(트윈워시)' },
    { id: 'purifier', label: '공기청정기', name: '공기청정기 세척', price: '100,000원', note: '10만 원 · 공기청정기 완전 분해 세척' },
    { id: 'dryer', label: '건조기', name: '건조기 세척', price: '150,000원', note: '15만 원 · 건조기 완전 분해 세척' },
    { id: 'refill', label: '냉매충전', name: '냉매충전', price: '150,000원', note: '15만 원 · 기종과 상태를 확인한 뒤 충전해요' },
    { id: 'mattress', label: '매트리스 무상체험', name: '매트리스 케어 무상체험', price: '0원', note: '무상체험 1회 무료' },
    { id: 'remove', label: '에어컨 무상철거', name: '에어컨 무상철거', price: '0원', note: '조건은 전화 상담' }
  ];

  /* ── 에러코드 안내 (제조사 공식 안내 기반 · 모델별 상이) ── */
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

  var MAIN_CHIPS = [
    { id: 'price', label: '💰 가격·견적' },
    { id: 'booking', label: '📅 예약·방문' },
    { id: 'error', label: '⚠️ 에러코드' },
    { id: 'time', label: '⏱️ 소요시간·준비' },
    { id: 'mattress', label: '🛏️ 매트리스·무상철거' },
    { id: 'coach', label: '🎓 실습·코칭' }
  ];
  var PRICE_CHIPS = PRICES.map(function (p) { return { id: 'p:' + p.id, label: p.label }; })
    .concat([{ id: 'back', label: '◀ 처음으로' }]);
  var CODE_CHIPS = ['E101', 'E121', 'E122', 'E154', 'E416', 'E461', 'E464', 'E554', 'CF',
    'CH01', 'CH02', 'CH03', 'CH05', 'CH10', 'CH21', 'CH38', 'CH41', 'CH61', 'CH67']
    .map(function (c) { return { id: 'c:' + c, label: c }; })
    .concat([{ id: 'back', label: '◀ 처음으로' }]);

  var ITEM_KEYS = [
    ['twoin', ['2in1', '2in1세트', '투인원', '투인1']],
    ['sys1', ['1way', '1웨이', '시스템1', '천장형1']],
    ['sys4', ['4way', '4웨이', '시스템4', '천장형4']],
    ['drum2', ['드럼2단', '트윈워시', '2단']],
    ['drum1', ['드럼1단', '드럼세탁기', '드럼']],
    ['topload', ['통돌이', '일반세탁기']],
    ['purifier', ['공기청정기']],
    ['dryer', ['건조기']],
    ['refill', ['냉매', '가스충전']],
    ['mattress', ['매트리스', '침대']],
    ['remove', ['철거', '무상철거']],
    ['wall', ['벽걸이']],
    ['stand', ['스탠드']]
  ];

  var CSS = [
    '#cwc-root{font-family:"Pretendard","Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",system-ui,-apple-system,sans-serif;color:#0B2A36;line-height:1.5;text-align:left;-webkit-text-size-adjust:100%}',
    '#cwc-root,#cwc-root *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}',
    '#cwc-root button,#cwc-root input{font-family:inherit}',
    '#cwc-launcher{position:fixed;right:16px;bottom:var(--cwc-bottom,20px);z-index:9990;display:inline-flex;align-items:center;gap:8px;height:54px;padding:0 18px 0 14px;border:0;border-radius:999px;cursor:pointer;background:linear-gradient(135deg,#0A6E8A 0%,#0F97B8 100%);color:#fff;font-size:15px;font-weight:800;letter-spacing:-.3px;box-shadow:0 10px 26px rgba(10,110,138,.36),0 2px 8px rgba(0,0,0,.14);transition:transform .15s ease,opacity .2s ease}',
    '#cwc-launcher:active{transform:scale(.97)}',
    '#cwc-launcher .cwc-ico{font-size:20px;line-height:1}',
    '#cwc-launcher .cwc-live{width:8px;height:8px;border-radius:50%;background:#34D399;box-shadow:0 0 0 2px rgba(52,211,153,.35)}',
    '#cwc-root.cwc-open #cwc-launcher{opacity:0;pointer-events:none;transform:scale(.9)}',
    '#cwc-backdrop{position:fixed;inset:0;z-index:9988;background:rgba(8,32,42,.48);opacity:0;visibility:hidden;transition:opacity .22s ease,visibility .22s ease}',
    '#cwc-root.cwc-open #cwc-backdrop{opacity:1;visibility:visible}',
    '@media (min-width:601px){#cwc-backdrop{display:none}}',
    '#cwc-panel{position:fixed;z-index:9991;right:20px;bottom:calc(var(--cwc-bottom,20px) + 68px);width:372px;max-width:calc(100vw - 24px);height:min(620px,calc(100vh - var(--cwc-bottom,20px) - 92px));height:min(620px,calc(100dvh - var(--cwc-bottom,20px) - 92px));display:flex;flex-direction:column;background:#fff;border-radius:20px;box-shadow:0 24px 60px rgba(8,42,54,.28),0 4px 14px rgba(8,42,54,.14);overflow:hidden;opacity:0;visibility:hidden;transform:translateY(14px) scale(.98);transform-origin:100% 100%;transition:opacity .18s ease,transform .2s ease,visibility .18s ease}',
    '#cwc-root.cwc-open #cwc-panel{opacity:1;visibility:visible;transform:none}',
    '#cwc-root .cwc-head{display:flex;align-items:center;gap:10px;padding:13px 12px 12px 14px;background:linear-gradient(135deg,#0A6E8A 0%,#0E8FAD 100%);color:#fff;flex:0 0 auto}',
    '#cwc-root .cwc-head-ico{width:38px;height:38px;border-radius:50%;background:rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center;font-size:19px;flex:0 0 auto}',
    '#cwc-root .cwc-head-txt{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:1px}',
    '#cwc-root .cwc-head-txt strong{font-size:15.5px;font-weight:800;letter-spacing:-.3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#fff}',
    '#cwc-root .cwc-head-txt span{font-size:11.5px;opacity:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#fff}',
    '#cwc-close{flex:0 0 auto;width:38px;height:38px;border:0;border-radius:50%;background:rgba(255,255,255,.16);color:#fff;font-size:16px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}',
    '#cwc-close:active{background:rgba(255,255,255,.28)}',
    '#cwc-msgs{flex:1 1 auto;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:14px 12px 8px;background:#F4FAFC;display:flex;flex-direction:column;gap:9px}',
    '#cwc-root .cwc-msg{max-width:88%;padding:10px 12px;border-radius:16px;font-size:13.5px;line-height:1.55;word-break:keep-all;overflow-wrap:anywhere}',
    '#cwc-root .cwc-bot{align-self:flex-start;background:#fff;border:1px solid #D6E8EE;border-radius:6px 16px 16px 16px;color:#0B2A36;box-shadow:0 1px 2px rgba(8,42,54,.05)}',
    '#cwc-root .cwc-user{align-self:flex-end;background:#0A6E8A;color:#fff;border-radius:16px 6px 16px 16px;font-weight:600;max-width:84%}',
    '#cwc-root .cwc-typing{display:inline-flex;align-items:center;gap:4px;padding:13px 14px}',
    '#cwc-root .cwc-typing span{width:6px;height:6px;border-radius:50%;background:#8FB8C7;animation:cwcBounce 1s infinite ease-in-out}',
    '#cwc-root .cwc-typing span:nth-child(2){animation-delay:.15s}',
    '#cwc-root .cwc-typing span:nth-child(3){animation-delay:.3s}',
    '@keyframes cwcBounce{0%,80%,100%{transform:translateY(0);opacity:.5}40%{transform:translateY(-4px);opacity:1}}',
    '#cwc-root .cwc-b-title{font-size:14.5px;font-weight:800;color:#084c61;margin-bottom:4px;letter-spacing:-.2px}',
    '#cwc-root .cwc-b-price{font-size:25px;font-weight:900;color:#0A6E8A;letter-spacing:-.5px;line-height:1.2;margin:2px 0 5px}',
    '#cwc-root .cwc-b-price small{font-size:12px;font-weight:800;color:#0A6E8A;background:#E9F5F9;border-radius:6px;padding:2px 6px;margin-left:6px;vertical-align:3px;letter-spacing:0}',
    '#cwc-root .cwc-b-txt{margin:0 0 3px}',
    '#cwc-root .cwc-b-row{margin:5px 0 0;font-size:13px;line-height:1.55}',
    '#cwc-root .cwc-b-row b{display:inline-block;font-size:11.5px;font-weight:800;color:#0A6E8A;background:#E9F5F9;border-radius:6px;padding:1px 6px;margin-right:5px;vertical-align:1px}',
    '#cwc-root .cwc-b-row ul{margin:4px 0 0;padding-left:16px}',
    '#cwc-root .cwc-b-row li{margin:2px 0}',
    '#cwc-root .cwc-b-list{margin:6px 0 0;padding-left:16px;font-size:12.8px}',
    '#cwc-root .cwc-b-list li{margin:3px 0}',
    '#cwc-root .cwc-b-list li b{color:#084c61}',
    '#cwc-root .cwc-b-note{margin-top:8px;padding-top:7px;border-top:1px dashed #CFE3EB;font-size:11.8px;color:#4E6B77;line-height:1.5}',
    '#cwc-root .cwc-b-quote{margin:6px 0 2px;padding:7px 10px;border-left:3px solid #9CCBDA;background:#F4FAFC;border-radius:0 8px 8px 0;font-size:12.5px;color:#35505C;white-space:pre-wrap}',
    '#cwc-root .cwc-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}',
    '#cwc-root .cwc-act{display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:38px;padding:0 12px;border-radius:10px;font-size:12.8px;font-weight:800;letter-spacing:-.2px;text-decoration:none;cursor:pointer;border:1px solid transparent;white-space:nowrap;flex:0 1 auto;line-height:1.2}',
    '#cwc-root a.cwc-act-primary,#cwc-root button.cwc-act-primary{background:#0A6E8A;color:#fff}',
    '#cwc-root a.cwc-act-primary:hover{color:#fff}',
    '#cwc-root a.cwc-act-outline,#cwc-root button.cwc-act-outline{background:#fff;color:#0A6E8A;border-color:#9CCBDA}',
    '#cwc-root a.cwc-act-outline:hover{color:#0A6E8A}',
    '#cwc-root a.cwc-act-kakao,#cwc-root button.cwc-act-kakao{background:#FEE500;color:#191919}',
    '#cwc-root a.cwc-act-kakao:hover{color:#191919}',
    '#cwc-root a.cwc-act-ghost,#cwc-root button.cwc-act-ghost{background:#E9F5F9;color:#0A6E8A;border-color:#C9E1EA}',
    '#cwc-root a.cwc-act-ghost:hover{color:#0A6E8A}',
    '#cwc-chips{flex:0 0 auto;display:flex;gap:6px;overflow-x:auto;overscroll-behavior-x:contain;padding:8px 12px;background:#fff;border-top:1px solid #E2EFF4;scrollbar-width:none;-webkit-overflow-scrolling:touch}',
    '#cwc-chips::-webkit-scrollbar{display:none}',
    '#cwc-root .cwc-chip{flex:0 0 auto;border:1px solid #B9DCE7;background:#F0F8FB;color:#0A6E8A;border-radius:999px;padding:0 12px;height:36px;font-size:12.6px;font-weight:800;letter-spacing:-.2px;cursor:pointer;white-space:nowrap}',
    '#cwc-root .cwc-chip:active{background:#DCEEF4}',
    '#cwc-form{flex:0 0 auto;display:flex;align-items:center;gap:8px;padding:9px 12px calc(10px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid #E2EFF4;margin:0}',
    '#cwc-input{flex:1 1 auto;min-width:0;height:44px;padding:0 14px;border:1px solid #B9DCE7;border-radius:999px;background:#F4FAFC;color:#0B2A36;font-size:16px;outline:none;-webkit-appearance:none;appearance:none}',
    '#cwc-input:focus{border-color:#0A6E8A;background:#fff}',
    '#cwc-input::placeholder{color:#7E99A5}',
    '#cwc-send{flex:0 0 auto;height:44px;padding:0 16px;border:0;border-radius:999px;background:#0A6E8A;color:#fff;font-size:13.5px;font-weight:800;cursor:pointer}',
    '#cwc-send:active{background:#075A72}',
    '@media (max-width:600px){',
    '  #cwc-panel{left:0;right:0;bottom:0;width:auto;max-width:none;height:min(86vh,760px);height:min(86dvh,760px);border-radius:22px 22px 0 0;transform:translateY(100%)}',
    '  #cwc-root.cwc-open #cwc-panel{transform:translateY(0)}',
    '  #cwc-launcher{height:50px;padding:0 15px 0 12px;font-size:14px;right:12px}',
    '}',
    '@media (max-width:360px){#cwc-launcher{padding:0 13px 0 11px;font-size:13px;gap:6px}}'
  ].join('\n');

  var root, panel, msgsEl, chipsEl, inputEl, launcher, backdrop;
  var opened = false;
  var started = false;
  var prevOverflow = '';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function smsHref(body) {
    return 'sms:' + TEL + '?body=' + encodeURIComponent(body);
  }

  function actionsHtml(list) {
    var h = '<div class="cwc-actions">';
    for (var i = 0; i < list.length; i++) {
      var a = list[i];
      var cls = 'cwc-act cwc-act-' + (a.style || 'primary');
      if (a.href) {
        h += '<a class="' + cls + '" href="' + esc(a.href) + '"' + (a.external ? ' target="_blank" rel="noopener"' : '') + '>' + esc(a.label) + '</a>';
      } else {
        h += '<button type="button" class="' + cls + '" data-cwc-act="' + esc(a.act || '') + '">' + esc(a.label) + '</button>';
      }
    }
    return h + '</div>';
  }

  function callActions(smsBody, extra) {
    var list = [
      { style: 'primary', label: '📞 전화 상담', href: 'tel:' + TEL },
      { style: 'outline', label: '✉️ 문자 상담', href: smsHref(smsBody) },
      { style: 'kakao', label: '💬 카카오톡 문의', href: KAKAO, external: true }
    ];
    return actionsHtml(extra ? list.concat(extra) : list);
  }

  function findItem(flat) {
    for (var i = 0; i < ITEM_KEYS.length; i++) {
      var keys = ITEM_KEYS[i][1];
      for (var j = 0; j < keys.length; j++) {
        if (flat.indexOf(keys[j]) !== -1) return ITEM_KEYS[i][0];
      }
    }
    return null;
  }

  function priceById(id) {
    for (var i = 0; i < PRICES.length; i++) if (PRICES[i].id === id) return PRICES[i];
    return null;
  }

  function findCode(text) {
    var m = String(text).toUpperCase().match(/CH\s*-?\s*\d{1,2}|[EC]\s*-?\s*\d{2,3}|\bCF\b/g);
    if (!m) return null;
    for (var i = 0; i < m.length; i++) {
      var k = m[i].replace(/[\s-]/g, '');
      if (k === 'CF') return 'CF';
      if (/^CH\d{1,2}$/.test(k)) {
        var n = k.slice(2);
        if (n.length === 1) n = '0' + n;
        if (CODES['CH' + n]) return 'CH' + n;
      }
      if (/^C\d{3}$/.test(k) && CODES['E' + k.slice(1)]) return 'E' + k.slice(1);
      if (/^E\d{3}$/.test(k) && CODES[k]) return k;
    }
    return '?' + m[0].replace(/[\s-]/g, '');
  }

  /* ── 메시지 문구 ── */
  function welcomeHtml() {
    return '<div class="cwc-b-title">안녕하세요! 깨끗한 바람 상담 도우미입니다</div>' +
      '<div class="cwc-b-txt">가격·예약·에러코드·소요시간·실습 코칭까지 24시간 바로 안내해 드려요.<br>아래 빠른 질문을 누르거나 궁금한 점을 입력해 주세요.</div>' +
      '<div class="cwc-b-note">깨끗한 바람 (에어컨의 모든 것) · 삼성 에어컨 AS 제휴파트너<br>24시간 상담 ' + TEL_LABEL + '</div>';
  }

  function priceIntroHtml() {
    return '<div class="cwc-b-title">💰 가격·견적 안내</div>' +
      '<div class="cwc-b-txt">아래 품목 칩을 누르면 금액을 바로 알려드려요. (칩은 좌우로 넘길 수 있어요)</div>' +
      '<div class="cwc-b-note">금액은 1대 기준이며, 2대 이상·여러 대는 기종과 현장에 따라 전화·문자 상담으로 정확히 안내해 드려요.</div>';
  }

  function priceCardHtml(it) {
    var extra;
    if (it.id === 'mattress') {
      extra = '매트리스 케어 무상체험은 1회 무료예요. 매트리스 사용 기간과 브랜드를 함께 알려주시면 안내가 빨라요.';
    } else if (it.id === 'remove') {
      extra = '에어컨 무상철거는 조건이 있어요. 전화 상담으로 가능 여부를 바로 안내해 드려요.';
    } else if (it.id === 'refill') {
      extra = '냉매충전은 기종과 상태를 확인한 뒤 진행해요. 2대 이상이거나 여러 대는 전화·문자로 상담해 주세요.';
    } else {
      extra = '2대 이상이거나 여러 대(매장·사무실)는 기종과 현장에 따라 금액이 달라져요. 전화·문자로 대수와 품목을 알려주시면 정확히 안내해 드려요.';
    }
    var smsBody = '안녕하세요, 깨끗한 바람에 ' + it.name + ' 견적 문의드립니다.\n지역:\n희망 날짜:';
    return '<div class="cwc-b-title">' + esc(it.name) + '</div>' +
      '<div class="cwc-b-price">' + esc(it.price) + (it.id === 'mattress' ? '<small>무상체험</small>' : (it.id === 'remove' ? '<small>무료</small>' : '')) + '</div>' +
      (it.note ? '<div class="cwc-b-txt">' + esc(it.note) + '</div>' : '') +
      '<div class="cwc-b-row">' + esc(extra) + '</div>' +
      callActions(smsBody);
  }

  function bookingHtml() {
    return '<div class="cwc-b-title">📅 예약·방문 안내</div>' +
      '<div class="cwc-b-row"><b>지역</b> 광주광역시·전남 화순군 전 지역 방문해요. 나주·담양 등 인근 지역도 상담해 드려요.</div>' +
      '<div class="cwc-b-row"><b>접수</b> 24시간 전화·문자·카카오톡으로 접수받아요.</div>' +
      '<div class="cwc-b-row"><b>안내</b> 희망 날짜, 지역, 품목(대수)을 알려주시면 접수가 빨라요.</div>' +
      callActions('안녕하세요, 깨끗한 바람에 방문 예약 문의드립니다.\n지역:\n희망 날짜:\n품목/대수:',
        [{ style: 'ghost', label: '📝 예약서 작성', act: 'scroll' }]);
  }

  function errorIntroHtml() {
    return '<div class="cwc-b-title">⚠️ 에러코드 조회</div>' +
      '<div class="cwc-b-txt">실내기에 표시된 코드를 입력하시거나 아래 코드 칩을 눌러주세요. 증상과 간단한 확인 방법을 안내해 드려요.</div>' +
      '<div class="cwc-b-row"><b>삼성</b> E101 · E121 · E122 · E154 · E416 · E461 · E464 · E554 · CF</div>' +
      '<div class="cwc-b-row"><b>LG</b> CH01 · CH02 · CH03 · CH05 · CH10 · CH21 · CH38 · CH41 · CH61 · CH67</div>' +
      '<div class="cwc-b-note">모델·연식에 따라 표시 방식과 원인이 다를 수 있어요. 같은 코드가 반복되면 방문 점검을 권해 드려요.</div>';
  }

  function unknownCodeHtml(raw) {
    var smsBody = '안녕하세요, 깨끗한 바람에 A/S 문의드립니다.\n에러코드: ' + raw + '\n기종(모델명):\n증상:';
    return '<div class="cwc-b-title">에러코드 ' + esc(raw) + '</div>' +
      '<div class="cwc-b-txt">입력하신 코드는 자동 안내 목록에 없어요. 기종(모델명)과 함께 문자로 보내주시면 확인해 드려요.</div>' +
      '<div class="cwc-b-note">모델·연식에 따라 코드 표시가 다를 수 있어요.</div>' +
      callActions(smsBody);
  }

  function codeHtml(code) {
    if (code.charAt(0) === '?') return unknownCodeHtml(code.slice(1));
    var c = CODES[code];
    var smsBody = '안녕하세요, 깨끗한 바람에 A/S 문의드립니다.\n에러코드: ' + code + '\n기종(모델명):\n증상:';
    var checks = c.checks.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    return '<div class="cwc-b-title">' + esc(c.maker + ' ' + code) + ' · ' + esc(c.title) + '</div>' +
      '<div class="cwc-b-row"><b>증상</b>' + esc(c.symptom) + '</div>' +
      '<div class="cwc-b-row"><b>간단 확인</b><ul>' + checks + '</ul></div>' +
      '<div class="cwc-b-row"><b>진단</b>' + esc(c.tip) + '</div>' +
      '<div class="cwc-b-note">모델·연식에 따라 원인과 표시가 다를 수 있어요.</div>' +
      callActions(smsBody);
  }

  function timeHtml() {
    return '<div class="cwc-b-title">⏱️ 소요시간·준비사항</div>' +
      '<div class="cwc-b-row"><b>시간</b> 일반 가정용 기준 약 1~2시간이에요. (기종·대수·오염도에 따라 달라요)</div>' +
      '<div class="cwc-b-row"><b>준비</b> 작업 중 콘센트와 화장실(배수)을 사용할 수 있어야 해요.</div>' +
      '<div class="cwc-b-row"><b>보양</b> 바닥·가구 덮개 등 보양 자재는 저희가 직접 준비해요.</div>' +
      callActions('안녕하세요, 깨끗한 바람에 소요시간·준비사항 문의드립니다.\n지역:\n품목:');
  }

  function mattressHtml() {
    return '<div class="cwc-b-title">🛏️ 매트리스 케어 무상체험</div>' +
      '<div class="cwc-b-row"><b>비용</b> 0원 · 1회 무상체험</div>' +
      '<div class="cwc-b-row"><b>안내</b> 매트리스 사용 기간과 브랜드를 함께 알려주시면 안내가 빨라요.</div>' +
      '<div class="cwc-b-title" style="margin-top:10px">🧹 에어컨 무상철거</div>' +
      '<div class="cwc-b-row"><b>비용</b> 0원 · 조건은 전화 상담</div>' +
      '<div class="cwc-b-row"><b>안내</b> 이사·교체하시는 에어컨을 깔끔하게 철거해 드려요. 가능 여부는 전화로 확인해 주세요.</div>' +
      callActions('안녕하세요, 깨끗한 바람에 매트리스 무상체험 / 에어컨 무상철거 문의드립니다.\n지역:\n희망 날짜:');
  }

  function coachHtml() {
    return '<div class="cwc-b-title">🎓 실습·코칭 문의</div>' +
      '<div class="cwc-b-txt">직접 보고 따라 하며 익히는 실습 중심 코칭이에요. 실습 공간은 화순읍 칠충로 116에 있어요.</div>' +
      '<ul class="cwc-b-list">' +
      '<li><b>에어컨 10일 완성 코칭</b> · 당근 모임 회원 40만 원 / 일반 참가자 100만 원</li>' +
      '<li><b>원데이 실습</b> · 당근 모임 회원 5만 원 / 일반 10만 원</li>' +
      '<li><b>세탁기 2일 실습</b> · 당근 모임 회원 8만 원 / 일반 20만 원</li>' +
      '<li><b>매트리스 1일 코칭</b> · 별도 문의</li>' +
      '</ul>' +
      '<div class="cwc-b-note">참가비·실습비와 일정은 전화·문자로 문의해 주세요.</div>' +
      callActions('안녕하세요, 깨끗한 바람에 실습·코칭 문의드립니다.\n관심 과정:\n성함:');
  }

  function fallbackHtml(q) {
    var shown = q.length > 90 ? q.slice(0, 90) + '…' : q;
    var smsBody = '안녕하세요, 깨끗한 바람에 문의드립니다.\n질문: ' + q;
    return '<div class="cwc-b-txt">질문하신 내용을 바로 안내해 드리기 어려워요. 아래 <b>문자로 보내기</b>를 누르면 질문하신 내용이 그대로 담겨 전송돼요.</div>' +
      '<div class="cwc-b-quote">“' + esc(shown) + '”</div>' +
      actionsHtml([
        { style: 'outline', label: '✉️ 문자로 보내기', href: smsHref(smsBody) },
        { style: 'primary', label: '📞 전화 걸기', href: 'tel:' + TEL },
        { style: 'kakao', label: '💬 카카오톡 문의', href: KAKAO, external: true }
      ]) +
      '<div class="cwc-b-note">24시간 접수 · 전화·문자 ' + TEL_LABEL + '</div>';
  }

  function thankHtml() {
    return '<div class="cwc-b-txt">감사합니다! 😊 더 궁금한 점이 있으면 언제든 물어보세요.<br>24시간 전화·문자 ' + TEL_LABEL + '</div>';
  }

  /* ── 화면 조작 ── */
  function scrollBottom() {
    if (msgsEl) msgsEl.scrollTop = msgsEl.scrollHeight;
  }

  function addUser(text) {
    var d = document.createElement('div');
    d.className = 'cwc-msg cwc-user';
    d.textContent = text;
    msgsEl.appendChild(d);
    scrollBottom();
  }

  function botSay(html, delay) {
    var wait = delay == null ? 340 : delay;
    var d = document.createElement('div');
    d.className = 'cwc-msg cwc-bot cwc-typing';
    d.setAttribute('aria-label', '답변 준비 중');
    d.innerHTML = '<span></span><span></span><span></span>';
    msgsEl.appendChild(d);
    scrollBottom();
    setTimeout(function () {
      d.classList.remove('cwc-typing');
      d.removeAttribute('aria-label');
      d.innerHTML = html;
      scrollBottom();
    }, wait);
  }

  function setChips(list) {
    if (!chipsEl) return;
    chipsEl.innerHTML = '';
    for (var i = 0; i < list.length; i++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'cwc-chip';
      b.setAttribute('data-chip', list[i].id);
      b.textContent = list[i].label;
      chipsEl.appendChild(b);
    }
    chipsEl.scrollLeft = 0;
  }

  function onChip(id) {
    if (id === 'back') { setChips(MAIN_CHIPS); return; }
    if (id === 'price') {
      addUser('가격·견적');
      botSay(priceIntroHtml());
      setChips(PRICE_CHIPS);
      return;
    }
    if (id.indexOf('p:') === 0) {
      var it = priceById(id.slice(2));
      if (!it) return;
      addUser(it.label);
      botSay(priceCardHtml(it));
      setChips(MAIN_CHIPS);
      return;
    }
    if (id === 'booking') {
      addUser('예약·방문');
      botSay(bookingHtml());
      setChips(MAIN_CHIPS);
      return;
    }
    if (id === 'error') {
      addUser('에러코드');
      botSay(errorIntroHtml());
      setChips(CODE_CHIPS);
      return;
    }
    if (id.indexOf('c:') === 0) {
      var code = id.slice(2);
      addUser(code);
      botSay(codeHtml(code));
      setChips(MAIN_CHIPS);
      return;
    }
    if (id === 'time') {
      addUser('소요시간·준비사항');
      botSay(timeHtml());
      setChips(MAIN_CHIPS);
      return;
    }
    if (id === 'mattress') {
      addUser('매트리스·무상철거');
      botSay(mattressHtml());
      setChips(MAIN_CHIPS);
      return;
    }
    if (id === 'coach') {
      addUser('실습·코칭 문의');
      botSay(coachHtml());
      setChips(MAIN_CHIPS);
      return;
    }
  }

  function handleText(raw) {
    var q = String(raw == null ? '' : raw).trim();
    if (!q) return;
    addUser(q);
    var low = q.toLowerCase();
    var flat = low.replace(/\s+/g, '');

    // 1) 에러코드 (가장 먼저)
    var code = findCode(q);
    if (code) { botSay(codeHtml(code)); setChips(MAIN_CHIPS); return; }

    // 2) 인사
    if (flat.length <= 14 && /^(안녕|하이|헬로|hello|hi|반가|여보세요)/.test(flat)) {
      botSay(welcomeHtml());
      setChips(MAIN_CHIPS);
      return;
    }

    // 3) 매트리스·무상철거
    if (/매트리스|침대|무상철거|철거|무료철거/.test(flat)) {
      botSay(mattressHtml());
      setChips(MAIN_CHIPS);
      return;
    }

    // 4) 실습·코칭
    if (/실습|코칭|참가|배우|학원|창업|세척교육|가전세척|교육|원데이|자격/.test(flat)) {
      botSay(coachHtml());
      setChips(MAIN_CHIPS);
      return;
    }

    // 5) 예약·방문
    if (/예약|방문|신청|언제|가능|지역|출장|광주|화순|나주|담양|전남|주말|오늘|내일/.test(flat)) {
      botSay(bookingHtml());
      setChips(MAIN_CHIPS);
      return;
    }

    // 6) 소요시간·준비사항
    if (/소요|걸리|시간|준비|콘센트|화장실|배수|보양|얼마나/.test(flat)) {
      botSay(timeHtml());
      setChips(MAIN_CHIPS);
      return;
    }

    // 7) 가격·견적
    var itemId = findItem(flat);
    if (itemId) {
      var it = priceById(itemId);
      if (it) { botSay(priceCardHtml(it)); setChips(MAIN_CHIPS); return; }
    }
    if (/가격|견적|비용|얼마|금액|요금|단가|시세|할인|비싸|돈/.test(flat)) {
      botSay(priceIntroHtml());
      setChips(PRICE_CHIPS);
      return;
    }

    // 8) 감사 인사
    if (/감사|고맙|수고/.test(flat)) {
      botSay(thankHtml());
      setChips(MAIN_CHIPS);
      return;
    }

    // 9) 모르는 질문 → 문자·전화·카카오 연결
    botSay(fallbackHtml(q));
    setChips(MAIN_CHIPS);
  }

  function updateBottomOffset() {
    var bar = document.querySelector('.sticky-bar');
    var h = 0;
    if (bar) {
      var cs = window.getComputedStyle(bar);
      if (cs.position === 'fixed') {
        var r = bar.getBoundingClientRect();
        if (r.height > 0 && r.bottom >= window.innerHeight - 4) h = r.height;
      }
    }
    document.documentElement.style.setProperty('--cwc-bottom', (h + 14) + 'px');
  }

  function lockScroll(on) {
    if (window.innerWidth > 600) return;
    if (on) {
      prevOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflow = prevOverflow;
    }
  }

  function openPanel() {
    if (opened) return;
    opened = true;
    updateBottomOffset();
    root.classList.add('cwc-open');
    panel.setAttribute('aria-hidden', 'false');
    launcher.setAttribute('aria-expanded', 'true');
    if (backdrop) backdrop.hidden = false;
    lockScroll(true);
    if (!started) {
      started = true;
      botSay(welcomeHtml(), 120);
      setChips(MAIN_CHIPS);
    }
    scrollBottom();
    if (window.innerWidth > 600) {
      setTimeout(function () { try { inputEl.focus(); } catch (e) {} }, 220);
    }
  }

  function closePanel() {
    if (!opened) return;
    opened = false;
    root.classList.remove('cwc-open');
    panel.setAttribute('aria-hidden', 'true');
    launcher.setAttribute('aria-expanded', 'false');
    lockScroll(false);
    if (backdrop) backdrop.hidden = true;
  }

  function scrollToBooking() {
    var el = document.getElementById('booking') || document.getElementById('contact');
    closePanel();
    if (el) setTimeout(function () { try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { el.scrollIntoView(); } }, 160);
  }

  function init() {
    if (document.getElementById('cwc-root')) return;

    var st = document.createElement('style');
    st.id = 'cwc-style';
    st.textContent = CSS;
    document.head.appendChild(st);

    root = document.createElement('div');
    root.id = 'cwc-root';
    root.innerHTML =
      '<button id="cwc-launcher" type="button" aria-label="24시간 상담 도우미 열기" aria-expanded="false" aria-controls="cwc-panel">' +
        '<span class="cwc-ico" aria-hidden="true">💬</span><span class="cwc-lbl">상담 도우미</span><span class="cwc-live" aria-hidden="true"></span>' +
      '</button>' +
      '<div id="cwc-backdrop" hidden></div>' +
      '<section id="cwc-panel" role="dialog" aria-modal="true" aria-labelledby="cwc-title" aria-hidden="true">' +
        '<div class="cwc-head">' +
          '<div class="cwc-head-ico" aria-hidden="true">❄️</div>' +
          '<div class="cwc-head-txt">' +
            '<strong id="cwc-title">깨끗한 바람 상담 도우미</strong>' +
            '<span>24시간 · 삼성 에어컨 AS 제휴파트너</span>' +
          '</div>' +
          '<button id="cwc-close" type="button" aria-label="상담창 닫기">✕</button>' +
        '</div>' +
        '<div id="cwc-msgs" role="log" aria-live="polite"></div>' +
        '<div id="cwc-chips" role="group" aria-label="빠른 질문"></div>' +
        '<form id="cwc-form" autocomplete="off" novalidate>' +
          '<input id="cwc-input" type="text" maxlength="200" placeholder="궁금한 점을 입력해 주세요" aria-label="질문 입력" enterkeyhint="send" />' +
          '<button id="cwc-send" type="submit">전송</button>' +
        '</form>' +
      '</section>';
    document.body.appendChild(root);

    launcher = root.querySelector('#cwc-launcher');
    backdrop = root.querySelector('#cwc-backdrop');
    panel = root.querySelector('#cwc-panel');
    msgsEl = root.querySelector('#cwc-msgs');
    chipsEl = root.querySelector('#cwc-chips');
    inputEl = root.querySelector('#cwc-input');

    launcher.addEventListener('click', openPanel);
    root.querySelector('#cwc-close').addEventListener('click', closePanel);
    if (backdrop) backdrop.addEventListener('click', closePanel);

    root.querySelector('#cwc-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var v = inputEl.value.trim();
      if (!v) return;
      inputEl.value = '';
      handleText(v);
    });

    chipsEl.addEventListener('click', function (e) {
      var t = e.target;
      while (t && t !== chipsEl && !(t.getAttribute && t.getAttribute('data-chip'))) t = t.parentNode;
      if (t && t !== chipsEl) onChip(t.getAttribute('data-chip'));
    });

    msgsEl.addEventListener('click', function (e) {
      var t = e.target;
      while (t && t !== msgsEl && !(t.getAttribute && t.getAttribute('data-cwc-act'))) t = t.parentNode;
      if (t && t !== msgsEl && t.getAttribute('data-cwc-act') === 'scroll') {
        e.preventDefault();
        scrollToBooking();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && opened) closePanel();
    });

    updateBottomOffset();
    window.addEventListener('resize', updateBottomOffset);
    window.addEventListener('orientationchange', function () { setTimeout(updateBottomOffset, 250); });
    window.addEventListener('load', updateBottomOffset);
    setTimeout(updateBottomOffset, 300);
    setTimeout(updateBottomOffset, 1200);
    var barEl = document.querySelector('.sticky-bar');
    if (barEl && window.MutationObserver) {
      new MutationObserver(updateBottomOffset).observe(barEl, { attributes: true, attributeFilter: ['style', 'class'] });
    }
    if (barEl && window.ResizeObserver) {
      new ResizeObserver(updateBottomOffset).observe(barEl);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
