import Link from 'next/link';
import { stats, BASE_DATE } from '../lib/data';
import { precedents, qa } from '../lib/platform';
import { MODULES, NAV_GROUPS, SITE_NAME } from '../lib/modules';
import { INS_YEAR } from '../lib/insurance-rates';
import LandingSearch from './landing-search';
import Icon from './nav-icons';

export const metadata = {
  alternates: { canonical: '/' },
};

/* 사이트 첫 화면(검색 포털형). 주소로 들어오면 늘 이 화면이 먼저 보인다 — 공유 링크로 다른 화면에 바로 들어오면 거치지 않는다.
   사이드 메뉴·상단 막대는 이 화면에서만 감춘다(globals.css '첫 화면' — .shell:has(.landing)).
   배치: 이름·한 줄 소개 → 큰 검색창(통합 검색과 같은 색인) → 수록 자료 수 → 자주 쓰는 메뉴 8칸 → '오늘' 화면 단추 → 다른 메뉴.
   예전 홈('오늘' 대시보드)은 /today로 옮겼다. */

const mod = (slug) => MODULES.find((m) => m.slug === slug);
const fromModule = (slug) => {
  const m = mod(slug);
  return m && { key: slug, href: m.href, name: m.name, tip: m.tip, icon: slug };
};

/* 자주 쓰는 메뉴 8칸(사용자가 고른 시안 A 순서). 4대보험 요율은 메뉴가 아니라 노무 계산기 화면 안의 표로 간다 */
const TILES = [
  fromModule('law'),
  fromModule('cases'),
  fromModule('qa'),
  fromModule('check'),
  fromModule('calc'),
  fromModule('calendar'),
  { key: 'rates', href: '/calc#insurance-rates', name: '4대보험 요율', tip: `${INS_YEAR}년 요율과 근로자·사업주 몫`, icon: 'rates' },
  fromModule('docs'),
].filter(Boolean);

/* 8칸에 없는 나머지 메뉴 — 메뉴 묶음 순서대로 */
const OTHERS = NAV_GROUPS.flatMap((g) => g.items).filter((m) => !TILES.some((t) => t.key === m.slug));

export default function LandingPage() {
  return (
    <main className="landing">
      <div className="lp">
        <header className="lp-head">
          <span className="lp-mk" aria-hidden="true">
            <Icon name="brand" size={28} stroke={2} />
          </span>
          <h1 className="lp-title">{SITE_NAME}</h1>
          <p className="lp-lead">인사·노무 실무, 근거 조문까지 한 번에</p>
        </header>

        <LandingSearch />

        <ul className="lp-stats" aria-label="수록 자료">
          {/* li는 flex(구분 점 때문)라 글자를 span으로 감싼다 — 아니면 '조문 ' 끝의 띄어쓰기가 사라지고 숫자 양옆이 벌어진다 */}
          <li>
            <span>
              조문 <b>{stats.provisions}</b>개
            </span>
          </li>
          <li>
            <span>
              판례 <b>{precedents.length}</b>건
            </span>
          </li>
          {qa.length > 0 && (
            <li>
              <span>
                실무 Q&amp;A <b>{qa.length}</b>선
              </span>
            </li>
          )}
          <li className="lp-base">
            <Icon name="ok" size={14} stroke={2} />
            <span>
              <b>{BASE_DATE}</b> 시행 법령 기준
            </span>
          </li>
        </ul>

        <nav className="lp-tiles" aria-labelledby="lp-tiles-h">
          <h2 id="lp-tiles-h" className="vh">
            자주 쓰는 메뉴
          </h2>
          <ul>
            {TILES.map((t) => (
              <li key={t.key}>
                <Link className="lp-tile" href={t.href}>
                  <span className="lp-ic" aria-hidden="true">
                    <Icon name={t.icon} size={20} stroke={1.9} />
                  </span>
                  <span className="lp-tn">{t.name}</span>
                  <span className="lp-tt">{t.tip}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <Link className="lp-today" href="/today">
          <Icon name="home" size={20} stroke={1.9} />
          <span className="lp-today-tx">
            <b>오늘 할 일 보러 가기</b>
            <small>이번 달 챙길 일 · 곧 시행되는 개정 · 인사노무 소식</small>
          </span>
          <Icon name="arrow" size={18} stroke={2} />
        </Link>

        {OTHERS.length > 0 && (
          <nav className="lp-more" aria-labelledby="lp-more-h">
            <h2 id="lp-more-h" className="lp-more-h">
              다른 메뉴
            </h2>
            <ul>
              {OTHERS.map((m) => (
                <li key={m.slug}>
                  <Link href={m.href}>{m.name}</Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </main>
  );
}
