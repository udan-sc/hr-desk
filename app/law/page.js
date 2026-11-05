import BrowseClient from '../browse-client';
import RecentProvisions from '../recent-provisions';
import { browseProvisions, categories, laws, cards, stats, BASE_DATE } from '../../lib/data';

export const metadata = {
  title: '노무법전',
  description: `사업주·인사담당자가 자주 찾는 노동법 핵심 조문 ${stats.provisions}개를 검색하고, 상시 5명 미만 사업장 적용 여부까지 확인합니다.`,
  alternates: { canonical: '/law' },
};

export default function LawPage() {
  return (
    <main>
      <div className="wrap">
        {/* 다른 목록 화면과 같은 머리(.topic-head). 휴대폰에서 첫 조문이 멀어지지 않게 소개는 한 줄로 */}
        <header className="topic-head law-head">
          <div className="eyebrow">노무법전 · {BASE_DATE} 기준</div>
          <h1>노동법 핵심 조문 찾기</h1>
          <p>
            법령 {stats.laws}개에서 자주 찾는 조문 {stats.provisions}개를 모았습니다.
          </p>
        </header>
        <RecentProvisions />
        <BrowseClient
          provisions={browseProvisions}
          categories={categories}
          laws={laws}
          cards={cards}
          baseDate={BASE_DATE}
        />
      </div>
    </main>
  );
}
