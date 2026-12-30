{
const $ = id => document.getElementById(id), won = v => { v = Math.round(v); if (Math.abs(v) < 10000) return v.toLocaleString('ko-KR') + '만'; const e = Math.trunc(v / 10000), r = Math.abs(v % 10000); return e.toLocaleString('ko-KR') + '억' + (r ? ' ' + r.toLocaleString('ko-KR') + '만' : ''); };
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), clone = o => JSON.parse(JSON.stringify(o)), sum = a => a.reduce((x, y) => x + y, 0);
const when = (t, from) => { const d = from ? new Date(from) : new Date(); d.setDate(1); d.setMonth(d.getMonth() + t); return `${d.getFullYear()}년 ${d.getMonth() + 1}월`; };
const span = t => t < 12 ? `${t}개월` : t % 12 ? `${Math.floor(t / 12)}년 ${t % 12}개월` : `${t / 12}년`;
const sid = n => STATION.findIndex(s => s[0] === n);

/* ── 처음 값(예시) ── */
const BASE = {
  F: { couple: true, a: { dep: 10000, depLoan: 6000, cash: 3000, gross: 5000, net: 350, housing: 60, living: 200, debt: 0 }, b: { dep: 5000, depLoan: 0, cash: 4000, gross: 7000, net: 465, housing: 60, living: 275, debt: 0 },
    wed: 6, wedCost: 2000, birth: 24, birthDrop: 100, together: 60, first: true, growth: 0, move: 130, misc: 150, reserve: 500, rate: 5.1 },
  deal: 'buy', picks: [[1, '용인시 수지구', null], [1, '용인시 기흥구', null], [1, '용인시 처인구', null], [1, '수원시 장안구', null], [1, '수원시 권선구', null], [1, '수원시 팔달구', null], [1, '수원시 영통구', null], [1, '하남시', null], [1, '남양주시', '별내동'], [1, '구리시', '갈매동'], [1, '남양주시', '퇴계원읍']], yi: 3, view: [1, '용인시 수지구'], work: ['강남', '여의도'], flt: {}, sort: 'when',
  goal: null, fee: { k: 'buy', p: 60000, m: 60, o: false }, mv: { ton: '2.5', pack: 'full', from: 3, to: 12, fromL: true, toL: false, peak: false, ac: 1 }, pre: [], term: 'rent', fav: [], tool: 'fee', plan: null, C: { live: '', age: 33, marry: null, yrs: 1, kids: 0, young: 'baby', acc: 24, head: true, home: false, own5: false, car: false, mine: false }, ak: 'all'
};
let S = clone(BASE);
const save = () => { try { localStorage.setItem('eonje1', JSON.stringify(S)); } catch (e) {} };
const load = d => { let o = d && d.S; if (!o) try { o = JSON.parse(localStorage.getItem('eonje1')); } catch (e) {} if (o && o.F) S = { ...clone(BASE), ...o, F: { ...clone(BASE.F), ...o.F }, C: { ...clone(BASE.C), ...o.C } }; if (o && o.F && (o.yi || 0) < 3) { if (!o.yi) S.flt = {}; const all = BASE.picks.filter(p => !p[1].startsWith('수원시')); S.yi = 3; if ((o.yi || 0) < 2 || S.picks.length === all.length && all.every(q => S.picks.some(p => p + '' === q + ''))) { S.picks = clone(BASE.picks); S.view = clone(BASE.view); } } }; // 실거래 지역이 늘어난 판을 처음 열 때 한 번만. 한 지역만 골라 보던 사람은 그대로 둔다

/* ── 예시 집 만들기: 동마다 늘 같은 결과가 나온다. 실제 서비스에서는 국토부 실거래가 API로 바꿀 자리 ── */
const rnd = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; };
const TYPE = { apt: '아파트', villa: '빌라', offi: '오피스텔' }, near = new Map();
const gu = (s, g) => REGION[s].find(x => x[0] === g);
function makeHome(s, G, D, i) {
  const r = rnd(G[0] + D[0] + i), pick = a => a[Math.floor(r() * a.length)], type = i % 5 === 2 ? 'villa' : i % 7 === 4 ? 'offi' : 'apt';
  const area = pick(type === 'apt' ? [39, 49, 59, 59, 74, 84, 84, 101] : type === 'villa' ? [29, 38, 45, 56, 66] : [19, 24, 29, 42, 59]), year = 1990 + Math.floor(r() * 37);
  const top = type === 'apt' ? (year < 2000 ? 15 : pick([18, 22, 25, 29, 35])) : type === 'villa' ? pick([4, 5]) : pick([12, 15, 20]); r();
  const lat = D[1] + (r() - .5) * .009, lon = D[2] + (r() - .5) * .011, hh = type === 'apt' ? 150 + Math.floor(r() * 200) * 10 : type === 'villa' ? 8 + Math.floor(r() * 12) : 100 + Math.floor(r() * 40) * 10;
  const park = Math.round((type === 'apt' ? .6 + (year - 1990) / 40 : .5 + r() * .4) * 10) / 10, lift = type !== 'villa' || (year > 2005 && r() > .4);
  const st = STATION.map((x, n) => [n, km(lat, lon, x[1], x[2])]).filter(x => x[1] < 2.6).sort((a, b) => a[1] - b[1]).slice(0, 6).map(([n, d]) => ({ n, d, walk: walkMin(d) }));
  const w = st[0] ? st[0].walk : 45, age = 2026 - year, f = (area / 84) ** .92 * (type === 'apt' ? 1 : type === 'villa' ? .52 : .6) * (age < 6 ? 1.2 : age < 16 ? 1.06 : age < 27 ? .94 : .9) * (w <= 7 ? 1.06 : w <= 15 ? 1 : .92) * (.94 + r() * .12);
  const rd = (v, u) => Math.round(v / u) * u, buy = rd(G[2] * 10000 * f, 500), jeonse = rd(buy * (type === 'offi' ? .85 : type === 'villa' ? .72 : s ? .62 : .52), 500), dep = area < 33 ? 1000 : area < 60 ? 5000 : 10000, monthly = Math.max(30, rd((jeonse - dep) * .055 / 12, 5));
  const blocks = type === 'apt' ? Math.max(1, Math.round(hh / top / 4)) : 1, month1 = 1 + Math.floor(r() * 12), heat = type === 'apt' && year < 2003 ? pick(['지역난방', '개별난방', '중앙난방']) : pick(['지역난방', '개별난방', '개별난방']), hall = type === 'offi' || (area < 50 && year < 2005) ? '복도식' : '계단식';
  return { id: [s, G[0], D[0], i].join('|'), name: `${D[0]} 예시 ${TYPE[type]} ${i + 1}`, s, g: G[0], d: D[0], reg: G[1], type, area, year, month1, top, hh, blocks, park, lift, heat, hall, lat, lon, st, buy, jeonse, month: dep, monthly };
}
// 최근 12개월 실거래(예시). 실제로는 국토부 API의 거래금액·층·거래일을 그대로 넣는 자리
function deals(h, k) {
  if (h.D) return (h.D[k] || []).map(d => ({ ...d }));
  const r = rnd(h.id + k), n = h.type === 'apt' ? 6 + Math.floor(r() * 9) : h.type === 'villa' ? 3 + Math.floor(r() * 3) : 4 + Math.floor(r() * 5), u = k === 'month' ? 5 : 100, base = k === 'month' ? h.monthly : h[k];
  return Array.from({ length: n }, () => { const ago = r() * 12, floor = 1 + Math.floor(r() * h.top), z = floor === 1 ? .93 : floor <= h.top / 3 ? .975 : floor > h.top * 2 / 3 ? 1.025 : 1; return { ago, floor, v: Math.round(base * z * (1 - ago * .002) * (.965 + r() * .07) / u) * u }; }).sort((a, b) => b.ago - a.ago);
}
const floorOk = (f, fl, top) => !fl || (fl === 'no1' ? f > 1 : fl === 'notop' ? f < top : fl === 'low' ? f <= top / 3 : fl === 'high' ? f > top * 2 / 3 : f > top / 3 && f <= top * 2 / 3);
const quant = (v, q, u) => { const i = (v.length - 1) * q, a = Math.floor(i), x = v[a] + ((v[a + 1] ?? v[a]) - v[a]) * (i - a); return Math.round(x / u) * u; };
// 목표금액 산정: 최근 6개월 거래(5건이 안 되면 12개월)의 하위 25%·중간값·상위 25%
function estimate(h, k, fl = S.flt.floor) {
  if (h.mine) { if (h.kind !== k) return null; const v = k === 'month' ? h.rent : h.ask; return { all: [], v: [v], n: 1, months: 0, lo: v, mid: v, hi: v }; }
  const all = deals(h, k).map(d => ({ ...d, ok: floorOk(d.floor, fl, h.top) })), a = all.filter(d => d.ok), six = a.filter(d => d.ago <= 6), use = six.length >= 5 ? six : a; if (!use.length) return null;
  all.forEach(d => d.use = use.includes(d)); const v = use.map(d => d.v).sort((x, y) => x - y), u = k === 'month' ? 5 : 100; return { all, v, n: v.length, months: six.length >= 5 ? 6 : 12, lo: quant(v, .25, u), mid: quant(v, .5, u), hi: quant(v, .75, u) };
}
/* ── 실제 단지: real.js(국토교통부 실거래가)를 면적별 집으로 푼다 ── */
const near6 = (lat, lon, far) => STATION.map((x, n) => [n, km(lat, lon, x[1], x[2])]).filter(x => x[1] < far).sort((a, b) => a[1] - b[1]).slice(0, 6).map(([n, d]) => ({ n, d, walk: walkMin(d) }));
// 걸어서 15분이 넘으면 시내버스로 어림한다: 기다리고 걷는 8분 + 시속 18km
const acc = s => { const b = Math.round(8 + s.d * 1.3 / 18 * 60); return s.walk > 15 && b < s.walk ? { m: b, bus: true } : { m: s.walk, bus: false }; }, accT = s => { const a = acc(s); return `${a.bus ? '버스로 약' : '걸어서'} ${a.m}분`; };
// 실거래를 넣은 지역. 시 전체를 넣은 곳은 자료가 없는 동도 예시로 채우지 않는다
const AREAS = [['용인', [[1, '용인시 수지구', null], [1, '용인시 기흥구', null], [1, '용인시 처인구', null]]], ['수원', [[1, '수원시 장안구', null], [1, '수원시 권선구', null], [1, '수원시 팔달구', null], [1, '수원시 영통구', null]]], ['하남', [[1, '하남시', null]]], ['별내역 근처', [[1, '남양주시', '별내동'], [1, '구리시', '갈매동'], [1, '남양주시', '퇴계원읍']]]];
const REALD = new Set(REAL.map(o => o[2] + '|' + o[3])), isReal = (g, d) => /^(용인시|수원시|하남시|남양주시|구리시)/.test(g) || REALD.has(g + '|' + d), anyReal = () => S.picks.some(p => /^(용인시|수원시|하남시|남양주시|구리시)/.test(p[1]) || (p[2] ? REALD.has(p[1] + '|' + p[2]) : REAL.some(o => o[2] === p[1])));
const stdDep = a => a < 33 ? 1000 : a < 60 ? 5000 : 10000, day0 = Date.UTC(2026, 0, 1);
let RH = null, RI = null, RD = null; function realHomes() {
  if (RH) return RH; RI = new Map(); RD = new Map(); const now = Date.now(); RH = [];
  for (const [code, n, g, d, lat, lon, year, top, ar, inf, pos] of REAL) { const st = near6(lat, lon, 7), reg = gu(1, g)[1]; for (const [area, b, j, m] of ar) {
    const cut = (a, w, f) => { const o = []; for (let i = 0; i < a.length; i += w) { const ago = Math.max(0, (now - day0 - a[i] * 864e5) / 2629800000), v = f(a, i); if (ago <= 12 && v > 0) o.push({ ago, floor: a[i + 1], v }); } return o.reverse(); }, dep = stdDep(area);
    RH.push({ id: `R|${code}|${area}`, code, real: true, pos: pos || 0, name: n.includes(d.slice(0, -1)) ? n : `${d} ${n}`, s: 1, g, d, reg, type: 'apt', area, year, top, hh: inf ? inf[0] : 0, joint: !!(inf && inf[3]), blocks: inf ? inf[1] : 0, hall: inf ? inf[2] : '', lat, lon, st, month: dep, D: { buy: cut(b, 3, (a, i) => a[i + 2]), jeonse: cut(j, 3, (a, i) => a[i + 2]), month: cut(m, 4, (a, i) => Math.round((a[i + 3] + (a[i + 2] - dep) * .055 / 12) / 5) * 5) } });
  } } for (const h of RH) { RI.set(h.id, h); const q = h.g + '|' + h.d; (RD.get(q) || RD.set(q, []).get(q)).push(h); } return RH;
}
/* 내가 넣은 매물: 계획과 같은 자리에 저장한다(h가 있는 문서) */
function mineHome(p) { const x = p.h, G = gu(x.s, x.g); if (!G) return null; const D = G[3].find(y => y[0] === x.d), b = x.code && realHomes().filter(r => r.code === x.code).sort((a, c) => Math.abs(a.area - x.area) - Math.abs(c.area - x.area))[0], lat = b ? b.lat : D ? D[1] : G[3][0][1], lon = b ? b.lon : D ? D[2] : G[3][0][2]; return { id: 'M|' + p.id, doc: p.id, mine: true, base: b && Math.abs(b.area - x.area) < 4 ? b : null, name: x.name, s: x.s, g: x.g, d: x.d, reg: G[1], type: 'apt', area: +x.area, year: +x.year || (b ? b.year : 0), top: b ? b.top : 15, hh: b ? b.hh : 0, floor: +x.floor || 0, memo: x.memo || '', kind: x.kind, ask: +x.v, rent: +x.m || 0, month: +x.v, lat, lon, st: near6(lat, lon, 7) }; }
const mine = () => PL.filter(p => p.h).map(mineHome).filter(Boolean);
function homeById(id) { if (id.startsWith('R|')) { realHomes(); const h = RI.get(id); return h ? { ...h } : null; } if (id.startsWith('M|')) { const p = PL.find(x => x.h && 'M|' + x.id === id); return p ? mineHome(p) : null; } const [s, g, d, i] = id.split('|'), G = gu(+s, g), D = G && G[3].find(x => x[0] === d); return D ? makeHome(+s, G, D, +i) : null; }
function homes() {
  const ds = [], seen = new Set(); for (const [s, g, d] of S.picks) { const G = gu(s, g); if (!G) continue; for (const D of d ? G[3].filter(x => x[0] === d) : G[3]) if (!seen.has(s + g + D[0])) { seen.add(s + g + D[0]); ds.push([s, G, D]); } }
  const n = ds.length > 24 ? 2 : ds.length > 8 ? 4 : 10, out = []; for (const [s, G, D] of ds) if (s === 1 && isReal(G[0], D[0])) { realHomes(); for (const h of RD.get(G[0] + '|' + D[0]) || []) out.push({ ...h }); } out.push(...mine().filter(h => seen.has(h.s + h.g + h.d))); let made = 0;
  for (const [s, G, D] of ds) if (!(s === 1 && isReal(G[0], D[0]))) for (let i = 0; i < n && made < 160; i++, made++) out.push(makeHome(s, G, D, i)); return out;
}
const BASIS = { lo: '낮은 편', mid: '중간값', hi: '높은 편' };
// 목표 = 실거래가로 산정한 값(base) + 사용자가 고친 값(adj)
const goalOf = (h, k = S.deal, basis = 'mid', adj = 0) => { const e = h.e || estimate(h, k) || estimate(h, k, ''), base = k === 'month' ? h.month : e[basis]; return { id: h.id, name: h.name, where: h.g, kind: k, basis, base, adj, price: Math.max(100, base + adj), monthly: k === 'month' ? e[basis] : 0, area: h.area, type: h.type, reg: h.reg, n: e.n, months: e.months, lo: e.lo, mid: e.mid, hi: e.hi, real: !!h.real, mine: !!h.mine }; };
const adjText = a => a ? `여기에서 ${won(Math.abs(a))} 원 ${a > 0 ? '올린' : '내린'} 금액이에요.` : '이 금액을 그대로 쓰고 있어요.';
const setRate = () => { RULE.bank.rate = +S.F.rate || 5.1; };

