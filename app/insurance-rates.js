import Link from 'next/link';
import {
  INS_ROWS,
  INS_YEAR,
  INS_CHECKED,
  NPS,
  NHIS,
  UE,
  LTC_RATIO,
  LTC_SHARE,
  WORKER_TOTAL,
  NPS_LIMITS_PREV,
  NHIS_LIMITS,
  LEVIES,
  pct,
  rpct,
  won,
} from '../lib/insurance-rates';

/* 4대보험 요율표(서버 부품) — 홈과 노무 계산기에 같은 표를 싣는다. 자료는 lib/insurance-rates.js 한 곳.
   넓은 화면은 표, 800px 이하는 행마다 카드로 쌓고 칸 앞에 이름표(.ins-lbl)를 단다.
   카드로 쌓아도 화면낭독기가 표로 읽게 role을 직접 달고, 이름표는 칸 제목과 겹치니 낭독에서 뺀다(aria-hidden).
   우리 회사 인원과 연결해 구간을 강조하지 않는다 — 고용보험 규모 셈법이 근로기준법과 달라 오해를 부른다. */

const COLS = [
  { key: 'total', label: '요율(전체)' },
  { key: 'worker', label: '근로자' },
  { key: 'employer', label: '사업주' },
];

/* 날짜(2026. 9. 8. · 2026. 7.~2027. 6.분) 안의 공백을 줄바꿈 없는 공백으로 — 줄 끝에서 '2026. 9. / 8.'로 갈라지지 않게 */
const keepDate = (s) => String(s).replace(/(\d\.) (?=\d{1,2}\.)/g, '$1\u00a0');

/* 글 속 금액·요율(410,000원, 0.06%, 0.5%p)과 단위 없는 소수(0.1314)만 숫자 글꼴로 */
const NUM = /(\d[\d,.]*(?:%p|%|원)|\d+\.\d+)/;
function Num({ children }) {
  return keepDate(children)
    .split(NUM)
    .map((s, i) => (i % 2 ? <span key={i} className="mono">{s}</span> : s));
}

/* ↗ 앞은 줄바꿈 없는 공백 — 화살표만 다음 줄로 떨어지지 않게 */
function Ext({ href, className, children }) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="vh"> (새 창)</span>
      {'\u00a0'}
      <span aria-hidden="true">↗</span>
    </a>
  );
}

function Cell({ c, label }) {
  return (
    <td className="ins-num" role="cell">
      <span className="ins-lbl" aria-hidden="true">
        {label}
      </span>
      <span className="ins-val">
        {c.none ? <span className="ins-none">없음</span> : <span className={c.text ? 'ins-v tx' : 'ins-v'}>{c.v}</span>}
        {c.sub ? (
          <span className="ins-sub">
            <Num>{c.sub}</Num>
          </span>
        ) : null}
      </span>
    </td>
  );
}

function Note({ n }) {
  const t = <Num>{n.t}</Num>;
  return (
    <li className={n.muted ? 'muted' : undefined}>
      {!n.href ? t : n.href.startsWith('/') ? <Link href={n.href}>{t}</Link> : <Ext href={n.href}>{t}</Ext>}
      {n.sub ? (
        <span className="ins-sub">
          <Num>{n.sub}</Num>
        </span>
      ) : null}
    </li>
  );
}

