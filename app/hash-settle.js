'use client';

import { useEffect } from 'react';

/* 주소에 #이 붙은 채로 페이지를 열면 브라우저가 대상으로 바로 옮기는데, 그 뒤 웹 글꼴이 늦게 들어오며(display:swap)
   위쪽 글 높이가 바뀌어 대상이 상단 막대·목차 밑으로 숨거나 한참 아래에 멈출 수 있다.
   글꼴이 다 들어온 뒤 사용자가 아직 화면을 움직이지 않았으면 같은 대상으로 한 번 더 맞춘다(scroll-margin·scroll-padding을 그대로 따름).
   레이아웃에 한 번만 두므로 처음 열 때만 돈다 — 화면 안 이동은 브라우저·Next가 맞춘다 */
export default function HashSettle() {
  useEffect(() => {
    if (!window.location.hash || !document.fonts?.ready) return;
    let moved = false;
    let alive = true;
    const stop = () => (moved = true);
    const USER = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    USER.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    document.fonts.ready.then(() =>
      requestAnimationFrame(() => {
        if (!alive || moved) return;
        let id = '';
        try {
          id = decodeURIComponent(window.location.hash.slice(1));
        } catch {
          return;
        }
        const el = id && document.getElementById(id);
        if (el) el.scrollIntoView({ block: 'start' });
      })
    );
    return () => {
      alive = false;
      USER.forEach((e) => window.removeEventListener(e, stop));
    };
  }, []);
  return null;
}
