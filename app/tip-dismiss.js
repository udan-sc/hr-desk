'use client';

import { useEffect } from 'react';

/* 용어 툴팁을 Esc로 닫을 수 있게 한다(WCAG 1.4.13). 마우스가 그 용어를 벗어나거나
   포커스가 다른 곳으로 옮겨가면 다시 뜰 수 있게 풀어 준다.
   툴팁은 용어 위쪽으로 열리는데, 용어가 화면 위쪽에 있으면 화면 위에 붙은 상단 막대(1100px 미만) 밑이나
   화면 밖으로 들어가 안 보인다(Shift+Tab으로 올라가면 초점이 늘 막대 바로 아래에 온다) — 그때는 아래로 연다(.tip-down).
   툴팁은 :hover·:focus-visible로 그려진 뒤에야 높이를 잴 수 있어 다음 프레임에 재고 고친다 */
export default function TipDismiss() {
  useEffect(() => {
    const root = document.documentElement;
    const onKey = (e) => {
      if (e.key === 'Escape') root.classList.add('tips-off');
    };
    const onOut = (e) => {
      const t = e.target.closest?.('.term');
      if (t && !t.contains(e.relatedTarget)) root.classList.remove('tips-off');
    };
    const place = (e) => {
      const t = e.target.closest?.('.term');
      if (!t) return;
      requestAnimationFrame(() => {
        const tip = t.querySelector('.tip');
        if (!tip) return;
        t.classList.remove('tip-down');
        if (getComputedStyle(tip).display === 'none') return;
        const bar = document.querySelector('.topbar');
        const top = Math.max(0, bar ? bar.getBoundingClientRect().bottom : 0);
        const p = tip.getBoundingClientRect();
        /* 아래로 열어도 화면 아래로 넘치면(아주 낮은 화면) 그대로 둔다 */
        if (p.top < top && t.getBoundingClientRect().bottom + 6 + p.height <= window.innerHeight) t.classList.add('tip-down');
      });
    };
    const onFocus = (e) => {
      root.classList.remove('tips-off');
      place(e);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mouseout', onOut);
    document.addEventListener('mouseover', place);
    document.addEventListener('focusin', onFocus);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mouseout', onOut);
      document.removeEventListener('mouseover', place);
      document.removeEventListener('focusin', onFocus);
      root.classList.remove('tips-off');
    };
  }, []);
  return null;
}