export default function InsuranceRates({ id = 'insurance-rates' }) {
  const hid = `${id}-h`;
  return (
    <section className="ins-sec" id={id} aria-labelledby={hid}>
      <div className="hd-sec-head">
        <h2 id={hid}>4대보험 요율</h2>
        <span className="hd-sec-note">
          {INS_YEAR}년 적용 · {INS_CHECKED} 확인
        </span>
      </div>

      <div className="ins-card">
        <table className="ins-table" role="table">
          <caption className="vh">{INS_YEAR}년 4대보험 요율 — 보험별 전체 요율, 근로자·사업주 부담, 참고 사항</caption>
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader">
                보험
              </th>
              {COLS.map((c) => (
                <th key={c.key} scope="col" role="columnheader" className="ins-num">
                  {c.label}
                </th>
              ))}
              <th scope="col" role="columnheader">
                참고
              </th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {INS_ROWS.map((r) => (
              <tr key={r.key} role="row">
                <th scope="row" role="rowheader" className="ins-name">
                  <span className="ins-n">{r.name}</span>
                  {r.part ? <> <span className="ins-part">{r.part}</span></> : null}{' '}
                  <span className="ins-base">{r.base}</span>
                </th>
                {COLS.map((c) => (
                  <Cell key={c.key} c={r[c.key]} label={c.label} />
                ))}
                <td className="ins-ref" role="cell">
                  <span className="ins-lbl" aria-hidden="true">
                    참고
                  </span>
                  {r.tiers ? (
                    <ul className="ins-tiers">
                      {r.tiers.map((t) => (
                        <li key={t.label}>
                          <span>{t.label}</span> <span className="ins-tv">{t.v}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <ul className="ins-notes">
                    {r.notes.map((n) => (
                      <Note key={n.t} n={n} />
                    ))}
                  </ul>
                  <p className="ins-basis">
                    <span className="ins-basis-l">근거</span>
                    {r.basis.map((b) => (
                      <Ext key={b.href} href={b.href}>
                        {b.label}
                      </Ext>
                    ))}
                  </p>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="ins-sum">
          <span className="ins-sum-k">근로자 공제 합계</span>
          <b className="ins-sum-v">약 {pct(WORKER_TOTAL)}</b>
          <span className="ins-sum-f">
            <Num>{`국민연금 ${pct(NPS.worker)} + 건강보험 ${pct(NHIS.worker)} + 장기요양 약\u00a0${pct(LTC_SHARE)}(건강보험료 ×\u00a0${rpct(LTC_RATIO)}) + 고용보험 ${pct(UE.worker)}`}</Num>
          </span>
        </p>
      </div>

      <ul className="ins-foot">
        <li>
          장기요양을 건강보험료에 비율을 곱해 계산하므로 합계는 &lsquo;약&rsquo;입니다. 국민연금(기준소득월액)·건강보험(보수월액)·고용보험({INS_YEAR}년은
          월평균보수)은 곱하는 기준이 그달 급여와 다를 수 있어, 실제 공제액은 급여 ×{'\u00a0'}<span className="mono">{pct(WORKER_TOTAL)}</span>와 다를 수 있습니다.
        </li>
        <li>
          국민연금 기준소득월액 상·하한은 매년 7월에 바뀝니다({keepDate(NPS_LIMITS_PREV.period)}은{' '}
          <span className="mono">{won(NPS_LIMITS_PREV.floor)}</span> ~ <span className="mono">{won(NPS_LIMITS_PREV.ceil)}</span>).
        </li>
        <li>
          건강보험 상·하한은 근로자·사업주 합산 보험료이며 절반씩 냅니다(상한 각{' '}
          <span className="mono">{won(NHIS_LIMITS.cap / 2)}</span> · 하한 각{' '}
          <span className="mono">{won(NHIS_LIMITS.floor / 2)}</span>).
        </li>
        <li>산재보험·고용안정 요율은 업종·규모에 따라 다르고, 같은 업종이라도 개별실적요율 등으로 달라질 수 있으니 공단 고지서로 확인하세요.</li>
        <li>
          {keepDate('2027. 1. 1.')}부터 월별 고용·산재보험료를 전년도 월평균보수가 아니라 그해 월 보수로 매깁니다(법의 요율 조항은 그대로이고, 실업급여
          요율 인상안은 위 표 참고).{' '}
          <Link href="/changes#c-20270101-7">바뀌는 내용 보기</Link>
        </li>
        <li>
          산재보험료와 함께 사업주만 내는 부담금:{' '}
          {LEVIES.map((l, i) => (
            <span key={l.name}>
              {i ? ', ' : ''}
              {l.name} <span className="mono">{l.v}</span>({l.note}, <Ext href={l.href}>{l.src}</Ext>)
            </span>
          ))}
          .
        </li>
      </ul>
    </section>
  );
}