/* ── 우리 계획 ── */
const KIND = { buy: '매매', jeonse: '전세', month: '월세' };
const LINK = { didim: ['한국주택금융공사 디딤돌 안내', 'https://hf.go.kr/ko/sub01/sub01_02_01.do'], bogeum: ['한국주택금융공사 보금자리론 안내', 'https://hf.go.kr/ko/sub01/sub01_01_01.do'], baby: ['주택도시기금 안내', 'https://nhuf.molit.go.kr/'], beotim: ['주택도시기금 안내', 'https://nhuf.molit.go.kr/'], bank: ['금융감독원 금융상품한눈에', 'https://finlife.fss.or.kr/'] };
let R;
function plan() {
  setRate(); const F = S.F, g = S.goal; R = simulate(F, g);
  $('goalName').textContent = `${g.name} ${KIND[g.kind]} ${won(g.price)}${g.monthly ? ' / 월 ' + g.monthly + '만' : ''}`; $('gArt').innerHTML = artOf(g); $('gType').textContent = `${TYPE[g.type]} ${KIND[g.kind]}`; $('gName').textContent = g.name; $('gSpec').textContent = `${g.where}, 전용 ${g.area}㎡`;
  $('gpBasis').querySelectorAll('button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.b === g.basis); b.querySelector('small').textContent = won(g[b.dataset.b]); });
  $('gpBasis').hidden = !!g.mine; $('gSrc').textContent = g.mine ? '직접 넣은 매물이에요.' : g.real ? '단지와 실거래가는 국토교통부 공개 자료예요. 2026년 12월 28일에 내려받은 파일이에요.' : g.id ? '이 단지와 실거래가는 예시예요.' : '고른 동네의 거래를 모아 계산한 금액이에요.';
  $('gpNote').textContent = g.mine ? `내가 넣은 매물 ${g.kind === 'month' ? '보증금' : '가격'}은 ${won(g.base)} 원${g.kind === 'month' ? `, 월세 ${g.monthly}만 원` : ''}. ${adjText(g.adj)}` : `최근 ${g.months}개월 실거래 ${g.n}건의 ${BASIS[g.basis]}은 ${g.kind === 'month' ? `월세 ${g.monthly}만 원. 보증금은 ${won(g.base)} 원${g.adj ? `에서 ${won(Math.abs(g.adj))} 원 ${g.adj > 0 ? '올렸어요' : '내렸어요'}` : '으로 잡았어요'}.` : `${won(g.base)} 원. ${adjText(g.adj)}`}`; $('gpBack').hidden = !g.adj;
  $('when').textContent = R.t == null ? '지금 속도로는 30년 안에 닿지 않아요' : R.t === 0 ? '지금 바로 갈 수 있는 집이에요' : `${when(R.t)}, 우리 집 도착`;
  const al = F.couple && R.t != null ? ['a', 'b'].map(w => alone(F, g, w).t) : [], at = t => t == null ? '30년 넘게' : t === 0 ? '지금 바로' : span(t);
  $('whenSub').textContent = R.t == null ? '목표 금액을 낮추거나 매달 모으는 돈을 늘려 보세요.' : (R.t ? `앞으로 ${span(R.t)}. ` : '') + (al.length ? (al.every(t => t === 0) ? '각자 혼자서도 지금 갈 수 있는 금액이에요.' : `혼자였다면 나는 ${at(al[0])}, 상대는 ${at(al[1])} 걸려요.`) : R.tog < 0 ? `다만 매달 ${won(-R.tog)} 원씩 모자라는 상태예요.` : `매달 ${won(R.tog)} 원 모을 때예요.`);
  $('gpLabel').textContent = g.kind === 'buy' ? '목표 집값' : '목표 보증금'; if (document.activeElement !== $('goalPrice')) $('goalPrice').value = g.price.toLocaleString('ko-KR');
  loansView(); cashView(); route();
}
const artOf = h => { const x = h.top ? h : h.id && homeById(h.id) || {}; return buildingArt(h.id || h.name, h.type, x.top || 15, x.year || 2005); };
function loansView() {
  const F = S.F, g = S.goal, ids = g.kind === 'buy' ? ['bank', 'bogeum', 'didim', 'baby'] : g.kind === 'jeonse' ? ['bank', 'beotim', 'baby'] : [];
  if (!ids.length) { $('loans').innerHTML = '<div class="loan"><h3>월세는 보증금만 모으면 돼요</h3><p class="sub">대출 없이 보증금·복비·이사비만 계산했어요. 이사한 뒤에는 월세 ' + g.monthly + '만 원이 매달 나가요.</p></div>'; return; }
  const rs = ids.map(id => [id, simulate(F, g, id)]).sort((a, b) => (a[1].t ?? 999) - (b[1].t ?? 999)), mx = Math.max(24, ...rs.map(x => x[1].t ?? 0));
  const c = t => ({ inc: F.couple ? [F.a.gross, F.b.gross] : [F.a.gross], debt: F.couple ? [F.a.debt, F.b.debt] : [F.a.debt], asset: R.path[Math.min(t, R.path.length - 1)], first: F.first, couple: F.couple, newly: F.couple, baby: F.birth != null });
  $('loans').innerHTML = rs.map(([id, r]) => {
    const l = r.t != null ? r.loan : loansAt(g, c(Math.max(F.wed, F.birth ?? 0))).find(x => x.id === id), on = R.t != null && r.t === R.t && R.loan.id === id;
    const rate = l.lo === l.hi ? `연 ${l.rate}% 가정` : `연 ${l.lo}~${l.hi}%`;
    return `<div class="loan ${on ? 'on' : ''} ${r.t == null ? 'no' : ''}"><div class="t"><h3>${l.name}</h3><b class="num">${r.t == null ? (l.why.length ? '조건이 안 맞아요' : '30년 안에 어려워요') : r.t ? span(r.t) + ' 뒤' : '지금 가능'}</b></div><div class="track"><i style="width:${r.t == null ? 0 : Math.max(3, r.t / mx * 100)}%"></i></div><p class="num">${r.t == null ? (l.why.length ? l.why.join(', ') : '빌릴 수 있는 돈이 적어 모을 돈이 너무 커요') : `빌리는 돈 ${won(l.amount)} 원, 매달 약 ${Math.round(l.pay)}만 원${g.kind === 'jeonse' ? ' 이자' : ''}`}</p><p class="note">${rate}${l.note ? ' · ' + l.note : ''} · <a href="${LINK[id][1]}">${LINK[id][0]}</a></p></div>`;
  }).join('') + `<p class="note" style="margin-top:14px">매달 내는 돈은 금리 범위에서 가장 높은 값으로 30년 상환을 잡아 넉넉하게 계산했어요.</p>`;
}
function cashView() {
  const F = S.F, g = S.goal, C = R.cost || upfront(g, F, g.price), price = R.price || g.price, loan = R.loan ? R.loan.amount : 0, own = price - loan, need = own + sum(Object.values(C)), P = F.couple ? [F.a, F.b] : [F.a], now = sum(P.map(p => person(p).own));
  $('cashTitle').textContent = now >= need ? '필요한 돈은 이미 있어요' : `앞으로 ${won(need - now)} 원이 더 필요해요`;
  $('cashSub').textContent = `필요한 돈 ${won(need)} 원 가운데 지금 가진 돈은 ${won(now)} 원이에요.${F.couple && F.wedCost ? ` 결혼에 쓸 ${won(F.wedCost)} 원은 따로 빠져요.` : ''}`;
  const it = [[g.kind === 'buy' ? '집값에 넣는 우리 돈' : '보증금에 넣는 우리 돈', own, 'var(--a)'], ['취득세', C.tax, 'var(--b)'], ['복비(상한, 부가세 포함)', C.fee, '#7ea8ff'], ['이사비', C.move, '#f2b134'], ['법무사·등기 등', C.misc, '#98a6bb'], ['남겨 둘 비상금', C.reserve, '#cdd6e3']].filter(x => x[1] > 0);
  $('cashBar').innerHTML = it.map(x => `<i style="width:${x[1] / need * 100}%;background:${x[2]}"></i>`).join('');
  $('cashRows').innerHTML = it.map(x => `<div><i style="background:${x[2]}"></i><span>${x[0]}</span><b>${won(x[1])}</b></div>`).join('') + (loan ? `<div><i style="border:2px solid var(--a)"></i><span>대출 (${R.loan.name})</span><b>${won(loan)}</b></div>` : '');
  $('togetherBox').hidden = !F.couple; if (!F.couple) return;
  const [a, b] = P.map(p => Math.max(0, person(p).save)), t = Math.max(0, F.together), m = a + b + t || 1;
  $('togTitle').textContent = `함께 살면 1년에 ${won(R.tog * 12)} 원 모아요`;
  $('saveBars').innerHTML = `<div>따로 살 때, 한 달 <span><i style="width:${a / m * 100}%;background:var(--a)"></i><i style="width:${b / m * 100}%;background:var(--b)"></i></span><b>${won(R.sep)}</b></div><div>함께 살 때, 한 달 <span><i style="width:${a / m * 100}%;background:var(--a)"></i><i style="width:${b / m * 100}%;background:var(--b)"></i><i style="width:${t / m * 100}%;background:#f2b134"></i></span><b>${won(R.tog)}</b></div>`;
}
// 노선도처럼 순서와 간격만 맞춘다. 역 사이가 너무 붙으면 벌려 놓는다
function route() {
  const sv = $('route'), w = sv.clientWidth; if (!w || !R) return; const F = S.F, H = 216, mid = 112, gap = 44, x0 = 14, x1 = w - 34, A = '#fff', B = '#7fe6f8', end = R.t ?? 360, bt = F.birth;
  const T = (x, y, s, c = '', a = 'start') => `<text x="${x}" y="${y}" class="${c}" text-anchor="${a}">${s}</text>`, L = (d, c, k = 9) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${k}" stroke-linejoin="round" stroke-linecap="round"/>`, dot = (x, r = 8, y = mid) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#0d2f86" stroke-width="4.5"/>`;
  const ev = []; if (F.couple && F.wed > 0) ev.push(['wed', F.wed]); if (R.t != null) ev.push(['home', R.t]); if (bt != null && bt > 0 && R.t !== 0 && bt < end * 2.2 + 12) ev.push(['birth', bt]); ev.sort((a, b) => a[1] - b[1]);
  const M = Math.max(R.t == null ? 360 : 6, ...ev.map(e => e[1])), g = Math.min(96, (x1 - x0) / (ev.length + (R.t == null ? 1 : 0) || 1)), P = {}; let q = x0; for (const e of ev) q = P[e[0]] = Math.max(x0 + (x1 - x0) * e[1] / M, q + g); q = R.t == null ? x1 - g : x1; for (const e of ev.slice().reverse()) { P[e[0]] = Math.min(P[e[0]], q); q = P[e[0]] - g; }
  const hx = P.home, stop = hx == null ? x1 : hx; let o = '', far = stop;
  if (F.couple) {
    const mx = P.wed > stop ? stop - 24 : P.wed ?? x0 + 56, bend = mx - Math.min(gap, mx - x0 - 8); far = Math.max(stop, P.wed ?? 0); if (P.birth > far) o += `<path d="M${far} ${mid}H${P.birth}" stroke="#fff" opacity=".75" stroke-width="4" stroke-dasharray="1 9" stroke-linecap="round"/>`;
    o += L(`M${x0} ${mid - gap}H${bend}L${mx} ${mid}`, A) + L(`M${x0} ${mid + gap}H${bend}L${mx} ${mid}`, B) + L(`M${mx} ${mid}H${far}`, A, 15) + L(`M${mx} ${mid}H${far}`, B, 5);
    const [a, b] = [person(F.a).save, person(F.b).save]; o += dot(x0, 6, mid - gap) + dot(x0, 6, mid + gap) + T(10, mid - gap - 32, '나') + T(10, mid - gap - 15, `월 ${won(a)}`, 's') + T(10, mid + gap + 26, '상대') + T(10, mid + gap + 43, `월 ${won(b)}`, 's');
    if (stop - mx > 180) o += T((mx + stop - (hx == null ? 0 : 34)) / 2, mid - 18, `함께 월 ${won(R.tog)}`, '', 'middle');
  } else { if (P.birth > stop) o += `<path d="M${stop} ${mid}H${P.birth}" stroke="#fff" opacity=".75" stroke-width="4" stroke-dasharray="1 9" stroke-linecap="round"/>`; o += L(`M${x0} ${mid}H${stop}`, A, 11) + dot(x0, 7) + T(10, mid - 36, '나') + T(10, mid - 19, `월 ${won(R.tog)}`, 's'); }
  for (const [k, n, r] of [['wed', '결혼', 10], ['birth', '출산', 7]]) if (P[k]) o += dot(P[k], r) + T(P[k], mid + 34, n, '', 'middle') + T(P[k], mid + 51, span(k === 'wed' ? F.wed : bt) + ' 뒤', 's', 'middle');
  if (hx != null) { const y = mid; o += `<path d="M${hx - 27} ${y - 4}L${hx} ${y - 31}L${hx + 27} ${y - 4}V${y}H${hx + 20}V${y + 20}H${hx - 20}V${y}H${hx - 27}Z" fill="#fff" stroke="#0d2f86" stroke-width="4.5" stroke-linejoin="round"/><path d="M${hx - 6} ${y + 20}V${y + 4}H${hx + 6}V${y + 20}Z" fill="#2263f0"/>` + T(hx, y - 58, '우리 집', 'big', 'middle') + T(hx, y - 40, R.t ? span(R.t) + ' 뒤' : '지금', 's', 'middle'); }
  sv.setAttribute('viewBox', `0 0 ${w} ${H}`); sv.innerHTML = o;
}
new ResizeObserver(() => { if (R) route(); }).observe($('route'));
const setPrice = v => { const g = S.goal; g.price = Math.max(100, Math.min(500000, v || g.base)); g.adj = g.price - g.base; save(); plan(); };
$('gpBasis').onclick = e => { const b = e.target.closest('button'), g = S.goal; if (!b) return; g.basis = b.dataset.b; if (g.kind === 'month') g.monthly = g[g.basis]; else { g.base = g[g.basis]; g.price = Math.max(100, g.base + g.adj); } save(); plan(); };
$('gpBack').onclick = () => setPrice(S.goal.base);
$('gpDown').onclick = () => setPrice(S.goal.price - 1000); $('gpUp').onclick = () => setPrice(S.goal.price + 1000);
$('goalPrice').onchange = e => setPrice(+e.target.value.replace(/[^\d]/g, ''));

/* ── 자금: 막대를 밀거나 숫자를 눌러 고친다. 보증금은 '실제 내 돈'이 주인공. 보증금 = 내 돈 + 은행에 갚을 돈(depLoan)이라 하나를 고치면 나머지가 따라온다 ── */
const PF = [['cash', '예금·적금·투자'], ['gross', '세전 연봉'], ['net', '월 실수령'], ['housing', '월 주거비 (월세·관리비·대출이자)'], ['living', '월 생활비·보험·통신'], ['debt', '다른 대출 월 상환액']];
// [최대, 한 칸, 최소]. 숫자로 더 크게 적으면 막대 끝도 함께 늘어난다
const RG = { dep: [100000, 500], own: [0, 100], cash: [50000, 100], gross: [20000, 100], net: [1500, 10], housing: [300, 5], living: [800, 10], debt: [500, 5], wed: [60, 1], wedCost: [10000, 100], together: [300, 10], birth: [84, 1], birthDrop: [500, 10], reserve: [5000, 100], move: [500, 10], misc: [500, 10], growth: [10, .5, -5], rate: [9, .1, 2] };
const fld = (id, l, v, u = '만원') => `<label class="fld" for="${id}">${l}<span><input id="${id}" inputmode="decimal" value="${v === null ? '' : Number(v).toLocaleString('ko-KR')}"><i>${u}</i></span></label>`;
const getM = (k, f) => k === 'f' ? S.F[f] : f === 'own' ? S.F[k].dep - S.F[k].depLoan : S.F[k][f];
const row = (k, f, l, u = '만원') => `<div class="sl" id="${k}-${f}-w"><label for="${k}-${f}">${l}</label><span class="v2"><small id="${k}-${f}-t"></small><input id="${k}-${f}" inputmode="decimal"><i>${u}</i></span><input type="range" id="${k}-${f}-r" aria-label="${l} 조절 막대"></div>`;
const depBox = k => `<div class="own num">${row(k, 'own', '보증금 중 실제 내 돈')}<div class="split"><span>내 돈 <b id="${k}-own-s"></b></span><label for="${k}-loan">은행에 갚을 돈 <input id="${k}-loan" inputmode="numeric"> 만원</label></div>${row(k, 'dep', '지금 집 보증금 전체')}<p class="note" id="${k}-loan-n"></p></div>`;
function draw(k, f, typing) {
  const r = $(`${k}-${f}-r`), n = $(`${k}-${f}`); if (!r) return; const v = getM(k, f) ?? 0, [mx, st, mn = 0] = RG[f], top = f === 'own' ? S.F[k].dep : Math.max(mx, v);
  r.min = Math.min(mn, v); r.max = top || 1; r.step = f === 'own' && top % st ? 1 : st; r.disabled = f === 'own' && !top; if (document.activeElement !== r) r.value = v; r.style.setProperty('--p', `${top - r.min ? Math.max(0, Math.min(100, (v - r.min) / (top - r.min) * 100)) : 0}%`);
  if (!typing) n.value = v.toLocaleString('ko-KR'); $(`${k}-${f}-t`).textContent = !/^(growth|rate|wed|birth)$/.test(f) && v >= 10000 ? won(v) : '';
  if (f === 'own') { const p = S.F[k], n2 = $(k + '-loan'); $(k + '-own-s').textContent = won(v); if (document.activeElement !== n2) n2.value = p.depLoan.toLocaleString('ko-KR'); $(k + '-loan-n').textContent = !p.dep ? '보증금이 없으면 0으로 두세요.' : p.depLoan ? '은행에 갚을 돈은 이사할 때 빠져나가서 새집에 쓸 돈에 넣지 않았어요.' : '보증금이 모두 내 돈이에요.'; }
}
function money() {
  const F = S.F; $('who').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.c === '1') === F.couple));
  const box = (k, n, c) => `<fieldset style="--c:${c}"><legend><span><i></i>${n}</span></legend>${depBox(k)}${PF.map(([f, l]) => row(k, f, l)).join('')}<div class="tot num"><span>지금 새집에 쓸 수 있는 돈</span><span id="${k}-now"></span></div><div class="tot num"><span>한 달에 모으는 돈</span><span id="${k}-sum"></span></div></fieldset>`;
  $('people').innerHTML = box('a', '나', 'var(--a)') + (F.couple ? box('b', '상대', 'var(--b)') : '');
  $('life').innerHTML = (F.couple ? `<fieldset>${row('f', 'wed', '결혼하고 함께 살기까지', '개월')}${row('f', 'wedCost', '결혼에 쓸 우리 돈')}${row('f', 'together', '함께 살면 매달 줄어드는 돈')}</fieldset>` : '') + `<fieldset><label class="ck"><input type="checkbox" id="f-hasBirth" ${F.birth != null ? 'checked' : ''}>출산 계획이 있어요</label>${F.birth != null ? row('f', 'birth', '출산까지', '개월') + row('f', 'birthDrop', '출산 뒤 줄어드는 월 저축') : ''}<label class="ck"><input type="checkbox" id="f-first" ${F.first ? 'checked' : ''}>${F.couple ? '둘 다 ' : ''}집을 가져 본 적이 없어요 (생애최초)</label></fieldset>`;
  $('assume').innerHTML = `<fieldset>${row('f', 'reserve', '남겨 둘 비상금')}${row('f', 'move', '이사비')}${row('f', 'misc', '법무사·등기 비용')}</fieldset><fieldset>${row('f', 'growth', '집값 오르는 속도', '% / 년')}${row('f', 'rate', '은행 주담대 금리', '%')}</fieldset>`;
  for (const k of F.couple ? ['a', 'b'] : ['a']) ['dep', 'own', ...PF.map(x => x[0])].forEach(f => draw(k, f)); Object.keys(RG).forEach(f => draw('f', f)); sums();
}
let t0;
function sums() {
  for (const k of ['a', 'b']) if ($(k + '-sum')) { const p = person(S.F[k]); $(k + '-sum').textContent = won(p.save); $(k + '-now').textContent = won(p.own); }
  setRate(); const r = NOW = simulate(S.F, S.goal), d = t0 == null || r.t == null ? 0 : t0 - r.t; $('liveT').innerHTML = r.t == null ? '지금 속도로는 30년 넘게 걸려요' : r.t === 0 ? '지금 바로 갈 수 있어요' : `<em>${when(r.t)} 도착,</em> <em>${span(r.t)} 뒤</em>`;
  $('liveS').textContent = `${S.F.couple ? '함께 ' : ''}매달 ${won(r.tog)} 원${d ? ` · 고치기 전보다 ${span(Math.abs(d))} ${d > 0 ? '빨라졌어요' : '늦어졌어요'}` : ''}`; mark();
}
function setM(k, f, v) {
  const lim = f === 'growth' ? [-10, 20] : f === 'rate' ? [0, 20] : ['wed', 'birth'].includes(f) ? [0, 240] : [0, 1e7]; v = Math.min(lim[1], Math.max(lim[0], v || 0)); if (['wed', 'birth'].includes(f)) v = Math.round(v);
  if (k === 'f') { S.F[f] = v; return; } const p = S.F[k];
  if (f === 'dep') { const own = p.dep - p.depLoan; p.dep = v; p.depLoan = v - Math.min(v, own); } else if (f === 'own') { if (v > p.dep) p.dep = v; p.depLoan = p.dep - v; } else if (f === 'loan') p.depLoan = Math.min(p.dep, v); else p[f] = v;
}
$('v-money').addEventListener('input', e => {
  const m = /^([abf])-(\w+?)(-r)?$/.exec(e.target.id); if (!m) return; const [, k, f, bar] = m;
  if (f === 'first') S.F.first = e.target.checked; else if (f === 'hasBirth') { S.F.birth = e.target.checked ? 24 : null; save(); money(); return; } else { setM(k, f, +(bar ? e.target.value : e.target.value.replace(/[^\d.\-]/g, ''))); draw(k, f, !bar); if (f === 'dep' || f === 'loan') draw(k, 'own'); if (f === 'own') draw(k, 'dep'); }
  sums(); save();
});
$('v-money').addEventListener('change', e => { const m = /^([abf])-(\w+)$/.exec(e.target.id); if (m && e.target.type !== 'checkbox') { if (m[2] === 'loan') e.target.value = S.F[m[1]].depLoan.toLocaleString('ko-KR'); else draw(m[1], m[2]); } });
$('who').onclick = e => { const b = e.target.closest('button'); if (b) { S.F.couple = b.dataset.c === '1'; save(); money(); } };
$('reset').onclick = () => { const back = keep(); S.F = clone(BASE.F); S.goal = firstGoal(); S.plan = null; save(); openMoney(); toast('예시 값으로 되돌렸어요.', back); };
function openMoney() { setRate(); t0 = simulate(S.F, S.goal).t; money(); plans(); }

/* ── 계획 저장: 돈 입력값(F)과 목표(goal)를 이름 붙여 남긴다. 로그인한 본인만 읽는 자리(db의 data/users/내 id)에 두고, 이 브라우저에도 사본을 둔다.
   직접 만든 사이트로 옮길 때는 link()와 push()만 바꾸면 된다 ── */
let PL = [], gone = [], COL = null, mode = 'wait', missed = false; const busy = new Set();
try { const o = JSON.parse(localStorage.getItem('eonje1p')); if (o && Array.isArray(o.p)) { PL = o.p.filter(p => p && p.id && (p.F && p.goal || p.h)); gone = o.gone || []; } } catch (e) {}
const cache = () => { try { localStorage.setItem('eonje1p', JSON.stringify({ p: PL, gone })); return true; } catch (e) { return false; } };
const flat = o => o && typeof o === 'object' ? Array.isArray(o) ? '[' + o.map(flat) + ']' : '{' + Object.keys(o).sort().filter(k => o[k] !== undefined).map(k => k + ':' + flat(o[k])) + '}' : JSON.stringify(o);
const sameAs = p => flat({ F: { ...BASE.F, ...p.F }, g: p.goal }) === flat({ F: S.F, g: clone(S.goal) }), mon = (t, from) => { const d = from ? new Date(from) : new Date(); return d.getFullYear() * 12 + d.getMonth() + t; };
async function push(id) { // 문서 하나에 한 번에 하나씩만 쓴다
  if (!COL || busy.has(id)) return; busy.add(id); let tries = 0;
  for (;;) { const p = PL.find(x => x.id === id); try {
    if (gone.includes(id)) { await COL.doc(id).delete(); gone = gone.filter(x => x !== id); } else if (p && p.dirty) { const d = clone(p); delete d.dirty; await COL.doc(id).set(d); delete p.dirty; } else break; missed = false;
  } catch (e) { if (e && e.code === 'unavailable' && !tries++) { await new Promise(r => setTimeout(r, 600 + Math.random() * 900)); continue; } missed = true; break; } }
  busy.delete(id); cache(); note();
}
const flush = () => { for (const id of new Set([...gone, ...PL.filter(p => p.dirty).map(p => p.id)])) push(id); };
async function link() {
  const c = window.claude, off = () => { COL = null; mode = 'local'; plans(); }; if (!c || !c.use) return off(); const late = setTimeout(() => { if (mode === 'wait') { mode = 'late'; plans(); } }, 10000);
  try {
    const [db, user] = await Promise.all([c.use('db'), c.use('user')]), id = db && user && await user.id(); if (!id) { clearTimeout(late); return off(); } COL = db.collection('data/users/' + id);
    COL.onSnapshot(s => { if (s.metadata.fromCache) return; clearTimeout(late); const mine = new Map(PL.filter(p => p.dirty || busy.has(p.id)).map(p => [p.id, p])); for (const d of s.docs) { const v = clone(d.data() || {}); if ((v.F && v.goal || v.h) && !gone.includes(d.id) && !mine.has(d.id)) mine.set(d.id, { ...v, id: d.id }); } PL = [...mine.values()]; if (mode !== 'on') { mode = 'on'; flush(); } cache(); plans(); mineSeen(); }, () => { clearTimeout(late); off(); });
  } catch (e) { clearTimeout(late); off(); }
}
addEventListener('online', flush);
function note() {
  $('plNote').textContent = missed && mode === 'on' ? '이 기기에는 저장했어요. 계정에는 연결되면 이어서 저장할게요.' : { on: '나만 볼 수 있고, 휴대폰과 PC에서 같은 계정으로 이어서 볼 수 있어요.', local: '이 브라우저에만 저장돼요. 방문 기록을 지우면 함께 사라질 수 있어요.', late: '계정에 연결하지 못해서 이 기기에 있는 계획만 보여요.', wait: '' }[mode];
}
const PEN = '<svg class="i" viewBox="0 0 24 24"><path d="M5 19l1-4L16 5l3 3L9 18zM14 7l3 3"/></svg>', BIN = '<svg class="i" viewBox="0 0 24 24"><path d="M5 7h14M10 7V4.500h4V7M7 7l1 13h8l1-13M10.500 11v5M13.500 11v5"/></svg>'.replace(/\.500/g, '.5');
function plans() {
  PL.sort((a, b) => b.at - a.at); const own = PL.filter(p => p.F); $('plBox').hidden = !own.length; note();
  $('pls').innerHTML = own.map(p => `<article class="pl" data-id="${esc(p.id)}"><h3 title="${esc(p.name)}">${esc(p.name)}</h3><p class="ar">${p.t == null ? '30년 넘게 걸려요' : p.t === 0 ? '바로 갈 수 있어요' : when(+p.t, p.at) + ' 도착'}</p><dl><div><dt>목표</dt><dd>${KIND[p.goal.kind] || ''} ${won(+p.goal.price || 0)}${p.goal.monthly ? ` / 월 ${+p.goal.monthly}만` : ''}</dd></div><div><dt>새집에 쓸 돈</dt><dd>${won(+p.own || 0)}</dd></div><div><dt>${p.F.couple ? '함께 매달' : '매달'} 모으는 돈</dt><dd>${won(+p.tog || 0)}</dd></div><div><dt>저장한 날</dt><dd>${new Date(p.at).toLocaleDateString('ko-KR')}</dd></div></dl><p class="df2"></p><div class="bt"><button class="btn lt sm" data-do="open">불러오기</button><button class="ic" data-do="name" aria-label="${esc(p.name)} 이름 바꾸기">${PEN}</button><button class="ic" data-do="del" aria-label="${esc(p.name)} 지우기">${BIN}</button></div></article>`).join(''); mark();
}
let NOW = null; // 지금 화면의 계산 결과
function mark() {
  if (!NOW) return; let ok = false; for (const el of $('pls').children) { const p = PL.find(x => x.id === el.dataset.id); if (!p) continue; const same = sameAs(p) && mon(0, p.at) === mon(0), me = p.id === S.plan, d = p.t == null || NOW.t == null ? null : mon(+p.t, p.at) - mon(NOW.t); if (me && same) ok = true; el.classList.toggle('on', me);
    el.querySelector('.df2').textContent = same ? '지금 화면과 같은 계획이에요' : (me ? '저장한 뒤 값이 바뀌었어요. ' : '') + (d == null ? (p.t == null && NOW.t == null ? '' : p.t == null ? '지금 화면이 더 빨라요' : '지금 화면보다 빨라요') : d === 0 ? '도착 시점은 지금 화면과 같아요' : `지금 화면보다 ${span(Math.abs(d))} ${d < 0 ? '빨라요' : '늦어요'}`); }
  $('plSave').textContent = ok ? '저장됨' : '저장'; $('plSave').classList.toggle('ok', ok);
}
const keep = () => { const o = clone({ F: S.F, goal: S.goal, plan: S.plan }); return () => { S.F = o.F; S.goal = o.goal; S.plan = o.plan; save(); openMoney(); }; };
let toT; function toast(t, undo) { const e = $('toast'), b = e.querySelector('button'); e.querySelector('span').textContent = t; b.hidden = !undo; e.style.paddingRight = undo ? '' : '18px'; e.hidden = false; b.onclick = () => { e.hidden = true; undo(); }; clearTimeout(toT); toT = setTimeout(() => { e.hidden = true; }, undo ? 8000 : 3500); }
const uniq = (n, id) => { let m = n, i = 2; while (PL.some(p => p.name === m && p.id !== id)) m = `${n} ${i++}`; return m; };
let ren = null; // 이름만 바꾸는 중인 계획
function ask(p) {
  ren = p || null; const cur = p || PL.find(x => x.id === S.plan), g = S.goal; $('plT').textContent = p ? '이름 바꾸기' : '자금계획 저장'; $('plOk').textContent = p ? '바꾸기' : cur ? '이 계획에 덮어쓰기' : '저장'; $('plNew').hidden = !!p || !cur; $('plName').value = cur ? cur.name : uniq(`${g.name}, ${won(g.price)}`);
  $('plSum').hidden = !!p; $('plSum').textContent = `${KIND[g.kind]} ${won(g.price)} 목표, ${S.F.couple ? '함께 ' : ''}매달 ${won(NOW.tog)} 원, ${NOW.t == null ? '30년 넘게 걸려요' : NOW.t === 0 ? '지금 바로 가능' : when(NOW.t) + ' 도착'}. 입력한 돈과 계획, 목표금액이 모두 저장돼요.`;
  $('pln').showModal(); if (matchMedia('(pointer:fine)').matches || p) { $('plName').focus(); $('plName').select(); } else $('plOk').focus();
}
function put(id, name) { // 저장. id가 있으면 그 계획을 바꾼다
  const F = S.F, p = { id: id || 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: uniq(name, id), at: Date.now(), F: clone(F), goal: clone(S.goal), t: NOW.t ?? null, tog: NOW.tog, own: sum((F.couple ? [F.a, F.b] : [F.a]).map(x => person(x).own)), dirty: true };
  PL = [p, ...PL.filter(x => x.id !== p.id)]; S.plan = p.id; save(); const ok = cache(); plans(); $('pls').scrollLeft = 0; push(p.id); toast(ok || COL ? `‘${p.name}’ 저장했어요.` : '이 브라우저가 저장을 막고 있어요. 창을 닫으면 사라져요.');
}
$('plSave').onclick = () => ask();
$('plNo').onclick = () => $('pln').close(); $('pln').onclick = e => { if (e.target === $('pln')) $('pln').close(); };
const nameNow = () => $('plName').value.trim() || uniq(`${S.goal.name}, ${won(S.goal.price)}`);
$('pln').querySelector('form').onsubmit = () => { const n = nameNow(); if (!ren) return put(PL.some(p => p.id === S.plan) ? S.plan : null, n); const q = { ...ren, name: uniq(n, ren.id), dirty: true }; PL = PL.map(p => p.id === q.id ? q : p); cache(); plans(); push(q.id); };
$('plNew').onclick = () => { $('pln').close(); put(null, nameNow()); };
$('pls').onclick = e => {
  const b = e.target.closest('button'), p = b && PL.find(x => x.id === b.closest('.pl').dataset.id); if (!p) return; const w = b.dataset.do;
  if (w === 'name') return ask(p);
  if (w === 'del') { PL = PL.filter(x => x !== p); gone.push(p.id); const was = S.plan === p.id; if (was) S.plan = null; save(); cache(); plans(); push(p.id); return toast(`‘${p.name}’ 지웠어요.`, () => { gone = gone.filter(x => x !== p.id); p.dirty = true; PL.push(p); if (was) S.plan = p.id; save(); cache(); plans(); push(p.id); }); }
  // 저장한 뒤 지난 달수만큼 결혼·출산까지 남은 기간을 줄인다
  const back = keep(), k = Math.max(0, mon(0) - mon(0, p.at)), F = { ...clone(BASE.F), ...clone(p.F) }; if (k) { F.wed = Math.max(0, F.wed - k); if (F.birth != null) F.birth = Math.max(0, F.birth - k); }
  S.F = F; S.goal = clone(p.goal); S.plan = p.id; save(); openMoney(); toast(k ? `불러왔어요. ${span(k)}이 지나 결혼·출산까지 남은 기간을 줄였어요. 모은 돈은 지금 금액으로 고쳐 주세요.` : `‘${p.name}’ 불러왔어요.`, back);
};

/* ── 집 찾기 ── */
const FL = [['type', '집 종류', [['', '전체'], ['apt', '아파트'], ['villa', '빌라'], ['offi', '오피스텔']]], ['area', '전용면적', [['', '전체'], ['0-33', '33㎡ 이하 (원룸)'], ['33-60', '33~60㎡'], ['60-85', '60~85㎡'], ['85-999', '85㎡ 넘게']]], ['floor', '층 (이 층 거래만)', [['', '전체'], ['no1', '1층 빼고'], ['low', '낮은 층'], ['mid', '중간 층'], ['high', '높은 층'], ['notop', '꼭대기 층 빼고']]], ['year', '연식', [['', '전체'], ['5', '5년 안'], ['10', '10년 안'], ['20', '20년 안'], ['30', '30년 안'], ['31', '30년 넘은 집']]], ['hh', '세대수', [['', '전체'], ['300', '300세대 이상'], ['500', '500세대 이상'], ['1000', '1,000세대 이상']]], ['fac', '시설', [['', '전체'], ['park', '주차 세대당 1대 이상'], ['lift', '엘리베이터 있음']]], ['walk', '역까지 걸어서', [['', '전체'], ['5', '5분 안'], ['10', '10분 안'], ['15', '15분 안'], ['20', '20분 안']]], ['soon', '살 수 있는 때', [['', '전체'], ['0', '지금'], ['12', '1년 안'], ['24', '2년 안'], ['60', '5년 안']]]];
function filters() {
  $('fg').innerHTML = FL.map(([k, l, o]) => `<label for="q-${k}">${l}<select id="q-${k}" class="${S.flt[k] ? 'on' : ''}">${o.map(([v, t]) => `<option value="${v}" ${S.flt[k] === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`).join('') + `<label for="q-max">${S.deal === 'buy' ? '집값' : '보증금'} 최대 (만원)<input class="find ${S.flt.max ? 'on' : ''}" id="q-max" inputmode="numeric" placeholder="제한 없음" value="${S.flt.max || ''}"></label>`;
  $('wk').innerHTML = [0, 1].slice(0, S.F.couple ? 2 : 1).map(i => `<label for="q-w${i}">${i ? '상대' : '나'}의 출근역<input class="find" id="q-w${i}" list="stl" value="${esc(S.work[i])}"></label>`).join('') + `<datalist id="stl">${STATION.map(s => `<option value="${s[0]}">`).join('')}</datalist>`;
}
$('flt').addEventListener('change', e => { if (!/^q-/.test(e.target.id)) return; const k = e.target.id.slice(2); if (/^w\d/.test(k)) { const v = e.target.value.trim().replace(/역$/, ''), i = +k[1]; if (sid(v) < 0 && sid(e.target.value.trim()) < 0) { e.target.value = S.work[i]; return; } S.work[i] = sid(v) >= 0 ? v : e.target.value.trim(); e.target.value = S.work[i]; } else { const v = k === 'max' ? e.target.value.replace(/\D/g, '') : e.target.value; if (v) S.flt[k] = v; else delete S.flt[k]; e.target.classList.toggle('on', !!v); if (k === 'type') offi(); } save(); list(); });
// 오피스텔은 매매 목표에서 빼 두었으므로 고르면 전세로 바꿔 보여 준다
const offi = () => { if (S.flt.type === 'offi' && S.deal === 'buy') { S.deal = 'jeonse'; delete S.flt.max; if (/^(60|85)/.test(S.flt.area || '')) delete S.flt.area; if ($('flt').open) filters(); tip('오피스텔은 전세로 보여 드려요'); } };
$('fltReset').onclick = () => { S.flt = {}; save(); filters(); list(); };
function region() {
  const [s, g] = S.view, G = gu(s, g) || REGION[s][0], has = d => S.picks.some(p => p[0] === s && p[1] === G[0] && p[2] === d), b = (k, v, t, on, r = '') => `<button data-${k}="${v}" aria-pressed="${on}"><span>${t}</span>${r}</button>`, top = ['pS', 'pG', 'pD'].map(i => $(i).scrollTop);
  $('pS').innerHTML = SIDO.map((x, i) => b('s', i, x, i === s)).join('');
  $('pG').innerHTML = REGION[s].map(x => { const n = S.picks.filter(p => p[0] === s && p[1] === x[0]).length; return b('g', x[0], x[0], x[0] === G[0], n ? `<b>${n}</b>` : ''); }).join('');
  $('pD').innerHTML = b('d', '', '전체', has(null)) + G[3].map(x => b('d', x[0], x[0], has(x[0]))).join(''); ['pS', 'pG', 'pD'].forEach((i, n) => $(i).scrollTop = top[n]);
  $('chips').innerHTML = S.picks.map((p, i) => `<button data-x="${i}" aria-label="${esc(p[1])} ${p[2] || '전체'} 빼기">${p[1].split(' ').pop()} ${p[2] || '전체'} ✕</button>`).join('');
  const rg = [...new Set(S.picks.filter(p => (gu(p[0], p[1]) || [])[1]).map(p => p[1]))];
  $('regNote').textContent = S.deal === 'buy' && rg.length ? `${rg.join(', ')}: 규제지역이에요. 아파트를 사려면 토지거래허가를 받고 2년 동안 직접 살아야 해요.` : '';
}
const MAXP = 14, toggle = (s, g, d) => { const i = S.picks.findIndex(p => p[0] === s && p[1] === g && p[2] === d); if (i >= 0) S.picks.splice(i, 1); else { S.picks = S.picks.filter(p => !(p[0] === s && p[1] === g && (d === null || p[2] === null))); S.picks.push([s, g, d]); if (S.picks.length > MAXP) S.picks.shift(); } S.view = [s, g]; save(); if ($('flt').open) region(); list(); };
$('pick').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.s != null) { S.view = [+d.s, REGION[+d.s][0][0]]; $('pG').scrollTop = $('pD').scrollTop = 0; region(); } else if (d.g != null) { S.view = [S.view[0], d.g]; $('pD').scrollTop = 0; region(); } else toggle(S.view[0], (gu(...S.view) || REGION[S.view[0]][0])[0], d.d || null); };
$('chips').onclick = e => { const b = e.target.closest('button'); if (b) { S.picks.splice(+b.dataset.x, 1); save(); region(); list(); } };
$('findDong').oninput = e => { const q = e.target.value.trim(); let o = []; if (q) REGION.forEach((R0, s) => R0.forEach(G => { if (G[0].includes(q)) o.push([s, G[0], '']); G[3].forEach(D => { if (D[0].includes(q)) o.push([s, G[0], D[0]]); }); })); o.sort((a, b) => (b[2].startsWith(q) - a[2].startsWith(q))); $('hits').innerHTML = o.slice(0, 10).map(x => `<button data-h="${x.join('|')}">${x[1]} ${x[2] || '전체'}</button>`).join('') || (q ? '<p class="note">서울과 근교 경기에서 찾지 못했어요.</p>' : ''); };
$('hits').onclick = e => { const b = e.target.closest('button'); if (!b) return; const [s, g, d] = b.dataset.h.split('|'); if (!S.picks.some(p => p[0] === +s && p[1] === g && p[2] === (d || null))) toggle(+s, g, d || null); $('findDong').value = ''; $('hits').innerHTML = ''; };
$('deal').onclick = e => { const b = e.target.closest('button'); if (b) { S.deal = b.dataset.k; delete S.flt.max; if (S.deal === 'buy' && S.flt.type === 'offi') delete S.flt.type; save(); homesView(); } };
$('sort').onchange = e => { S.sort = e.target.value; save(); list(); };

