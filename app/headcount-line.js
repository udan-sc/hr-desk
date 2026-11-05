'use client';

import { useEffect, useState } from 'react';
import { useHeadcount } from './headcount-context';
import Icon from './nav-icons';

/* 노무법전 머리의 한 줄 인원 상태. 큰 입력 상자(HeadcountBar) 대신 지금 기준만 알리고,
   단추를 누르면 상단 막대의 인원 창(headcount-pill.js)을 연다 — 입력은 그 창 한 곳에서 한다.
   저장값은 hydration 이후에 읽히므로 그 전에는 빈 문장을 감춰 둔 채 같은 높이의 자리만 잡는다(서버 렌더와 첫 렌더가 같게).
   인원이 있을 때의 문장·단추 글자는 더 짧아 폭에 따라 줄 수가 줄어든다 — 읽은 뒤 카드가 줄어 아래 검색창·목록이 당겨지지 않게,
   빈 문장과 '인원 설정' 글자를 같은 칸에 감춰 겹쳐 두어(.hcl-ghost) 높이·단추 폭을 자리 잡을 때와 같게 둔다 */
export default function HeadcountLine() {
  const { headcount, ready } = useHeadcount();
  const set = ready && headcount > 0;
  /* 상단 막대의 인원 창이 열려 있는지 — 알약(headcount-pill.js)이 'hc:state'로 알린다. 같은 창을 여는 단추라 알약과 같은 상태를 단다 */
  const [popOpen, setPopOpen] = useState(false);

  useEffect(() => {
    const onState = (e) => setPopOpen(!!e.detail?.open);
    window.addEventListener('hc:state', onState);
    return () => window.removeEventListener('hc:state', onState);
  }, []);

  /* 연 단추를 함께 넘겨, 창을 Esc로 닫으면 초점이 이 단추로 돌아오게 한다 */
  const open = (e) => {
    window.dispatchEvent(new CustomEvent('hc:open', { detail: { opener: e.currentTarget } }));
  };

  const empty = '우리 회사 상시 근로자 수를 넣으면 적용되는 조문만 가려 볼 수 있습니다.';
  return (
    <div className={`hc-line${ready ? '' : ' wait'}`} aria-hidden={ready ? undefined : true}>
      <Icon name="users" size={16} className="hcl-ic" />
      <p className="hcl-t">
        {set ? (
          <>
            <span>
              우리 회사 상시 <b>{headcount}</b>명 기준으로 적용 여부를 표시합니다.
            </span>
            <span className="hcl-ghost" aria-hidden="true">
              {empty}
            </span>
          </>
        ) : (
          <span>{empty}</span>
        )}
      </p>
      <button
        type="button"
        className="hc-clear hcl-btn"
        aria-haspopup="dialog"
        aria-expanded={popOpen}
        aria-controls={popOpen ? 'hc-pop' : undefined}
        onClick={open}
      >
        {set ? (
          <>
            <span>
              바꾸기<span className="vh"> — 우리 회사 인원</span>
            </span>
            <span className="hcl-ghost" aria-hidden="true">
              인원 설정
            </span>
          </>
        ) : (
          <span>인원 설정</span>
        )}
      </button>
    </div>
  );
}
