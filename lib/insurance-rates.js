/* 4대보험 요율 — 홈 '4대보험 요율'과 노무 계산기 화면이 함께 쓰는 자료 한 곳.
   숫자는 법령 원문·고시·공단 안내(1차 출처)로 확인한 값만 싣는다. 기준 연도가 바뀌면 이 파일만 고친다.
   요율은 % 단위 숫자. 근로자·사업주 몫은 공식 자료에 적힌 값을 그대로 두고, 비율·합계만 아래에서 계산한다.
   해마다 다시 볼 때(정해지는 때에 맞춰야 1월분 공제에 늦지 않는다):
   8~9월(건강보험료율, 건강보험정책심의위원회) · 10~11월(장기요양보험료율, 장기요양위원회)
   · 12월 말(산재·임금채권·석면 고시, 건강보험 상·하한 고시, 요율 시행령 공포) · 2~3월(국민연금 기준소득월액 상·하한 고시, 7월분부터 적용). */
import { lawGoKrUrl, officialLaw } from './lawlinks.js';

export const INS_YEAR = 2026;
export const INS_CHECKED = '2026. 11. 5.';

/* ── 요율(%) ── */
// 국민연금: 국민연금법 부칙<법률 제20903호> 제4조제1항제1호 — 2026년 기여금·부담금 각 1만분의 475
export const NPS = { total: 9.5, worker: 4.75, employer: 4.75 };
// 건강보험: 국민건강보험법 시행령 제44조제1항(1만분의 719), 법 제76조제1항(근로자·사업주 100분의 50씩)
export const NHIS = { total: 7.19, worker: 3.595, employer: 3.595 };
// 장기요양: 노인장기요양보험법 시행령 제4조(100만분의 9,448) — 소득 대비 요율
export const LTC = { total: 0.9448 };
/* 다음 해 장기요양: 2026. 10. 30. 장기요양위원회 의결 0.9994%(보건복지부 보도자료, 건강보험료 대비 13.90%).
   시행령 제4조 개정 전(2026. 11. 5. 법제처 기준 시행예정본 없음)이라 '의결'로만 적는다. 공포되면 status를 바꾼다.
   2027년 건강보험료율은 7.19% 동결(2026. 9. 8. 의결)이라 비율도 NHIS.total로 나눈다. */
export const LTC_NEXT = {
  year: 2027,
  total: 0.9994,
  status: '2026. 10. 30. 장기요양위원회 의결, 시행령 개정 전',
  href: 'https://www.mohw.go.kr/board.es?mid=a10503010100&bid=0027&act=view&list_no=1492396',
};
// 고용보험 실업급여: 고용산재보험료징수법 시행령 제12조제1항제2호(1천분의 18), 법 제13조(근로자·사업주 2분의 1씩)
export const UE = { total: 1.8, worker: 0.9, employer: 0.9 };
// 고용안정·직업능력개발(사업주만): 같은 시행령 제12조제1항제1호 가~라목
export const SJD = [
  { label: '150명 미만', rate: 0.25 },
  { label: '150명 이상 · 우선지원대상기업', rate: 0.45 },
  { label: '150명 이상 1,000명 미만 · 그 밖의 기업', rate: 0.65 },
  { label: '1,000명 이상 · 그 밖의 기업', rate: 0.85 },
  { label: '국가·지방자치단체 직접 사업(인원 무관)', rate: 0.85 },
];
// 산재보험(사업주만): 고용노동부 고시 제2025-91호 — 업종별 천분율, 출퇴근재해 0.6/1,000, 평균 1.47%(출퇴근재해 포함)
export const WC = { avg: 1.47, commute: 0.06, min: 0.5, minSector: '금융 및 보험업', max: 18.5, maxSector: '석탄광업 및 채석업', sectors: 28 };

