'use client';

import { useEffect, useRef, useState } from 'react';

/* 긴 페이지용 따라다니는 목차. 화면에 들어온 구획을 감시해 현재 위치를 표시한다.
   목차 실제 높이를 --stoc-h 에 넣어 앵커 대상의 scroll-margin과 감시 영역이 목차에 가려지지 않게 맞춘다.
   1100px 미만에서는 목차가 화면 위에 붙은 상단 막대 아래에 붙으므로(CSS top) 감시 영역도 그만큼 더 내린다. */
export default function StickyToc({ items }) {
  const [active, setActive] = useState(null);
  const navRef = useRef(null);

  useEffect(() => {
    const measure = () => {
      const h = navRef.current?.offsetHeight || 48;
      document.documentElement.style.setProperty('--stoc-h', `${h}px`);
      return h;
    };
    let io = null;
    const observe = () => {
      io?.disconnect();
      /* 목차가 붙는 위치(상단 막대 높이, 넓은 화면은 0) + 목차 높이 */
      const top = (navRef.current && parseFloat(getComputedStyle(navRef.current).top)) || 0;
      const h = top + measure();
      const els = items.map((it) => document.getElementById(it.id)).filter(Boolean);
      if (!els.length || typeof IntersectionObserver === 'undefined') return;
      const visible = new Map();
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => visible.set(e.target.id, e.isIntersecting ? e.boundingClientRect.top : null));
          let best = null;
          let bestTop = Infinity;
          visible.forEach((top, id) => {
            if (top !== null && top < bestTop) {
              bestTop = top;
              best = id;
            }
          });
          if (best) setActive(best);
        },
        { rootMargin: `-${h + 8}px 0px -60% 0px`, threshold: 0 }
      );
      els.forEach((el) => io.observe(el));
    };
    observe();
    window.addEventListener('resize', observe);
    return () => {
      io?.disconnect();
      window.removeEventListener('resize', observe);
      document.documentElement.style.removeProperty('--stoc-h');
    };
  }, [items]);

  /* 다른 화면의 링크(조문 화면의 용어 → /terms/#…)로 들어오면 목차 높이를 재기 전(--stoc-h 기본값 56px)에 이미 대상으로 옮겨져 있다.
     목차가 그보다 높으면(641~1099px에서 두 줄로 접히면 72px) 대상 제목 윗부분이 목차 밑에 가린다 —
     위 효과가 높이를 잰 뒤, 대상 윗변이 목차 밑에 걸려 있을 때만 한 번 다시 맞춘다(그사이 사용자가 스크롤했으면 건드리지 않음).
     페이지를 열 때 브라우저의 부드러운 스크롤이 아직 움직이는 중일 수 있어, 바로 한 번 보고 스크롤이 멈춘 뒤(scrollend, 없으면 잠시 뒤) 다시 본다 */
  useEffect(() => {
    const nav = navRef.current;
    let id = '';
    try {
      id = decodeURIComponent(window.location.hash.slice(1));
    } catch {
      return;
    }
    const target = id && document.getElementById(id);
    if (!nav || !target || !(nav.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING)) return;
    let done = false;
    const check = () => {
      if (done) return;
      const n = nav.getBoundingClientRect();
      const top = target.getBoundingClientRect().top;
      if (top >= n.top - 1 && top < n.bottom) {
        done = true;
        target.scrollIntoView({ block: 'start' });
      }
    };
    const stop = () => (done = true);
    check();
    const USER = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    USER.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    window.addEventListener('scrollend', check);
    const t = setTimeout(() => {
      check();
      done = true;
    }, 1200);
    return () => {
      clearTimeout(t);
      USER.forEach((e) => window.removeEventListener(e, stop));
      window.removeEventListener('scrollend', check);
    };
  }, []);

  /* 휴대폰에서는 목차가 한 줄 가로 스크롤이다 — 현재 묶음이 바뀌면 그 링크가 보이도록 목차만 가로로 민다.
     scrollIntoView는 페이지까지 세로로 움직일 수 있어 쓰지 않는다. 오른쪽 흐린 끝(32px)은 비켜 둔다 */
  useEffect(() => {
    const nav = navRef.current;
    const on = nav?.querySelector('.on');
    if (!nav || !on || nav.scrollWidth <= nav.clientWidth) return;
    const left = on.offsetLeft;
    const right = left + on.offsetWidth;
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    if (left < nav.scrollLeft) nav.scrollTo({ left: Math.max(0, left - 16), behavior });
    else if (right > nav.scrollLeft + nav.clientWidth - 32) nav.scrollTo({ left: right - nav.clientWidth + 40, behavior });
  }, [active]);

  return (
    <nav className="stoc" aria-label="목차" ref={navRef}>
      {items.map((it) => (
        <a
          key={it.id}
          className={`tag${active === it.id ? ' on' : ''}`}
          href={`#${encodeURIComponent(it.id)}`}
          aria-current={active === it.id ? 'location' : undefined}
        >
          {it.label}
          {it.count != null && <span className="stoc-n">{it.count}</span>}
        </a>
      ))}
    </nav>
  );
}
