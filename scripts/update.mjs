// 청약홈과 마이홈포털에서 수도권 공고를 받아 public/notices.json으로 만든다.
// 인증키는 환경변수 DATA_GO_KR_KEY로만 받는다. 화면이나 파일에 남기지 않는다.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(ROOT, 'public/notices.json'), MANUAL = path.join(ROOT, 'manual.json');
const raw = (process.env.DATA_GO_KR_KEY || '').trim(), KEY = raw.includes('%') ? decodeURIComponent(raw) : raw; // 인코딩 키, 디코딩 키 둘 다 받는다
const AH = process.env.AH_BASE || 'https://api.odcloud.kr/api/ApplyhomeInfoDetailSvc/v1', MY = process.env.MY_BASE || 'https://apis.data.go.kr/1613000/HWSPR02';
const kst = new Date((process.env.NOW ? Date.parse(process.env.NOW) : Date.now()) + 9 * 36e5), iso = d => d.toISOString().slice(0, 10), TODAY = iso(kst), ago = n => iso(new Date(kst - n * 864e5));
const hide = s => String(s).split(KEY || '\0').join('***').split(encodeURIComponent(KEY) || '\0').join('***').replace(/serviceKey=[^&\s]+/gi, 'serviceKey=***');
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ── 값 다듬기 ── */
const date = v => { const s = String(v ?? '').replace(/\D/g, ''); return /^20\d{6}$/.test(s) ? `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6)}` : null; };
const num = v => { const n = Number(String(v ?? '').replace(/,/g, '').trim()); return Number.isFinite(n) ? n : 0; };
const text = (v, n = 60) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const link = (...u) => u.map(x => String(x ?? '').trim().replace(/^http:/, 'https:')).find(x => /^https:\/\/[^\s"'<>]+$/.test(x));
const squash = s => String(s).toLowerCase().replace(/\(.*?\)|\[.*?\]|블록|블럭|bl\b|지구|\s|[^0-9a-z가-힣]/g, '');
const SIDO = { 서울: '서울', 서울특별시: '서울', 경기: '경기', 경기도: '경기', 인천: '인천', 인천광역시: '인천' };
const ctx = { }; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(ROOT, 'public/data.js'), 'utf8') + ';globalThis.R = REGION;', ctx);
const gyeonggi = ctx.R[1];
/** 주소에서 시도, 시군, 규제지역 여부를 찾는다 */
function place(addr, sido) {
  const t = text(addr, 120).split(' '), s = SIDO[sido] || SIDO[t[0]]; if (!s) return null;
  const rest = SIDO[t[0]] ? t.slice(1) : t, city = rest.find(x => /^[가-힣]+[시군]$/.test(x)), gu = rest.find(x => /^[가-힣]+구$/.test(x) && !/지구$/.test(x)), dong = rest.find(x => /^[가-힣0-9]+[동읍면가]$/.test(x));
  const at = [s, s === '경기' ? city : null, gu, dong].filter(Boolean).join(' '), name = [city, gu].filter(Boolean).join(' ');
  const hit = s === '경기' ? gyeonggi.find(x => x[0] === name) || gyeonggi.find(x => x[0] === city) : null;
  return { s, at, g: s === '경기' ? city || '경기' : s, reg: s === '서울' ? 1 : hit ? hit[1] : 0 };
}

