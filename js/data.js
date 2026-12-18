'use strict';
/* Riders by station and hour, 2022-01-01 to 2026-10-31, taken from v5.hyper. */
window.Data = (function () {
  const DAY = 864e5, T0 = Date.UTC(2022, 0, 1), ix = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - T0) / DAY), END = ix(2026, 10, 31);
  async function load () {
    const r = await fetch('data/hour.bin'); if (!r.ok) throw new Error('data/hour.bin ' + r.status);
    const all = new Uint16Array(await r.arrayBuffer()), N = END + 1, hr = new Map(), day = new Map(), share = new Map();
    const A = ix(2026, 6, 12), B = ix(2026, 9, 6), E0 = ix(2026, 7, 10), E1 = ix(2026, 8, 9), HO = [ix(2026, 7, 17), ix(2026, 8, 17)];
    NAMES.forEach((n, k) => {
      const v = all.subarray(k * N * 20, (k + 1) * N * 20), d = new Float64Array(N); for (let i = 0; i < N; i++) { let t = 0; for (let h = 0; h < 20; h++) t += v[i * 20 + h]; d[i] = t; }
      const s = {}, c = {}; for (const q of ['on0', 'on1', 'off0', 'off1']) { s[q] = new Float64Array(20); c[q] = 0; }
      for (let i = A; i <= B; i++) { const w = new Date(T0 + i * DAY).getUTCDay(), q = (i >= E0 && i <= E1 ? 'on' : 'off') + (w === 0 || w === 6 || HO.includes(i) ? 1 : 0); c[q]++; for (let h = 0; h < 20; h++) s[q][h] += v[i * 20 + h]; }
      for (const q in s) s[q] = s[q].map(x => x / c[q]);
      hr.set(n, v); day.set(n, d); share.set(n, s);
    });
    return { has: true, MIN: 0, MAX: END, mode: 'station', hr, day, share };
  }
  const NAMES = ["가야", "감전", "강서구청", "개금", "거제", "경성대부경대", "고촌", "광안", "괴정", "교대", "구남", "구명", "구서", "구포", "국제금융센터부산은행", "금곡", "금련산", "금사", "낙민", "남산", "남산정", "남양산", "남천", "남포", "낫개", "냉정", "노포", "다대포항", "다대포해수욕장", "당리", "대연", "대저", "대티", "덕천", "덕포", "동대신", "동래", "동매", "동백", "동원", "동의대", "두실", "만덕", "망미", "명륜", "명장", "모덕", "모라", "못골", "문현", "물만골", "미남", "민락", "반여농산물시장", "배산", "범내골", "범어사", "범일", "벡스코", "부산", "부산대", "부산대양산캠퍼스", "부산진", "부암", "부전", "사상", "사직", "사하", "서대신", "서동", "서면", "석대", "센텀시티", "수안", "수영", "수정", "숙등", "시청", "신장림", "신평", "안평", "양산", "양정", "연산", "영산대", "온천장", "윗반송", "율리", "자갈치", "장림", "장산", "장전", "전포", "종합운동장", "좌천", "주례", "중동", "중앙", "증산", "지게골", "체육공원", "초량", "충렬사", "토성", "하단", "해운대", "호포", "화명"];
  return { ix, END, load };
})();
