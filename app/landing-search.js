'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { asset, BASE_PATH } from '../lib/site';
import { searchIndex, LANDING_INPUT_ID } from '../lib/palette-search';
import Icon from './nav-icons';

/* 첫 화면의 큰 검색창. 상단 막대의 통합 검색(Ctrl K)과 같은 색인·같은 규칙으로 찾고, 결과를 검색창 바로 밑에 펼친다.
   - 접근성: 콤보상자 형식(role=combobox + listbox). 결과 항목은 초점을 받지 않고, 위·아래 화살표로 고르면
     aria-activedescendant가 따라간다. 누를 때 mousedown을 막아 입력칸 초점이 빠지지 않게 한다.
   - Enter는 form 제출로만 처리한다 — 한글 조합 중 Enter가 keydown을 두 번 내는 브라우저에서도 한 번만 이동한다.
   - 자바스크립트가 없으면 form이 그대로 노무법전 전문 검색(/law?q=)으로 간다.
   - 이 화면에서는 Ctrl K와 '/'가 이 칸으로 온다(command-palette.js는 이 칸이 있으면 Ctrl K를 양보한다). */

const EXAMPLES = ['연차', '퇴직금', '주휴수당', '육아휴직', '해고예고', '60조'];

export default function LandingSearch({ examples = EXAMPLES }) {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [items, setItems] = useState(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const loading = useRef(false);
  /* 첫 화면에 하나뿐이라 고정 id를 쓴다 */
  const listId = 'lp-list';
  const hintId = 'lp-hint';

  /* 색인은 검색창을 처음 쓸 때 한 번만 받는다(약 250KB — 첫 화면을 여는 데는 쓰지 않는다) */
  const load = useCallback(() => {
    if (loading.current) return;
    loading.current = true;
    fetch(asset('/palette-index.json'))
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => setItems(Array.isArray(d) ? d : []))
      .catch(() => {
        setItems([]);
        setFailed(true);
      });
  }, []);

  const query = q.trim();
  const hits = items && query ? searchIndex(items, query) : [];
  /* 맨 끝은 늘 노무법전 전문 검색 — 색인에 없는 말도 조문 원문에서 찾는다 */
  const options = query
    ? [
        ...hits,
        {
          g: '전문',
          t: `노무법전에서 “${query}” 전문 검색`,
          d: '조문 원문 내용까지 훑어서 찾습니다',
          h: `/law?q=${encodeURIComponent(query)}`,
          full: true,
        },
      ]
    : [];
  const shown = open && options.length > 0;
  const cur = Math.min(sel, Math.max(options.length - 1, 0));

  const go = (o) => {
    if (!o) return;
    setOpen(false);
    router.push(o.h);
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!query) {
      inputRef.current?.focus();
      return;
    }
    go(options[shown ? cur : 0]);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) setOpen(true);
      else setSel(Math.min(cur + 1, options.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSel(Math.max(cur - 1, 0));
    } else if (e.key === 'Escape' && shown) {
      /* 펼친 결과만 닫는다(입력한 글자는 남김). 한 번 더 누르면 브라우저가 칸을 비운다 */
      e.preventDefault();
      setOpen(false);
    }
  };

  const fill = (word) => {
    setQ(word);
    setSel(0);
    setOpen(true);
    load();
    inputRef.current?.focus();
  };

  /* 고른 항목이 목록 밖으로 나가면 목록 안에서만 따라 굴린다 */
  useEffect(() => {
    const list = listRef.current;
    const el = list?.querySelector('[aria-selected="true"]');
    if (!list || !el) return;
    if (el.offsetTop < list.scrollTop) list.scrollTop = el.offsetTop - 6;
    else if (el.offsetTop + el.offsetHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = el.offsetTop + el.offsetHeight - list.clientHeight + 6;
  }, [cur, shown]);

  /* Ctrl K(맥 Cmd K)와 '/'로 이 칸에 바로 들어온다 */
  useEffect(() => {
    const onKey = (e) => {
      const el = inputRef.current;
      if (!el) return;
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        el.focus();
        el.select();
        return;
      }
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t?.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(t?.tagName || '')) return;
      e.preventDefault();
      el.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  /* 넓은 화면·마우스 환경에서는 들어오자마자 검색창에 커서를 둔다(휴대폰은 자판이 튀어나오므로 두지 않음).
     공유 링크의 #이 있거나 다른 곳에 이미 초점이 있으면 건드리지 않는다 */
  useEffect(() => {
    if (window.location.hash) return;
    if (!window.matchMedia('(min-width: 1100px) and (hover: hover) and (pointer: fine)').matches) return;
    if (document.activeElement && document.activeElement !== document.body) return;
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  let status = '';
  if (shown) {
    if (failed) status = '검색 색인을 불러오지 못했습니다. 아래 전문 검색으로 찾을 수 있습니다.';
    else if (!items) status = '색인을 불러오는 중…';
    else if (!hits.length) status = '바로 가는 항목이 없습니다. 아래 전문 검색으로 조문 원문에서 찾아보세요.';
  }
  const live = shown ? (items ? (hits.length ? `${hits.length}건 찾음` : status) : status) : '';

  return (
    <div className="lp-search">
      <form className="lp-form" role="search" action={`${BASE_PATH}/law/`} method="get" onSubmit={onSubmit}>
        <label className="vh" htmlFor={LANDING_INPUT_ID}>
          조문·판례·실무 질문·계산기 통합 검색
        </label>
        <div className="lp-box">
          <Icon name="search" size={20} stroke={2} />
          <input
            ref={inputRef}
            id={LANDING_INPUT_ID}
            type="search"
            name="q"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setSel(0);
              setOpen(true);
              load();
            }}
            onFocus={() => {
              load();
              setOpen(true);
            }}
            onBlur={() => setOpen(false)}
            onKeyDown={onKeyDown}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={shown}
            aria-controls={listId}
            aria-activedescendant={shown ? `${listId}-${cur}` : undefined}
            aria-describedby={hintId}
            placeholder="무엇이든 찾아보세요"
            autoComplete="off"
            spellCheck="false"
            enterKeyHint="search"
          />
          <button type="submit" className="lp-go">
            <Icon name="search" size={16} stroke={2.2} />
            <span className="lp-go-tx">검색</span>
          </button>
        </div>

        {/* 펼친 결과 — 안을 눌러도 입력칸 초점이 빠지지 않게 mousedown을 막는다 */}
        <div className="lp-pop" hidden={!shown} onMouseDown={(e) => e.preventDefault()}>
          {status && <p className="lp-note">{status}</p>}
          <ul className="lp-list" id={listId} ref={listRef} role="listbox" aria-label="검색 결과">
            {options.map((o, i) => (
              <li
                key={`${o.h}|${o.t}`}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === cur}
                className={`lp-opt${i === cur ? ' on' : ''}${o.full ? ' lp-full' : ''}`}
                onMouseMove={(e) => {
                  /* 실제로 마우스를 움직였을 때만 고른 항목을 바꾼다 — 결과가 가만히 있는 마우스 밑에 펼쳐지거나
                     목록이 굴러갈 때 브라우저가 보내는 움직임 0인 사건으로 키보드 선택을 빼앗지 않게 */
                  if ((e.movementX || e.movementY) && i !== cur) setSel(i);
                }}
                onClick={() => go(o)}
              >
                <span className={`pal-g g-${o.g}`}>{o.g}</span>
                <span className="pal-t">
                  {o.t}
                  {o.d && <span className="pal-d">{o.d}</span>}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </form>

      <div className="lp-ex">
        <span className="lp-ex-l" aria-hidden="true">
          예
        </span>
        {examples.map((w) => (
          <button key={w} type="button" className="lp-chip" onClick={() => fill(w)}>
            <span className="vh">검색어 </span>
            {w}
          </button>
        ))}
      </div>
      <p className="lp-hint" id={hintId}>
        위·아래 화살표로 고르고 Enter로 엽니다. 다른 화면에서도 <kbd>Ctrl</kbd> <kbd>K</kbd>로 바로 찾을 수 있습니다.
      </p>
      <p className="vh" aria-live="polite">
        {live}
      </p>
    </div>
  );
}
