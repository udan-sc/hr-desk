'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { asset, BASE_PATH } from '../lib/site';
import { searchIndex as search, LANDING_INPUT_ID } from '../lib/palette-search';

/* 통합 검색 (Ctrl+K). 조문·계산기·절차·캘린더 의무·서식·분야를 한 창에서 찾아 이동한다.
   색인(public/palette-index.json)은 빌드 때 구워 두고, 처음 열 때 한 번만 내려받는다.
   찾는 규칙은 첫 화면 검색창과 같이 쓴다(lib/palette-search.js). */

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [items, setItems] = useState(null);
  const [sel, setSel] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  /* 열기 직전 초점(보통 상단 검색 버튼) — 닫으면 그리로 돌려준다(인원 창·서랍과 같게).
     입력칸 autoFocus가 효과(useEffect)보다 먼저 초점을 가져가므로, 여는 순간(누름·Ctrl+K)에 잡아 둔다 */
  const lastFocus = useRef(null);
  const openRef = useRef(false);
  const router = useRouter();
  const path = usePathname();

  /* 화면이 바뀌면 닫는다(인원 창·서랍 메뉴와 같게). 뒤로 가기로 첫 화면에 오면 상단 막대째 감춰지므로,
     열린 채 남으면 창은 안 보이는데 뒤 화면 스크롤 잠금(html.pal-lock)만 남는다 */
  useEffect(() => setOpen(false), [path]);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  /* 어느 페이지에서든 Ctrl+K(맥은 Cmd+K)로 연다.
     첫 화면에는 상단 막대가 없고 큰 검색창이 있으므로 그 검색창이 맡는다(app/landing-search.js) */
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        if (!openRef.current && document.getElementById(LANDING_INPUT_ID)) return;
        e.preventDefault();
        if (!openRef.current) lastFocus.current = document.activeElement;
        setOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  /* 색인은 처음 열 때 한 번만 받는다 */
  useEffect(() => {
    if (!open || items) return;
    fetch(asset('/palette-index.json'))
      .then((r) => (r.ok ? r.json() : []))
      .then(setItems)
      .catch(() => setItems([]));
  }, [open, items]);

  /* 열린 동안 뒤 화면 스크롤 잠금은 body가 아니라 html의 클래스로 건다(CSS html.pal-lock, 1100px 미만에서만).
     html에 overflow-x:clip이 있어 body의 overflow:hidden은 화면 스크롤을 막지 못하고 body 자신을 스크롤 상자로 만든다 —
     그러면 화면 위에 붙은 상단 막대(sticky)가 문서 맨 위 제자리로 튀어 사라진다 */
  useEffect(() => {
    const root = document.documentElement;
    if (open) {
      setQ('');
      setSel(0);
      setTimeout(() => inputRef.current?.focus(), 0);
      /* 스크롤 막대가 폭을 차지하는 PC 창이면 그 자리를 남겨 뒤 화면이 옆으로 밀리지 않게 한다(CSS html.pal-gutter) —
         잠그기 전에 재야 한다. 막대가 없던 짧은 화면·겹쳐 그려지는 휴대폰에는 남기지 않는다 */
      if (window.innerWidth > root.clientWidth) root.classList.add('pal-gutter');
      root.classList.add('pal-lock');
    } else {
      root.classList.remove('pal-lock', 'pal-gutter');
      /* 처음 마운트할 때는 비어 있어 아무 일도 없다. 결과를 골라 다른 화면으로 가면 그 버튼이 없어졌을 수 있어 연결된 것만 */
      const back = lastFocus.current;
      lastFocus.current = null;
      /* preventScroll: 넓은 화면은 상단 막대가 따라오지 않아, 초점을 돌려주며 화면이 맨 위로 튀지 않게 */
      if (back && back !== document.body && back.isConnected) back.focus?.({ preventScroll: true });
    }
    return () => root.classList.remove('pal-lock', 'pal-gutter');
  }, [open]);

  const results = items ? (q.trim() ? search(items, q) : items.filter((it) => it.g === '메뉴')) : [];

  useEffect(() => {
    if (sel >= results.length) setSel(0);
  }, [q, results.length, sel]);

  function go(it) {
    setOpen(false);
    /* 같은 화면 안의 #으로 갈 때는 router.push가 hashchange를 내지 않아 그 화면이 알아채지 못한다(예: /qa에서 다른 질문 고르기) */
    const [p, h] = it.h.split('#');
    const here = window.location.pathname.replace(BASE_PATH, '').replace(/\/$/, '') || '/';
    if (h && (p.replace(/\/$/, '') || '/') === here && !p.includes('?')) {
      /* 이미 같은 #이면 바꿔도 hashchange가 나지 않으므로 직접 알린다 */
      if (window.location.hash.slice(1) === h) window.dispatchEvent(new HashChangeEvent('hashchange'));
      else window.location.hash = h;
      return;
    }
    router.push(it.h);
  }

  function onInputKey(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSel((s) => Math.min(s + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSel((s) => Math.max(s - 1, 0));
    } else if (e.key === 'Enter' && results[sel]) {
      e.preventDefault();
      go(results[sel]);
    }
  }

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [sel]);

  return (
    <>
      {/* 상단 막대의 넓은 검색창 모양 버튼 — 누르거나 Ctrl+K로 통합 검색 창을 연다.
          보이는 글자가 곧 버튼 이름이 되도록 aria-label을 따로 두지 않는다 */}
      <button
        type="button"
        className="pal-trigger"
        onClick={(e) => {
          /* 사파리는 단추를 눌러도 초점을 주지 않으므로 활성 요소 대신 이 단추 자체를 기억한다 */
          lastFocus.current = e.currentTarget;
          setOpen(true);
        }}
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+K Meta+K"
      >
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <span className="pt-label">
          통합 검색<span className="pt-ex"> — 조문·계산기·절차·서식 (예: 연차, 60조, 퇴직금)</span>
        </span>
        <kbd aria-hidden="true">Ctrl K</kbd>
      </button>

      {open && (
        <div className="pal-veil" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div className="pal" role="dialog" aria-modal="true" aria-label="통합 검색">
            <div className="pal-in">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.3-4.3" strokeLinecap="round" />
              </svg>
              <input
                ref={inputRef}
                type="search"
                value={q}
                onChange={(e) => { setQ(e.target.value); setSel(0); }}
                onKeyDown={onInputKey}
                placeholder="조문·계산기·절차·서식 검색…  (예: 연차, 60조, 퇴직금, 성희롱 교육)"
                aria-label="검색어"
                autoComplete="off"
                spellCheck="false"
                autoFocus
              />
              <button type="button" className="pal-esc" onClick={() => setOpen(false)}>esc</button>
            </div>

            <div className="pal-list" ref={listRef} role="listbox" aria-label="검색 결과">
              {!items && <p className="pal-empty">색인을 불러오는 중…</p>}
              {items && q.trim() && results.length === 0 && (
                <p className="pal-empty">
                  일치하는 항목이 없습니다. 다른 말로 바꿔 보거나, 노무법전의 전문 검색을 써 보세요.
                </p>
              )}
              {results.map((it, i) => (
                <button
                  key={`${it.h}-${it.t}`}
                  type="button"
                  role="option"
                  aria-selected={i === sel}
                  className={`pal-item${i === sel ? ' on' : ''}`}
                  onMouseMove={(e) => {
                    /* 실제로 마우스를 움직였을 때만 — 목록이 바뀌거나 굴러가 가만히 있는 마우스 밑으로 항목이 오면
                       브라우저가 움직임 0인 사건을 보내는데, 그때 키보드로 고른 항목을 빼앗지 않게 */
                    if ((e.movementX || e.movementY) && i !== sel) setSel(i);
                  }}
                  onClick={() => go(it)}
                >
                  <span className={`pal-g g-${it.g}`}>{it.g}</span>
                  <span className="pal-t">
                    {it.t}
                    {it.d && <span className="pal-d">{it.d}</span>}
                  </span>
                </button>
              ))}
              {items && q.trim() && (
                <button type="button" className="pal-item pal-more" onClick={() => go({ h: `/law?q=${encodeURIComponent(q.trim())}` })}>
                  <span className="pal-g g-조문">전문</span>
                  <span className="pal-t">노무법전에서 &ldquo;{q.trim()}&rdquo; 전문 검색<span className="pal-d">조문 원문 내용까지 훑어서 찾습니다</span></span>
                </button>
              )}
            </div>

            <div className="pal-foot">
              <span><kbd>↑</kbd><kbd>↓</kbd> 이동</span>
              <span><kbd>Enter</kbd> 열기</span>
              <span><kbd>Esc</kbd> 닫기</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