/* ── 상·하한(원) ── */
// 국민연금 기준소득월액: 보건복지부 고시 제2026-31호(2026. 7.~2027. 6.분), 직전 고시 제2025-24호(2025. 7.~2026. 6.분)
export const NPS_LIMITS = { floor: 410000, ceil: 6590000, period: '2026. 7.~2027. 6.분' };
export const NPS_LIMITS_PREV = { floor: 400000, ceil: 6370000, period: '2026. 1.~6.분' };
// 건강보험 보수월액보험료(근로자·사업주 합산, 월): 보건복지부 고시 제2025-222호, 2026년 1월분부터
export const NHIS_LIMITS = { cap: 9183480, floor: 20160 };

/* ── 계산 ── */
const round = (n, d) => Math.round(n * 10 ** d) / 10 ** d;
/* 건강보험료 대비 장기요양보험료 비율 = 0.9448 ÷ 7.19 = 0.131404… → 소수점 다섯째자리에서 반올림 0.1314(13.14%).
   (노인장기요양보험법 제9조제1항, 2026. 11. 27. 시행 개정이 이 반올림을 명시. 보건복지부 발표 13.14%와 같다) */
export const LTC_RATIO = round(LTC.total / NHIS.total, 4);
/* 장기요양 근로자·사업주 몫(소득 대비) = 각자 건강보험료율 3.595% × 0.1314 = 0.472383… → 소수점 다섯째자리에서 반올림 0.4724.
   비율을 곱한 값이라 화면에는 '약'을 붙인다 */
export const LTC_SHARE = round(NHIS.worker * LTC_RATIO, 4);
/* 다음 해(의결값) 비율 = 0.9994 ÷ 7.19 = 0.138998… → 다섯째자리에서 반올림 0.1390(보건복지부 발표 13.90%와 같다).
   각 몫 = 3.595% × 0.1390 = 0.499705 → 0.4997(계산값) */
export const LTC_NEXT_RATIO = round(LTC_NEXT.total / NHIS.total, 4);
export const LTC_NEXT_SHARE = round(NHIS.worker * LTC_NEXT_RATIO, 4);
/* 근로자 공제 합계 = 국민연금 4.75 + 건강보험 3.595 + 장기요양(3.595 × 0.1314) + 실업급여 0.9 = 9.717383…
   → 소수점 셋째자리에서 반올림 9.72. 장기요양이 비율 곱셈이라 '약'으로 표시 */
export const WORKER_TOTAL = round(NPS.worker + NHIS.worker + NHIS.worker * LTC_RATIO + UE.worker, 2);

/* ── 표시 ── */
// 소수 넷째자리까지만 두고 끝의 0을 지운다(0.1314 × 100 = 13.139999… 같은 부동소수 꼬리 제거)
export const pct = (n) => `${Number(n.toFixed(4))}%`;
export const won = (n) => `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}원`;
// 건강보험료 대비 비율은 보건복지부 발표처럼 소수 둘째자리까지(0.139 → 13.90%)
export const rpct = (r) => `${(r * 100).toFixed(2)}%`;
// 금액·날짜가 줄 끝에서 갈라지지 않게 붙이는 공백(줄바꿈 없는 공백)
const NB = '\u00a0';
const SJD_MIN = Math.min(...SJD.map((s) => s.rate));
const SJD_MAX = Math.max(...SJD.map((s) => s.rate));
const sjdRange = `${Number(SJD_MIN.toFixed(4))}~${pct(SJD_MAX)}`;

/* 근거 링크 — 법령은 국가법령정보센터 현행 조문, 고시는 발령 기관 원문 */
const JINGSU = '고용산재보험료징수법';
const law = (label, name, article) => ({ label, href: lawGoKrUrl({ law: name, article }) });
const JINGSU_DECREE = officialLaw(JINGSU) + ' 시행령';

/* 표의 행. 칸 값: v(큰 글자) · sub(작은 설명) · none(해당 없음).
   notes: 참고 칸 줄들 — href가 '/'로 시작하면 사이트 안 링크, http면 새 창. muted는 흐린 보조 줄.
   tiers: 규모별 구간 목록. basis: 근거 링크. */
