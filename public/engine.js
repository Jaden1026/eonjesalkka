// 계산 엔진. 금액 단위는 모두 만원, 기간은 개월. 화면과 분리돼 있어 규제가 바뀌면 RULE만 고치면 된다.
const RULE = {
  date: '2026-12-28',
  bank: { rate: 5.1, stress: 3.0, dsr: .4 },
  // 정책대출: 소득·자산·집값·한도(만원), 금리(연 %)
  didim: { inc: 6000, incFirst: 7000, incNew: 8500, solo1: 6000, asset: 51100, price: 50000, priceNew: 60000, cap: 20000, capFirst: 24000, capNew: 32000, soloPrice: 30000, soloArea: 60, soloCap: 15000, soloCapFirst: 20000, lo: 2.85, hi: 4.15, add: .3, dti: .6, ltv: .7 },
  baby: { inc: 13000, incTwo: 20000, asset: 51100, price: 90000, cap: 40000, lo: 1.8, hi: 4.5, dti: .6, ltv: .7 },
  bogeum: { inc: 7000, incNew: 8500, solo1: 7000, price: 60000, cap: 36000, capFirst: 42000, lo: 5.0, hi: 5.3, dti: .6 },
  beotim: { inc: 5000, incNew: 7500, solo1: 5000, asset: 34500, dep: 30000, depNew: 40000, cap: 12000, capNew: 25000, lo: 1.8, hi: 3.5 },
  beotimBaby: { inc: 13000, incTwo: 20000, asset: 34500, dep: 50000, cap: 24000, lo: 1.3, hi: 4.3 },
  jeonse: { ratio: .8, cap: 40000, rate: 4.3 }
};
const pmt = (P, rate, n = 360) => { const m = rate / 1200; return m ? P * m * (1 + m) ** n / ((1 + m) ** n - 1) : P / n; };
const maxBy = (monthly, rate) => monthly <= 0 ? 0 : monthly / pmt(1, rate);
const down100 = x => Math.max(0, Math.floor(x / 100) * 100);

// 중개보수 상한: 서울·경기 조례의 주택 요율표, 오피스텔은 전용 85㎡ 이하 주거용 기준
function brokerage(kind, amount, monthly = 0, officetel = false) {
  let base = amount;
  if (kind !== 'buy' && monthly) { base = amount + monthly * 100; if (base < 5000) base = amount + monthly * 70; }
  let rate, cap = Infinity;
  if (officetel) rate = kind === 'buy' ? .5 : .4;
  else if (kind === 'buy') [rate, cap] = base < 5000 ? [.6, 25] : base < 20000 ? [.5, 80] : base < 90000 ? [.4, cap] : base < 120000 ? [.5, cap] : base < 150000 ? [.6, cap] : [.7, cap];
  else [rate, cap] = base < 5000 ? [.5, 20] : base < 10000 ? [.4, 30] : base < 60000 ? [.3, cap] : base < 120000 ? [.4, cap] : base < 150000 ? [.5, cap] : [.6, cap];
  const fee = Math.min(base * rate / 100, cap);
  return { base, rate, cap, fee, vat: fee * .1 };
}
// 취득세: 무주택자가 주택 한 채를 살 때. 지방교육세·농어촌특별세 포함
function acquisitionTax(price, area, first) {
  const eok = price / 10000;
  const rate = eok <= 6 ? 1 : eok <= 9 ? Math.round((eok * 2 / 3 - 3) * 10000) / 10000 : 3;
  let main = price * rate / 100;
  const cut = first && price <= 120000 ? Math.min(200, main) : 0;
  return { rate, main, edu: main * .1, rural: area > 85 ? price * .002 : 0, cut, total: main * 1.1 + (area > 85 ? price * .002 : 0) - cut };
}
// 이사비 어림: 수도권 안 이사, 업체 공개 가격표를 참고한 범위
const MOVE = { '1': { half: [30, 40], full: [50, 60] }, '2.5': { half: [65, 90], full: [85, 110] }, '5': { half: [95, 130], full: [113, 150] } };
function ladder(f) { return f < 2 ? 0 : 12 + Math.max(0, Math.min(f, 17) - 5) * 1 + Math.max(0, Math.min(f, 20) - 17) * 2 + Math.max(0, f - 20) * 3; }
function movingCost({ ton, pack, from, to, fromL, toL, peak, ac }) {
  const [lo, hi] = MOVE[ton][pack], k = peak ? [1.2, 1.3] : [1, 1], lad = (fromL ? ladder(from) : 0) + (toL ? ladder(to) : 0);
  return { base: [lo, hi], lad, ac: [ac * 10, ac * 20], lo: Math.round(lo * k[0] + lad + ac * 10), hi: Math.round(hi * k[1] + lad + ac * 20) };
}

