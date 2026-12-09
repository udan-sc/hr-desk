/* 통합 검색 색인(public/palette-index.json)에서 찾는 규칙 — 상단 막대의 통합 검색 창(app/command-palette.js)과
   첫 화면 검색창(app/landing-search.js)이 같이 쓴다. JSON을 import하지 않는 순수 모듈(클라이언트 번들에 자료가 섞이지 않게).
   항목: { g: 묶음, t: 제목, d: 짧은 설명, k: 추가 검색어, h: 이동 주소 } */

/* 첫 화면 검색창의 id — 이 칸이 화면에 있으면 Ctrl+K는 통합 검색 창 대신 이 칸으로 간다 */
export const LANDING_INPUT_ID = 'lp-q';

export const norm =(s) => (s || '').toLowerCase().replace(/\s+/g, ' ');

/* 띄어쓰기로 나눈 낱말이 모두 들어 있어야 한다. 제목에 있으면 10점, 설명·추가 검색어에 있으면 3점,
   제목이 검색어 전체로 시작하면 6점 더. 점수 순으로 limit건 */
export function searchIndex(items, q, limit = 12) {
  const terms = norm(q).split(' ').filter(Boolean);
  if (!terms.length) return [];
  const scored = [];
  for (const it of items) {
    const title = norm(it.t);
    const rest = norm(`${it.k || ''} ${it.d || ''}`);
    let score = 0;
    let miss = false;
    for (const term of terms) {
      if (title.includes(term)) score += 10;
      else if (rest.includes(term)) score += 3;
      else {
        miss = true;
        break;
      }
    }
    if (miss) continue;
    if (title.startsWith(norm(q))) score += 6;
    scored.push([score, it]);
  }
  scored.sort((a, b) => b[0] - a[0]);
  return scored.slice(0, limit).map(([, it]) => it);
}