let RT = [], rtKey = ''; const rides = () => { const k = S.work.join(); if (k !== rtKey) { RT = S.work.map(w => rideFrom(sid(w))); rtKey = k; } return RT; };
function commute(h, i) { const r = rides()[i]; let best = null; for (const s of h.st) { const b = r.best[s.n], w = acc(s).m; if (b && (!best || w + b[0] < best.t)) best = { t: w + b[0], s }; } return best && { min: Math.round(best.t), s: best.s, legs: legs(r, best.s.n) }; }
const badge = n => `<span class="ln">${STATION[n][3].map(l => `<i style="background:${LINES[l][1]};${[17, 18, 19, 10].includes(l) ? 'color:#14130f' : ''}">${LINES[l][0]}</i>`).join('')}</span>`;
const goText = t => t == null ? '30년 넘게' : t === 0 ? '지금 가능' : span(t) + ' 뒤';
let shown = [], MAP = null; const phone = matchMedia('(max-width:679px)');
const HEART = '<svg class="i" viewBox="0 0 24 24"><path d="M12 20S4 15 4 9.3A4.3 4.3 0 0112 7a4.3 4.3 0 018 2.3C20 15 12 20 12 20z"/></svg>';
const heart = h => h.mine ? '' : `<button class="hrt" data-f="${esc(h.id)}" aria-pressed="${S.fav.includes(h.id)}" aria-label="${esc(h.name)} 찜하기">${HEART}</button>`;
const short = v => v >= 10000 ? (v / 10000).toFixed(1).replace(/\.0$/, '') + '억' : v.toLocaleString('ko-KR') + '만', priceOf = (h, k = h.k || S.deal) => k === 'month' ? `${won(h.month)} / 월 ${h.e.mid}만` : won(h.e.mid);
// 지금 고른 거래(매매·전세·월세)에 자료가 없으면 있는 것으로 보여 준다
const kindOf = h => h.mine ? h.kind : [S.deal, 'buy', 'jeonse', 'month'].find(k => estimate(h, k, ''));
// 값이 같은 집은 살 수 있는 때도 같으니 한 번만 계산한다. 자금이 바뀌면 비운다
let WF = '', WM = new Map(); const whenT = g => { const f = JSON.stringify(S.F) + new Date().toDateString(); if (f !== WF) { WF = f; WM.clear(); } const q = [g.price, g.kind, g.monthly, g.area, g.type, g.reg].join(); let t = WM.get(q); if (t === undefined) WM.set(q, t = simulate(S.F, g).t); return t; };
const enrich = (h, k = kindOf(h) || S.deal) => { h.k = k; h.e = h.e || estimate(h, k) || estimate(h, k, ''); h.p = k === 'month' ? h.month : h.e.mid; h.t = whenT(goalOf(h, k)); h.c = [0, 1].slice(0, S.F.couple ? 2 : 1).map(i => commute(h, i)); h.hot = h.t != null && h.t <= 24; h.pv = k === 'month' ? h.e.mid : h.p; h.pt = k === 'month' ? `월 ${h.e.mid}만` : short(h.p); return h; };
function query() {
  setRate(); const f = S.flt, k = S.deal, rg = f.area && f.area.split('-').map(Number);
  let a = homes().filter(h => (k !== 'buy' || h.type !== 'offi') && (!f.type || h.type === f.type) && (!rg || (h.area > rg[0] && h.area <= rg[1])) && (!f.year || h.year && (f.year === '31' ? 2026 - h.year > 30 : 2026 - h.year <= +f.year)) && (!f.hh || h.hh >= +f.hh) && (!f.fac || (f.fac === 'park' ? h.park >= 1 : h.lift)) && (!f.walk || (h.st[0] && h.st[0].walk <= +f.walk)) && (h.e = estimate(h, k)));
  if (f.max) a = a.filter(h => (k === 'month' ? h.month : h.e.mid) <= +f.max); a.forEach(h => enrich(h, k)); if (f.soon) a = a.filter(h => h.t != null && h.t <= +f.soon);
  const key = { when: h => (h.t ?? 999) * 1e6 - h.area * 1e3 + h.p / 1e4, walk: h => h.st[0] ? h.st[0].walk : 999, commute: h => sum(h.c.map(c => c ? c.min : 300)), price: h => h.p + (k === 'month' ? h.e.mid / 1000 : 0) }[S.sort]; return a.sort((x, y) => key(x) - key(y));
}
const spec = h => `전용 ${h.area}㎡${h.year ? `, ${h.year}년` : ''}${h.mine ? h.floor ? `, ${h.floor}층` : '' : h.real ? h.hh ? `, ${h.hh.toLocaleString()}세대` : `, 거래 ${h.e.n}건` : `, 최고 ${h.top}층`}`, stn = h => `<span class="st">${h.st[0] ? badge(h.st[0].n) + `<span>${STATION[h.st[0].n][0]}역 ${accT(h.st[0])}</span>` : '가까운 역이 없어요'}</span>`, bd = h => `<span class="bd ${h.hot ? 'go' : ''}">${goText(h.t)}</span>`;
const cms = h => { const t = h.c.map((c, i) => `${i ? '상대' : '나'} ${c ? c.min + '분' : '길 없음'}`); return `출근 ${t.join(', ')}`; };
// 넣은 매물을 같은 단지 실거래 중간값과 견준다
const vs = h => { const e = h.base && estimate(h.base, h.kind, ''); if (!e) return null; if (h.kind === 'month') { const v = Math.round(h.rent + (h.ask - h.base.month) * .055 / 12); return { e, d: v - e.mid, v }; } return { e, d: h.ask - e.mid, v: h.ask }; };
const vsText = h => { const x = vs(h); return `<span class="vs"><span class="mt">내 매물</span>${x ? `, 실거래보다 ${x.d ? `${h.kind === 'month' ? '월 ' : ''}${won(Math.abs(x.d))} ${x.d > 0 ? '비싸요' : '싸요'}` : '차이 없어요'}` : ''}</span>`; };
const li = (h, more = '') => `<div class="li num"><button class="open" data-id="${esc(h.id)}">${artOf(h)}<span class="tx"><span class="pr">${priceOf(h)}</span><b>${esc(h.name)}</b><span class="sub">${spec(h)}</span>${h.mine ? vsText(h) : ''}${stn(h)}<span class="sub">${cms(h)}</span>${bd(h)}</span></button>${heart(h)}${more}</div>`;
const hc = h => `<div class="hc num" data-c="${esc(h.id)}"><button class="open" data-id="${esc(h.id)}">${artOf(h)}<span class="tag">${goText(h.t)}</span><span class="tx"><span class="pr">${priceOf(h)}</span><b>${esc(h.name)}</b><span class="sub" style="font-size:14px">전용 ${h.area}㎡, ${h.year}년</span>${h.st[0] ? `<span class="st"><span class="dl">${STATION[h.st[0].n][3].map(l => `<i style="background:${LINES[l][1]}"></i>`).join('')}</span>${STATION[h.st[0].n][0]}역 ${acc(h.st[0]).bus ? '버스 ' : ''}${acc(h.st[0]).m}분</span>` : '<span class="st">가까운 역 없음</span>'}${bd(h)}</span></button>${heart(h)}</div>`;
const samePick = (p, q) => p[0] === q[0] && p[1] === q[1] && p[2] === q[2], hasArea = L => L.every(q => S.picks.some(p => samePick(p, q)));
const areaText = () => { const n = S.picks.map(p => p[2] || p[1].split(' ').pop() + ' 전체'); if (!n.length) return '동네를 골라 주세요'; const on = AREAS.filter(a => hasArea(a[1])); if (on.length && sum(on.map(a => a[1].length)) === S.picks.length) return on.map(a => a[0]).join(', '); return n.length <= 3 ? n.join(', ') : `${n.slice(0, 2).join(', ')} 외 ${n.length - 2}곳`; };
// 지도에서 동 가격표를 누르면 목록을 그 동만으로 좁힌다
const cx = a => new Set(a.map(h => h.code || h.id)).size; // 면적이 여러 개인 단지는 한 곳으로 센다
let DN = null; const inDN = a => DN ? a.filter(h => h.g === DN.g && h.d === DN.d) : a;
function list() {
  const all = shown = query(); if (DN && !inDN(all).length) DN = null; const a = inDN(all); $('mArea').textContent = $('hArea').textContent = areaText();
  $('count').innerHTML = S.picks.length ? `${DN ? DN.d + ' ' : ''}단지 ${cx(a)}곳${cx(a) < a.length ? `<small class="note" style="display:block;font-weight:500">면적별로 ${a.length}개</small>` : ''}` : '동을 하나 이상 골라 주세요'; $('fGo').textContent = S.picks.length ? `단지 ${cx(all)}곳 보기` : '동네를 골라 주세요'; pool(a, S.deal); quick();
  $('listNote').textContent = (S.F.couple && S.F.wed > 3 ? '둘이 사는 집은 신혼 기준이 적용되는 결혼 3개월 전부터 살 수 있다고 봤어요.' : '') + (S.flt.hh && anyReal() ? ` 세대수를 확인하지 못한 단지 ${cx(homes().filter(h => h.real && !h.hh))}곳은 빠졌어요.` : '') + (a.length > 60 ? ' 앞의 60개만 보여요. 지도에서 동을 누르면 그 동네만 볼 수 있어요.' : '');
  if (location.hash === '#map') cards();
}
function cards() {
  const a = inDN(shown); $('list').innerHTML = a.slice(0, 60).map(h => li(h)).join('') || (S.picks.length ? '<p class="sub" style="padding:24px 0">' + (anyReal() ? S.flt.type === 'villa' || S.flt.type === 'offi' ? '실거래를 넣은 지역은 아파트만 있어요.' : S.flt.fac ? '실제 단지는 주차와 엘리베이터 자료가 아직 없어서 이 조건으로 찾을 수 없어요.' : '실거래가 없거나 조건에 맞는 집이 없어요. 동네나 조건을 바꿔 보세요.' : '맞는 집이 없어요. 조건을 하나 지워 보세요.') + '</p>' : '<p class="sub" style="padding:24px 0">지도에서 동네를 누르거나 위에서 이름으로 찾아 보세요.</p>');
  $('mcar').innerHTML = a.slice(0, 20).map(hc).join(''); $('mcar').scrollLeft = 0; if ($('mcar').offsetHeight) $('mp').style.setProperty('--ch', $('mcar').offsetHeight + 'px'); $('tg').textContent = $('mp').classList.contains('lst') ? '지도로 보기' : `목록 보기 ${a.length}개`;
  if (MAP) { MAP.setArea(S.picks); MAP.setHomes(shown); }
}
let tipT; function tip(t) { const e = $('tip'); e.textContent = t; e.classList.add('on'); clearTimeout(tipT); tipT = setTimeout(() => e.classList.remove('on'), 2200); }
const quick = () => { $('areas').innerHTML = `<button data-i="all" aria-pressed="${onlyArea(ALLA)}">전체</button>` + AREAS.map((a, i) => `<button data-i="${i}" aria-pressed="${onlyArea(a[1])}">${a[0]}</button>`).join(''); $('quick').innerHTML = '<button class="ch ad" data-add="1">+ 매물 넣기</button>' + (DN ? `<button class="ch" data-dn="1" aria-pressed="true" aria-label="${DN.d}만 보기 풀기">${DN.d} ✕</button>` : '') + [['type', 'apt', '아파트'], ['type', 'villa', '빌라'], ['type', 'offi', '오피스텔'], ['soon', '24', '2년 안에 가능'], ['hh', '500', '500세대 이상'], ['walk', '10', '역 10분 안']].map(x => `<button class="ch" data-k="${x[0]}" data-v="${x[1]}" aria-pressed="${S.flt[x[0]] === x[1]}">${x[2]}</button>`).join(''); };
// 지역 단추: 누른 지역만 보고 지도를 그리로 옮긴다
const onlyArea = L => L.length === S.picks.length && hasArea(L), ALLA = AREAS.flatMap(a => a[1]);
$('areas').onclick = e => { const b = e.target.closest('button'); if (!b) return; const L = b.dataset.i === 'all' ? ALLA : AREAS[b.dataset.i][1], old = clone([S.picks, S.view]), own = S.picks.some(p => !ALLA.some(q => samePick(p, q))); DN = null; S.picks = clone(L); S.view = L[0].slice(0, 2); const go = () => { save(); list(); if (MAP) MAP.fit(); }; go(); if (own) toast('골라 둔 동네를 바꿨어요', () => { [S.picks, S.view] = old; go(); }); };
$('quick').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.add) return addOpen(); if (b.dataset.dn) { DN = null; list(); return MAP.fit(); } const { k, v } = b.dataset; if (S.flt[k] === v) delete S.flt[k]; else S.flt[k] = v; offi(); save(); homesView(); };
const openById = id => { const h = shown.find(x => x.id === id) || homeById(id); if (h) detail(enrich(h)); };
document.querySelector('main').addEventListener('click', e => { const f = e.target.closest('.hrt'), b = e.target.closest('.open'); if (f) like(f.dataset.f); else if (b) openById(b.dataset.id); });
function like(id) { const on = !S.fav.includes(id); S.fav = on ? [id, ...S.fav] : S.fav.filter(x => x !== id); save(); document.querySelectorAll('.hrt').forEach(b => { if (b.dataset.f === id) b.setAttribute('aria-pressed', on); }); if (location.hash === '#saved') saved(); }
// 휴대폰: 아래 카드와 지도 가격표를 서로 맞춘다
let hold = 0, sc; const pickHome = h => { if (phone.matches && !$('mp').classList.contains('lst')) { const c = [...$('mcar').children].find(x => x.dataset.c === h.id); hold = Date.now() + 700; if (c) c.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' }); else detail(h); } else { const c = [...$('list').querySelectorAll('.open')].find(x => x.dataset.id === h.id); if (last === h.id || !c) detail(h); else c.scrollIntoView({ behavior: 'smooth', block: 'center' }); } last = h.id; };
let last = null; $('mcar').addEventListener('scroll', () => { clearTimeout(sc); sc = setTimeout(() => { if (Date.now() < hold || !MAP) return; const box = $('mcar'), m = box.scrollLeft + box.clientWidth / 2, c = [...box.children].sort((x, y) => Math.abs(x.offsetLeft + x.offsetWidth / 2 - m) - Math.abs(y.offsetLeft + y.offsetWidth / 2 - m))[0], h = c && shown.find(x => x.id === c.dataset.c); if (h) { last = h.id; MAP.focus(h, true); } }, 140); }, { passive: true });
$('list').addEventListener('pointerover', e => { const b = e.target.closest('.open'); if (b && MAP && e.pointerType === 'mouse' && MAP.sel !== b.dataset.id) { MAP.sel = b.dataset.id; MAP.draw(); } });
$('tg').onclick = () => { $('mp').classList.toggle('lst'); cards(); };
$('zIn').onclick = () => MAP.zoom(1.6); $('zOut').onclick = () => MAP.zoom(.625); $('zFit').onclick = () => { if (DN) { DN = null; list(); } MAP.fit(); };
const openFlt = () => { region(); filters(); list(); $('flt').showModal(); $('flt').querySelector('.db').scrollTop = 0; };
$('hSearch').onclick = $('mSearch').onclick = openFlt; $('fX').onclick = () => $('flt').close(); $('fGo').onclick = () => { $('flt').close(); location.hash = 'map'; $('mp').classList.remove('lst'); };
$('flt').addEventListener('close', () => { if (location.hash === '#map') MAP && MAP.fit(); else recs(); }); $('flt').onclick = e => { if (e.target === $('flt')) $('flt').close(); };
$('cats').onclick = e => { const b = e.target.closest('button'); if (b) { S.flt.type = b.dataset.t; offi(); save(); location.hash = 'map'; } };
function recs() { list(); const a = shown.filter(h => h.t != null).slice().sort((x, y) => x.t - y.t || y.p - x.p).slice(0, 6); $('recT').textContent = a.length ? `빨리 갈 수 있는 ${KIND[S.deal]}` : '조건에 맞는 단지가 없어요'; $('recs').innerHTML = a.map(hc).join(''); }
function saved() {
  setRate(); const my = mine().map(h => enrich(h)); $('myS').textContent = my.length ? '넣은 가격 그대로 계산했어요.' : '마음에 둔 매물 가격을 넣으면 언제 갈 수 있는지, 실거래보다 비싼지 알려 드려요.'; $('myL').innerHTML = my.map(h => li(h)).join('');
  const a = S.fav.map(id => homeById(id)).filter(h => h && !h.mine && kindOf(h)).map(h => enrich(h)), mx = Math.max(60, ...a.flatMap(h => h.c.map(c => c ? c.min : 0)));
  $('svS').textContent = a.length ? `${KIND[S.deal]} 실거래 중간값 기준으로 비교해 볼 수 있어요.` : ''; 
  $('svL').innerHTML = a.map(h => li(h, `<div class="cmp">${h.c.map((c, i) => `<div class="cm"><span style="height:auto;background:none">${i ? '상대' : '나'} 출근</span><span><i style="width:${c ? c.min / mx * 100 : 0}%;background:var(--${i ? 'b' : 'a'})"></i></span><b>${c ? c.min + '분' : '길 없음'}</b></div>`).join('')}</div>`)).join('') || '<div class="emp" style="grid-column:1/-1"><h3>아직 찜한 단지가 없어요</h3><p class="sub">하트를 누르면 여기에 모여서 도착 시점과 출근 시간을 나란히 볼 수 있어요.</p><a class="btn" href="#map" style="display:grid;place-items:center;text-decoration:none">지도에서 찾기</a></div>';
}
// 단지를 못 정했을 때: 고른 조건 전체의 실거래로 목표금액을 잡는다
let PG = null;
function pool(a, k) {
  const v = a.flatMap(h => h.e.v).sort((x, y) => x - y), box = $('pool'); PG = null; if (a.length < 2) { box.hidden = true; return; } box.hidden = false;
  const u = k === 'month' ? 5 : 100, md = q => { const z = a.map(q).sort((x, y) => x - y); return z[Math.floor(z.length / 2)]; }, ar = md(h => h.area), lo = quant(v, .25, u), mid = quant(v, .5, u), hi = quant(v, .75, u), p0 = S.picks[0], dep = md(h => h.month), cnt = {}; a.forEach(h => cnt[h.type] = (cnt[h.type] || 0) + 1);
  PG = { id: null, name: `${DN ? DN.d : AREAS.some(a => hasArea(a[1])) ? areaText() : (p0[2] || p0[1]) + (S.picks.length > 1 ? ` 외 ${S.picks.length - 1}곳` : '')}의 단지 ${cx(a)}곳`, where: p0[1], kind: k, basis: 'mid', base: k === 'month' ? dep : mid, adj: 0, price: k === 'month' ? dep : mid, monthly: k === 'month' ? mid : 0, area: ar, type: Object.keys(cnt).sort((x, y) => cnt[y] - cnt[x])[0], reg: a.some(h => h.reg) ? 1 : 0, n: v.length, months: 12, lo, mid, hi };
  $('poolV').textContent = k === 'month' ? `보증금 ${won(dep)} / 월 ${mid}만` : won(mid); $('poolT').textContent = `실거래 ${v.length}건의 중간값이에요. 절반은 ${k === 'month' ? `월 ${lo}만~${hi}만` : `${won(lo)}~${won(hi)}`}에 거래됐어요.`;
}
$('poolGo').onclick = () => { if (PG) { S.goal = PG; save(); location.hash = 'home'; } };
function homesView() {
  document.querySelectorAll('#deal button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.deal)); $('sort').value = S.sort;
  if (!MAP) MAP = new AptMap($('map'), { home: pickHome, near: h => { DN = { g: h.g, d: h.d }; list(); $('quick').scrollLeft = 0; }, dong: (s, g, d) => { if (S.picks.some(p => p[0] === s && p[1] === g && p[2] === null)) { const h = shown.find(x => x.g === g && x.d === d); if (!h) return tip(`${d}에는 보여 드릴 집이 없어요`); DN = { g, d }; list(); $('quick').scrollLeft = 0; return tip(`${d}만 보고 있어요`); } DN = null; toggle(s, g, d); tip(`${d}${/동$/.test(d) ? '을' : '를'} ${S.picks.some(p => p[1] === g && p[2] === d) ? '넣었어요' : '뺐어요'}`); } });
  MAP.ins = phone.matches ? [320, 235] : [88, 26]; list();
}

/* 역까지 거리: 집을 가운데 두고 걸어서 5·10·15·20분 원 위에 실제 방향대로 역을 찍는다 */
function ring(h) {
  const C = 170, per = 7.1, near = h.st.filter(s => s.walk <= 20).slice(0, 4), show = near.length ? near : h.st.slice(0, 1); let o = '';
  for (const m of [20, 15, 10, 5]) o += `<circle cx="${C}" cy="${C}" r="${m * per}" fill="color-mix(in srgb,var(--blue) ${{ 5: 34, 10: 20, 15: 11, 20: 5 }[m]}%,var(--bg))"/>`;
  for (const m of [5, 10, 15, 20]) o += `<text class="rt" x="${C}" y="${C + m * per - 6}" text-anchor="middle">${m}분</text>`;
  const ys = []; show.forEach(s => {
    const S0 = STATION[s.n], dx = (S0[2] - h.lon) * Math.cos(h.lat * Math.PI / 180), dy = S0[1] - h.lat, L = Math.hypot(dx, dy) || 1, r = Math.min(s.d * 1.3 / .067, 20.6) * per, x = C + dx / L * r, y = C - dy / L * r;
    o += `<path d="M${C} ${C}L${x} ${y}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="3 5"/>`; S0[3].slice(0, 3).forEach((l, i) => { o += `<circle cx="${x}" cy="${y}" r="${11 - i * 3.6}" fill="${i === Math.min(2, S0[3].length - 1) ? '#fff' : 'none'}" stroke="${LINES[l][1]}" stroke-width="4"/>`; });
    let ty = y + (dy >= 0 ? -18 : 28); while (ys.some(v => Math.abs(v - ty) < 16)) ty += 16; ys.push(ty); o += `<text class="nm" x="${Math.max(52, Math.min(288, x))}" y="${Math.max(14, Math.min(334, ty))}" text-anchor="middle">${S0[0]} ${s.walk}분</text>`;
  });
  return `<svg id="ring" viewBox="0 0 340 340" role="img" aria-label="집에서 역까지 걸어서 걸리는 시간">${o}<path d="M${C - 15} ${C - 1}L${C} ${C - 15}L${C + 15} ${C - 1}V${C + 14}H${C - 15}Z" fill="var(--blue)" stroke="#fff" stroke-width="2"/></svg>`;
}
function dealChart(h, k, e, ask) {
  const W = 340, H = 196, L = 62, B = 26, vv = e.all.map(d => d.v).concat(ask == null ? [] : [ask]), mn = Math.min(...vv), mx = Math.max(...vv), pad = (mx - mn) * .15 || mx * .05, y = v => 12 + (H - B - 24) * (1 - (v - mn + pad) / (mx - mn + 2 * pad)), x = a => L + (W - L - 12) * (1 - a / 12);
  const lab = v => k === 'month' ? v + '만' : (v / 10000).toFixed(2).replace(/0$/, '') + '억';
  return `<svg viewBox="0 0 ${W} ${H}" id="dots" role="img" aria-label="최근 12개월 실거래가 점 그래프"><rect x="${L}" y="${y(e.hi)}" width="${W - L - 12}" height="${Math.max(3, y(e.lo) - y(e.hi))}" fill="var(--blue)" opacity=".16"/><path d="M${L} ${y(e.mid)}H${W - 12}" stroke="var(--blue)" stroke-width="2"/>${[mx, mn].map(v => `<text x="${L - 8}" y="${y(v) + 5}" text-anchor="end">${lab(v)}</text>`).join('')}<path d="M${L} ${H - B}H${W - 12}" stroke="var(--rule)"/>${[[12, '1년 전', 'start'], [6, '6개월 전', 'middle'], [0, '지금', 'end']].map(q => `<text x="${x(q[0])}" y="${H - 7}" text-anchor="${q[2]}">${q[1]}</text>`).join('')}${e.all.map(d => `<circle cx="${x(d.ago)}" cy="${y(d.v)}" r="5.5" fill="${d.use ? 'var(--blue)' : 'var(--bg)'}" stroke="var(--blue)" stroke-width="2"><title>${Math.floor(d.ago) || 1}개월 전, ${d.floor}층, ${k === 'month' ? '월 ' : ''}${won(d.v)}</title></circle>`).join('')}${ask == null ? '' : `<path d="M${L} ${y(ask)}H${W - 12}" stroke="var(--b)" stroke-width="3"/><text x="${W - 14}" y="${y(ask) + (y(ask) < 30 ? 18 : -8)}" text-anchor="end" style="fill:var(--cy);font-weight:700">내 매물</text>`}</svg>`;
}
function detail(h) {
  if (!h) return; const k = h.k || kindOf(h) || S.deal, e = h.e || estimate(h, k); let basis = 'mid', adj = 0;
  const way = [0, 1].slice(0, S.F.couple ? 2 : 1).map(i => { const c = commute(h, i); if (!c) return `<p>${i ? '상대' : '나'}: ${S.work[i]}역까지 지하철 길이 없어요</p>`; const seg = [`<i style="flex:${acc(c.s).m};background:var(--rule)"></i>`], tx = [`${STATION[c.s.n][0]}역까지 ${accT(c.s)}`]; c.legs.forEach((l, j) => { if (j) seg.push(`<i style="flex:7;background:repeating-linear-gradient(90deg,var(--sub) 0 3px,transparent 3px 7px)"></i>`); seg.push(`<i style="flex:${Math.max(1, l.min)};background:${LINES[l.line][1]}"></i>`); tx.push(`${LINES[l.line][0]} ${Math.round(l.min)}분${j < c.legs.length - 1 ? `, ${STATION[l.to][0]}에서 환승` : ''}`); }); return `<div><h3>${i ? '상대' : '나'}: ${S.work[i]}역까지 약 ${c.min}분</h3><div class="strip">${seg.join('')}</div><p class="sub">${tx.join(' → ')}</p></div>`; }).join('');
  const sp = h.real || h.mine ? [['종류', '아파트'], ['전용면적', `${h.area}㎡ (${Math.round(h.area / 3.3058)}평)`], ...(h.year ? [['사용승인', h.year + '년']] : []), ...(h.hh ? [[h.joint ? '함께 관리하는 세대수' : '세대수', h.hh.toLocaleString() + '세대']] : []), ...(h.blocks ? [['동수', h.blocks + '개 동']] : []), ...(h.hall ? [['복도', h.hall]] : []), ...(h.floor ? [['매물 층', h.floor + '층']] : []), ...(h.real ? [['거래된 가장 높은 층', h.top + '층']] : []), ...(h.memo && !/^https?:/.test(h.memo) ? [['메모', esc(h.memo)]] : [])] : [['종류', TYPE[h.type]], ['전용면적', `${h.area}㎡ (${Math.round(h.area / 3.3058)}평)`], ['사용승인', `${h.year}년 ${h.month1}월`], ['세대수', h.hh.toLocaleString() + '세대'], ['동수', h.blocks + '개 동'], ['최고층', h.top + '층'], ['주차', `세대당 ${h.park}대`], ['엘리베이터', h.lift ? '있음' : '없음'], ['난방', h.heat], ['복도', h.hall]], x = h.mine ? vs(h) : null, nav = 'https://map.naver.com/p/search/' + encodeURIComponent(`${h.g} ${(h.base || h).name}`);
  const X = '<svg class="i" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>';
  $('dlg').innerHTML = `<div class="dc num"><div class="db" style="padding:0"><div class="dt"><div class="lf"><div class="ph">${artOf(h)}<button class="rb" id="dClose" autofocus aria-label="닫기">${X}</button>${heart(h)}</div>
<div class="dx"><div><span class="ty">${h.mine ? '내가 넣은 ' : ''}${TYPE[h.type]} ${KIND[k]}</span><h2 id="dName" style="font-size:22px">${esc(h.name)}</h2><p class="sub">${SIDO[h.s]} ${h.g} ${h.d}</p></div><div class="sp3"><div><b>${h.area}㎡</b>전용 ${Math.round(h.area / 3.3058)}평</div><div><b>${h.year ? h.year + '년' : '모름'}</b>사용승인</div><div><b>${h.st[0] ? acc(h.st[0]).m + '분' : '없음'}</b>${h.st[0] ? STATION[h.st[0].n][0] + '역 ' + (acc(h.st[0]).bus ? '버스로' : '걸어서') : '가까운 역'}</div></div>
<div><h3 style="margin-bottom:10px">${h.mine ? '매물 가격' : '목표금액'}</h3><div class="seg" id="dBasis" ${h.mine ? 'hidden' : ''}>${Object.keys(BASIS).map(b => `<button data-b="${b}">${BASIS[b]}<small>${k === 'month' ? `월 ${e[b]}만` : won(e[b])}</small></button>`).join('')}</div><div class="step" style="margin:10px 0"><button id="dDown" aria-label="500만 원 내리기">−</button><b id="dPrice"></b><button id="dUp" aria-label="500만 원 올리기">+</button></div><p id="dAdj" class="note"></p></div>${h.mine ? '<div style="display:flex;gap:8px"><button class="btn lt sm" id="dEdit">고치기</button><button class="btn lt sm" id="dDel">지우기</button></div>' : h.real ? '<button class="btn lt" id="dAdd">이 단지에서 본 매물 넣기</button>' : ''}</div></div>
<div class="rg dx"><div class="seg" id="dTab"><button data-n="0">실거래가</button><button data-n="1">단지 정보</button><button data-n="2">역·출근</button></div>
<div class="tb">${h.mine ? x ? `<h3>${x.d ? `같은 단지 실거래보다 ${k === 'month' ? '월 ' : ''}${won(Math.abs(x.d))} 원 ${x.d > 0 ? '비싸요' : '싸요'}` : '같은 단지 실거래와 차이가 없어요'}</h3><p class="sub">${esc(h.base.name)} 전용 ${h.base.area}㎡ 최근 실거래 ${x.e.n}건의 중간값은 ${k === 'month' ? '월 ' : ''}${won(x.e.mid)} 원이에요.${k === 'month' ? ` 보증금 ${won(h.base.month)} 원으로 환산해 비교했어요.` : ''}</p>${dealChart(h.base, k, x.e, x.v)}<p class="note">청록색 선이 넣은 매물이고, 점은 2026년 실거래예요. 층, 향, 수리 상태에 따른 차이는 반영하지 않았어요.</p>` : '<h3>비교할 실거래가 없어요</h3><p class="sub">단지 목록에서 이름을 고르면 같은 단지의 실거래와 비교해요.</p>' : `<h3>최근 1년 실거래${k === 'month' ? ` (보증금 ${won(h.month)} 환산 월세)` : ''}</h3>${dealChart(h, k, e)}<p class="note">꽉 찬 점 ${e.n}건으로 계산했어요. 파란 띠는 가운데 절반이 거래된 범위예요. ${h.real ? '국토교통부에 신고된 2026년 계약이고, 취소된 계약과 직거래, 갱신한 전월세는 뺐어요. 거래가 많은 단지는 최근 것만 넣었어요.' : '실제 거래가 아닌 예시예요.'}</p>`}${h.real || h.base ? `<p style="font-size:15px;margin-top:10px"><a href="${nav}" target="_blank" rel="noopener" style="color:var(--blue);font-weight:600">네이버 지도에서 단지와 매물 보기</a></p>` : ''}${/^https:\/\//.test(h.memo || '') ? `<p style="font-size:15px;margin-top:6px"><a href="${esc(h.memo)}" target="_blank" rel="noopener" style="color:var(--blue);font-weight:600">넣어 둔 매물 페이지 열기</a></p>` : ''}</div>
<div class="tb spec">${sp.map(x => `<div><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}${h.real ? `<p class="note" style="padding-top:12px">${h.joint ? '이웃 단지와 한 단지로 등록되어 있어서 합친 세대수예요. ' : ''}${h.hh ? '세대수는 공동주택관리정보시스템(K-apt) 자료예요. ' : '세대수가 확인되지 않은 단지예요. '}주차와 난방 정보는 아직 없어요.</p>` : ''}</div>
<div class="tb" style="display:grid;gap:18px"><div><h3>역까지 걸어서</h3>${ring(h)}</div>${way}<p class="note">직선거리의 1.3배를 걷는 것으로 어림했고, 15분이 넘으면 시내버스를 탄다고 봤어요. 광역버스는 넣지 않았어요. 지하철은 배차와 급행을 뺀 어림값이고, 회사 쪽 걷는 시간은 빠져 있어요.${h.pos === 2 ? ' 이 단지는 지도 위치가 대략이라 역까지 걸리는 시간이 실제와 다를 수 있어요.' : h.pos ? ' 단지 위치는 도로명 주소로 맞춘 자리라 실제와 100m쯤 다를 수 있어요.' : ''}</p></div></div></div></div>
<div class="df"><div><b id="dBar" style="font-size:20px;color:var(--blue);display:block;line-height:1.25"></b><span id="dWhen" style="font-size:15px"></span></div><button class="btn" id="dGoal">목표로 정하기</button></div></div>`;
  const tab = n => { $('dTab').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === n)); $('dlg').querySelectorAll('.tb').forEach((x, i) => x.hidden = i !== n); }; tab(0); $('dTab').onclick = x => { const b = x.target.closest('button'); if (b) tab(+b.dataset.n); };
  let g; const up = () => { g = goalOf(h, k, basis, adj); const r = simulate(S.F, g), C = r.cost || upfront(g, S.F, g.price); $('dBasis').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.b === basis)); $('dPrice').textContent = $('dBar').textContent = won(g.price) + (g.monthly ? ` / 월 ${g.monthly}만` : ''); $('dAdj').textContent = `${adj ? `${h.mine ? '넣은 가격에서' : '실거래 기준에서'} ${won(Math.abs(adj))} 원 ${adj > 0 ? '올렸어요' : '내렸어요'}. ` : ''}이 밖에 드는 돈: ${[['취득세', C.tax], ['복비', C.fee], ['이사비', C.move]].filter(x => x[1]).map(x => x[0] + ' ' + won(x[1])).join(', ')}`; $('dWhen').textContent = r.t == null ? '지금 속도로는 30년 안에 어려워요' : r.t === 0 ? '지금 가진 돈으로 갈 수 있어요' : `${when(r.t)}에 갈 수 있어요`; }; up();
  $('dBasis').onclick = x => { const b = x.target.closest('button'); if (b) { basis = b.dataset.b; up(); } }; $('dDown').onclick = () => { adj -= 500; if (g.base + adj < 100) adj = 100 - g.base; up(); }; $('dUp').onclick = () => { adj += 500; up(); };
  $('dClose').onclick = () => $('dlg').close(); $('dGoal').onclick = () => { S.goal = g; save(); $('dlg').close(); if (location.hash === '#home' || !location.hash) go(); else location.hash = 'home'; }; if (h.mine) { const p = PL.find(q => q.id === h.doc); $('dEdit').onclick = () => { $('dlg').close(); addOpen(p.h, p); }; $('dDel').onclick = () => { $('dlg').close(); delMine(p); }; } if (h.real) $('dAdd').onclick = () => { $('dlg').close(); addOpen({ code: h.code, name: h.name, area: h.area, kind: k, s: 1, g: h.g, d: h.d }); }; if (!$('dlg').open) $('dlg').showModal(); $('dlg').querySelectorAll('.db,.lf,.rg').forEach(x => x.scrollTop = 0);
}
$('dlg').addEventListener('click', e => { if (e.target === $('dlg')) $('dlg').close(); const f = e.target.closest('.hrt'); if (f) like(f.dataset.f); });

/* ── 보고 있는 매물 넣기 ── */
let AK = 'buy', AP = null; const nameOf = n => { const q = n.replace(/\s/g, ''), a = realHomes().filter(h => h.name.replace(/\s/g, '') === q); return a.length ? a : null; };
function addForm() {
  $('amK').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === AK)); const pv = +$('amP').value.replace(/\D/g, ''); $('amPl').textContent = (AK === 'buy' ? '매매가' : '보증금') + (pv >= 10000 ? ` ${won(pv)}` : ' (만원)'); $('amMw').hidden = AK !== 'month';
  const r = nameOf($('amN').value); $('amW').hidden = $('amYw').hidden = !!r; $('amAl').innerHTML = r ? r.map(h => `<option value="${h.area}">`).join('') : '';
}
function gus(g, d) { $('amG').innerHTML = REGION.map((R0, s) => R0.map(x => `<option value="${s}|${x[0]}" ${x[0] === g ? 'selected' : ''}>${s ? '' : '서울 '}${x[0]}</option>`).join('')).join(''); dongs(d); }
function dongs(d) { const [s, g] = $('amG').value.split('|'); $('amD').innerHTML = gu(+s, g)[3].map(x => `<option ${x[0] === d ? 'selected' : ''}>${x[0]}</option>`).join(''); }
function addOpen(x = {}, p = null) {
  AP = p; AK = x.kind || S.deal; if (!$('amL').children.length) $('amL').innerHTML = [...new Set(realHomes().map(h => h.name))].map(n => `<option value="${esc(n)}">`).join('');
  $('amT').textContent = p ? '매물 고치기' : '보고 있는 매물 넣기'; $('amN').value = x.name || ''; gus(x.g || S.view[1], x.d); $('amP').value = x.v || ''; $('amM').value = x.m || ''; $('amA').value = x.area || ''; $('amF').value = x.floor || ''; $('amY').value = x.year || ''; $('amU').value = x.memo || ''; $('amE').hidden = true; addForm(); $('adm').showModal(); if (matchMedia('(pointer:fine)').matches) $(x.name ? 'amP' : 'amN').focus();
}
$('amK').onclick = e => { const b = e.target.closest('button'); if (b) { AK = b.dataset.k; addForm(); } }; $('amN').oninput = $('amP').oninput = addForm; $('amG').onchange = () => dongs(); $('svAdd').onclick = () => addOpen();
$('amX').onclick = () => $('adm').close(); $('adm').onclick = e => { if (e.target === $('adm')) $('adm').close(); };
$('adm').querySelector('form').onsubmit = e => {
  const num = i => +$(i).value.replace(/[^\d.]/g, '') || 0, n = $('amN').value.trim(), r = nameOf(n), v = Math.round(num('amP')), m = Math.round(num('amM')), area = num('amA');
  const bad = !n ? ['단지 이름을 적어 주세요.', 'amN'] : v < 100 && !(AK === 'month' && v > 0) ? ['가격은 만원 단위로 적어 주세요. 8억 5천만 원이면 85000이에요.', 'amP'] : v > 1000000 ? ['가격이 너무 커요. 만원 단위인지 확인해 주세요.', 'amP'] : AK === 'month' && !m ? ['월세를 적어 주세요.', 'amM'] : area < 10 || area > 400 ? ['전용면적을 ㎡로 적어 주세요. 25평 아파트는 보통 59, 34평은 84예요.', 'amA'] : null;
  if (bad) { e.preventDefault(); $('amE').textContent = bad[0]; $('amE').hidden = false; $(bad[1]).focus(); return; }
  const [s, g] = r ? [1, r[0].g] : [+$('amG').value.split('|')[0], $('amG').value.split('|')[1]], h = { name: r ? r[0].name : n, code: r ? r[0].code : null, s, g, d: r ? r[0].d : $('amD').value, kind: AK, v, m: AK === 'month' ? m : 0, area, floor: num('amF'), year: r ? r[0].year : num('amY'), memo: $('amU').value.trim() };
  const p = { id: AP ? AP.id : 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at: AP ? AP.at : Date.now(), h, dirty: true }; PL = [p, ...PL.filter(q => q.id !== p.id)]; S.deal = AK;
  if (!S.picks.some(q => q[0] === s && q[1] === g && (q[2] === null || q[2] === h.d))) { S.picks.push([s, g, h.d]); if (S.picks.length > MAXP) S.picks.shift(); } if (S.goal && S.goal.id === 'M|' + p.id) { S.goal = goalOf(mineHome(p), AK); }
  save(); cache(); push(p.id); mineKey = ''; setTimeout(() => { mineSeen(); const o = mineHome(p); setRate(); detail(enrich(o)); });
};
function delMine(p) { PL = PL.filter(q => q !== p); gone.push(p.id); cache(); push(p.id); mineSeen(); toast(`‘${p.h.name}’ 매물을 지웠어요.`, () => { gone = gone.filter(q => q !== p.id); p.dirty = true; PL.push(p); cache(); push(p.id); mineSeen(); }); }
let mineKey = ''; function mineSeen() { const k = JSON.stringify(PL.filter(p => p.h).map(p => [p.id, p.h])); if (k === mineKey) return; mineKey = k; const v = location.hash.slice(1); if (v === 'map') homesView(); else if (v === 'saved') saved(); else if (!v || v === 'home') recs(); }

/* ── 도구·꿀팁 ── */
const TB = { buy: [['5천만 원 미만', .6, 25], ['5천만~2억 원 미만', .5, 80], ['2억~9억 원 미만', .4], ['9억~12억 원 미만', .5], ['12억~15억 원 미만', .6], ['15억 원 이상', .7]], rent: [['5천만 원 미만', .5, 20], ['5천만~1억 원 미만', .4, 30], ['1억~6억 원 미만', .3], ['6억~12억 원 미만', .4], ['12억~15억 원 미만', .5], ['15억 원 이상', .6]] }, CUT = { buy: [5000, 20000, 90000, 120000, 150000], rent: [5000, 10000, 60000, 120000, 150000] };
function fee() {
  const o = S.fee, b = brokerage(o.k, o.p, o.k === 'month' ? o.m : 0, o.o), k = o.k === 'buy' ? 'buy' : 'rent', on = CUT[k].filter(c => b.base >= c).length;
  document.querySelectorAll('#feeKind button').forEach(x => x.setAttribute('aria-pressed', x.dataset.k === o.k)); $('feeL').textContent = o.k === 'buy' ? '매매가' : '보증금'; $('feeMw').hidden = o.k !== 'month'; for (const [i, v] of [['feePrice', o.p], ['feeMonth', o.m]]) if (document.activeElement !== $(i)) $(i).value = v.toLocaleString('ko-KR'); $('feeOffi').checked = o.o;
  const f = v => v.toLocaleString('ko-KR', { maximumFractionDigits: 1 }) + '만 원';
  $('feeOut').innerHTML = `<p class="sub">최대로 낼 수 있는 복비</p><p class="val num">${f(b.fee)}</p><p class="num">${o.k === 'month' ? `보증금에 월세를 환산해 더한 ${won(b.base)} 기준. ` : ''}상한요율 ${b.rate}%${b.fee === b.cap ? `, 한도액 ${b.cap}만 원 적용` : ''}. 부가세가 붙으면 ${f(b.fee + b.vat)}까지예요.</p>` + (o.o ? '<p class="note" style="margin-top:12px">부엌·화장실·목욕시설을 갖춘 전용 85㎡ 이하 기준이에요. 조건에 안 맞으면 최대 0.9%예요.</p>' : `<table class="num"><tr><th>${k === 'buy' ? '매매' : '전세·월세'} 거래금액</th><th>상한요율</th><th>한도액</th></tr>${TB[k].map((r, i) => `<tr class="${i === on ? 'on' : ''}"><td>${r[0]}</td><td>${r[1]}%</td><td>${r[2] ? r[2] + '만' : '없음'}</td></tr>`).join('')}</table>`);
}
const pn = e => Math.min(5e6, +e.target.value.replace(/\D/g, '') || 0);
$('feeKind').onclick = e => { const b = e.target.closest('button'); if (b) { S.fee.k = b.dataset.k; S.fee.p = b.dataset.k === 'buy' ? 60000 : b.dataset.k === 'jeonse' ? 30000 : 3000; save(); fee(); } }; $('feePrice').oninput = e => { S.fee.p = pn(e); save(); fee(); }; $('feeMonth').oninput = e => { S.fee.m = pn(e); save(); fee(); }; $('feeOffi').onchange = e => { S.fee.o = e.target.checked; save(); fee(); };
function moveIn() {
  const m = S.mv, sl = (id, l, o, v) => `<label class="fld" for="${id}">${l}<select id="${id}" style="color:var(--ink)">${o.map(x => `<option value="${x[0]}" ${String(x[0]) === String(v) ? 'selected' : ''}>${x[1]}</option>`).join('')}</select></label>`, ck = (id, l, v) => `<label class="ck"><input type="checkbox" id="${id}" ${v ? 'checked' : ''}>${l}</label>`;
  $('moveIn').innerHTML = `<div class="g2">${sl('m-ton', '짐 크기', [['1', '원룸 (1톤)'], ['2.5', '투룸 (2.5톤)'], ['5', '쓰리룸 (5톤)']], m.ton)}${sl('m-pack', '이사 방식', [['half', '반포장'], ['full', '포장']], m.pack)}${fld('m-from', '지금 집 층', m.from, '층')}${fld('m-to', '새집 층', m.to, '층')}</div><div>${ck('m-fromL', '지금 집에서 사다리차 써요', m.fromL)}${ck('m-toL', '새집에서 사다리차 써요', m.toL)}${ck('m-peak', '손 없는 날·주말·성수기예요', m.peak)}</div><div class="g2">${fld('m-ac', '옮길 에어컨', m.ac, '대')}</div>`;
}
let mid = 0;
function moveOut() { const r = movingCost(S.mv), k = S.mv.peak; mid = Math.round((r.lo + r.hi) / 20) * 10; $('moveOut').innerHTML = `<p class="sub">예상 이사비</p><p class="val num">${r.lo}만~${r.hi}만 원</p><div class="rows num" style="margin-top:14px"><div><i style="background:var(--a)"></i><span>기본 운임${k ? ' (성수기 20~30% 더함)' : ''}</span><b>${k ? Math.round(r.base[0] * 1.2) + '~' + Math.round(r.base[1] * 1.3) : r.base.join('~')}만</b></div>${r.lad ? `<div><i style="background:var(--b)"></i><span>사다리차</span><b>${r.lad}만</b></div>` : ''}${S.mv.ac ? `<div><i style="background:#f2b134"></i><span>에어컨 떼고 달기</span><b>${r.ac.join('~')}만</b></div>` : ''}</div><button class="btn" id="mvUse" style="margin-top:16px">계획에 ${mid}만 원으로 넣기</button><p class="note" id="mvMsg" role="status" style="margin-top:8px">업체마다 차이가 커요. 세 곳 이상 방문 견적을 받아 보세요.</p>`; $('mvUse').onclick = () => { S.F.move = mid; save(); $('mvMsg').textContent = `우리 계획의 이사비를 ${mid}만 원으로 바꿨어요.`; }; }
$('moveIn').addEventListener('input', e => { const k = e.target.id.slice(2); S.mv[k] = e.target.type === 'checkbox' ? e.target.checked : ['ton', 'pack'].includes(k) ? e.target.value : Math.min(k === 'ac' ? 9 : 70, pn(e)); save(); moveOut(); });

const PRE = [
  ['등기사항증명서를 오늘 날짜로 다시 떼기', '갑구에서 소유자와 압류·가압류·신탁을, 을구에서 근저당·전세권·임차권등기를 봐요. 인터넷등기소에서 바로 뗄 수 있어요.'],
  ['돈 받을 계좌가 소유자 본인 이름인지', '대리인이 나오면 위임장과 인감증명서를 보고, 소유자와 직접 통화해 확인해요.'],
  ['건축물대장에서 위반건축물과 용도 보기', '근린생활시설을 집처럼 꾸민 곳이나 위반건축물은 대출과 보증보험이 막힐 수 있어요.'],
  ['전세라면 먼저 갚아야 할 돈 더해 보기', '근저당과 나보다 앞선 보증금, 내 보증금을 더해 집값에 너무 가깝지 않은지 봐요. 다가구는 다른 세입자 보증금까지 물어봐요.'],
  ['전세보증보험에 들 수 있는 집인지', '주택도시보증공사(HUG), 한국주택금융공사(HF), SGI서울보증에 집 주소로 먼저 물어봐요.'],
  ['집주인이 밀린 세금이 없는지', '계약할 때 집주인은 납세증명서와 확정일자 정보를 보여 줘야 해요. 가계약 전에 미리 부탁해 두세요.'],
  ['은행에서 이 집 주소로 대출 상담 받기', '상담은 승인이 아니에요. 어떤 이유로 막힐 수 있는지까지 물어봐요.'],
  ['매매라면 토지거래허가 대상인지', '서울 전체와 경기 일부 아파트는 허가를 받아야 계약 효력이 생겨요. 돈을 보내기 전에 구청에 확인해요.'],
  ['해 진 뒤에 한 번 더 가 보기', '물 세기와 배수, 곰팡이, 윗집 소리, 저녁 주차 자리는 낮에 잘 안 보여요.'],
  ['돌려받는 조건을 문자로 합의하기', '내가 보낸 문자만으로는 부족해요. 소유자나 위임받은 사람이 동의한다고 답한 문자까지 받아 두세요.']];
const SMS = '[주소·동호수] 건입니다. 보증금(매매대금) ○억 ○천만 원, 잔금일 ○월 ○일 조건으로 가계약금 ○○만 원을 소유자 ○○○ 님 계좌로 보냅니다. 정식 계약은 ○월 ○일까지 맺습니다. 그 전에 ① 집이나 소유자 쪽 사유로 대출 또는 보증보험이 거절되거나 ② 등기·건축물대장에 알려 주지 않은 문제가 확인되면 가계약금 전액을 바로 돌려주시는 조건입니다. 동의하시면 "동의합니다"라고 답장 부탁드립니다.';
const TERM = {
  rent: [['잔금 다음 날까지 등기 그대로', '전입신고 효력이 다음 날 0시에 생기는 빈틈을 막아요.', '임대인은 계약일부터 잔금일 다음 날까지 등기사항증명서상 권리관계를 현재 상태로 유지하며, 근저당권 등 새로운 권리를 설정하지 않는다. 이를 어기면 임차인은 계약을 해제할 수 있고, 임대인은 받은 금액 전부를 즉시 반환하고 계약금과 같은 금액을 배상한다.'], ['전세대출이 막혔을 때', '대출 이름을 정확히 적고, 누구 사정으로 막힌 경우인지 나눠요.', '임차인의 [대출 이름] 신청에 임대인은 협조한다. 임대인 또는 임차주택의 사유로 대출이 승인되지 않으면 이 계약은 무효로 하고, 임대인은 계약금 전액을 즉시 반환한다.'], ['보증보험이 거절됐을 때', '잔금 뒤에 거절되는 경우까지 정해 둬요.', '임대인은 전세보증금 반환보증 가입에 협조한다. 임대인 또는 임차주택의 사유로 가입이 거절되면 임차인은 계약을 해제할 수 있고, 임대인은 받은 금액 전부를 즉시 반환한다.'], ['남아 있는 근저당 지우기', '잔금으로 갚는 약속은 말소 접수까지 확인해요.', '임대인은 잔금일에 받은 잔금으로 [은행명] 근저당권(채권최고액 ○○○원)의 채무를 전액 갚고 말소등기를 접수하며, 접수증을 임차인에게 준다.'], ['고장과 수리', '입주 전에 고칠 것과 살면서 고장 날 것을 나눠요.', '임대인은 입주일 전까지 [고칠 곳]을 수리한다. 보일러·누수·전기 등 주요 설비의 고장은 임차인의 고의나 과실이 없으면 임대인이 수리한다.'], ['나갈 때 원상복구', '생활하면서 생긴 닳음은 빼 달라고 적어요.', '임차인은 통상적인 사용으로 생긴 마모와 변색에 대해 원상복구 의무를 지지 않는다. 입주 당시 상태는 사진으로 남겨 서로 보관한다.']],
  buy: [['주택담보대출이 막혔을 때', '매도인이 받아들이기 쉽게 기한과 금액을 같이 적어요.', '매수인이 ○월 ○일까지 [대출 이름] ○억 ○천만 원의 승인을 받지 못하면 매수인은 위약금 없이 계약을 해제할 수 있고, 매도인은 받은 금액 전부를 즉시 반환한다.'], ['토지거래허가가 필요할 때', '허가가 안 나왔을 때 돈을 어떻게 돌려받을지 정해요.', '이 계약은 토지거래허가를 조건으로 하며 양쪽은 허가 신청에 협력한다. 허가를 받지 못하면 계약은 무효로 하고, 매도인은 받은 금액 전부를 위약금 없이 반환한다.'], ['등기 깨끗하게 넘겨받기', '근저당·압류·세입자까지 한 번에 적어요.', '매도인은 잔금일까지 근저당권, 압류 등 소유권 행사를 제한하는 권리를 모두 말소하고, 점유자 없이 매수인에게 인도한다.'], ['누수 같은 큰 하자', '언제까지, 무엇을 고쳐 줄지 정해 둬요.', '매도인은 누수, 결로, 균열, 보일러 고장 등 알고 있는 하자를 계약 때 알린다. 잔금일 이전에 생긴 중대한 하자가 잔금일부터 6개월 안에 확인되면 매도인이 수리비를 부담한다.'], ['두고 가는 물건', '붙박이장·에어컨처럼 말로만 약속하기 쉬운 것들이에요.', '매도인은 [붙박이장, 시스템에어컨, 인덕션 등]을 현재 상태로 두고 가며, 이 물건 값은 매매대금에 들어 있다.'], ['관리비와 공과금 정산', '장기수선충당금과 선수관리비도 빼먹지 않아요.', '관리비, 공과금, 장기수선충당금은 잔금일을 기준으로 정산한다. 선수관리비는 매수인이 매도인에게 지급하고 승계한다.']]
};
function pre() { $('pre').innerHTML = PRE.map((p, i) => `<label for="p-${i}"><input type="checkbox" id="p-${i}" ${S.pre.includes(i) ? 'checked' : ''}><span><b>${p[0]}</b><span>${p[1]}</span></span></label>`).join(''); $('preN').textContent = `${S.pre.length} / ${PRE.length} 확인`; }
$('pre').onchange = e => { const i = +e.target.id.slice(2); S.pre = e.target.checked ? [...S.pre, i] : S.pre.filter(x => x !== i); save(); $('preN').textContent = `${S.pre.length} / ${PRE.length} 확인`; };
function terms() { document.querySelectorAll('#termKind button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.term)); $('terms').innerHTML = TERM[S.term].map((t, i) => `<article><h3>${t[0]}</h3><p class="sub">${t[1]}</p><p class="q" id="tm-${i}">${t[2]}</p><button class="btn lt sm" data-copy="tm-${i}">복사</button></article>`).join(''); }
$('termKind').onclick = e => { const b = e.target.closest('button'); if (b) { S.term = b.dataset.k; save(); terms(); } };
$('v-tools').addEventListener('click', async e => { const c = e.target.closest('[data-copy]'), j = e.target.closest('[data-j]'); if (j) { S.tool = j.dataset.j; save(); tool(); } if (!c) return; const el = $(c.dataset.copy); try { await navigator.clipboard.writeText(el.textContent); c.textContent = '복사했어요'; } catch (x) { getSelection().selectAllChildren(el); c.textContent = '골라 뒀어요. 길게 눌러 복사하세요'; } setTimeout(() => c.textContent = '복사', 2500); });
const SRC = [['중개보수', '서울특별시 주택 중개보수 조례 요율표', 'https://land.seoul.go.kr/land/broker/brokerageCommission.do'], ['디딤돌·신생아 특례·보금자리론 조건', '당근부동산 정책대출 비교(마이홈포털·주택금융공사 자료, 2026-12-14 기준)', 'https://realty.daangn.com/tools/home-loan-finder'], ['미혼 1인 디딤돌 조건', '한국주택금융공사', 'https://hf.go.kr/ko/sub01/sub01_02_01.do'], ['신생아 특례 버팀목', '마이홈포털', 'https://www.myhome.go.kr/hws/portal/cont/selectBabySpecialCaseCrutchLoneView.do'], ['은행 주담대', '규제지역 LTV·집값별 한도·DSR 40%에 스트레스 금리 3.0%p를 모두 더해 계산', ''], ['버팀목·은행 전세대출 금리', '공식 금리표로 맞추기 전에 대략 넣은 값이에요', ''], ['청약 공고', '청약홈·LH청약플러스 공고 목록, SH 공고 보도, 경기주거복지포털(2026-12-30 확인)', 'https://apply.lh.or.kr/'], ['청약 소득 기준', '2026년 적용 도시근로자 가구원수별 월평균소득(마이홈포털 등)', 'https://www.myhome.go.kr/'], ['실거래가', `국토교통부 실거래가 공개시스템 자료제공 파일, 2026년 계약(2026-12-28 내려받음). 용인시, 수원시, 하남시, 남양주시, 구리시에서 거래가 두 번 넘게 있던 단지 ${REAL.length.toLocaleString()}곳이에요. 입주 자격이 따로 있는 임대 단지는 뺐고, 단지 위치는 도로명 주소를 OpenStreetMap에 맞춘 자리예요`, 'https://rt.molit.go.kr/'], ['세대수', '국토교통부 공동주택 단지 면적 정보, K-apt (2026-12-25 추출 파일)', 'https://www.data.go.kr/data/15073269/fileData.do'], ['다른 지역 집값과 단지 정보', '지금은 예시예요. 국토교통부 실거래가와 K-apt(공동주택관리정보시스템) 자료로 바꿀 자리예요', ''], ['동 경계', '행정동 경계 파일 vuski/admdongkor (2026-10-01 기준)', 'https://github.com/vuski/admdongkor'], ['바탕 지도', 'OpenFreeMap © OpenMapTiles, Data from OpenStreetMap (2026-12-20 자료)', 'https://openfreemap.org/'], ['역과 노선', '© OpenStreetMap contributors, ODbL', 'https://www.openstreetmap.org/copyright'], ['이사비', '숨고·아정당 등 업체 공개 가격표를 참고한 어림값', '']];
$('src').innerHTML = SRC.map(s => `<li>${s[0]}: ${s[2] ? `<a href="${s[2]}">${s[1]}</a>` : s[1]}</li>`).join('') + `<li>${RULE.date}에 확인한 기준이에요. 소액임차보증금 공제, 우대금리, 신용점수, 2027년에 바뀌는 소득 산정 방식은 넣지 않았어요.</li><li>경기 일부 동은 가까운 행정동이나 역의 위치로 대신했어요.</li><li>대출을 팔거나 중개·추천하지 않아요. 실제 자격과 한도는 기관 심사로 정해져요.</li>`;
$('sms').textContent = SMS;
const tool = () => { for (const k of ['fee', 'move', 'pre', 'term']) $('t-' + k).hidden = k !== S.tool; $('tiles').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.j === S.tool)); };

/* ── 청약 ── */
const LV = { ok: '신청해 볼 만해요', ask: '확인이 필요해요', no: '지금은 어려워요' }, WD = '일월화수목금토', LIVE = ['서울', '인천', '가평군', '고양시', '과천시', '광명시', '광주시', '구리시', '군포시', '김포시', '남양주시', '동두천시', '부천시', '성남시', '수원시', '시흥시', '안산시', '안성시', '안양시', '양주시', '양평군', '여주시', '연천군', '오산시', '용인시', '의왕시', '의정부시', '이천시', '파주시', '평택시', '포천시', '하남시', '화성시', '그 밖'];
const md = (s, w) => { const d = SUB.day(s); return `${d.getMonth() + 1}월 ${d.getDate()}일${w ? `(${WD[d.getDay()]})` : ''}`; }, sl = s => { const d = SUB.day(s); return `${d.getMonth() + 1}/${d.getDate()}`; };
let CW = 0, CD = null; // 달력을 몇 번 넘겼는지, 고른 날
function notices() {
  const P = SUB.me(S.F, S.C), ctx = { won, span, whenBuy: n => whenT({ kind: 'buy', price: n.price, monthly: 0, area: n.area || 59, type: 'apt', reg: n.reg == null ? 1 : n.reg }) };
  return { P, L: SUB.NOTICES.filter(n => SUB.gap(SUB.last(n)) >= 0).map(n => ({ n, ...SUB.judge(n, P, ctx) })).sort((a, b) => SUB.gap(SUB.last(a.n)) - SUB.gap(SUB.last(b.n))) };
}
const nextStep = n => n.steps.find(s => SUB.gap(s[2] || s[1]) >= 0) || n.steps[n.steps.length - 1];
const dday = n => { const s = nextStep(n), a = SUB.gap(s[1]), b = SUB.gap(s[2] || s[1]); return a > 0 ? [`D-${a}`, s[0].includes('마감') ? '마감' : s[2] ? '접수' : s[0].split(' ')[0]] : b === 0 ? ['오늘', s[2] || s[0].includes('마감') ? '마감' : s[0].split(' ')[0]] : [`D-${b}`, '마감']; };
const nMoney = n => n.dep ? `보증금 ${n.dep.map(won).join('~')} 원${n.mon ? ` · 월 ${n.mon.join('~')}만 원` : ' · 월세 없음'}` : n.depText ? `보증금 ${n.depText}` : n.price ? `${n.area ? `전용 ${n.area}㎡` : '분양가'} ${won(n.price)} 원 안팎` : '';
const IC = { ok: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', ask: '<path d="M12 6v7M12 17v.3"/>', no: '<path d="M7 7l10 10M17 7L7 17"/>' }, whyLi = x => `<li class="${x.s}"><svg class="i" viewBox="0 0 24 24" role="img" aria-label="${LV[x.s]}">${IC[x.s]}</svg><span>${x.n ? `<b>${x.n}</b> ` : ''}${x.t}</span></li>`;
const gcal = n => { const z = s => s.replace(/-/g, ''), e = SUB.day(SUB.last(n)); e.setDate(e.getDate() + 1); const end = `${e.getFullYear()}${String(e.getMonth() + 1).padStart(2, '0')}${String(e.getDate()).padStart(2, '0')}`; return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(`[청약] ${n.name}`) + `&dates=${z(SUB.gap(SUB.first(n)) < 0 ? SUB.last(n) : SUB.first(n))}/${end}&details=` + encodeURIComponent(n.steps.map(s => `${s[0]} ${md(s[1])}${s[2] ? `~${md(s[2])}` : ''}`).join('\n') + `\n${n.org} 공고: ${n.url}`); };
function nCard({ n, fit, lv, why, money }) {
  const d = dday(n), rows = [...n.steps.map(s => [s[0], md(s[1], 1) + (s[2] ? ` ~ ${md(s[2], 1)}` : '')]), n.res && ['당첨 발표', md(n.res, 1)], n.units && ['모집', n.units.toLocaleString('ko-KR') + '가구' + (n.unitNote ? ` · ${n.unitNote}` : '')]].filter(Boolean);
  return `<details class="nt ${fit}" name="nt" id="n-${n.id}"><summary><span class="dd"><b>${d[0]}</b>${d[1]}</span><span><span class="vd ${fit}">${LV[fit]}</span><h3>${esc(n.name)}</h3><span class="m">${esc(n.org)} · ${esc(n.type)}<br>${esc(n.at)}</span>${nMoney(n) ? `<span class="pr">${nMoney(n)}</span>` : ''}</span></summary><div class="nb"><ul class="why">${money && money.s === 'no' ? whyLi(money) : ''}${why.map(whyLi).join('')}${money && money.s !== 'no' ? whyLi(money) : ''}</ul><div class="tl2">${rows.map(r => `<div><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join('')}</div>${n.depNote || n.priceNote || n.more ? `<p class="note">${esc([n.depNote && `보증금은 ${n.depNote}이에요.`, n.priceNote, n.more].filter(Boolean).join(' '))}</p>` : ''}<div class="bt2"><a class="btn sm" href="${esc(n.url)}" target="_blank" rel="noopener">${n.direct ? '공고 보기' : ({ 청약홈: '청약홈', LH: 'LH', SH: 'SH' }[n.org] || '마이홈포털') + '에서 공고 찾기'}</a><a class="btn lt sm" href="${gcal(n)}" target="_blank" rel="noopener">구글 캘린더에 넣기</a></div></div></details>`;
}
function apForm() {
  const C = S.C, P = SUB.me(S.F, C), o = (v, t, c) => `<option value="${v}" ${v + '' === c + '' ? 'selected' : ''}>${t}</option>`, sel = (k, l, a) => `<label class="fl">${l}<select data-c="${k}">${a.map(([v, t]) => o(v, t, C[k])).join('')}</select></label>`, ck = (k, l) => `<label class="ck"><input type="checkbox" data-c="${k}" ${C[k] ? 'checked' : ''}>${l}</label>`;
  $('apF').innerHTML = `<div class="seg" role="group" aria-label="결혼">${Object.entries(SUB.NOWN).map(([k, t]) => `<button type="button" data-m="${k}" aria-pressed="${P.marry === k}">${t}</button>`).join('')}</div>
<div class="g2">${sel('live', '사는 곳', [['', '고르기'], ...LIVE.map(x => [x, x])])}<label class="fl">나이<select data-c="age">${Array.from({ length: 62 }, (_, i) => o(i + 19, `${i + 19}살`, C.age)).join('')}</select></label>
${P.marry === 'new' ? sel('yrs', '혼인신고 뒤', [...Array(7).keys()].map(i => [i, i ? `${i}년` : '1년 안 됨']).concat([[7, '7년 넘음']])) : ''}${sel('kids', '아이', [[0, '없음'], [1, '1명'], [2, '2명'], [3, '3명'], [4, '4명']])}${C.kids ? sel('young', '막내 나이', [['baby', '2살 안 됨'], ['six', '2~6살'], ['big', '7살 넘음']]) : ''}
${sel('acc', '청약통장 넣은 기간', [[0, '없음'], [3, '6개월 안 됨'], [6, '6개월~1년'], [12, '1~2년'], [24, '2년 넘음']])}</div>
<div>${ck('head', '내가 세대주예요')}${ck('home', '나나 가족에게 집이 있어요')}${C.home ? '' : ck('own5', '최근 5년 안에 집을 가진 적이 있어요')}${ck('car', '차값이 4,542만 원을 넘어요')}</div>
<p class="sub">소득과 모은 돈은 자금 탭의 숫자를 써요. ${P.two && !S.F.couple ? '지금은 혼자로 되어 있어 상대 소득이 빠졌어요.' : `세전 연봉 ${P.two ? '합 ' : ''}${won(P.inc * 12)} 원, 모은 돈 ${won(P.fund)} 원이에요.`} <a href="#money" style="color:var(--blue);font-weight:600">고치기</a></p>`;
  const nm = { sgl: P.who.has('sp') ? '한부모' : '미혼', eng: '예비 신혼부부', new: P.who.has('new') ? '신혼부부' : '결혼함' }[P.marry];
  $('apSum').innerHTML = [C.live || '사는 곳을 골라 주세요', nm, `${P.n}인 가구`, `평균소득의 ${P.pct}%`, C.home ? '집 있음' : '무주택', C.acc >= 24 ? '통장 2년 넘음' : C.acc >= 12 ? '통장 1년 넘음' : C.acc >= 6 ? '통장 6개월 넘음' : C.acc ? '통장 6개월 안 됨' : '통장 없음'].map(x => `<span>${x}</span>`).join('');
}
function calendar(L) { // 이번 주부터 5주씩 보여 준다
  const t = new Date(), k = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, now = k(t), d0 = new Date(t.getFullYear(), t.getMonth(), t.getDate() - t.getDay() + CW * 35);
  const at = i => new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + i); $('cT').textContent = `${md(k(d0))} ~ ${md(k(at(34)))}`; let h = [...WD].map(w => `<small>${w}</small>`).join('');
  for (let i = 0; i < 35; i++) { const d = at(i), s = k(d), n = d.getDate(), on = s < now ? [] : L.filter(x => !x.n.always && openOn(x.n, s)), lv = ['ok', 'ask', 'no'].filter(v => on.some(x => x.fit === v)), tx = n === 1 || !i ? `<small>${d.getMonth() + 1}월</small>${n}` : n, cl = ` class="${s === now ? 'td' : s < now ? 'ps' : ''}"`; h += on.length ? `<button data-d="${s}"${cl} aria-pressed="${CD === s}" aria-label="${md(s, 1)}, 공고 ${on.length}개">${tx}<em>${lv.map(v => `<b class="dot-${v}"></b>`).join('')}</em></button>` : `<i${cl}>${tx}</i>`; }
  $('cal').innerHTML = h; $('cPrev').disabled = !CW; $('cPrev').style.opacity = CW ? 1 : .35;
}
const openOn = (n, s) => n.steps.some(x => s >= x[1] && s <= (x[2] || x[1]));
function apList(L) {
  const kind = L.filter(x => S.ak === 'all' || (S.ak === 'rent') === (x.n.kind === 'rent')), a = CD ? kind.filter(x => !x.n.always && openOn(x.n, CD)) : kind, by = v => a.filter(x => x.fit === v), no = by('no'), box = (v, t) => by(v).length ? `<h2>${t}</h2>${by(v).map(nCard).join('')}` : '';
  $('apL').innerHTML = `<div class="seg" style="background:var(--rule)" role="group" aria-label="종류">${[['all', '모두'], ['rent', '임대·전세'], ['sale', '분양']].map(([k, t]) => `<button data-ak="${k}" aria-pressed="${S.ak === k}">${t}</button>`).join('')}</div>` + (CD ? `<div class="hd" style="margin:0"><h2>${md(CD, 1)} 접수하는 공고</h2><button class="lk" data-all>모두 보기</button></div>${a.map(nCard).join('') || '<p class="sub">이날은 이 종류의 공고가 없어요.</p>'}` : box('ok', '신청해 볼 만한 공고') + box('ask', '조건을 확인해 볼 공고') + (no.length ? `<details ${by('ok').length + by('ask').length ? '' : 'open'} id="apNo"><summary>지금은 어려운 공고 ${no.length}개</summary><div class="gr">${no.map(nCard).join('')}</div></details>` : '') || '<p class="sub">지금 확인된 공고가 없어요. 아래 사이트에서 새 공고를 찾아보세요.</p>');
}
let AP1 = 0;
function apply() {
  if (!AP1++ && !S.C.mine && innerWidth >= 960) $('apMe').open = true;
  const { P, L } = notices(), ok = L.filter(x => x.fit === 'ok'), ask = L.filter(x => x.fit === 'ask'), f = ok[0] || ask[0], old = -SUB.gap(SUB.CHECKED);
  $('apT').textContent = ok.length ? `신청해 볼 만한 공고 ${ok.length}개` : ask.length ? `조건을 확인해 볼 공고 ${ask.length}개` : '지금 맞는 공고는 없어요';
  $('apS').textContent = f ? `가장 가까운 마감: ${md(SUB.last(f.n), 1)} ${f.n.name}` : '상황을 고치거나 아래 유형의 새 공고를 기다려 보세요.';
  const late = old >= (SUB.auto ? 3 : 7); $('apW').hidden = S.C.mine && !late; $('apW').textContent = late ? `${md(SUB.CHECKED)}에 확인한 목록이라 새 공고가 빠졌을 수 있어요. 아래 사이트에서 함께 확인해 주세요.` : '아직 예시 상황이에요. 아래에서 내 상황을 넣으면 추천이 바뀌어요.';
  $('apE').textContent = $('apMe').open ? '접기' : '고치기'; apForm(); calendar(L); apList(L);
  $('apK').innerHTML = SUB.kinds(P).map(k => `<div><b>${k.n}</b><span class="vd ${k.s}">${{ ok: '가능해 보여요', ask: '확인 필요', no: '아직 어려워요' }[k.s]}</span><span style="grid-column:1/-1">${k.t}</span></div>`).join('');
  $('apN').innerHTML = SUB.LATER.map(n => `<div><b>${n.name}</b><span>${n.when}</span><span style="grid-column:1/-1">${n.at} · ${n.note || `${n.about ? '약 ' : ''}${n.units.toLocaleString('ko-KR')}가구 · ${n.kind === 'pub' ? '공공분양' : '민영'}`}</span></div>`).join('');
  $('apP').innerHTML = SUB.PLACES.map(p => `<div style="grid-template-columns:1fr"><a href="${p[2]}" target="_blank" rel="noopener">${p[0]}</a><span>${p[1]}</span></div>`).join('');
  $('apC').textContent = `${SUB.auto ? `청약홈과 마이홈포털의 수도권 공고를 매일 받아 와요. 마지막으로 받은 날은 ${md(SUB.CHECKED)}이에요. SH 공고는 늦게 들어올 수 있어요.` : `${md(SUB.CHECKED)}에 확인한 수도권 공고예요. 자동으로 바뀌지 않아요.`} 신청하기 전에 공고문에서 날짜와 조건을 꼭 확인해 주세요. 여기 나온 결과는 넣은 숫자로 어림한 것이고, 실제 자격은 각 기관이 심사해요. 부모님과 함께 사는 경우처럼 가구원 수가 다르면 소득 기준도 달라져요.`;
}
function homeApply() { const { L } = notices(), ok = L.filter(x => x.fit === 'ok'), f = ok[0]; $('haT').textContent = !S.C.mine ? '내게 맞는 청약 찾아보기' : f ? `신청해 볼 만한 청약 ${ok.length}개` : '내게 맞는 청약 일정'; $('haS').textContent = !S.C.mine ? '상황을 넣으면 신청할 만한 공고를 골라요.' : f ? `${dday(f.n).join(' ')} · ${f.n.name}` : `지금 열리는 공고 ${L.length}개를 볼 수 있어요.`; }
const setC = o => { Object.assign(S.C, o, { mine: true }); CD = null; save(); apply(); };
$('apF').onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; setC({ marry: b.dataset.m }); $('apF').querySelector(`[data-m="${b.dataset.m}"]`).focus({ preventScroll: true }); };
$('apF').onchange = e => { const k = e.target.dataset.c; if (!k) return; const v = e.target.type === 'checkbox' ? e.target.checked : /^(live|young)$/.test(k) ? e.target.value : +e.target.value; setC({ [k]: v }); const n = $('apF').querySelector(`[data-c="${k}"]`); if (n) n.focus({ preventScroll: true }); };
$('apMe').ontoggle = () => { $('apE').textContent = $('apMe').open ? '접기' : '고치기'; };
$('cPrev').onclick = () => { CW = Math.max(0, CW - 1); calendar(notices().L); }; $('cNext').onclick = () => { CW++; calendar(notices().L); };
$('cal').onclick = e => { const b = e.target.closest('[data-d]'); if (!b) return; CD = CD === b.dataset.d ? null : b.dataset.d; S.ak = 'all'; const { L } = notices(); calendar(L); apList(L); if (CD && innerWidth < 960) $('apL').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
$('apL').onclick = e => { const k = e.target.closest('[data-ak]'), a = e.target.closest('[data-all]'); if (!k && !a) return; if (k) S.ak = k.dataset.ak; else CD = null; save(); const { L } = notices(); calendar(L); apList(L); };

/* ── 화면 전환 ── */
const V = ['home', 'map', 'apply', 'saved', 'money', 'tools'], OLD = { plan: 'home', homes: 'map' }, DRAW = { home: () => { plan(); recs(); homeApply(); }, map: homesView, apply, saved, money: openMoney, tools: () => { fee(); moveIn(); moveOut(); pre(); terms(); tool(); } };
function go() { const q = location.hash.slice(1), v = V.includes(q) ? q : OLD[q] || 'home'; if (q && OLD[q]) history.replaceState(null, '', '#' + v); for (const d of ['dlg', 'flt', 'pln', 'adm']) if ($(d).open) $(d).close(); for (const x of V) $('v-' + x).hidden = x !== v; document.querySelectorAll('nav a').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); DRAW[v](); $('v-' + v).scrollTop = 0; }
addEventListener('hashchange', go);
function firstGoal() { setRate(); const a = homes().filter(h => h.type === 'apt' && h.area >= 49 && estimate(h, 'buy', '')).map(h => goalOf({ ...h, e: estimate(h, 'buy', '') }, 'buy')).filter(g => g.price <= 60000).sort((x, y) => y.price - x.price); return a[0] || goalOf(homes()[0] || homeById('R|8326|59'), 'buy'); }
function migrate() { const g = S.goal; delete S.flt.rooms; if (!g || g.mid != null) return; const h = g.id && homeById(g.id); if (!h) { S.goal = null; return; } const n = goalOf(h, g.kind); n.price = g.price; n.adj = g.price - n.base; S.goal = n; }
function start(d) { load(d); migrate(); if (!S.goal) S.goal = firstGoal(); go(); link(); }
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ S }));
if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
// 별도 사이트에서는 매일 받아 둔 공고 파일을 읽는다. 없거나 못 읽으면 넣어 둔 목록을 그대로 쓴다
if (window.SITE) fetch('notices.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(d => { if (d && SUB.use(d)) { const v = location.hash.slice(1); if (v === 'apply') apply(); else if (!v || v === 'home') homeApply(); } }).catch(() => {});
}