// 어떤 시점(ctx)에 어떤 대출이 맞는지. 추천이 아니라 공개된 조건을 대조한 결과다.
// 같은 금액 글자를 매번 새로 만들지 않게 기억해 둔다(단지 수백 곳을 달마다 계산할 때 느려지는 원인)
const eokMemo = new Map(), EOK = v => { let t = eokMemo.get(v); if (!t) eokMemo.set(v, t = (Math.round(v / 100) / 100) + '억'); return t; };
function loansAt(h, c) {
  const { kind, price, area, type, reg } = h, { inc, debt, asset, first, couple, newly, baby } = c;
  const sum = inc.reduce((a, b) => a + b, 0), min = Math.min(...inc), two = inc.filter(x => x > 0).length > 1, D = debt.reduce((a, b) => a + b, 0);
  const out = [], add = (id, name, tests, amount, rate, lo, hi, note = '', term = 360) => {
    const why = tests.filter(t => !t[0]).map(t => t[1]);
    const amt = why.length ? 0 : Math.min(down100(amount()), price);
    out.push({ id, name, ok: !why.length && amt > 0, why, amount: amt, rate, lo, hi, note, pay: kind === 'buy' ? pmt(amt, rate, term) : amt * rate / 1200 });
  };
  const e = EOK;
  if (kind === 'buy') {
    const B = RULE.didim, one = couple && newly && sum > B.incNew && min > 0 && min <= B.solo1;
    const lim = !couple ? (first ? B.incFirst : B.inc) : newly ? B.incNew : first ? B.incFirst : B.inc;
    const pMax = !couple ? B.soloPrice : newly ? B.priceNew : B.price, aMax = couple ? 85 : B.soloArea;
    const cap = !couple ? (first ? B.soloCapFirst : B.soloCap) : newly ? B.capNew : first ? B.capFirst : B.cap;
    const r1 = one ? B.hi + B.add : B.hi, i1 = one ? min : sum;
    add('didim', '디딤돌', [[sum <= lim || one, `소득 ${e(lim)} 초과`], [asset <= B.asset, `순자산 ${e(B.asset)} 초과`], [price <= pMax, `집값 ${e(pMax)} 초과`], [area <= aMax, `전용 ${aMax}㎡ 초과`]],
      () => Math.min(cap, price * B.ltv, maxBy(i1 * B.dti / 12 - (one ? Math.min(...debt) : D), r1)), r1, B.lo, B.hi, one ? '소득이 낮은 쪽이 매수인·신청인일 때, 금리 0.3%p 가산' : !couple ? '미혼 1인 가구(만 30세 이상) 기준' : '');
    const N = RULE.baby;
    add('baby', '신생아 특례 디딤돌', [[baby, '출산 후 2년 안에 신청'], [sum <= (two ? N.incTwo : N.inc), `소득 ${e(two ? N.incTwo : N.inc)} 초과`], [Math.max(...inc) <= N.inc, `1인 소득 ${e(N.inc)} 초과`], [asset <= N.asset, `순자산 ${e(N.asset)} 초과`], [price <= N.price, `집값 ${e(N.price)} 초과`], [area <= 85, '전용 85㎡ 초과']],
      () => Math.min(N.cap, price * N.ltv, maxBy(sum * N.dti / 12 - D, N.hi)), N.hi, N.lo, N.hi, '특례금리는 기본 5년');
    const G = RULE.bogeum, g1 = couple && newly && sum > G.incNew && min > 0 && min <= G.solo1, gl = couple && newly ? G.incNew : G.inc;
    const gLtv = first ? .7 : (type === 'apt' ? .7 : .65) - (reg ? .1 : 0);
    add('bogeum', '보금자리론', [[sum <= gl || g1, `소득 ${e(gl)} 초과`], [price <= G.price, `집값 ${e(G.price)} 초과`]],
      () => Math.min(first ? G.capFirst : G.cap, price * gLtv, maxBy((g1 ? min : sum) * (G.dti - (reg ? .1 : 0)) / 12 - (g1 ? Math.min(...debt) : D), G.hi)), G.hi, G.lo, G.hi, g1 ? '소득 7천만 원 이하인 쪽이 신청할 때' : '고정금리');
    const K = RULE.bank, bLtv = first ? .7 : reg ? .4 : .7, bCap = price <= 150000 ? 60000 : price <= 250000 ? 40000 : 20000;
    add('bank', '은행 주담대', [[sum > 0, '소득 없음']], () => Math.min(bCap, price * bLtv, maxBy(sum * K.dsr / 12 - D, K.rate + K.stress)), K.rate, K.rate, K.rate, `LTV ${bLtv * 100}%·DSR 40% 기준`);
  } else if (kind === 'jeonse') {
    const B = RULE.beotim, one = couple && newly && sum > B.incNew && min > 0 && min <= B.solo1, nw = couple && newly;
    add('beotim', nw ? '신혼 버팀목' : '버팀목', [[sum <= (nw ? B.incNew : B.inc) || one, `소득 ${e(nw ? B.incNew : B.inc)} 초과`], [asset <= B.asset, `순자산 ${e(B.asset)} 초과`], [price <= (nw ? B.depNew : B.dep), `보증금 ${e(nw ? B.depNew : B.dep)} 초과`], [area <= 85, '전용 85㎡ 초과']],
      () => Math.min(nw ? B.capNew : B.cap, price * (nw ? .8 : .7)), B.hi, B.lo, B.hi, one ? '소득 5천만 원 이하인 쪽이 신청할 때' : '');
    const N = RULE.beotimBaby;
    add('baby', '신생아 특례 버팀목', [[baby, '출산 후 2년 안에 신청'], [sum <= (two ? N.incTwo : N.inc), `소득 ${e(two ? N.incTwo : N.inc)} 초과`], [asset <= N.asset, `순자산 ${e(N.asset)} 초과`], [price <= N.dep, `보증금 ${e(N.dep)} 초과`], [area <= 85, '전용 85㎡ 초과']], () => Math.min(N.cap, price * .8), N.hi, N.lo, N.hi);
    const J = RULE.jeonse;
    add('bank', '은행 전세대출', [[sum > 0, '소득 없음']], () => Math.min(J.cap, price * J.ratio), J.rate, J.rate, J.rate, '보증금의 80%, 보증기관 심사 별도');
  }
  return out;
}

