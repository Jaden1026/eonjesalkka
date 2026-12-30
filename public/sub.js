/* 청약: 공고 목록과 자격 판정. 2026-12-30에 공식 공고 목록과 보도로 확인해 손으로 적었다.
   공공데이터포털 인증키가 생기면 NOTICES만 API 결과로 바꾸면 된다(청약홈 분양정보, LH 분양임대공고문, 마이홈 모집공고). */
window.SUB = (() => {
const CHECKED = '2026-12-30';
const U = { ah: 'https://www.applyhome.co.kr/', lh: 'https://apply.lh.or.kr/lhapply/apply/wt/wrtanc/selectWrtancList.do?mi=1026', sh: 'https://www.i-sh.co.kr/app/index.do', gm: 'https://www.gmuc.co.kr/', my: 'https://www.myhome.go.kr/hws/portal/sch/selectRsdtRcritNtcView.do' };
// 도시근로자 가구원수별 월평균소득 100%(2026년 적용, 만원)
const INC = [0, 381.3363, 586.627, 816.8429, 880.2202, 932.6985, 990.6263, 1048.5541, 1106.4819];
const HAPPY = { inc: [100, 120], add: true, asset: 34500, car: 4542 };
/* steps: [이름, 시작, 끝]. req.inc: [외벌이 %, 맞벌이 %], inc2가 있으면 inc~inc2 사이는 면적에 따라 다르다. add는 1인 20%p, 2인 10%p 가산 */
const NOTICES = [
  { id: 'lh-juam', kind: 'rent', org: 'LH', type: '신혼희망타운 행복주택', name: '과천주암 C2블록', at: '경기 과천시', g: '과천시', steps: [['접수', '2026-12-28', '2026-12-30']], res: '2027-04-27', units: 342, dep: [20000], mon: [80], who: ['new', 'eng', 'sp'], req: HAPPY, url: U.lh },
  { id: 'sh-miri9', kind: 'rent', org: 'SH', type: '장기전세 미리내집', name: '제9차 아파트형 미리내집', at: '서울 87개 단지', g: '서울', steps: [['접수', '2027-01-04', '2027-01-06']], res: '2027-05-31', units: 823, dep: [42666, 61932], depNote: '새로 짓는 마곡 16단지 기준', who: ['new', 'eng'], req: { live: '서울', own5: true, ask: '소득과 자산 기준은 면적마다 달라요. 공고문에서 확인해 주세요.' }, url: U.sh },
  { id: 'dh-banpo', kind: 'priv', org: '청약홈', type: '민영 분양', name: '디에이치 반포124', at: '서울 서초구 반포동', g: '서울', reg: 1, steps: [['특별공급', '2027-01-04'], ['1순위 서울', '2027-01-05'], ['1순위 그 밖', '2027-01-06'], ['2순위', '2027-01-07']], res: '2027-01-13', units: 1801, price: 240000, area: 59, priceNote: '3.3㎡당 9,768만 원이라 가장 작은 전용 59㎡도 24억 원 안팎으로 보여요.', url: U.ah },
  { id: 'gm-geomo', kind: 'pub', org: '청약홈', type: '공공분양 본청약', name: '시흥거모 A-10블록', at: '경기 시흥시', g: '시흥시', reg: 0, steps: [['청약', '2026-12-21', '2027-01-05']], res: '2027-01-15', url: U.ah, more: '사전청약 당첨자 접수가 함께 들어 있는 일정이에요. 일반 신청 날짜는 공고문에서 확인해 주세요.' },
  { id: 'solencia', kind: 'priv', org: '청약홈', type: '민영 분양', name: '장안 솔렌시아', at: '서울', g: '서울', reg: 1, steps: [['청약', '2026-12-31', '2027-01-06']], res: '2027-01-12', url: U.ah },
  { id: 'cheonggye', kind: 'left', org: '청약홈', type: '무순위(줍줍)', name: '청계 노르웨이숲 15차', at: '서울', g: '서울', steps: [['청약', '2027-01-04', '2027-01-05']], res: '2027-01-08', req: { ask: '무순위는 청약통장이 없어도 되지만 사는 곳 조건이 있을 수 있어요. 공고문에서 확인해 주세요.' }, url: U.ah },
  { id: 'dignity', kind: 'priv', org: '청약홈', type: '민영 분양(조합원 취소분)', name: '영등포자이 디그니티', at: '서울', g: '서울', reg: 1, steps: [['청약', '2027-01-04', '2027-01-06']], res: '2027-01-12', url: U.ah, more: '조합원이 취소한 집만 다시 파는 공고라 물량이 적을 수 있어요.' },
  { id: 'foresthill', kind: 'priv', org: '청약홈', type: '민영 분양', name: '서대문포레스트힐 중앙하이츠', at: '서울 서대문구 홍은동', g: '서울', reg: 1, steps: [['특별공급', '2027-01-04'], ['1순위 서울', '2027-01-05'], ['1순위 그 밖', '2027-01-06'], ['2순위', '2027-01-07']], res: '2027-01-13', units: 77, price: 99600, area: 59, priceNote: '전용 59㎡ 가장 높은 분양가 기준이에요.', url: U.ah, more: '전용 36~84㎡이고 2029년 5월 입주 예정이에요.' },
  { id: 'jinwi', kind: 'priv', org: '청약홈', type: '민영 분양(조합원 취소분)', name: '진위역 서희스타힐스 더 파크뷰', at: '경기 평택시', g: '평택시', reg: 0, steps: [['청약', '2027-01-07', '2027-01-11']], res: '2027-01-18', url: U.ah, more: '조합원이 취소한 집만 다시 파는 공고라 물량이 적을 수 있어요.' },
  { id: 'lh-gongneung', kind: 'rent', org: 'LH', type: '행복주택 예비입주자', name: '서울공릉·서울양원 S1블록', at: '서울 노원구·중랑구', g: '서울', steps: [['접수', '2027-01-04', '2027-01-06']], res: '2027-05-27', units: 228, dep: [3365, 3400], mon: [13, 14], who: ['yng', 'new', 'eng', 'sp', 'old'], req: { ...HAPPY, ask: '청년, 신혼부부 등 어느 계층을 뽑는지는 공고문에서 확인해 주세요.' }, url: U.lh },
  { id: 'lh-yangwon', kind: 'rent', org: 'LH', type: '신혼희망타운 행복주택 예비입주자', name: '서울양원 S2블록', at: '서울 중랑구', g: '서울', steps: [['접수', '2027-01-04', '2027-01-06']], res: '2027-05-27', units: 11, dep: [12000], mon: [47], who: ['new', 'eng', 'sp'], req: HAPPY, url: U.lh },
  { id: 'gm-soha', kind: 'rent', org: '광명도시공사', type: '일자리연계형 행복주택', name: '광명소하', at: '경기 광명시', g: '광명시', steps: [['접수', '2027-01-04', '2027-01-06']], res: '2027-04-02', units: 8, dep: [4556], mon: [10], req: { ask: '일하는 곳이나 직업에 조건이 있는 공고예요. 공고문에서 확인해 주세요.' }, url: U.my },
  { id: 'lh-dangsu', kind: 'rent', org: 'LH', type: '신혼희망타운 행복주택 예비입주자', name: '수원당수 A-5블록', at: '경기 수원시 권선구', g: '수원시', steps: [['접수', '2027-01-05', '2027-01-07']], res: '2027-04-15', units: 120, unitNote: '이 가운데 80명은 주거약자용', dep: [8760, 10400], mon: [37, 44], who: ['new', 'eng', 'sp'], req: HAPPY, url: U.lh, more: '2027년 6월 입주 예정이에요.' },
  { id: 'sh-happy3', kind: 'rent', org: 'SH', type: '행복주택', name: '2026년 3차 행복주택', at: '서울 여러 단지', g: '서울', steps: [['접수', '2027-01-11', '2027-01-13']], res: '2027-05-28', units: 486, dep: [6100, 17000], mon: [24, 65], who: ['yng', 'new', 'eng', 'sp', 'old'], req: HAPPY, url: U.sh, more: '빈집 121가구와 예비입주자 365가구를 함께 뽑아요.' },
  { id: 'sh-long52', kind: 'rent', org: 'SH', type: '장기전세', name: '제52차 장기전세주택', at: '서울 128개 단지', g: '서울', steps: [['1순위', '2027-01-14', '2027-01-15'], ['2순위', '2027-01-18'], ['3·4순위', '2027-01-19']], res: '2027-07-16', units: 1582, depText: '주변 전세의 80% 이하', req: { live: '서울', inc: [105, 140], inc2: [150, 200], asset: 66200, car: 4542, acc: '전용 85㎡ 이하는 청약통장을 얼마나 넣었는지로 순위를 정해요.' }, url: U.sh },
  { id: 'sh-miri-house', kind: 'rent', org: 'SH', type: '신혼·신생아 매입임대', name: '2026년 2차 일반주택형 미리내집', at: '서울 여러 곳', g: '서울', steps: [['접수', '2027-01-20', '2027-01-22']], units: 86, depText: '주변 시세의 60~70%', who: ['new', 'eng', 'sp', 'baby'], req: { inc: [130, 200], asset: 36200 }, url: U.sh },
  { id: 'lh-munsan', kind: 'rent', org: 'LH', type: '50년 공공임대 예비입주자', name: '문산당동1', at: '경기 파주시 문산읍', g: '파주시', steps: [['접수 마감', '2027-01-14']], req: { ask: '소득과 자산 기준은 공고문에서 확인해 주세요.' }, url: U.lh },
  { id: 'ay-youth', kind: 'rent', org: '안양도시공사', type: '청년 행복주택 예비입주자', name: '삼신6차·비산초교', at: '경기 안양시 동안구', g: '안양시', steps: [['선착순 접수', '2026-11-30', '2027-03-31']], units: 13, always: true, dep: [14000, 18000], mon: [55, 72], who: ['yng'], req: { ...HAPPY, ask: '선착순이라 이미 끝났을 수 있어요. 신청 전에 남은 집이 있는지 확인해 주세요.' }, url: U.my },
  { id: 'lh-gunpo', kind: 'rent', org: 'LH', type: '영구임대 예비입주자', name: '군포시 영구임대', at: '경기 군포시', g: '군포시', steps: [['접수', '2027-01-25', '2027-01-29']], res: '2027-06-30', units: 170, dep: [280], mon: [6], req: { low: 70, ask: '생계·의료급여 수급자처럼 대상이 정해진 공고예요. 해당하는지 공고문에서 확인해 주세요.' }, url: U.lh },
  { id: 'gd-central', kind: 'priv', org: '청약홈', type: '민영 분양', name: '검단센트럴원', at: '인천 검단구 당하동', g: '인천', reg: 0, steps: [['특별공급 예정', '2027-01-25']], plan: true, url: U.ah, more: '공고는 1월 15일에 나올 예정이에요.' }
];
// 날짜가 아직 안 정해진 분양
const LATER = [
  { id: 'l-shyouth', kind: 'rent', name: 'SH 2026년 2차 청년 매입임대주택', at: '서울 · 미혼 청년', when: '공고 나옴(12/28)', note: '접수 날짜는 SH 공고문에서 확인해 주세요.' },
  { id: 'l-shsafe', kind: 'rent', name: 'SH 2026년 3차 청년안심주택', at: '서울 · 청년과 신혼부부', when: '공고 나옴(12/28)', note: '접수 날짜는 SH 공고문에서 확인해 주세요.' },
  { id: 'l-pungyang', kind: 'priv', name: '풍양역 대광로제비앙 퍼스티어', at: '경기 남양주시 진접읍', g: '남양주시', reg: 0, when: '2027년 1월 예정', units: 942 },
  { id: 'l-wangsuk', kind: 'pub', name: '남양주 왕숙 공공분양', at: '경기 남양주시', g: '남양주시', reg: 0, when: '2027년 1~4분기', units: 6800, about: true },
  { id: 'l-dangsu', kind: 'pub', name: '수원 당수 공공분양', at: '경기 수원시 권선구', g: '수원시', reg: 0, when: '2027년 2분기', units: 3200, about: true },
  { id: 'l-gwangju', kind: 'priv', name: '경기광주역 롯데캐슬 시그니처 2단지', at: '경기 광주시 쌍령동', g: '광주시', reg: 0, when: '2027년 1월 예정', units: 1249 },
  { id: 'l-seongnam', kind: 'priv', name: '두산위브 더 포레 성남', at: '경기 성남시 중원구', g: '성남시', reg: 1, when: '2027년 1월 예정', units: 836 },
  { id: 'l-gc1', kind: 'priv', name: '디에이치 르블리스', at: '경기 과천시 부림동', g: '과천시', reg: 1, when: '2027년 1월 예정', units: 2829 },
  { id: 'l-gc2', kind: 'priv', name: '써밋 그란디스', at: '경기 과천시 별양동', g: '과천시', reg: 1, when: '2027년 1월 예정', units: 1242 },
  { id: 'l-gy', kind: 'priv', name: '계양신도시 대방엘리움 에듀파크', at: '인천 계양구 병방동', g: '인천', reg: 0, when: '2027년 1월 예정', units: 536 },
  { id: 'l-gangbuk', kind: 'priv', name: '북서울 하늘채 시그니프', at: '서울 강북구 번동', g: '서울', reg: 1, when: '2027년 1월 예정', units: 1242 }
];
const PLACES = [
  ['청약홈', '민영·공공 아파트 분양, 줍줍(무순위), 오피스텔, 공공지원 민간임대. 청약통장 순위도 여기서 봐요.', U.ah],
  ['LH 청약플러스', '전국 공공분양과 행복주택, 국민임대, 매입임대, 전세임대', 'https://apply.lh.or.kr/'],
  ['SH 인터넷청약', '서울 장기전세, 미리내집, 행복주택, 매입임대', U.sh],
  ['GH 주택청약센터', '경기 행복주택, 장기전세, 매입임대', 'https://apply.gh.or.kr/'],
  ['마이홈포털', '국토부가 LH와 지방공사 공공임대 공고를 모아 놓은 곳', 'https://www.myhome.go.kr/'],
  ['iH 인천도시공사', '인천 공공분양과 공공임대', 'https://www.ih.co.kr/'],
  ['시·군 도시공사', '광명·안양처럼 시가 따로 뽑는 행복주택과 청년주택. 공고가 적어서 놓치기 쉬워요.', 'https://housing.gg.go.kr/board/20080700000001/list'],
  ['서울주거포털', '서울 청년안심주택과 서울시 주거지원', 'https://housing.seoul.go.kr/'],
  ['HUG 주택도시보증공사', '집주인 대신 HUG가 세를 놓는 든든전세주택', 'https://www.khug.or.kr/']
];
const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const gap = s => Math.round((day(s) - today()) / 864e5);
const first = n => n.steps[0][1], last = n => { const s = n.steps[n.steps.length - 1]; return s[2] || s[1]; };
const NOWN = { sgl: '미혼', eng: '결혼 예정', new: '결혼함' };
const KO = { new: '신혼부부', eng: '예비 신혼부부', sp: '6살 이하 아이를 키우는 한부모', yng: '대학생·청년', old: '65세 이상', baby: '2살이 안 된 아이가 있는 집' };

/* 자금 탭의 돈(F)과 청약 조건(C)을 합쳐 한 사람의 상황으로 만든다 */
function me(F, C) {
  const marry = C.marry || (F.couple ? F.wed > 0 ? 'eng' : 'new' : 'sgl'), two = marry !== 'sgl', p = two && F.couple ? [F.a, F.b] : [F.a];
  const n = Math.min(8, (two ? 2 : 1) + C.kids), inc = p.reduce((s, x) => s + x.gross, 0) / 12, dual = p.length === 2 && p.every(x => x.gross > 0);
  const fund = p.reduce((s, x) => s + x.dep - x.depLoan + x.cash, 0), asset = fund, who = new Set();
  if (marry === 'eng') who.add('eng'); if (marry === 'new' && (C.yrs < 7 || C.kids && C.young !== 'big')) who.add('new'); if (marry === 'sgl' && C.kids && C.young !== 'big') who.add('sp'); if (C.kids && C.young === 'baby') who.add('baby'); if (marry === 'sgl' && C.age >= 19 && C.age <= 39) who.add('yng'); if (C.age >= 65) who.add('old');
  return { ...C, marry, two, n, inc, dual, pct: Math.round(inc / INC[n] * 100), fund, asset, who, first: F.first };
}
const RANK = { ok: 0, ask: 1, no: 2 }, worst = a => a.reduce((x, y) => RANK[y.s] > RANK[x] ? y.s : x, 'ok');
function income(P, lo, hi, add) {
  const p = add ? P.n === 1 ? 20 : P.n === 2 ? 10 : 0 : 0, k = P.dual ? 1 : 0, L = lo[k] + p, H = (hi || lo)[k] + p, nm = `${P.n}인 ${P.dual ? '맞벌이' : P.two ? '외벌이' : '가구'}`;
  const amt = Math.round(INC[P.n] * H / 100).toLocaleString('ko-KR');
  return { s: P.pct <= L ? 'ok' : P.pct <= H ? 'ask' : 'no', t: `소득이 ${hi ? `면적에 따라 평균의 ${L}~${H}%` : `평균의 ${L}%`} 이하(${nm} 월 ${amt}만 원까지). 지금 ${P.pct}%예요.` };
}
/* 분양: 특별공급과 1순위 가운데 되는 길을 찾는다 */
function routes(n, P) {
  const live = n.steps ? n.steps.filter(s => gap(s[2] || s[1]) >= 0).map(s => s[0]) : [], split = live.some(x => /순위|특별/.test(x)), special = !split || live.some(x => /특별/.test(x)), firstUp = !split || live.some(x => /1순위|특별/.test(x));
  if (n.hope) { const w = ['new', 'eng', 'sp'].filter(x => P.who.has(x)); return P.home ? [{ s: 'no', t: '가족 모두 집이 없어야 해요.' }] : !w.length ? [{ s: 'no', t: '신혼부부, 예비 신혼부부, 6살 이하 아이를 키우는 한부모만 신청할 수 있어요.' }] : P.acc < 6 ? [{ s: 'no', t: '청약통장이 6개월을 넘어야 해요.' }] : P.asset > 36200 ? [{ s: 'no', t: '총자산이 3억 6,200만 원 이하여야 해요.' }] : [{ s: 'ask', t: `${KO[w[0]]} 대상이에요. 소득 기준은 공고문에서 확인해 주세요.` }]; }
  if (!firstUp) return [P.acc ? { s: 'ask', n: '2순위', t: '지금은 2순위만 남았어요. 1순위에서 다 차지 않은 집만 받을 수 있어요.' } : { s: 'no', n: '2순위', t: '지금은 2순위만 남았고 청약통장이 있어야 해요.' }];
  const R = [], need = n.reg ? 24 : 12, pub = n.kind === 'pub', acc = m => P.acc >= m;
  if (P.home) return [{ s: 'no', n: '특별공급', t: '집이 있으면 신청할 수 없어요.' }, { s: 'ask', n: '1순위', t: '집이 있으면 가점이 없고 추첨 물량만 노릴 수 있어요.' }];
  if (P.who.has('new') || P.who.has('eng')) { const e = income(P, pub ? [130, 200] : [140, 160]); R.push(!acc(6) ? { s: 'no', n: '신혼부부 특별공급', t: '청약통장이 6개월을 넘어야 해요.' } : { s: e.s === 'ok' ? 'ok' : pub ? 'no' : 'ask', n: '신혼부부 특별공급', t: e.t + (e.s !== 'ok' && !pub ? ' 넘으면 자산 기준을 보고 추첨으로 뽑아요.' : '') }); }
  if (P.who.has('baby')) R.push({ s: !acc(6) ? 'no' : 'ask', n: '신생아 특별공급', t: !acc(6) ? '청약통장이 6개월을 넘어야 해요.' : '2살이 안 된 아이가 있어 신청 대상이에요. 소득 기준은 공고문에서 확인해 주세요.' });
  if (P.first && pub && !P.two && !P.kids) R.push({ s: 'no', n: '생애최초 특별공급', t: '공공분양은 결혼했거나 아이가 있어야 해요.' });
  else if (P.first && !P.two && !P.kids) R.push({ s: acc(need) ? 'ask' : 'no', n: '생애최초 특별공급', t: acc(need) ? '1인 가구는 일부 물량만 추첨으로 뽑아요.' : `청약통장 1순위(${need / 12}년)가 먼저예요.` });
  else if (P.first) R.push(!acc(need) ? { s: 'no', n: '생애최초 특별공급', t: `청약통장 1순위(${need / 12}년)가 먼저예요.` } : { s: 'ask', n: '생애최초 특별공급', t: '소득세를 5년 넘게 냈는지와 소득 기준을 공고문에서 확인해 주세요.' });
  R.push(!acc(need) ? { s: 'no', n: '1순위', t: `청약통장이 ${need / 12}년을 넘어야 해요.` } : n.reg && !P.head ? { s: 'no', n: '1순위', t: '규제지역이라 세대주만 1순위가 돼요.' } : { s: pub && P.pct > (P.dual ? 200 : 100) ? 'ask' : 'ok', n: '1순위', t: `통장 ${need / 12}년을 채웠어요.${pub ? ' 저축한 금액이 많은 순서로 뽑아요. 전용 60㎡ 이하는 소득과 자산 기준도 있으니 공고문에서 확인해 주세요.' : ' 가점과 추첨으로 나눠 뽑아요.'}` });
  return R.filter(x => special || !/특별공급/.test(x.n)).sort((a, b) => RANK[a.s] - RANK[b.s]);
}
/* 돌려주는 값: { lv 자격, why 이유들, money { s, t } } */
function judge(n, P, ctx) {
  let why = [], lv, won = ctx.won;
  if (n.kind !== 'rent' && n.kind !== 'left') { why = routes(n, P); lv = why[0].s; if (n.plan) { why.unshift({ s: 'ask', t: '아직 공고가 안 나왔어요. 나오면 분양가와 날짜를 다시 확인해 주세요.' }); if (lv === 'ok') lv = 'ask'; } else if (!n.price && lv !== 'no') { why.unshift({ s: 'ask', t: '분양가는 아직 넣지 못했어요. 공고문에서 보고 자금과 맞춰 보세요.' }); lv = 'ask'; } }
  else {
    const q = n.req;
    if (!q.any) why.push(P.home ? { s: 'no', t: '가족 모두 집이 없어야 해요.' } : { s: 'ok', t: '가족 모두 집이 없어요.' });
    if (q.live) why.push(!P.live ? { s: 'ask', t: `공고가 난 날 ${q.live}에 살고 있어야 해요. 사는 곳을 넣어 주세요.` } : P.live === q.live ? { s: 'ok', t: `${q.live}에 살고 있어요.` } : { s: 'no', t: `공고가 난 날 ${q.live}에 살고 있어야 해요.` });
    if (n.who) { const w = n.who.filter(x => P.who.has(x)); why.push(w.length ? { s: 'ok', t: `${KO[w[0]]} 대상이에요.` } : { s: 'no', t: `${n.who.map(x => KO[x]).join(', ')}만 신청할 수 있어요.` }); }
    if (q.own5) why.push(P.own5 ? { s: 'no', t: '부부 모두 5년 안에 집을 가진 적이 없어야 해요.' } : { s: 'ok', t: '최근 5년 동안 집을 가진 적이 없어요.' });
    if (q.inc) why.push(income(P, q.inc, q.inc2, q.add));
    if (q.low) { const e = income(P, [q.low, q.low], null, true); if (e.s === 'no') why.push({ s: 'no', t: `소득이 낮은 가구를 위한 공고예요. 지금 소득은 평균의 ${P.pct}%예요.` }); }
    if (q.mid) { const m = q.mid[P.n]; why.push(!m ? { s: 'ask', t: `${P.n}인 가구 소득 기준은 공고문에서 확인해 주세요.` } : { s: P.inc <= m ? 'ok' : 'no', t: `소득이 월 ${Math.round(m).toLocaleString('ko-KR')}만 원 이하(${P.n}인 가구). 지금 ${Math.round(P.inc).toLocaleString('ko-KR')}만 원이에요.` }); }
    if (q.asset) why.push({ s: P.asset > q.asset ? 'no' : 'ok', t: `총자산 ${won(q.asset)} 원 이하. 자금 탭의 돈은 ${won(P.asset)} 원이에요. 차와 부동산도 더해서 보세요.` });
    if (q.car && P.car) why.push({ s: 'no', t: `차값이 ${won(q.car)} 원 이하여야 해요.` });
    if (q.acc) why.push({ s: 'ask', t: q.acc, soft: true }); if (q.ask) why.push({ s: 'ask', t: q.ask });
    lv = worst(why.filter(x => !x.soft)); why.sort((a, b) => RANK[b.s] - RANK[a.s]);
  }
  let money = null;
  if (n.dep) { const d = n.dep[0]; money = P.fund >= d ? { s: 'ok', t: `모은 돈 ${won(P.fund)} 원으로 ${n.dep[1] ? '가장 낮은 ' : ''}보증금을 낼 수 있어요.` } : { s: 'ask', t: `보증금이 ${won(d - P.fund)} 원 모자라요. 전세대출을 함께 알아봐야 해요.` }; }
  else if (n.price) { const t = ctx.whenBuy(n); money = t === null || t > 60 ? { s: 'no', t: `어림잡아 ${won(n.price)} 원이라 지금 계획으로는 5년 안에 어려워요.` } : { s: 'ok', t: `어림잡아 ${won(n.price)} 원이고 ${ctx.span(t)} 뒤에 살 수 있어요.` }; }
  return { lv, why, money, fit: lv === 'no' || money && money.s === 'no' ? 'no' : lv };
}
/* 내가 볼 만한 유형 */
function kinds(P) {
  const w = [], nw = P.who.has('new') || P.who.has('eng'), i = (l, h, a) => income(P, l, h, a), add = (n, s, t) => w.push({ n, s, t });
  if (P.home) return [{ n: '민영 1순위 추첨', s: 'ask', t: '집이 있으면 공공임대와 특별공급은 어려워요. 민영 분양의 추첨 물량을 보세요.' }];
  if (nw) { const a = i([130, 200]), b = i([140, 160]); add('공공분양 신혼부부 특별공급', P.acc < 6 ? 'no' : a.s, P.acc < 6 ? '청약통장을 6개월 넘게 넣어야 해요.' : a.t); add('민영 신혼부부 특별공급', P.acc < 6 ? 'no' : b.s === 'ok' ? 'ok' : 'ask', P.acc < 6 ? '청약통장을 6개월 넘게 넣어야 해요.' : b.t + (b.s === 'ok' ? '' : ' 넘으면 자산 기준을 보고 추첨해요.')); const m = i([130, 200]); add('신혼·신생아 매입임대(전세형)', m.s, m.t); }
  if (P.who.has('baby')) add('신생아 특별공급', P.acc < 6 ? 'no' : 'ask', P.acc < 6 ? '청약통장을 6개월 넘게 넣어야 해요.' : '2살이 안 된 아이가 있으면 따로 뽑아요. 소득 기준은 공고문에서 확인해 주세요.');
  if (nw || P.who.has('yng') || P.who.has('sp') || P.who.has('old')) { const h = i([100, 120], null, true); add('행복주택', h.s, h.t); }
  const l = i([105, 140], [150, 200]); add('서울 장기전세', P.live === '서울' ? l.s : P.live ? 'no' : 'ask', P.live === '서울' ? l.t : '서울에 살아야 신청할 수 있어요.');
  add('1순위(규제지역)', P.acc >= 24 && P.head ? 'ok' : 'no', P.acc < 24 ? '청약통장이 2년을 넘어야 해요.' : P.head ? '통장 2년과 세대주 조건을 채웠어요.' : '세대주여야 해요.');
  add('1순위(그 밖의 수도권)', P.acc >= 12 ? 'ok' : 'no', P.acc >= 12 ? '통장 1년을 채웠어요.' : '청약통장이 1년을 넘어야 해요.');
  return w.sort((a, b) => RANK[a.s] - RANK[b.s]);
}
const api = { CHECKED, NOTICES, LATER, PLACES, INC, day, gap, first, last, me, judge, kinds, NOWN, auto: false };
const good = n => n && typeof n.id === 'string' && n.name && Array.isArray(n.steps) && n.steps.length && n.steps.every(x => /^\d{4}-\d\d-\d\d$/.test(x[1]) && (!x[2] || /^\d{4}-\d\d-\d\d$/.test(x[2]))) && /^https:\/\//.test(n.url) && (n.kind === 'rent' || n.kind === 'left' ? n.req : true);
api.use = d => { if (!d || !Array.isArray(d.list) || !/^\d{4}-\d\d-\d\d$/.test(d.checked)) return false; api.NOTICES = d.list.filter(good); api.CHECKED = d.checked; api.auto = !!d.auto; const q = s => s.replace(/[^0-9a-z가-힣]/gi, ''); api.LATER = LATER.filter(l => !api.NOTICES.some(n => q(n.name).includes(q(l.name)) || q(l.name).includes(q(n.name)))); return true; };
return api;
})();