/* ── 받기 ── */
async function get(url, q) {
  const u = new URL(url); for (const [k, v] of Object.entries(q)) u.searchParams.set(k, v); u.searchParams.set('serviceKey', KEY); let err;
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(u, { signal: AbortSignal.timeout(25000), headers: { accept: 'application/json' } }), b = await r.text();
      if (!r.ok) throw new Error(`HTTP ${r.status} ${b.slice(0, 160)}`);
      try { return JSON.parse(b); } catch { throw new Error('JSON이 아닌 응답: ' + b.replace(/\s+/g, ' ').slice(0, 200)); }
    } catch (e) { err = e; await sleep(process.env.FAST ? 5 : 3000 * (i + 1)); }
  }
  throw new Error(`${path.basename(u.pathname)}: ${hide(err.message)}`);
}
async function applyhome(op, q = {}) {
  const all = []; for (let p = 1; p <= 10; p++) { const d = await get(`${AH}/${op}`, { page: p, perPage: 200, ...q }); if (!Array.isArray(d.data)) throw new Error(`${op}: 예상과 다른 응답 ${hide(JSON.stringify(d)).slice(0, 160)}`); all.push(...d.data); if (d.data.length < 200) break; } return all;
}
async function myhome(op, brtcCode) {
  const all = [], ym = s => s.slice(0, 7).replace('-', '');
  for (let p = 1; p <= 10; p++) {
    const d = await get(`${MY}/${op}`, { brtcCode, numOfRows: 100, pageNo: p, yearMtBegin: ym(ago(150)), yearMtEnd: ym(TODAY) }), r = d.response || d, code = r.header && r.header.resultCode;
    if (code === '03') break; if (code !== '00') throw new Error(`${op}: ${code} ${hide(r.header && r.header.resultMsg)}`);
    const it = r.body && r.body.item, rows = Array.isArray(it) ? it : it && Array.isArray(it.item) ? it.item : it ? [it] : []; all.push(...rows); if (rows.length < 100 || all.length >= num(r.body.totalCount)) break;
  }
  return all;
}

/* ── 자격 규칙: 공급유형마다 공통으로 알려진 기준만 넣고 나머지는 '공고문 확인'으로 둔다 ── */
const ASSET = { asset: 34500, car: 4542 }, HAPPY = { inc: [100, 120], add: true, ...ASSET }, MID = [0, 384.6357, 629.8938, 803.8554], FULL = ['yng', 'new', 'eng', 'sp', 'old'];
function rule(type, name) {
  const t = type + ' ' + name, ask = '소득과 자산 기준은 공고문에서 확인해 주세요.';
  if (/신혼희망타운/.test(t) && /행복/.test(t)) return { who: ['new', 'eng', 'sp'], req: HAPPY };
  if (/행복주택/.test(t)) return /일자리|창업|산업단지|중소기업/.test(t) ? { req: { ask: '일하는 곳이나 직업에 조건이 있는 공고예요. 공고문에서 확인해 주세요.' } } : /청년|대학생/.test(name) ? { who: ['yng'], req: { ...HAPPY, ask: '뽑는 계층과 순위는 공고문에서 확인해 주세요.' } } : { who: FULL, req: { ...HAPPY, ask: '청년, 신혼부부 등 어느 계층을 뽑는지는 공고문에서 확인해 주세요.' } };
  if (/영구임대/.test(t)) return { req: { low: 70, ask: '생계·의료급여 수급자처럼 대상이 정해진 공고예요. 해당하는지 공고문에서 확인해 주세요.' } };
  if (/국민임대/.test(t)) return { req: { inc: [70, 70], add: true, ...ASSET } };
  if (/통합공공임대/.test(t)) return { req: { mid: MID, ...ASSET } };
  if (/미리내집|장기전세주택2/.test(t)) return { who: ['new', 'eng'], req: { live: '서울', own5: true, ask } };
  if (/장기전세/.test(t)) return { req: { ask } };
  if (/전세임대/.test(t)) return { req: { ask: '살 집을 직접 찾아 오면 기관이 전세 계약을 맺는 방식이에요. 대상은 공고문에서 확인해 주세요.' } };
  if (/매입임대|청년안심|사회주택/.test(t)) return /신혼|신생아/.test(t) ? { who: ['new', 'eng', 'sp', 'baby'], req: { inc: [130, 200], asset: 36200, ask: '유형에 따라 소득 기준이 더 낮을 수 있어요. 공고문에서 확인해 주세요.' } } : /청년|대학생|기숙사/.test(t) ? { who: ['yng'], req: { ask: '본인과 부모 소득을 함께 볼 수 있어요. 공고문에서 확인해 주세요.' } } : { req: { ask } };
  return { req: { ask } };
}