// F: 가구 정보, h: 목표 집
function person(p) { return { own: p.dep - p.depLoan + p.cash, save: p.net - p.housing - p.living - p.debt }; }
function upfront(h, F, price) {
  const b = brokerage(h.kind, price, h.monthly || 0, h.type === 'offi');
  const tax = h.kind === 'buy' ? acquisitionTax(price, h.area, F.first) : { total: 0 };
  return { tax: tax.total, fee: b.fee + b.vat, move: F.move, misc: h.kind === 'buy' ? F.misc : 0, reserve: F.reserve };
}
function simulate(F, h, only) {
  const P = F.couple ? [F.a, F.b] : [F.a], S = P.map(person);
  const wed = F.couple ? F.wed : 0, born = F.birth == null ? Infinity : F.birth;
  let cash = S.reduce((a, s) => a + s.own, 0);
  const sep = S.reduce((a, s) => a + s.save, 0), tog = sep + (F.couple ? F.together : 0);
  const path = [];
  for (let t = 0; t <= 360; t++) {
    if (t > 0) cash += (F.couple && t <= wed ? sep : tog) - (t > born ? F.birthDrop : 0);
    if (F.couple && t === wed) cash -= F.wedCost;
    path.push(cash);
    if (F.couple && t < wed - 3) continue;
    const price = h.price * (1 + F.growth / 100) ** (t / 12), cost = upfront(h, F, price), extra = Object.values(cost).reduce((a, b) => a + b, 0);
    const c = { inc: P.map(p => p.gross), debt: P.map(p => p.debt), asset: cash, first: F.first, couple: F.couple, newly: F.couple && t <= wed + 84, baby: t >= born && t <= born + 24 };
    let ls = loansAt({ ...h, price }, c).filter(l => l.ok && (!only || l.id === only));
    if (!only || h.kind === 'month') ls = [...ls, { id: 'none', name: '대출 없이', amount: 0, rate: 0, pay: 0 }];
    ls = ls.filter(l => cash >= price - l.amount + extra).sort((x, y) => x.rate - y.rate);
    if (ls.length) { const l = ls[0], amount = l.id === 'none' ? 0 : l.amount; return { t, price, loan: { ...l, amount }, cost, extra, need: price - amount + extra, cash, path, sep, tog }; }
  }
  return { t: null, path, sep, tog };
}
const alone = (F, h, who) => simulate({ ...F, couple: false, a: F[who], birth: null }, h);

