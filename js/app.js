'use strict';
/* global tableau, Boards, RT, Cover, Data */
(function () {
  // ---------- sheets ----------
  const SHEETS = {
    head: { n: '제목 줄', bw: 1200, type: 'head' },
    filter: { n: '필터', b: 'overview', at: [1], bw: 1158, g: ['ev', 'tn'], noTitle: 1 },
    kpi: { n: '핵심 지표', b: 'overview', at: [2], bw: 1200, kpi: 1, g: ['upt', 'dnt'], noTitle: 1 },
    map: { n: '움직이는 노선도', b: 'overview', at: [3, 0], bw: 516, g: ['up', 'down', 'l1', 'l2', 'l3', 'l4'] },
    rank: { n: '증감률 순위', b: 'overview', at: [3, 1], bw: 550, g: ['ev', 'ot', 'l1', 'l2', 'l3', 'l4'] },
    trend: { n: '고른 역과 나머지 역 비교', b: 'overview', at: [4], bw: 1158, g: ['ev', 'ot', 'tn', 'up', 'down', 'hi', 'sl', 'upt', 'dnt', 'grid'] },
    heat: { n: '요일과 시간대별 하차 인원', b: 'overview', at: [5], bw: 1158, g: ['up', 'down'] },
    pick: { n: '행사역 선택', b: 'station', at: [1], also: [2], bw: 1158, g: ['l1', 'l2', 'l3'], noTitle: 1 },
    kpi2: { n: '행사역 지표', b: 'station', at: [3], bw: 1200, kpi: 1, g: ['upt', 'dnt'], noTitle: 1 },
    phase: { n: '행사 전·중·후 증감률', b: 'station', at: [4, 0], bw: 550, g: ['ev', 'sb', 'ot', 'grid'] },
    hours: { n: '시간대별 하차객', b: 'station', at: [4, 1], bw: 550, g: ['ev', 'ot', 'hi', 'down'] },
    tour: { n: '역 주변 관광지 지도', b: 'station', at: [5, 0], bw: 758, g: ['ev', 'sl'] },
    peer: { n: '행사역끼리 비교', b: 'station', at: [5, 1], bw: 560, g: ['ev', 'ot', 'down', 'upt', 'dnt'] },
    course: { n: '스탬프 코스 시뮬레이터', b: 'station', at: [7, 0], bw: 560, g: ['btn', 'red', 'l1', 'l2', 'l3'] },
    fare: { n: '권종 비율 계산기', b: 'station', at: [7, 1], bw: 560, g: ['ev', 'sb', 'hi'] },
    cond: { n: '후보 조건', b: 'cand', at: [1], bw: 1158, g: ['ev', 'hi', 'sb', 'sl', 'tn', 'l1', 'l2', 'l3', 'l4'], noTitle: 1 },
    kpi3: { n: '추천 지표', b: 'cand', at: [2], bw: 1200, kpi: 1, g: ['hi', 'ev', 'red'], noTitle: 1 },
    cmap: { n: '후보역 지도', b: 'cand', at: [3, 0], bw: 560, g: ['ev', 'hi', 'red'] },
    crank: { n: '후보역 점수 순위', b: 'cand', at: [3, 1], bw: 544, g: ['ev', 'hi', 'sb', 'sl'] },
    ctime: { n: '스탬프 코스 증가 시간', b: 'cand', at: [4, 0], bw: 648, g: ['hi', 'tn'] },
    cinfo: { n: '고른 역 자세히 보기', b: 'cand', at: [4, 1], bw: 456, g: ['ev', 'hi', 'sb', 'sl'], noTitle: 1 },
    cmat: { n: '행사역까지 걸리는 시간', b: 'cand', at: [5, 0], bw: 718, g: ['ev'] },
    cdrop: { n: '기존 행사역 1곳을 뺀다면', b: 'cand', at: [5, 1], bw: 386, g: ['red'] },
    chour: { n: '스탬프 운영 시간 하차 비중', b: 'cand', at: [6], bw: 1158, g: ['sl', 'ev', 'tn'] }
  };
  const ORDER = { overview: ['filter', 'kpi', 'map', 'rank', 'trend', 'heat'], station: ['pick', 'kpi2', 'phase', 'hours', 'tour', 'peer', 'course', 'fare'], cand: ['cond', 'kpi3', 'cmap', 'crank', 'ctime', 'cinfo', 'cmat', 'cdrop', 'chour'] };
  const BW = 1600;
  const LAY = {
    overview: { 'head-overview': [0, 0, 1600, 100], filter: [0, 100, 1000, 330], kpi: [0, 430, 1000, 110], trend: [0, 540, 1000, 560], heat: [0, 1100, 1000, 520], rank: [1000, 100, 600, 690], map: [1000, 790, 600, 830] },
    station: { 'head-station': [0, 0, 1600, 100], pick: [0, 100, 1000, 150], kpi2: [0, 250, 1000, 110], phase: [0, 360, 500, 380], hours: [500, 360, 500, 380], tour: [1000, 100, 600, 640], course: [0, 740, 533, 880], fare: [533, 740, 534, 880], peer: [1067, 740, 533, 880] },
    cand: { 'head-cand': [0, 0, 1600, 100], cond: [0, 100, 1000, 230], kpi3: [0, 330, 1000, 120], cmat: [1000, 100, 600, 350], cmap: [0, 450, 540, 640], crank: [540, 450, 540, 640], cinfo: [1080, 450, 520, 640], ctime: [0, 1090, 620, 530], chour: [620, 1090, 980, 530], cdrop: [1100, 1180, 440, 440] }
  };
  // Sheets that end up small in this layout start with larger type.
  const CARDS = { bw: 1, rad: 8 }, START = { kpi: CARDS, kpi2: CARDS, kpi3: CARDS, tour: { fb: 106 }, heat: { fg: 112 }, trend: { fg: 112 }, phase: { fg: 112 }, hours: { fg: 112 }, cmat: { fg: 108 }, ctime: { fg: 110 }, chour: { fg: 112 }, cdrop: { hide: true }, cmap: { fg: 108, l1: '#F06A00', l2: '#5FA024', l3: '#A87C00', l4: '#1668B5' } };
  const HEADS = { overview: ['부산 지하철 전체 현황', '행사명이나 지하철역, 기간을 고르면 아래 모든 그래프가 함께 바뀝니다.'], station: ['포켓몬 행사역 심층 분석', '행사역 하나를 골라 증감, 시간대, 주변 관광지를 함께 봅니다.'], cand: ['2027년 포켓몬 행사역 후보 분석', '하루에 스탬프를 모두 모으는 참여자를 기준으로, 지하철로 오가기 쉬운 역을 찾습니다.'] }, NAVS = { overview: '전체 현황', station: '행사역 분석', cand: '2027 후보역' };
  const FONTS = ['Noto Sans KR', 'Pretendard', 'Nanum Gothic', 'Gowun Dodum', 'Jua', 'Do Hyeon', 'Malgun Gothic'];
  const FONT_KO = { 'Noto Sans KR': '본고딕 (Noto Sans KR)', Pretendard: '프리텐다드', 'Nanum Gothic': '나눔고딕', 'Gowun Dodum': '고운돋움', Jua: '주아', 'Do Hyeon': '도현', 'Malgun Gothic': '맑은 고딕' };
  const DEF = {
    font: 'Noto Sans KR', fh: 18, fw: 700, fp: 13, fb: 100, fg: 100, al: 'left', showT: true, showD: true, title: '',
    th: '#1B2330', ink: '#1B2330', sub: '#566072', card: '#FFFFFF', soft: '#EEF1F5', btn: '#24406F', grid: '#DDE1E8', bd: '#DDE1E8', line: '#8A93A3', gc: '#566072', out: '#EEF1F5', tbg: '#EEF1F5', on: '#FFFFFF', tipc: '#1B2330',
    ev: '#0E74B5', sb: '#7FBCE3', ot: '#9AA6B6', hi: '#FFC72C', sl: '#B8257D', tn: '#D3E8F6', up: '#E27262', down: '#6E9BD4', upt: '#CC2B24', dnt: '#1F62C4', red: '#B3261E',
    l1: '#F06A00', l2: '#81BF48', l3: '#BB8C00', l4: '#217DCB',
    bw: window.SHEET === 'cover' ? 1 : 0, rad: window.SHEET === 'cover' ? 8 : 0, hide: false, bs: 'solid', pad: 20, pv: 18, gap: 12, sh: 0, fit: 'all', logoW: 170, va: 'fill',
    ti: false, tu: false, tb: false, pw: false, pi: false, lh: 100, gl: true, gw: 1, gd: 'none', ax: 1, lw: 100, mo: 100, dec: 1, unit: '1', ud: 1, sep: true
  };
  const PAGE = { bg: '#EEF1F5', gut: 10 };
  const THEMES = {
    '부산 바다': { ev: '#0E74B5', sb: '#7FBCE3', ot: '#9AA6B6', hi: '#FFC72C', sl: '#B8257D', tn: '#D3E8F6', btn: '#24406F' },
    몬스터볼: { ev: '#D3382F', sb: '#F0A29B', ot: '#A0A5AE', hi: '#FFC72C', sl: '#2B2F3A', tn: '#FADAD7', btn: '#2B2F3A' },
    '부산 지하철': { ev: '#D95F00', sb: '#FFB980', ot: '#9AA6B6', hi: '#81BF48', sl: '#1B6DB3', tn: '#FFE3CC', btn: '#24406F' }
  };
  const GNAME = { ev: '강조(행사역)', sb: '보조 강조', ot: '비교(비행사역)', hi: '두 번째 강조', sl: '선택·관광지', tn: '행사 기간 배경', up: '증가', down: '감소', upt: '증가 글씨', dnt: '감소 글씨', l1: '1호선', l2: '2호선', l3: '3호선', l4: '4호선', btn: '1구간 경로·버튼', grid: '눈금선', red: '2구간 경로' };
  const CT = { ev: { cond: '접근성', crank: '접근성', cinfo: '접근성', cmap: '기존 행사역', kpi3: '코스 카드', cmat: '시간 칸', chour: '행사역 평균' }, hi: { cond: '이용 규모', crank: '이용 규모', cinfo: '이용 규모', cmap: '후보역', ctime: '후보역', kpi3: '추천 카드' }, sb: { cond: '주말 방문 비중', crank: '주말 방문 비중', cinfo: '주말 방문 비중' }, sl: { cond: '관광지 접근성', crank: '관광지 접근성', cinfo: '관광지 접근성', chour: '고른 역' }, tn: { cond: '행사역 단추', ctime: '10분 구간', chour: '운영 시간 구간' }, red: { cmap: '뺀 행사역', kpi3: '뺄 역 카드', cdrop: '뺀 역 표시' } };
  const GT = { ot: '비교 선', tn: '분석 기간 구간', hi: '행사 표시', sl: '누른 역' };
  const MODE = window.SHEET || 'cover', ALL = MODE === 'cover';
  const SVG = ['map', 'trend', 'heat', 'phase', 'hours', 'course', 'cmap', 'ctime', 'cmat', 'chour'], AXIS = ['trend', 'phase', 'hours', 'ctime', 'chour'], LINES = ['map', 'trend', 'phase', 'hours', 'course', 'cmap', 'chour'], MARKS = ['map', 'heat', 'cmap', 'ctime', 'cmat'], NUMS = ['kpi', 'map', 'rank', 'trend', 'heat', 'kpi2', 'phase', 'hours', 'peer', 'kpi3', 'cinfo', 'chour'], PCT = NUMS.filter(k => !['kpi3', 'cinfo', 'chour'].includes(k));
  const FMT = window.FMT = { dec: 1, unit: '1', ud: 1, sep: true };
  const $ = (t, a = {}, ...k) => { const d = document.createElement(t); for (const x in a) { if (x === 'class') d.className = a[x]; else if (x.startsWith('on')) d.addEventListener(x.slice(2), a[x]); else if (x === 'style') d.style.cssText = a[x]; else if (a[x] !== null && a[x] !== undefined && a[x] !== false) d.setAttribute(x, a[x] === true ? '' : a[x]); } d.append(...k.flat().filter(q => q !== null && q !== undefined)); return d; };

  // ---------- saved format ----------
  const KEY = 'pk-format-' + MODE + (window.HEADOF ? '-' + window.HEADOF : '');
  let S = { all: {}, sheets: {}, page: {}, order: {} }, ext = null, canEdit = true;
  const eff = id => ({ ...DEF, ...(START[id] || {}), ...S.all, ...(S.sheets[id] || {}) }), page = () => ({ ...PAGE, ...S.page });
  const load = t => { try { const j = JSON.parse(t); if (j && j.sheets) S = { all: {}, page: {}, order: {}, ...j }; } catch (e) { /* keep defaults */ } };
  let saveT = null, hist = [], last = JSON.stringify(S);
  function commit () { // one undo step per pause, then save in the workbook (or the browser)
    clearTimeout(saveT); saveT = setTimeout(flush, 350);
  }
  function flush () {
    clearTimeout(saveT); saveT = null; const t = JSON.stringify(S); if (t === last) return;
    hist.push(last); if (hist.length > 60) hist.shift(); last = t; store(t); markUndo();
  }
  let saved = '';
  function store (t) {
    try { localStorage.setItem(KEY, t); } catch (e) { /* private mode */ }
    if (ext) { ext.settings.set('format', t); ext.settings.saveAsync().then(() => say('통합 문서에 저장했습니다. Tableau에서도 저장(Ctrl+S)하세요.'), () => say('보기 모드라 통합 문서에 저장하지 못했습니다.')); } else say('이 브라우저에 저장했습니다.');
  }
  const say = t => { saved = t; const q = document.querySelector('.pan-msg'); if (q) q.textContent = t; };
  function undo () { if (saveT) flush(); if (!hist.length) return; last = hist.pop(); S = JSON.parse(last); store(last); restyle(); panel(); }
  const markUndo = () => { const b = document.querySelector('.pan-undo'); if (b) b.disabled = !hist.length; };
  function put (id, k, v) {
    if (id === '*') { S.all = { ...S.all, [k]: v }; for (const i in S.sheets) if (i !== 'cover') delete S.sheets[i][k]; } else if (id === 'page') S.page = { ...S.page, [k]: v }; else S.sheets[id] = { ...(S.sheets[id] || {}), [k]: v };
    commit(); restyle();
  }

  // ---------- shared filter state between separate sheets ----------
  const SYNC = { overview: ['a', 'b', 'c', 'm', 'l', 'sel', 'q'], station: ['y', 's'], cand: ['rm', 'l', 'mn', 'w', 's'] }, PARAM = '대시보드 상태', me = Math.random().toString(36).slice(2);
  let chan = null, param = null; const sent = {};
  const snap = b => JSON.stringify(Object.fromEntries(SYNC[b].map(k => [k, inst[b].state[k]])));
  function post (msg) { msg.from = me; if (chan) chan.postMessage(msg); try { localStorage.setItem('pk-msg', JSON.stringify({ ...msg, t: Date.now() })); } catch (e) { /* no storage */ } }
  function pushState (b) {
    const t = snap(b); if (sent[b] === t) return; sent[b] = t; touched[b] = true;
    post({ type: 'state', b, s: t });
    if (param) { let o = {}; try { o = JSON.parse(param.currentValue.value) || {}; } catch (e) { /* first use */ } o[b] = JSON.parse(t); if (b === 'overview') o.group = inst[b].groups(); param.changeValueAsync(JSON.stringify(o)).catch(() => {}); }
  }
  function takeState (b, t) {
    const c = inst[b]; if (!c || t === sent[b]) return; let s; try { s = JSON.parse(t); } catch (e) { return; }
    if (b === 'station' && s.y !== c.state.y) c.year(s.y);
    sent[b] = t; touched[b] = true; if (b === 'overview') { const o = c.state, moved = s.a !== o.a || s.b !== o.b, turn = s.m !== o.m || s.q.join() !== o.q.join(); c.stop(); s = { ...s, ...c.span(s.a, s.b, s.c), ...(moved ? {} : { ma: o.ma, mb: o.mb }), dr: {}, er: '', pick: null, f: -1, play: false, hp: null, ...(turn ? { g: s.m !== 'gen' || s.q.length ? 'ev' : 'all' } : {}) }; }
    c.setState(s);
  }
  function onMsg (m) {
    if (!m || m.from === me) return;
    if (m.type === 'state') takeState(m.b, m.s);
    if (m.type === 'hello') for (const b in inst) if (touched[b]) post({ type: 'state', b, s: snap(b) });
    if (m.type === 'theme' && canEdit) { S.all = { ...S.all, ...m.all }; for (const i in S.sheets) for (const k in m.all) delete S.sheets[i][k]; S.page = { ...S.page, ...m.page }; commit(); restyle(); }
  }

  // ---------- rendering ----------
  const inst = {}, tpl = {}, hosts = {}, touched = {}; let edit = false, sel = null, view = null, scope = 'one';
  function vars (el, f) {
    const v = { '--fh': f.fh + 'px', '--fw': f.fw, '--fp': f.fp + 'px', '--fb': f.fb / 100, '--fg': f.fg / 100, '--al': f.al, '--th': f.th, '--bw': f.bw + 'px', '--rad': f.rad + 'px', '--pad': f.pad + 'px', '--pv': f.pv + 'px', '--bs': f.bs, '--ts': f.ti ? 'italic' : 'normal', '--tu': f.tu ? 'underline' : 'none', '--tbg': f.tb ? f.tbg : 'transparent', '--tpad': f.tb ? '6px 10px' : '0', '--pw': f.pw ? 700 : 400, '--ps': f.pi ? 'italic' : 'normal', '--lh': f.lh / 100, '--gw': f.gl ? f.gw : 0, '--gd': f.gd, '--ax': f.ax, '--lw': f.lw / 100, '--mo': f.mo / 100, '--va': { fill: 'stretch', top: 'flex-start', mid: 'center', end: 'flex-end' }[f.va], '--vg': f.va === 'fill' ? 1 : 0, '--gap': f.gap + 'px', '--sh': f.sh ? `0 ${Math.round(f.sh / 3)}px ${f.sh}px rgba(27,35,48,.18)` : 'none', '--pick': '#FFF0C2' };
    for (const k of ['line', 'gc', 'on', 'tipc', 'ink', 'sub', 'card', 'soft', 'btn', 'grid', 'bd', 'ev', 'sb', 'ot', 'hi', 'sl', 'tn', 'up', 'down', 'upt', 'dnt', 'red', 'l1', 'l2', 'l3', 'l4']) v['--' + k] = f[k];
    for (const k in v) el.style.setProperty(k, v[k]);
    el.style.fontFamily = `'${String(f.font).replace(/['"\\]/g, '')}', 'Noto Sans KR', 'Malgun Gothic', sans-serif`;
    el.classList.toggle('no-t', !f.showT); el.classList.toggle('no-d', !f.showD);
  }
  function board (b) {
    if (inst[b]) return;
    const C = Boards[b].make(X), roots = RT.compileAll(Boards[b].markup), at = p => p.reduce((n, i, j) => j ? n.children[i] : roots[i], null);
    for (const id in SHEETS) { const q = SHEETS[id]; if (q.b === b) tpl[id] = [q.at].concat(q.also ? [q.also] : []).map(p => RT.compile(at(p))); }
    tpl['foot-' + b] = [RT.compile(roots[roots.length - 1])];
    inst[b] = new C({}); sent[b] = snap(b);
    inst[b].onrender = () => { draw(b); pushState(b); };
  }
  function draw (b) {
    const list = Object.keys(hosts).filter(id => hosts[id].b === b); if (!list.length) return;
    const seen = {}, scopeOf = f => { const k = [f.dec, f.unit, f.ud, f.sep].join(); if (!seen[k]) { FMT.dec = f.dec; FMT.unit = f.unit; FMT.ud = f.ud; FMT.sep = f.sep; seen[k] = inst[b].renderVals(); } return seen[k]; };
    for (const id of list) {
      const h = hosts[id], f = eff(id);
      h.parts.forEach((d, i) => RT.render(d, tpl[id][i], scopeOf(f), f));
      const t = h.el.querySelector('h2.t'); if (t) { t.dataset.auto = t.firstChild ? t.firstChild.nodeValue : ''; }
      retitle(id, f);
    }
    if (!ALL) fitSingle(); else later();
  }
  function retitle (id, f) { const t = hosts[id].el.querySelector('h2.t'); if (!t) return; const on = !!f.title; t.classList.toggle('custom', on); if (on) t.setAttribute('data-title', f.title); }
  function sheet (id) {
    const q = SHEETS[id], foot = id.startsWith('foot-'), parts = (foot ? [0] : tpl[id]).map(() => $('div', { class: 'part' }));
    const z = $('div', { class: 'zoom' }, parts), fr = $('div', { class: foot ? 'foot' : q.kpi ? 'frame bare' : 'frame' }, z), el = $('div', { class: 'sheet', 'data-id': id }, fr), slot = ALL && !foot ? $('div', { class: 'slot', 'data-id': id }, el) : el;
    hosts[id] = { el, slot, fr, z, parts, b: foot ? id.slice(5) : q.b };
    if (!foot) {
      if (ALL) slot.append($('div', { class: 'grab', title: '끌어서 자리 바꾸기' }, '⠿ ' + q.n), $('div', { class: 'size', title: '끌어서 크기 바꾸기' }));
      slot.addEventListener('pointerdown', e => drag(e, id));
      slot.addEventListener('click', e => { if (edit && ALL && sel !== id) { e.preventDefault(); e.stopPropagation(); select(id); } }, true);
    }
    return slot;
  }
  function headEl (id, b) {
    const el = $('header', { class: 'sheet head', 'data-id': id }), slot = ALL ? $('div', { class: 'slot', 'data-id': id }, el) : el; hosts[id] = { el, slot, head: b };
    el.addEventListener('click', e => { if (edit && ALL && !e.target.closest('button')) select(id); });
    return slot;
  }
  const headF = id => ({ ...DEF, fh: 28, fp: 14, logo: true, ...S.all, ...(S.sheets[id] || {}) });
  function drawHead (id) {
    const h = hosts[id], f = headF(id), b = h.head, t = HEADS[b]; vars(h.el, f);
    const ball = (txt, to) => $('button', { type: 'button', class: 'nav', onclick: () => { if (!edit) go(to); } }, $('img', { src: 'images/ball.png', alt: '' }), txt);
    h.el.replaceChildren($('div', { class: 'head-in' }, f.logo === false ? null : $('img', { src: 'images/logo.png', alt: 'Pokémon', class: 'logo', style: `width:${f.logoW}px` }),
      $('div', { class: 'head-t' }, $('h1', {}, f.title || t[0]), f.showD ? $('p', {}, f.desc || t[1]) : null),
      ALL ? $('div', { class: 'head-n' }, ball('표지', 'cover'), ...Object.keys(NAVS).filter(k => k !== b).map(k => ball(NAVS[k], k))) : null));
  }
  const posOf = id => { const d = LAY[view][id], f = S.sheets[id] || {}; return [f.x ?? d[0], f.y ?? d[1], f.w ?? d[2], f.h ?? d[3]]; };
  const root = document.getElementById('app');
  function go (v) {
    if (v !== 'cover' && !ALL) return; if (v !== 'cover' && !X) { ready.then(() => go(v)); return; }
    view = v; sel = null; edit = false; for (const id in hosts) delete hosts[id]; root.replaceChildren(); closePanel();
    if (v === 'cover') { Cover.mount(root, { get: () => S.sheets.cover || {}, put: (k, x) => put('cover', k, x), open: () => go('overview'), edit: () => select('cover'), canEdit }); window.scrollTo(0, 0); return; }
    board(v);
    root.append($('main', { class: 'board', 'data-b': v }, $('div', { class: 'stage' }, headEl('head-' + v, v), ORDER[v].map(sheet)), sheet('foot-' + v)));
    ro.observe(root.firstChild); draw(v); restyle(); window.scrollTo(0, 0);
  }
  function restyle () {
    const p = page(); document.documentElement.style.setProperty('--page', p.bg); document.documentElement.style.setProperty('--gut', p.gut + 'px');
    if (view === 'cover') { Cover.draw(); return; }
    for (const id in hosts) {
      const h = hosts[id], f = eff(id); if (h.head) { drawHead(id); continue; } vars(h.el, f);
      if (id.startsWith('foot-')) continue;
      if (ALL) { h.slot.style.display = f.hide && sel !== id ? 'none' : ''; h.slot.classList.toggle('hid', !!f.hide); }
      h.slot.classList.toggle('sel', sel === id); retitle(id, f);
    }
    document.body.classList.toggle('editing', edit);
    if (!ALL) { const f = MODE === 'head' ? headF('head') : eff(MODE); document.body.style.background = MODE === 'head' || SHEETS[MODE].kpi || f.rad || f.sh ? f.out : f.card; }
    for (const b in inst) draw(b);
    fitAll();
  }
  function fitAll () {
    if (view === 'cover') return; if (!ALL) { fitSingle(); return; }
    const st = root.querySelector('.stage'); if (!st) return; const k = st.clientWidth / BW, g = page().gut; if (!k) return; let end = 0;
    for (const id in hosts) {
      const h = hosts[id]; if (id.startsWith('foot-')) { h.z.style.zoom = (k * 0.95).toFixed(4); continue; }
      const [x, y, w, hh] = posOf(id), W = w * k - g, H = hh * k - g, c = h.slot.style; c.left = x * k + g / 2 + 'px'; c.top = y * k + g / 2 + 'px'; c.width = W + 'px'; c.height = H + 'px'; if (h.slot.style.display !== 'none') end = Math.max(end, y + hh);
      if (h.head) { const i = h.el.firstChild; i.style.zoom = k.toFixed(4); i.style.height = H / k + 'px'; } else if (h.slot.style.display !== 'none') contain(h.el, id, W, H, 'all');
    }
    st.style.height = end * k + 'px';
  }
  let l2 = 0; const later2 = () => { cancelAnimationFrame(l2); l2 = requestAnimationFrame(fitAll); };
  let lt = 0; const later = () => { if (lt) return; lt = setTimeout(() => { lt = 0; if (ALL && view !== 'cover') fitAll(); }, 60); };
  // Scale a sheet so that all of it shows inside W x H.
  function contain (el, id, W, H, mode) {
    const f = eff(id), wn = id === 'head' ? 1600 : SHEETS[id].bw + (SHEETS[id].kpi ? 0 : 2 * f.pad + 2 * f.bw);
    el.style.zoom = 1; el.style.width = wn + 'px'; el.style.minHeight = '0'; const hn = el.getBoundingClientRect().height || 1;
    const k = mode === '1' ? 1 : mode === 'w' ? W / wn : Math.min(W / wn, H / hn);
    el.style.zoom = k.toFixed(4); el.style.width = Math.max(wn, Math.floor(W / k)) + 'px'; el.style.minHeight = Math.floor(H / k) + 'px';
  }
  function fitSingle () {
    const h = hosts[MODE]; if (!h) return; const f = MODE === 'head' ? headF('head') : eff(MODE); contain(h.el, MODE, window.innerWidth, window.innerHeight, f.fit);
    document.documentElement.style.overflow = f.fit === 'all' ? 'hidden' : 'auto';
  }
  let rq = 0; const ro = new ResizeObserver(() => { cancelAnimationFrame(rq); rq = requestAnimationFrame(fitAll); });

  // ---------- drag to move / resize (whole-dashboard view) ----------
  function drag (e, id) {
    if (!edit || !ALL || e.button) return; const size = e.target.closest('.size'), grab = e.target.closest('.grab'); if (!size && !grab) return;
    e.preventDefault(); const k = root.querySelector('.stage').clientWidth / BW, [x, y, w, hh] = posOf(id), x0 = e.clientX, y0 = e.clientY + window.scrollY, r = v => Math.round(v / 10) * 10; let moved = false;
    if (sel !== id) select(id);
    const mv = ev => {
      const dx = (ev.clientX - x0) / k, dy = (ev.clientY + window.scrollY - y0) / k; if (!moved && Math.abs(dx) + Math.abs(dy) < 5) return; moved = true; document.body.classList.add('dragging');
      const v = size ? { w: Math.max(200, Math.min(BW - x, r(w + dx))), h: Math.max(80, r(hh + dy)) } : { x: Math.max(0, Math.min(BW - w, r(x + dx))), y: Math.max(0, r(y + dy)) };
      S.sheets[id] = { ...(S.sheets[id] || {}), ...v }; fitAll();
    };
    const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); document.body.classList.remove('dragging'); if (moved) { commit(); restyle(); panel(); } };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }

  // ---------- format panel ----------
  const pan = document.getElementById('panel');
  function closePanel () { pan.replaceChildren(); pan.hidden = true; document.body.classList.remove('with-pan'); }
  function select (id) {
    if (!canEdit) return; sel = id; edit = !!id; if (!id && saveT) flush();
    if (view === 'cover') Cover.editing(edit);
    if (!id) closePanel(); else { pan.hidden = false; document.body.classList.add('with-pan'); } restyle(); if (id) panel();
  }
  function panel () {
    if (!sel) return; const id = sel, keep = pan.querySelector('.pan-b') ? pan.querySelector('.pan-b').scrollTop : 0;
    const isC = id === 'cover', isH = id === 'head' || id.startsWith('head-'), q = isC ? { n: '표지' } : isH ? { n: '제목 줄' } : SHEETS[id], all = scope === 'all' && !isC && !isH, who = all ? '*' : id;
    const f = isC ? Cover.conf() : isH ? headF(id) : all ? { ...DEF, ...S.all } : eff(id), set = (k, v) => { put(who, k, v); };
    const row = (t, c, v) => $('label', { class: 'row' }, $('span', {}, t, v || null), c);
    const num = (t, k, a, b, u = 'px', st = 1) => { const o = $('output', {}, f[k] + u), i = $('input', { type: 'range', min: a, max: b, step: st, value: f[k], oninput: () => { o.textContent = i.value + u; set(k, Number(i.value)); } }); return row(t, i, o); };
    const col = (t, k) => { const x = $('input', { type: 'text', value: f[k], maxlength: 7, 'aria-label': t + ' 색 코드', onchange: () => { const m = /^#?([0-9a-f]{6})$/i.exec(x.value.trim()); if (m) { x.value = '#' + m[1].toUpperCase(); c.value = x.value; set(k, x.value); } else x.value = c.value.toUpperCase(); } }), c = $('input', { type: 'color', value: f[k], oninput: () => { x.value = c.value.toUpperCase(); set(k, x.value); } }); return $('div', { class: 'row colr' }, $('span', {}, t), x, c); };
    const chk = (t, k, inv) => { const i = $('input', { type: 'checkbox', onchange: () => { set(k, inv ? !i.checked : i.checked); } }); i.checked = inv ? !f[k] : !!f[k]; return $('label', { class: 'row chk' }, $('span', {}, t), i); };
    const txt = (t, k, ph) => { const i = $('input', { type: 'text', value: f[k] || '', placeholder: ph || '', oninput: () => set(k, i.value) }); return row(t, i); };
    const pick = (t, k, o, cast = String) => { const i = $('select', { onchange: () => set(k, cast(i.value)) }, o.map(([v, n]) => $('option', { value: v }, n))); i.value = String(f[k]); return row(t, i); };
    const font = (k = 'font', name = '글씨체') => { const own = !FONTS.includes(f[k]), i = $('select', { onchange: () => { if (i.value === '*') { x.hidden = false; x.querySelector('input').focus(); } else { x.hidden = true; set(k, i.value); } } }, FONTS.map(n => $('option', { value: n, style: `font-family:'${n}'` }, FONT_KO[n])), $('option', { value: '*' }, '직접 입력')); i.value = own ? '*' : f[k]; const y = $('input', { type: 'text', value: own ? f[k] : '', placeholder: '내 PC에 설치된 글꼴 이름', oninput: () => { if (y.value.trim()) set(k, y.value.trim()); } }), x = row('글꼴 이름', y); x.hidden = !own; return [row(name, i), x]; };
    const place = i => { const [x, y, w, h] = posOf(i), one = (t, k, v, lo) => { const c = $('input', { type: 'number', step: 10, min: lo, value: v, 'aria-label': t, onchange: () => { const z = Math.max(lo, Math.round(Number(c.value) || lo)); c.value = z; put(i, k, z); } }); return $('label', { class: 'xy' }, $('span', {}, t), c); }; return $('div', { class: 'place' }, one('X', 'x', x, 0), one('Y', 'y', y, 0), one('너비', 'w', w, 200), one('높이', 'h', h, 60)); };
    const sec = (t, ...k) => $('section', {}, $('h3', {}, t), ...k), btn = (t, fn, c) => $('button', { type: 'button', class: c || '', onclick: fn }, t), L = [];
    if (isC) L.push(...Cover.controls({ sec, num, col, chk, txt, pick, font, btn, set }));
    else if (isH) {
      L.push(sec('글꼴', txt('제목', 'title', HEADS[hosts[id].head][0]), txt('설명', 'desc', HEADS[hosts[id].head][1]), font(), num('제목 크기', 'fh', 16, 48), pick('제목 굵기', 'fw', [['700', '굵게'], ['400', '보통']]), chk('제목 기울임', 'ti'), chk('제목 밑줄', 'tu'), num('설명 크기', 'fp', 10, 24), chk('설명 굵게', 'pw'), chk('설명 기울임', 'pi'), chk('설명 보이기', 'showD')),
        sec('맞춤', pick('글씨 정렬', 'al', [['left', '왼쪽'], ['center', '가운데'], ['right', '오른쪽']]), num('좌우 여백', 'pad', 4, 60), num('위아래 여백', 'pv', 0, 48)),
        sec('음영과 글씨 색', col('제목', 'th'), col('설명', 'sub'), col('배경', 'card'), ALL ? null : col('바깥 배경', 'out')),
        sec('테두리', num('두께', 'bw', 0, 6), pick('모양', 'bs', [['solid', '실선'], ['dashed', '파선'], ['dotted', '점선']]), col('색', 'bd'), num('모서리 둥글기', 'rad', 0, 30)),
        ALL ? sec('위치와 크기', place(id)) : null, sec('로고', chk('로고 보이기', 'logo'), num('로고 크기', 'logoW', 80, 320)));
    } else {
      const G = all ? ['ev', 'sb', 'ot', 'hi', 'sl', 'tn', 'up', 'down', 'upt', 'dnt', 'l1', 'l2', 'l3', 'l4', 'red'] : q.g, T = all || !q.noTitle, has = L2 => all || L2.includes(id);
      if (all) L.push(sec('색 조합', $('div', { class: 'themes' }, Object.keys(THEMES).map(n => $('button', { type: 'button', onclick: () => { for (const k in THEMES[n]) put('*', k, THEMES[n][k]); panel(); } }, ['ev', 'sb', 'hi', 'sl'].map(k => $('i', { style: 'background:' + THEMES[n][k] })), n)))));
      L.push(sec('글꼴', font(), num('본문 크기', 'fb', 70, 150, '%', 2), num('줄 간격', 'lh', 80, 150, '%', 5), has(SVG) ? num('그래프 글씨 크기', 'fg', 70, 160, '%', 2) : null, col('본문 색', 'ink'), col('보조 글씨 색', 'sub'), has(SVG) ? col('축 글씨 색', 'gc') : null));
      if (T) L.push(sec('제목', all ? null : txt('제목 바꾸기', 'title', '비워 두면 원래 제목'), chk('제목 보이기', 'showT'), num('크기', 'fh', 12, 40), pick('굵기', 'fw', [['700', '굵게'], ['400', '보통']]), chk('기울임', 'ti'), chk('밑줄', 'tu'), col('글씨', 'th'), chk('제목 음영 넣기', 'tb'), col('음영', 'tbg')),
        sec('설명', chk('설명 보이기', 'showD'), num('크기', 'fp', 9, 24), chk('굵게', 'pw'), chk('기울임', 'pi')));
      if (ALL && !all) L.push(sec('위치와 크기', place(id), chk('이 시트 숨기기', 'hide')));
      L.push(sec('맞춤', T ? pick('제목 가로 맞춤', 'al', [['left', '왼쪽'], ['center', '가운데'], ['right', '오른쪽']]) : null, pick('내용 세로 맞춤', 'va', [['fill', '높이에 맞춰 펴기'], ['top', '위쪽'], ['mid', '가운데'], ['end', '아래쪽']]), num('좌우 여백', 'pad', 4, 60), num('위아래 여백', 'pv', 0, 60), T ? num('요소 사이 간격', 'gap', 4, 40) : null, ALL ? null : pick('시트 맞춤', 'fit', [['all', '전체 보기'], ['w', '너비 맞추기'], ['1', '표준']])));
      if (has(NUMS)) L.push(sec('숫자', has(PCT) ? pick('증감률 소수 자릿수', 'dec', [['0', '0'], ['1', '0.0'], ['2', '0.00']], Number) : null, id === 'heat' ? null : pick('인원 단위', 'unit', [['1', '그대로'], ['천', '천'], ['만', '만']]), id === 'heat' ? null : num('단위 소수 자릿수', 'ud', 0, 2, ''), chk('천 단위 쉼표', 'sep')));
      if (G.length) L.push(sec('그래프 색', G.map(k => col(id === 'fare' && !all ? { ev: '성인', sb: '청소년', hi: '어린이' }[k] : id === 'trend' && !all && GT[k] ? GT[k] : !all && CT[k] && CT[k][id] ? CT[k][id] : GNAME[k], k)), has(MARKS) ? num('불투명도', 'mo', 10, 100, '%', 5) : null));
      if (has(AXIS) || has(LINES)) L.push(sec('선', has(AXIS) ? [chk('눈금선 보이기', 'gl'), num('눈금선 두께', 'gw', 0.5, 4, 'px', 0.5), pick('눈금선 모양', 'gd', [['none', '실선'], ['6 4', '파선'], ['2 3', '점선']]), col('눈금선 색', 'grid'), num('기준선 두께', 'ax', 0, 4, 'px', 0.5)] : null, has(LINES) ? num('그래프 선 굵기', 'lw', 40, 250, '%', 10) : null));
      L.push(sec('음영', col('시트 배경', 'card'), col('강조 상자', 'soft'), col('누른 버튼', 'btn'), col('누른 버튼 글씨', 'on'), col('도구 설명 배경', 'tipc'), ALL ? null : col('바깥 배경', 'out')),
        sec('테두리', num('두께', 'bw', 0, 6), pick('모양', 'bs', [['solid', '실선'], ['dashed', '파선'], ['dotted', '점선']]), col('색', 'bd'), col('버튼과 기준선 색', 'line'), num('모서리 둥글기', 'rad', 0, 30), num('그림자', 'sh', 0, 30)));
      if (all && ALL) { const p = page(), n = (t, k, a, b, st) => { const o = $('output', {}, (p[k] || '화면 너비') + (p[k] ? 'px' : '')), i = $('input', { type: 'range', min: a, max: b, step: st, value: p[k], oninput: () => { const v = k === 'maxw' && Number(i.value) < 800 ? 0 : Number(i.value); o.textContent = v || k !== 'maxw' ? v + 'px' : '화면 너비'; put('page', k, v); } }); return row(t, i, o); }, c = $('input', { type: 'color', value: p.bg, oninput: () => put('page', 'bg', c.value) }); L.push(sec('대시보드', $('div', { class: 'row colr' }, $('span', {}, '대시보드 배경'), $('i', {}), c), n('시트 사이 간격', 'gut', 0, 40, 1))); }
if (all && !ALL) L.push(sec('다른 시트', btn('열려 있는 모든 시트에 보내기', () => { const o = {}; for (const k in DEF) if (!['title', 'fit', 'logoW', 'bw', 'rad', 'fg', 'fb', 'l1', 'l2', 'l3', 'l4'].includes(k) || k in S.all) o[k] = f[k]; post({ type: 'theme', all: o, page: {} }); say('열려 있는 시트에 보냈습니다.'); }, 'wide')));
    }
    const names = ALL && !isC ? [['head-' + view, '제목 줄']].concat(ORDER[view].map(i => [i, SHEETS[i].n + (eff(i).hide ? ' (숨김)' : '')])) : null, pickS = names && $('select', { 'aria-label': '시트 고르기', onchange: () => select(pickS.value) }, names.map(([v, n]) => $('option', { value: v }, n))); if (pickS) pickS.value = id;
    const tabs = isC || isH ? null : $('div', { class: 'tabs', role: 'group', 'aria-label': '적용 범위' }, [['one', '이 시트만'], ['all', ALL ? '모든 시트' : '공통 서식']].map(([v, n]) => $('button', { type: 'button', 'aria-pressed': String(scope === v), onclick: () => { scope = v; panel(); } }, n)));
    const body = $('div', { class: 'pan-b' }, L), un = $('button', { type: 'button', class: 'pan-undo', onclick: undo }, '되돌리기'); un.disabled = !hist.length && !saveT;
    L.splice(0, L.length, ...L.filter(Boolean));
    pan.replaceChildren($('div', { class: 'pan-h' }, $('strong', {}, '서식'), pickS || $('span', {}, q.n), $('button', { type: 'button', class: 'x', 'aria-label': '서식 창 닫기', onclick: () => select(null) }, '닫기')), ...(tabs ? [tabs] : []), body, $('div', { class: 'pan-f' }, un, btn(all ? '모든 시트 초기화' : '초기화', () => { if (all) { S.all = {}; S.page = {}; S.order = {}; S.sheets = S.sheets.cover ? { cover: S.sheets.cover } : {}; } else delete S.sheets[id]; commit(); restyle(); panel(); }), $('div', { class: 'pan-msg', role: 'status' }, saved)));
    body.scrollTop = keep;
  }
  addEventListener('keydown', e => { if (e.key === 'Escape' && sel) select(null); if ((e.ctrlKey || e.metaKey) && e.key === 'z' && sel && !/^(text|)$/.test(e.target.type || '')) { e.preventDefault(); undo(); } });
  addEventListener('pagehide', () => { if (saveT) flush(); });

  // ---------- start ----------
  let X = null; const ready = Data.load().then(x => { X = x; }, e => { document.body.append($('div', { class: 'note' }, '데이터 파일을 읽지 못했습니다. npm start 창이 켜져 있는지 확인하세요. ' + e.message)); throw e; });
  async function start () {
    try { load(localStorage.getItem(KEY)); } catch (e) { /* no storage */ }
    last = JSON.stringify(S);
    if (typeof BroadcastChannel !== 'undefined') { chan = new BroadcastChannel('pk-subway'); chan.onmessage = e => onMsg(e.data); } else addEventListener('storage', e => { if (e.key === 'pk-msg' && e.newValue) onMsg(JSON.parse(e.newValue)); });
    if (ALL) go('cover'); else if (MODE === 'head') { document.body.classList.add('single'); view = 'head'; root.append(headEl('head', window.HEADOF || 'overview')); restyle(); } else { await ready; const b = SHEETS[MODE].b; document.body.classList.add('single'); view = b; board(b); root.append(sheet(MODE)); draw(b); restyle(); }
    document.body.classList.toggle('no-edit', !canEdit);
    root.addEventListener('load', () => { if (view !== 'cover') later2(); }, true);
    addEventListener('resize', () => { if (view === 'cover') Cover.draw(); else fitAll(); });
    if (document.fonts) { document.fonts.ready.then(fitAll); document.fonts.addEventListener('loadingdone', fitAll); }
    // The format window opens from the Marks card, or with a right click on the sheet to change.
    addEventListener('contextmenu', e => { if (!canEdit || e.target.closest('#panel, input')) return; e.preventDefault(); const q = e.target.closest('.slot'); select(!ALL ? MODE : view === 'cover' ? 'cover' : q ? q.dataset.id : 'head-' + view); });
    post({ type: 'hello' });
    connect();
  }
  // Outside Tableau this never finishes and the page simply works as a preview.
  async function connect () {
    if (typeof tableau === 'undefined') return;
    try { await tableau.extensions.initializeAsync({ configure: () => { select(ALL ? (view === 'cover' ? 'cover' : 'head-' + view) : MODE); return {}; } }); } catch (e) { return; }
    ext = tableau.extensions; canEdit = !(ext.environment && ext.environment.mode === 'viewing'); document.body.classList.toggle('no-edit', !canEdit);
    clearTimeout(saveT); saveT = null; S = { all: {}, sheets: {}, page: {}, order: {} }; load(ext.settings.get('format')); last = JSON.stringify(S); hist = []; saved = ''; restyle();
    const o = (ext.worksheetContent && ext.worksheetContent.worksheet) || (ext.dashboardContent && ext.dashboardContent.dashboard); if (!o) return;
    try { param = (await o.findParameterAsync(PARAM)) || null; } catch (e) { param = null; }
    if (!param) return;
    const take = () => { let v = {}; try { v = JSON.parse(param.currentValue.value) || {}; } catch (e) { return; } for (const b in v) if (inst[b]) takeState(b, JSON.stringify(v[b])); };
    take(); param.addEventListener(tableau.TableauEventType.ParameterChanged, async e => { param = await e.getParameterAsync(); take(); });
  }
  window.App = { $, FONTS };
  start();
})();