/* ── 바꾸기 ── */
const step = (n, a, b) => { const x = date(a), y = date(b); return x ? [n, x, ...(y && y > x ? [y] : [])] : null; };
const end = n => { const s = n.steps[n.steps.length - 1]; return s[2] || s[1]; };
function sale(r) {
  const pl = place(r.HSSPLY_ADRES, r.SUBSCRPT_AREA_CODE_NM); if (!pl) return null;
  const S = [step('특별공급', r.SPSPLY_RCEPT_BGNDE, r.SPSPLY_RCEPT_ENDDE)], near = step(pl.s === '경기' ? '1순위 해당지역' : `1순위 ${pl.s}`, r.GNRL_RNK1_CRSPAREA_RCPTDE, r.GNRL_RNK1_CRSPAREA_ENDDE), far = [[r.GNRL_RNK1_ETC_GG_RCPTDE, r.GNRL_RNK1_ETC_GG_ENDDE], [r.GNRL_RNK1_ETC_AREA_RCPTDE, r.GNRL_RNK1_ETC_AREA_ENDDE]].map(x => step('1순위 그 밖', ...x)).filter(Boolean).sort((a, b) => (b[2] || b[1]).localeCompare(a[2] || a[1]))[0];
  if (near && far && near[1] === far[1]) S.push(['1순위', ...far.slice(1)]); else S.push(near, far);
  S.push(step('2순위', r.GNRL_RNK2_CRSPAREA_RCPTDE || r.GNRL_RNK2_ETC_AREA_RCPTDE, r.GNRL_RNK2_ETC_AREA_ENDDE || r.GNRL_RNK2_CRSPAREA_ENDDE)); let steps = S.filter(Boolean); if (!steps.length) steps = [step('청약', r.RCEPT_BGNDE, r.RCEPT_ENDDE)].filter(Boolean); if (!steps.length) return null;
  const pub = r.HOUSE_DTL_SECD === '03', rent = r.RENT_SECD === '1', hope = r.HOUSE_SECD === '10';
  return { id: 'ah-' + r.PBLANC_NO, key: r, kind: rent ? 'rent' : pub || hope ? 'pub' : 'priv', org: '청약홈', type: rent ? '분양전환 임대' : hope ? '신혼희망타운 공공분양' : pub ? '공공분양' : '민영 분양', ...(hope ? { hope: true } : {}), name: text(r.HOUSE_NM), at: pl.at, g: pl.g, reg: r.SPECLT_RDN_EARTH_AT === 'Y' || r.MDAT_TRGET_AREA_SECD === 'Y' ? 1 : 0, steps, res: date(r.PRZWNER_PRESNATN_DE), units: num(r.TOT_SUPLY_HSHLDCO), ...(rent ? { req: { ask: '살다가 나중에 살 수 있는 임대예요. 조건은 공고문에서 확인해 주세요.' } } : {}), url: link(r.PBLANC_URL, r.HMPG_ADRES) || 'https://www.applyhome.co.kr/', direct: !!link(r.PBLANC_URL) };
}
function left(r, any) {
  const pl = place(r.HSSPLY_ADRES, r.SUBSCRPT_AREA_CODE_NM); if (!pl) return null;
  const steps = [step('특별공급', r.SPSPLY_RCEPT_BGNDE, r.SPSPLY_RCEPT_ENDDE), step(any || !date(r.GNRL_RCEPT_BGNDE) ? '청약' : '일반공급', r.GNRL_RCEPT_BGNDE || r.SUBSCRPT_RCEPT_BGNDE, r.GNRL_RCEPT_ENDDE || r.SUBSCRPT_RCEPT_ENDDE)].filter(Boolean); if (!steps.length) return null;
  const type = any ? '임의공급' : r.HOUSE_SECD === '06' ? '불법행위 재공급' : '무순위(줍줍)';
  return { id: 'ah-' + r.PBLANC_NO, key: r, kind: 'left', org: '청약홈', type, name: text(r.HOUSE_NM), at: pl.at, g: pl.g, reg: pl.reg, steps, res: date(r.PRZWNER_PRESNATN_DE), units: num(r.TOT_SUPLY_HSHLDCO), req: any ? { any: true, ask: '청약통장 없이 신청하는 공고예요. 대상은 공고문에서 확인해 주세요.' } : { ask: '청약통장이 없어도 되지만 사는 곳 조건이 있을 수 있어요. 공고문에서 확인해 주세요.' }, url: link(r.PBLANC_URL, r.HMPG_ADRES) || 'https://www.applyhome.co.kr/', direct: !!link(r.PBLANC_URL) };
}
async function price(n, op) { // 전용 59㎡에 가장 가까운 집의 분양가(만원)
  const rows = (await applyhome(op, { 'cond[HOUSE_MANAGE_NO::EQ]': n.key.HOUSE_MANAGE_NO, 'cond[PBLANC_NO::EQ]': n.key.PBLANC_NO })).map(r => ({ a: parseFloat(r.HOUSE_TY), v: num(r.LTTOT_TOP_AMOUNT) })).filter(x => x.a > 0 && x.v > 1000); if (!rows.length) return;
  const w = rows.sort((x, y) => Math.abs(x.a - 59.9) - Math.abs(y.a - 59.9) || y.v - x.v)[0]; n.price = w.v; n.area = Math.floor(w.a); n.priceNote = '가장 높은 분양가 기준이에요.';
}
const ORG = o => { const t = text(o, 24); return /한국토지주택공사|^LH/.test(t) ? 'LH' : /서울주택도시|^SH/.test(t) ? 'SH' : /경기주택도시|^GH/.test(t) ? 'GH' : /인천도시|^iH/i.test(t) ? 'iH' : t; };
const man = v => Math.round(v / 1e4), range = a => { const x = a.filter(v => v > 0), lo = Math.min(...x), hi = Math.max(...x); return x.length ? lo === hi ? [lo] : [lo, hi] : null; };
function groups(rows, isSale) {
  const old = new Set(rows.map(r => text(r.beforePblancId)).filter(Boolean)), by = new Map(); for (const r of rows) { const id = text(r.pblancId); if (!id || old.has(id) || /취소/.test(r.sttusNm || '')) continue; by.set(id, [...(by.get(id) || []), r]); }
  return [...by].map(([id, g]) => {
    const r = g[0], pls = g.map(x => place(x.fullAdres || `${x.brtcNm} ${x.signguNm}`, x.brtcNm)).filter(Boolean), pl = pls[0], begin = g.map(x => date(x.beginDe)).filter(Boolean).sort()[0], fin = g.map(x => date(x.endDe)).filter(Boolean).sort().pop(); if (!pl || !fin) return null;
    const names = [...new Set(g.map(x => [SIDO[x.brtcNm], text(x.signguNm, 12)].filter(Boolean).join(' ')))], type = text(r.suplyTyNm || (isSale ? '공공분양' : ''), 24) || '공공임대', name = text(r.pblancNm, 80).replace(/_/g, ' ').replace(/\s*(예비)?\s*(입주자)?\s*(추가)?\s*모집\s*(공고문?)?\s*(\(.*\))?$/, '').replace(/\s*(입주자)?\s*모집\s*공고.*$/, '').trim() || text(r.pblancNm, 60), cnt = g.map(x => num(x.sumSuplyCo) || num(x.suplyHoCo)), same = cnt.every(c => c === cnt[0]);
    const n = { id: 'my-' + id, kind: isSale ? 'pub' : 'rent', org: ORG(r.suplyInsttNm), type: /예비/.test(r.pblancNm || '') ? type + ' 예비입주자' : type, name, at: names.length > 2 ? `${names[0]} 외 ${names.length - 1}곳` : names.map((x, i) => i ? x.replace(/^\S+ /, '') : x).join('·'), g: pl.g, reg: pl.reg, steps: [begin && begin < fin ? ['접수', begin, fin] : ['접수' + (begin ? '' : ' 마감'), fin]], res: date(r.przwnerPresnatnDe), units: same ? cnt[0] : cnt.reduce((a, b) => a + b, 0), url: link(r.url, r.pcUrl, r.mobileUrl) || 'https://www.myhome.go.kr/hws/portal/sch/selectRsdtRcritNtcView.do', direct: !!link(r.url, r.pcUrl, r.mobileUrl) };
    if (begin && (Date.parse(fin) - Date.parse(begin)) / 864e5 > 40) { n.always = true; n.steps[0][0] = '계속 접수'; n.more = '오래 열려 있는 공고라 이미 다 찼을 수 있어요. 남은 집이 있는지 먼저 확인해 주세요.'; }
    if (isSale && /신혼희망타운/.test(name)) { n.hope = true; n.type = '신혼희망타운 공공분양'; } if (isSale && /지분적립/.test(name)) n.more = '처음에는 집값의 일부만 내고 나머지 지분을 나눠서 사는 방식이에요.';
    if (isSale) { const p = range(g.map(x => man(num(x.enty) + num(x.prtpay) + num(x.surlus)))); if (p && p[0] > 3000) { n.price = p[p.length - 1]; n.priceNote = '가장 높은 분양가 기준이에요.'; } }
    else { const d = range(g.map(x => man(num(x.rentGtn)))), m = range(g.map(x => man(num(x.mtRntchrg)))); if (d) n.dep = d; if (d && m) n.mon = m; Object.assign(n, rule(type, r.pblancNm || '')); }
    return n;
  }).filter(Boolean);
}