export const INS_ROWS = [
  {
    key: 'nps',
    name: '국민연금',
    base: '기준소득월액에 곱함',
    total: { v: pct(NPS.total) },
    worker: { v: pct(NPS.worker) },
    employer: { v: pct(NPS.employer) },
    notes: [
      { t: `기준소득월액 상·하한 ${won(NPS_LIMITS.floor)} ~ ${won(NPS_LIMITS.ceil)}`, sub: NPS_LIMITS.period },
      { t: '2027년 10.0%(근로자·사업주 각 5.0%) — 법에 정해짐', href: '/changes#c-20270101' },
      {
        t: '이후 해마다 0.5%p씩 올라 2033년 13.0%',
        sub: '법 본문 제88조의 ‘각 6.5%’는 2033년부터 — 그전까지는 부칙 제4조의 연도별 비율이 우선',
        muted: true,
      },
    ],
    basis: [law('국민연금법 부칙(법률 제20903호) 제4조', '국민연금법', '부칙')],
  },
  {
    key: 'nhis',
    name: '건강보험',
    base: '보수월액에 곱함',
    total: { v: pct(NHIS.total) },
    worker: { v: pct(NHIS.worker) },
    employer: { v: pct(NHIS.employer) },
    notes: [
      { t: `월 보험료 상한${NB}${won(NHIS_LIMITS.cap)} · 하한${NB}${won(NHIS_LIMITS.floor)}`, sub: '보수월액보험료, 근로자·사업주 합산' },
      {
        t: `2027년에도 ${pct(NHIS.total)}(2026. 9. 8. 동결 의결)`,
        href: 'https://www.mohw.go.kr/board.es?mid=a10503010100&bid=0027&act=view&list_no=1491824',
      },
    ],
    basis: [law('국민건강보험법 시행령 제44조', '국민건강보험법 시행령', '제44조'), law('국민건강보험법 제76조', '국민건강보험법', '제76조')],
  },
  {
    key: 'ltc',
    name: '장기요양보험',
    base: '건강보험료에 곱함',
    total: { v: pct(LTC.total), sub: `건강보험료의 ${rpct(LTC_RATIO)}` },
    // '건강보험료' / '× 13.14%'에서만 줄이 바뀌게 기호 뒤는 붙인다
    worker: { v: `약 ${pct(LTC_SHARE)}`, sub: `건강보험료 ×${NB}${rpct(LTC_RATIO)}` },
    employer: { v: `약 ${pct(LTC_SHARE)}`, sub: `건강보험료 ×${NB}${rpct(LTC_RATIO)}` },
    notes: [
      {
        t: `급여에서는 건강보험료에 ${rpct(LTC_RATIO)}를 곱해 계산(${INS_YEAR}년)`,
        sub: `2026년 11월분부터 이 비율을 소수점 다섯째자리에서 반올림하도록 법에 명시(${INS_YEAR}년 요율로 ${LTC_RATIO.toFixed(4)}, ${LTC_NEXT.year}년 의결 요율로 ${LTC_NEXT_RATIO.toFixed(4)}). 10월분까지 공단 안내 산식은 ${pct(LTC.total)} ÷ ${pct(NHIS.total)}(반올림 없음)`,
      },
      {
        t: `${LTC_NEXT.year}년 ${pct(LTC_NEXT.total)}(건강보험료의 ${rpct(LTC_NEXT_RATIO)})로 인상 의결`,
        href: LTC_NEXT.href,
        sub: `${LTC_NEXT.status}이라 아직 확정 아님 · 근로자·사업주 각 약 ${pct(LTC_NEXT_SHARE)}(계산값)`,
      },
    ],
    basis: [law('노인장기요양보험법 시행령 제4조', '노인장기요양보험법 시행령', '제4조'), law('노인장기요양보험법 제9조', '노인장기요양보험법', '제9조')],
  },
  {
    key: 'ue',
    name: '고용보험',
    part: '실업급여',
    base: '보수에 곱함',
    total: { v: pct(UE.total) },
    worker: { v: pct(UE.worker) },
    employer: { v: pct(UE.employer) },
    notes: [
      {
        t: '65세 이후 새로 고용된 사람은 실업급여 보험료를 걷지 않음(근로자·사업주 몫 모두)',
        sub: '65세 전부터 피보험자격을 유지하며 계속 고용된 사람은 냄 — 징수법 제13조제3항',
      },
      {
        t: '2027년 2.0%(각 1.0%) 인상안 — 입법예고(~2026. 11. 2.) 끝, 시행령 개정 전이라 아직 확정 아님',
        href: 'https://www.moel.go.kr/info/lawinfo/lawmaking/view.do?bbs_seq=20260900688',
      },
    ],
    basis: [law(`${JINGSU} 시행령 제12조`, JINGSU_DECREE, '제12조'), law(`${JINGSU} 제13조`, JINGSU, '제13조')],
  },
  {
    key: 'sjd',
    name: '고용보험',
    part: '고용안정·직업능력개발',
    base: '사업주만 · 규모별',
    total: { v: sjdRange },
    worker: { none: true },
    employer: { v: sjdRange, sub: '규모별 구간' },
    tiers: SJD.map((s) => ({ label: s.label, v: pct(s.rate) })),
    notes: [{ t: '인원은 전년도 매월 말일 근로자 수의 평균(국내 모든 사업 합산) — 근로기준법의 상시 근로자 수와 셈법이 다름', muted: true }],
    basis: [law(`${JINGSU} 시행령 제12조`, JINGSU_DECREE, '제12조')],
  },
  {
    key: 'wc',
    name: '산재보험',
    base: '사업주만 · 업종별',
    total: { v: '업종별', text: true, sub: `평균 ${pct(WC.avg)}` },
    worker: { none: true },
    // '업종 요율' / '+ 출퇴근재해 0.06%'로만 줄이 바뀌게 뒤 덩어리는 붙인다
    employer: { v: '전액', text: true, sub: `업종 요율 +${NB}출퇴근재해${NB}${pct(WC.commute)}` },
    notes: [
      {
        t: `업종 요율 ${pct(WC.min)}(${WC.minSector}) ~ ${pct(WC.max)}(${WC.maxSector}), ${WC.sectors}개 업종`,
        sub: `여기에 출퇴근재해 ${pct(WC.commute)}(전 업종 같음)를 더함`,
      },
      { t: `평균 ${pct(WC.avg)}는 출퇴근재해를 포함한 전체 평균일 뿐, 우리 회사 요율이 아님`, muted: true },
      { t: '2027년 요율은 발표 후 반영', muted: true },
    ],
    basis: [
      { label: '고용노동부 고시 제2025-91호', href: 'https://www.moel.go.kr/info/lawinfo/instruction/view.do?bbs_seq=20251201757' },
      law(`${JINGSU} 제13조`, JINGSU, '제13조'),
    ],
  },
];

/* 산재보험료와 함께 사업주가 내는 부담금(표 아래 안내) */
export const LEVIES = [
  {
    name: '임금채권부담금',
    v: pct(0.09),
    note: '전 업종',
    href: 'https://www.moel.go.kr/info/lawinfo/instruction/view.do?bbs_seq=20260100011',
    src: '고용노동부 고시 제2025-100호',
  },
  {
    name: '석면피해구제분담금',
    v: pct(0.006),
    note: '상시근로자 20명 미만 사업주는 면제(건설업 제외)',
    href: 'https://www.mcee.go.kr/home/web/public_info/read.do?menuId=10357&publicInfoId=690',
    src: '기후에너지환경부 고시 제2025-25호',
  },
];