// 지하철: 출근역에서 거꾸로 모든 역까지 걸리는 시간(분). 역간 0.7분 정차 + 거리/표정속도, 환승 7분
const SPEED = { 0: 55, 9: 70, 10: 55, 11: 60, 12: 50, 13: 70, 14: 60, 15: 60, 16: 120 };
const km = (a, b, c, d) => { const r = Math.PI / 180, x = (d - b) * r * Math.cos((a + c) / 2 * r), y = (c - a) * r; return Math.hypot(x, y) * 6371; };
let ADJ;
function rideFrom(target) {
  if (!ADJ) { ADJ = STATION.map(() => []); for (const [a, b, l] of RAIL) { const A = STATION[a], B = STATION[b], w = .7 + km(A[1], A[2], B[1], B[2]) / (SPEED[l] || 45) * 60; ADJ[a].push([b, l, w]); ADJ[b].push([a, l, w]); } }
  const D = new Map(), prev = new Map(), best = new Array(STATION.length).fill(null), q = [[0, target, -1]], N = 100;
  D.set(target * N, 0); best[target] = [0, target * N];
  while (q.length) {
    let i = 0; for (let j = 1; j < q.length; j++) if (q[j][0] < q[i][0]) i = j;
    const [d, s, l] = q.splice(i, 1)[0], k = s * N + l + 1; if (d > (D.get(k) ?? 1e9)) continue;
    if (!best[s]) best[s] = [d, k];
    for (const [n, nl, w] of ADJ[s]) { const nd = d + w + (l >= 0 && l !== nl ? 7 : 0), nk = n * N + nl + 1; if (nd < (D.get(nk) ?? 1e9)) { D.set(nk, nd); prev.set(nk, [k, w]); q.push([nd, n, nl]); } }
  }
  return { best, prev, target };
}
function legs(R, from) { // from역 → 출근역 구간 [{line, min, to}]
  const b = R.best[from]; if (!b) return null; const out = []; let k = b[1];
  while (R.prev.has(k)) { const [p, w] = R.prev.get(k), line = k % 100 - 1, to = Math.floor(p / 100); const last = out[out.length - 1]; if (last && last.line === line) { last.min += w; last.to = to; last.n++; } else out.push({ line, min: w, from: Math.floor(k / 100), to, n: 1 }); k = p; }
  return out;
}
const walkMin = d => Math.max(1, Math.ceil(d * 1.3 / .067)); // 직선거리의 1.3배를 분당 67m로
if (typeof module !== 'undefined') module.exports = { RULE, pmt, brokerage, acquisitionTax, movingCost, loansAt, simulate, alone, person, upfront, rideFrom, legs, walkMin, km };