/* ── 실행 ── */
async function main() {
  const prev = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : { list: [] }; if (!KEY) { console.log('인증키가 없어 지난 공고를 그대로 씁니다.'); return; }
  const since = ago(60), list = [], fail = [], ok = [];
  const run = async (name, f) => { try { const a = (await f()).filter(n => n && end(n) >= TODAY); list.push(...a); ok.push(name); console.log(`${name}: ${a.length}개`); } catch (e) { fail.push(name); console.log(`::warning::${name}: 받지 못했어요. ${hide(e.message)}`); } };
  const priced = async (a, op) => { for (const n of a) try { await price(n, op); } catch (e) { console.log(`분양가 없음 ${n.name}: ${hide(e.message)}`); } return a; }, live = a => a.filter(n => n && end(n) >= TODAY);
  await run('청약홈 분양', async () => priced(live((await applyhome('getAPTLttotPblancDetail', { 'cond[RCRIT_PBLANC_DE::GTE]': since })).map(sale)), 'getAPTLttotPblancMdl'));
  await run('청약홈 무순위', async () => priced(live((await applyhome('getRemndrLttotPblancDetail', { 'cond[RCRIT_PBLANC_DE::GTE]': since })).map(r => left(r))), 'getRemndrLttotPblancMdl'));
  await run('청약홈 임의공급', async () => priced(live((await applyhome('getOPTLttotPblancDetail', { 'cond[RCRIT_PBLANC_DE::GTE]': since.replace(/-/g, '') })).map(r => left(r, true))), 'getOPTLttotPblancMdl'));
  for (const [c, s] of [['11', '서울'], ['41', '경기'], ['28', '인천']]) { await run(`마이홈 임대 ${s}`, async () => groups(await myhome('rsdtRcritNtcList', c))); await run(`마이홈 공공분양 ${s}`, async () => groups(await myhome('ltRsdtRcritNtcList', c), true)); }
  if (!ok.length) { console.log('::error::받은 곳이 하나도 없어 지난 공고를 그대로 둡니다. 인증키와 승인 상태를 확인하세요.'); process.exitCode = process.env.STRICT ? 1 : 0; return; }
  // 못 받은 곳은 지난 목록에서 아직 안 끝난 것을 이어 쓴다. 손으로 넣은 공고(manual.json)는 자동 목록에 없을 때만 넣는다
  for (const n of list) delete n.key; const kept = (prev.list || []).filter(n => fail.some(f => f.startsWith('청약홈') ? n.id.startsWith('ah-') : n.id.startsWith('my-')) && end(n) >= TODAY), hand = fs.existsSync(MANUAL) ? JSON.parse(fs.readFileSync(MANUAL, 'utf8')).filter(n => end(n) >= TODAY) : [], out = [], ids = new Set(), names = [];
  const twin = n => names.some(([k, g, e]) => (k === squash(n.name) || k.length > 5 && squash(n.name).length > 5 && (k.includes(squash(n.name)) || squash(n.name).includes(k))) && g === n.g && Math.abs(Date.parse(e) - Date.parse(end(n))) <= 5 * 864e5);
  for (const n of [...list, ...kept, ...hand]) { if (ids.has(n.id) || twin(n)) continue; ids.add(n.id); names.push([squash(n.name), n.g, end(n)]); for (const k of Object.keys(n)) if (n[k] == null || n[k] === 0 && k !== 'reg') delete n[k]; out.push(n); }
  out.sort((a, b) => end(a).localeCompare(end(b)) || a.id.localeCompare(b.id));
  const next = { auto: true, checked: TODAY, miss: fail, list: out }; fs.writeFileSync(OUT, JSON.stringify(next, null, 1) + '\n'); console.log(`모두 ${out.length}개를 저장했어요.${fail.length ? ' 못 받은 곳: ' + fail.join(', ') : ''}`);
}
await main();
