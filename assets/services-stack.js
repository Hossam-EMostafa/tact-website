/* Service line drawings: one looping drawing per service that acts out its sub-services one by one.
   Used twice:
   - Home ([data-ss-root]): one sticky panel per service that stacks over the previous one while scrolling,
     with the side titles and index driven from here.
   - Services page: the drawing next to each service ([data-ss-art][data-ss-scene]); the sub-service being
     drawn is highlighted in the list beside it ([data-ss-list]).
   Texts (titles, briefs, sub-service names) come from the page template in both languages; this file only
   builds the drawings and the motion. Prototype: services-stack-lab.html. */
(() => {
  /* the site runtime can evaluate script tags twice; a second copy would draw every card again */
  if (window.__ssLoaded) return;
  window.__ssLoaded = true;
  let AR = true;
  const INK = "#282829", AC = "#f15d2a", TAU = Math.PI * 2;
  const FONT = "Readex Pro, system-ui, sans-serif";
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const prog = (t, a, b) => clamp((t - a) / (b - a));
  const inOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  const out = (p) => 1 - Math.pow(1 - p, 3);
  const back = (p) => (p <= 0 ? 0 : 1 + 2.70158 * Math.pow(p - 1, 3) + 1.70158 * Math.pow(p - 1, 2));
  const lerp = (a, b, p) => a + (b - a) * p;
  const mix = (a, b, p) => [lerp(a[0], b[0], p), lerp(a[1], b[1], p)];
  const quad = (a, c, b, p) => mix(mix(a, c, p), mix(c, b, p), p);
  const cubic = (a, c1, c2, b, p) => quad(mix(a, c1, p), mix(c1, c2, p), mix(c2, b, p), p);
  const f = (n) => (+n).toFixed(1);
  const fade = (t, loop) => prog(t, 0, 0.25) * (1 - prog(t, loop - 0.7, loop));
  /* stroke-draw a shape from 0 (nothing) to 1 (whole outline) */
  const D = (p) => (p <= 0 ? ' visibility="hidden"' : ` pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${(1 - p).toFixed(4)}"`);
  const L = (w = 2.5, o = 1, c = INK) => ` fill="none" stroke="${c}" stroke-width="${w}" stroke-opacity="${o}" stroke-linecap="round" stroke-linejoin="round"`;
  const LINE = L(), HAIR = L(2, 0.22);
  const W = ` fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"`;
  const T = (x, y, size, txt, o = 0.55, extra = "") => `<text x="${f(x)}" y="${f(y)}" font-size="${size}" fill="${INK}" fill-opacity="${o}" text-anchor="middle" font-family="${FONT}" direction="${AR ? "rtl" : "ltr"}" ${extra}>${txt}</text>`;
  const pop = (x, y, s, inner) => (s <= 0 ? "" : `<g transform="translate(${f(x)} ${f(y)}) scale(${s.toFixed(3)})">${inner}</g>`);
  const person = (x, y, s = 1, c = INK, o = 1) => (s <= 0 ? "" : `<g transform="translate(${f(x)} ${f(y)}) scale(${s.toFixed(3)})" opacity="${o.toFixed(3)}"><circle cy="-12" r="8" fill="${c}"/><path d="M-13 16Q0 -4 13 16"${L(2.5, 1, c)}/></g>`);
  const dot = (p, r, c, o) => (o <= 0.001 ? "" : `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${r}" fill="${c}" opacity="${o.toFixed(3)}"/>`);
  const ring = (x, y, r, o, c = AC, w = 2) => (o <= 0.001 ? "" : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"${L(w, o, c)}/>`);
  const n0 = (v) => Math.round(v).toLocaleString("en");

  /* ------------------------------------------------------------------ *
   * 1. إدارة منصات التواصل الرقمي: the plan is laid out on a calendar,  *
   * it is published to the accounts, and a community grows around it. *
   * ------------------------------------------------------------------ */
  const S1_CAL = [[0, 0, 1], [2, 0, 0], [1, 1, 0], [3, 1, 1], [0, 2, 0], [2, 2, 1], [4, 2, 0], [1, 3, 0], [3, 3, 1]];
  const S1_PH = [760, 620, 480];
  const S1_CC = [205, 250];
  const S1_M = Array.from({ length: 9 }, (_, k) => { const a = (k * TAU) / 9 - Math.PI / 2; return [S1_CC[0] + 150 * Math.cos(a), S1_CC[1] + 132 * Math.sin(a)]; });
  const s1Wire = (cx) => [[930, 172], [880, 58], [cx + 30, 58], [cx, 128]];
  function social(t, id) {
    let s = "";
    /* strategy: a content calendar fills with planned posts */
    s += `<rect x="930" y="90" width="270" height="310" rx="14"${LINE}${D(inOut(prog(t, 0.1, 0.9)))}/>`;
    s += `<line x1="930" y1="140" x2="1200" y2="140"${HAIR}${D(prog(t, 0.6, 1))}/>`;
    s += `<line x1="1176" y1="115" x2="1090" y2="115"${L(5)}${D(prog(t, 0.7, 1.1))}/>`;
    s += `<line x1="1062" y1="115" x2="1030" y2="115"${L(5, 0.3)}${D(prog(t, 0.9, 1.2))}/>`;
    for (let k = 1; k < 5; k++) s += `<line x1="${1200 - k * 54}" y1="140" x2="${1200 - k * 54}" y2="400"${HAIR}${D(prog(t, 0.8 + k * 0.06, 1.3 + k * 0.06))}/>`;
    for (let r = 1; r < 4; r++) s += `<line x1="1200" y1="${140 + r * 65}" x2="930" y2="${140 + r * 65}"${HAIR}${D(prog(t, 0.9 + r * 0.06, 1.4 + r * 0.06))}/>`;
    S1_CAL.forEach(([c, r, a], i) => {
      const p = back(prog(t, 1.5 + i * 0.22, 1.8 + i * 0.22));
      s += pop(1173 - c * 54, 172.5 + r * 65, p, `<rect x="-15" y="-10" width="30" height="20" rx="4" fill="${a ? AC : INK}" fill-opacity="${a ? 1 : 0.75}"/>`);
    });
    /* accounts: the plan is published to three feeds */
    S1_PH.forEach((cx, i) => {
      const w = s1Wire(cx);
      s += `<path d="M${w[0]}C${w[1]} ${w[2]} ${w[3]}"${HAIR} stroke-opacity=".35"${D(inOut(prog(t, 3.7 + i * 0.2, 4.3 + i * 0.2)))}/>`;
    });
    if (t > 4.3) S1_PH.forEach((cx, i) => { const w = s1Wire(cx); [0, 1].forEach((k) => { const u = ((t - 4.3) * 0.6 + k / 2 + i * 0.2) % 1; s += dot(cubic(w[0], w[1], w[2], w[3], u), 5, AC, prog(t, 4.3, 4.6) * Math.sin(Math.PI * u)); }); });
    S1_PH.forEach((cx, i) => {
      s += `<rect x="${cx - 58}" y="130" width="116" height="230" rx="20"${W}${D(inOut(prog(t, 3.6 + i * 0.25, 4.4 + i * 0.25)))}/>`;
      s += `<line x1="${cx - 14}" y1="145" x2="${cx + 14}" y2="145"${L(2.5, 0.4)}${D(prog(t, 4.2 + i * 0.25, 4.5 + i * 0.25))}/>`;
      const s0 = 4.6 + i * 0.35, s1 = s0 + 1.4;
      let feed = "";
      [s0, s1].forEach((sk, k) => {
        const o = prog(t, sk, sk + 0.3);
        if (o <= 0) return;
        const dy = -16 * (1 - out(prog(t, sk, sk + 0.4))) + (k === 0 ? 112 * inOut(prog(t, s1, s1 + 0.5)) : 0);
        const hp = back(prog(t, sk + 0.7, sk + 1));
        feed += `<g transform="translate(0 ${f(dy)})" opacity="${o.toFixed(3)}">
          <rect x="${cx - 44}" y="160" width="88" height="62" rx="6"${L(2, 0.4)}/>
          <path d="M${cx - 38} 214l16 -18l12 12l9 -7l15 13"${L(2, 0.5)}/>
          <circle cx="${cx + 28}" cy="174" r="5" fill="${AC}"/>
          <path d="M${cx + 44} 236H${cx - 16}M${cx + 44} 248H${cx + 4}"${L(2, 0.35)}/>
          ${pop(cx - 32, 243, hp * 0.9, `<path d="M0 5C-9 -2 -6 -11 0 -6C6 -11 9 -2 0 5Z" fill="${AC}"/>`)}
        </g>`;
      });
      if (feed) s += `<g clip-path="url(#${id}-ph${i})">${feed}</g>`;
    });
    /* community: people gather around the brand and keep talking */
    s += `<line x1="420" y1="245" x2="372" y2="245"${HAIR} stroke-dasharray="4 8" opacity="${prog(t, 7.3, 7.6).toFixed(3)}"/>`;
    S1_M.forEach((m, k) => { s += `<line x1="${S1_CC[0]}" y1="${S1_CC[1]}" x2="${f(m[0])}" y2="${f(m[1])}"${HAIR}${D(prog(t, 7.8 + k * 0.1, 8.2 + k * 0.1))}/>`; });
    S1_M.forEach((m, k) => { const n = S1_M[(k + 1) % 9]; s += `<line x1="${f(m[0])}" y1="${f(m[1])}" x2="${f(n[0])}" y2="${f(n[1])}"${L(2, 0.14)}${D(prog(t, 8.8 + k * 0.07, 9.2 + k * 0.07))}/>`; });
    if (t > 9.2) S1_M.forEach((m, k) => { const u = ((t - 9.2) * 0.5 + k * 0.37) % 1; s += dot(mix(S1_CC, m, k % 2 ? u : 1 - u), 5, AC, prog(t, 9.2, 9.5) * Math.sin(Math.PI * u)); });
    [0, 1].forEach((j) => { const p = prog(t, 9.6 + j * 0.9, 10.8 + j * 0.9); if (p > 0 && p < 1) s += ring(S1_CC[0], S1_CC[1], 30 + 80 * out(p), 0.6 * (1 - p)); });
    s += `<circle cx="${S1_CC[0]}" cy="${S1_CC[1]}" r="30"${W}${D(inOut(prog(t, 7.4, 7.9)))}/>`;
    s += pop(S1_CC[0], S1_CC[1], back(prog(t, 7.7, 8)), `<circle r="10" fill="${AC}"/>`);
    S1_M.forEach((m, k) => { s += person(m[0], m[1], 0.85 * back(prog(t, 7.9 + k * 0.1, 8.2 + k * 0.1))); });
    if (t > 8.8) s += T(S1_CC[0], 440, 22, `${n0(lerp(0, 1280, inOut(prog(t, 9, 11.2))))} ${AR ? "تفاعل" : "engagements"}`, 0.6 * prog(t, 8.8, 9.1));
    return `<g opacity="${fade(t, 12).toFixed(3)}">${s}</g>`;
  }
  const socialDefs = (id) => S1_PH.map((cx, i) => `<clipPath id="${id}-ph${i}"><rect x="${cx - 54}" y="152" width="108" height="204" rx="14"/></clipPath>`).join("");

  /* ------------------------------------------------------------------ *
   * 2. صناعة المحتوى الإبداعي: a guide sets the voice, a rough sketch  *
   * becomes a clean idea, it is shot, and the posts get produced.      *
   * ------------------------------------------------------------------ */
  const S2_LINES = [96, 84, 92, 60, 88, 74, 50];
  const S2_TILE = (i) => [292 - (i % 3) * 86, 130 + Math.floor(i / 3) * 86];
  const S2_KIND = [
    `<path d="M-28 24l16 -18l10 10l8 -6l18 14"${L(2, 0.5)}/><circle cx="20" cy="-16" r="5" fill="${AC}"/>`,
    `<path d="M-8 -12L12 0L-8 12Z" fill="${INK}"/>`,
    `<path d="M26 -16H-26M26 -4H-16M26 8H-26M26 20H-6"${L(2, 0.35)}/>`,
    `<circle r="16" fill="${AC}"/>`,
  ];
  function content(t) {
    let s = "";
    /* strategy & guidelines: the brand book opens and writes itself */
    const book = inOut(prog(t, 0.1, 1));
    s += `<path d="M1085 122Q1148 104 1210 118V378Q1148 364 1085 382Z"${W}${D(book)}/>`;
    s += `<path d="M1085 122Q1022 104 960 118V378Q1022 364 1085 382Z"${W}${D(book)}/>`;
    s += `<polygon points="1178,112 1178,154 1186,146 1194,154 1194,114" fill="${AC}" opacity="${prog(t, 2.6, 2.9).toFixed(3)}"/>`;
    s += `<line x1="1166" y1="150" x2="1105" y2="150"${L(5)}${D(prog(t, 0.8, 1.1))}/>`;
    S2_LINES.forEach((w, i) => { s += `<line x1="1192" y1="${178 + i * 24}" x2="${1192 - w}" y2="${178 + i * 24}"${L(2, 0.4)}${D(prog(t, 1 + i * 0.16, 1.3 + i * 0.16))}/>`; });
    [[AC, 1060], [INK, 1028], [null, 996]].forEach(([c, x], i) => {
      const p = back(prog(t, 1.6 + i * 0.12, 1.9 + i * 0.12));
      s += pop(x, 150, p, c ? `<circle r="12" fill="${c}"/>` : `<circle r="12"${HAIR} stroke-opacity=".5"/>`);
    });
    s += `<path d="M1064 200H984"${L(9)}${D(prog(t, 2, 2.3))}/><path d="M1064 226H1000"${L(5, 0.7)}${D(prog(t, 2.1, 2.4))}/><path d="M1064 248H1012"${L(2.5, 0.45)}${D(prog(t, 2.2, 2.5))}/>`;
    s += `<rect x="978" y="270" width="90" height="80" rx="6"${HAIR} stroke-opacity=".45"${D(inOut(prog(t, 2.2, 2.8)))}/>`;
    s += `<rect x="1022" y="280" width="36" height="28" rx="3" fill="${AC}" opacity="${(0.9 * prog(t, 2.6, 2.9)).toFixed(3)}"/>`;
    s += `<path d="M1012 286H988M1012 298H996M1058 326H988M1058 338H1012"${L(2, 0.35)}${D(prog(t, 2.6, 3.1))}/>`;
    /* creative: a rough sketch is redrawn as a clean idea */
    s += `<line x1="946" y1="250" x2="892" y2="250"${HAIR} stroke-dasharray="4 8" opacity="${prog(t, 3.1, 3.4).toFixed(3)}"/>`;
    if (t > 3.2 && t < 3.9) s += dot([lerp(946, 892, inOut(prog(t, 3.2, 3.8))), 250], 5, AC, 1);
    s += `<rect x="640" y="110" width="245" height="280" rx="14"${W}${D(inOut(prog(t, 3.2, 3.9)))}/>`;
    const rough = 1 - prog(t, 4.8, 5.2);
    if (rough > 0) {
      s += `<path d="M862 340C830 210 790 360 760 230S700 150 668 320"${L(2, 0.5)}${D(inOut(prog(t, 3.6, 4.6)))} opacity="${rough.toFixed(3)}"/>`;
      s += `<path d="M820 170c-30 -20 -70 10 -50 40s60 20 60 -15"${L(2, 0.4)}${D(prog(t, 3.9, 4.5))} opacity="${rough.toFixed(3)}"/>`;
    }
    s += `<rect x="664" y="222" width="130" height="120" rx="10"${LINE}${D(inOut(prog(t, 5, 5.6)))}/>`;
    s += `<circle cx="729" cy="282" r="24"${HAIR} stroke-opacity=".5"${D(prog(t, 5.4, 5.8))}/>`;
    s += pop(812, 190, back(prog(t, 4.9, 5.3)), `<circle r="46" fill="${AC}"/>`);
    s += `<line x1="862" y1="368" x2="664" y2="368"${L(6)}${D(prog(t, 5.3, 5.7))}/>`;
    /* visual: the idea is framed, focused and shot */
    s += `<line x1="638" y1="250" x2="602" y2="250"${HAIR} stroke-dasharray="4 8" opacity="${prog(t, 6.1, 6.4).toFixed(3)}"/>`;
    ["M370 150V120H400", "M565 120H595V150", "M595 330V360H565", "M400 360H370V330"].forEach((d, j) => { s += `<path d="${d}"${LINE}${D(prog(t, 6.3 + j * 0.08, 6.7 + j * 0.08))}/>`; });
    s += `<path d="M386 336L440 262L476 298L522 238L580 336"${L(2.5, 0.7)}${D(inOut(prog(t, 6.6, 7.4)))}/>`;
    s += pop(548, 178, back(prog(t, 7.2, 7.5)), `<circle r="15" fill="${AC}"/>`);
    const fo = prog(t, 7.4, 7.6) * (1 - prog(t, 8.6, 8.9));
    if (fo > 0) { const z = lerp(110, 60, inOut(prog(t, 7.5, 7.9))); s += `<rect x="${f(482 - z / 2)}" y="${f(250 - z / 2)}" width="${f(z)}" height="${f(z)}" rx="4"${L(2, fo, AC)}/>`; }
    const fl = prog(t, 8.1, 8.5);
    if (fl > 0 && fl < 1) s += `<rect x="370" y="120" width="225" height="240" fill="${AC}" opacity="${(0.2 * (1 - fl)).toFixed(3)}"/>`;
    /* production: the shot lands in a grid of finished posts */
    const fly = prog(t, 9.2, 9.7);
    if (fly > 0 && fly < 1) { const p = quad([482, 250], [400, 110], S2_TILE(0), inOut(fly)); s += `<rect x="${f(p[0] - 10)}" y="${f(p[1] - 10)}" width="20" height="20" rx="4" fill="${AC}"/>`; }
    let made = 0;
    for (let i = 0; i < 9; i++) {
      const st = 9.6 + i * 0.22, p = back(prog(t, st, st + 0.35));
      if (t >= st + 0.2) made++;
      const [x, y] = S2_TILE(i);
      s += pop(x, y, p, `<rect x="-38" y="-38" width="76" height="76" rx="8"${W} stroke-width="2"/>${S2_KIND[i % 4]}`);
    }
    if (t > 9.6) s += T(206, 398, 22, `${made} ${AR ? "منشورات" : "posts"}`, 0.6 * prog(t, 9.6, 9.9));
    return `<g opacity="${fade(t, 13).toFixed(3)}">${s}</g>`;
  }

  /* ------------------------------------------------------------------ *
   * 3. التغطيات والإنتاج الفني: the event is set, the camera rolls, it *
   * goes out live to screens, and the footage is cut on a timeline.    *
   * ------------------------------------------------------------------ */
  const S3_AUD = [];
  [360, 392, 424].forEach((y, r) => { for (let x = 950 + (r % 2) * 14; x <= 1200; x += 28) S3_AUD.push([x, y]); });
  const S3_W = [[[700, 118], [660, 118], [650, 140], [602, 140]], [[700, 112], [650, 40], [420, 40], [360, 103]]];
  const S3_CLIPS = [[0, 315, 100, 9.8, 0], [0, 421, 130, 10, 1], [0, 557, 88, 10.2, 0], [1, 330, 150, 10.4, 0], [1, 486, 110, 10.6, 0], [2, 315, 210, 10.8, 0], [2, 531, 114, 11, 0]];
  function coverage(t) {
    let s = "";
    /* the event: screen, stage, speaker and the audience filling in */
    s += `<rect x="960" y="80" width="220" height="120" rx="6"${W}${D(inOut(prog(t, 0.1, 0.9)))}/>`;
    s += pop(1060, 140, back(prog(t, 0.9, 1.2)), `<circle r="16" fill="${AC}"/>`);
    s += `<path d="M1160 128H1100M1160 146H1112M1160 164H1104"${L(2, 0.35)}${D(prog(t, 1, 1.4))}/>`;
    s += `<path d="M1000 200V300M1140 200V300"${HAIR}${D(prog(t, 0.7, 1.1))}/>`;
    s += `<path d="M930 300H1210L1192 328H948Z"${W}${D(inOut(prog(t, 0.5, 1.2)))}/>`;
    s += `<path d="M1150 300V250H1190V300"${LINE}${D(prog(t, 1.1, 1.5))}/>`;
    s += `<line x1="1144" y1="250" x2="1196" y2="250"${L(3)}${D(prog(t, 1.3, 1.5))}/>`;
    s += person(1112, 280, back(prog(t, 1.3, 1.6)));
    S3_AUD.forEach(([x, y], k) => { const o = prog(t, 1.6 + k * 0.025, 1.9 + k * 0.025); if (o > 0) s += `<circle cx="${x}" cy="${y}" r="7" fill="${k % 7 === 3 ? AC : INK}" opacity="${((k % 7 === 3 ? 1 : 0.35) * o).toFixed(3)}"/>`; });
    /* production: the camera is built, aimed at the stage and rolling */
    s += `<path d="M872 214L958 92L958 300L872 266Z" fill="${AC}" opacity="${(0.07 * prog(t, 4.8, 5.2)).toFixed(3)}"/>`;
    s += `<path d="M872 214L958 92M872 266L958 300"${HAIR}${D(prog(t, 4.4, 5))}/>`;
    s += `<path d="M755 275L712 410M755 275L798 410M755 275V410"${LINE}${D(inOut(prog(t, 4, 4.7)))}/>`;
    s += `<rect x="700" y="205" width="110" height="70" rx="10"${W}${D(inOut(prog(t, 3.5, 4.1)))}/>`;
    s += `<rect x="712" y="188" width="44" height="17" rx="4"${W}${D(prog(t, 3.9, 4.2))}/>`;
    s += `<rect x="810" y="220" width="34" height="40" rx="5"${W}${D(prog(t, 3.8, 4.2))}/>`;
    s += `<path d="M844 224L872 212V268L844 256"${LINE}${D(prog(t, 4, 4.4))}/>`;
    if (t > 4.6) { const on = (t % 1) < 0.6 ? 1 : 0.25; s += `<circle cx="726" cy="226" r="6" fill="${AC}" opacity="${(on * prog(t, 4.6, 4.8)).toFixed(3)}"/>`; s += T(768, 232, 15, "REC", 0.5 * prog(t, 4.6, 4.8), `font-family="Effra, ${FONT}" letter-spacing="1"`).replace('direction="rtl"', 'direction="ltr"'); }
    /* live: the signal goes out and the screens light up */
    if (t > 6.8) [0, 1, 2].forEach((j) => { const p = ((t - 6.8) * 0.8 + j / 3) % 1, r = 62 + 58 * p; s += `<path d="M${f(755 - r)} 118A${f(r)} ${f(r)} 0 0 1 ${f(755 + r)} 118"${L(2, 0.45 * (1 - p) * prog(t, 6.8, 7.1), AC)}/>`; });
    S3_W.forEach((w, i) => { s += `<path d="M${w[0]}C${w[1]} ${w[2]} ${w[3]}"${HAIR} stroke-opacity=".35"${D(prog(t, 7 + i * 0.1, 7.6 + i * 0.1))}/>`; });
    if (t > 7.6) S3_W.forEach((w, i) => [0, 1].forEach((k) => { const u = ((t - 7.6) * 0.55 + k / 2 + i * 0.25) % 1; s += dot(cubic(w[0], w[1], w[2], w[3], u), 5, AC, prog(t, 7.6, 7.9) * Math.sin(Math.PI * u)); }));
    s += pop(755, 118, back(prog(t, 6.5, 6.9)), `<rect x="-52" y="-18" width="104" height="36" rx="18" fill="${AC}"/><circle cx="34" cy="0" r="5" fill="#fff" opacity="${(t * 1.6) % 1 < 0.5 ? 1 : 0.35}"/><text x="-6" y="6" font-size="17" fill="#fff" text-anchor="middle" font-family="${FONT}" font-weight="600" direction="${AR ? "rtl" : "ltr"}">${AR ? "مباشر" : "LIVE"}</text>`);
    s += `<rect x="430" y="90" width="170" height="105" rx="8"${W}${D(inOut(prog(t, 6.9, 7.5)))}/>`;
    s += `<path d="M412 205H618L604 217H426Z"${W}${D(prog(t, 7.3, 7.7))}/>`;
    s += `<rect x="330" y="105" width="58" height="104" rx="12"${W}${D(inOut(prog(t, 7.1, 7.6)))}/>`;
    s += pop(515, 136, back(prog(t, 7.8, 8.1)), `<circle r="14" fill="${AC}"/>`);
    s += `<line x1="560" y1="174" x2="470" y2="174"${L(2, 0.35)}${D(prog(t, 7.9, 8.3))}/>`;
    s += pop(359, 152, back(prog(t, 8, 8.3)), `<circle r="9" fill="${AC}"/>`);
    if (t > 7.8) s += T(515, 252, 20, `${n0(lerp(0, 12480, inOut(prog(t, 7.8, 9.6))))} ${AR ? "مشاهد" : "views"}`, 0.6 * prog(t, 7.8, 8.1));
    /* editing: the footage is laid out and cut on a timeline */
    s += `<path d="M755 412C755 446 708 444 662 420"${HAIR} stroke-dasharray="4 8" opacity="${prog(t, 9.3, 9.6).toFixed(3)}"/>`;
    s += `<rect x="300" y="300" width="360" height="140" rx="10"${W}${D(inOut(prog(t, 9.4, 10)))}/>`;
    [330, 370, 410].forEach((y, i) => { s += `<line x1="315" y1="${y}" x2="645" y2="${y}"${L(2, 0.12)}${D(prog(t, 9.7 + i * 0.08, 10.1 + i * 0.08))}/>`; });
    S3_CLIPS.forEach(([tr, x, w, st, a]) => {
      const p = out(prog(t, st, st + 0.4));
      if (p <= 0) return;
      s += `<rect x="${x}" y="${f(318 + tr * 40 - (1 - p) * 24)}" width="${w}" height="24" rx="6" fill="${a ? AC : INK}" fill-opacity="${a ? 1 : 0.14}" stroke="${INK}" stroke-opacity=".45" stroke-width="1.5" opacity="${p.toFixed(3)}"/>`;
    });
    const ph = prog(t, 11.1, 11.3);
    if (ph > 0) { const x = lerp(315, 645, inOut(prog(t, 11.2, 12.6))); s += `<g opacity="${ph.toFixed(3)}"><line x1="${f(x)}" y1="306" x2="${f(x)}" y2="434" stroke="${AC}" stroke-width="2.5"/><path d="M${f(x - 7)} 300H${f(x + 7)}L${f(x)} 309Z" fill="${AC}"/></g>`; }
    return `<g opacity="${fade(t, 13).toFixed(3)}">${s}</g>`;
  }

  /* ------------------------------------------------------------------ *
   * 4. الحملات الترويجية: one campaign creative goes out on digital    *
   * platforms, traditional channels and influencers; the reach adds up.*
   * ------------------------------------------------------------------ */
  const S4_DI = [880, 720, 560];
  const s4Wire = (cx) => [[1040, 200], [990, 200], [cx + 110, 100], [cx + 56, 100]];
  const S4_INF = [860, 650, 440];
  const S4_FOL = Array.from({ length: 7 }, (_, k) => { const a = -Math.PI * 0.95 + k * (Math.PI * 0.9 / 6) + (k % 2) * 0.12; const r = 62 + (k % 3) * 12; return [r * Math.cos(a) * 1.25, r * Math.sin(a) * 0.62]; });
  const s4Reach = (t) => 0.9 * inOut(prog(t, 2, 4)) + 0.6 * inOut(prog(t, 5, 7.5)) + 0.9 * inOut(prog(t, 9, 11.2));
  function campaigns(t) {
    let s = "";
    /* reach counter */
    s += T(190, 196, 20, AR ? "الوصول" : "Reach", 0.55 * prog(t, 1, 1.3));
    s += T(190, 262, 54, `${s4Reach(t).toFixed(1)}M`, prog(t, 1.2, 1.5), `font-weight="600" font-family="Effra, ${FONT}"`).replace('direction="rtl"', 'direction="ltr"');
    s += `<line x1="236" y1="288" x2="144" y2="288"${L(4, 1, AC)}${D(prog(t, 1.2, 1.6))}/>`;
    /* digital: the creative is wired out to three platforms */
    S4_DI.forEach((cx, i) => { const w = s4Wire(cx); s += `<path d="M${w[0]}C${w[1]} ${w[2]} ${w[3]}"${HAIR} stroke-opacity=".35"${D(inOut(prog(t, 0.8 + i * 0.2, 1.4 + i * 0.2)))}/>`; });
    if (t > 1.6) S4_DI.forEach((cx, i) => { const w = s4Wire(cx); [0, 1].forEach((k) => { const u = ((t - 1.6) * 0.6 + k / 2 + i * 0.2) % 1; s += dot(cubic(w[0], w[1], w[2], w[3], u), 5, AC, prog(t, 1.6, 1.9) * Math.sin(Math.PI * u)); }); });
    const icons = [
      `<rect x="-55" y="-38" width="110" height="76" rx="8"${W}/><line x1="-55" y1="-20" x2="55" y2="-20"${HAIR}/><circle cx="42" cy="-29" r="3.5" fill="${INK}" opacity=".3"/><circle cx="31" cy="-29" r="3.5" fill="${INK}" opacity=".3"/><path d="M40 -4H-40M40 10H-14M40 24H-28"${L(2, 0.35)}/>`,
      `<rect x="-26" y="-44" width="52" height="88" rx="10"${W}/><rect x="-16" y="-30" width="32" height="30" rx="3" fill="${AC}"/><path d="M16 12H-16M16 24H-4"${L(2, 0.35)}/>`,
      `<rect x="-52" y="-34" width="104" height="68" rx="8"${W}/><path d="M-8 -14L16 0L-8 14Z" fill="${INK}"/>`,
    ];
    S4_DI.forEach((cx, i) => { s += pop(cx, 100, back(prog(t, 1 + i * 0.25, 1.4 + i * 0.25)), icons[i]); });
    S4_DI.forEach((cx, i) => {
      const st = 2.3 + i * 0.35, p = back(prog(t, st, st + 0.3)), q = prog(t, st, st + 0.8);
      if (q > 0 && q < 1) s += ring(cx + 40, 60, 9 + 18 * out(q), 0.7 * (1 - q));
      s += pop(cx + 40, 60, p, `<circle r="9" fill="${AC}"/>`);
    });
    /* traditional: billboard, TV and print */
    const trunk = prog(t, 4, 4.4);
    s += `<line x1="1040" y1="262" x2="420" y2="262"${HAIR} stroke-dasharray="4 8" opacity="${trunk.toFixed(3)}"/>`;
    if (t > 4.4) [0, 1, 2].forEach((k) => { const u = ((t - 4.4) * 0.35 + k / 3) % 1; s += dot([lerp(1040, 420, u), 262], 5, AC, prog(t, 4.4, 4.7) * Math.sin(Math.PI * u)); });
    s += `<path d="M800 305V350M890 305V350"${LINE}${D(prog(t, 4.6, 5))}/>`;
    s += `<rect x="760" y="210" width="170" height="95" rx="4"${W}${D(inOut(prog(t, 4.2, 4.9)))}/>`;
    const sweep = inOut(prog(t, 5, 5.6));
    if (sweep > 0) s += `<rect x="${f(920 - 150 * sweep)}" y="220" width="${f(150 * sweep)}" height="75" rx="2" fill="${AC}"/>`;
    s += `<circle cx="845" cy="257" r="18" fill="#fff" opacity="${prog(t, 5.5, 5.7).toFixed(3)}"/>`;
    s += `<path d="M620 222L600 196M664 222L684 196"${LINE}${D(prog(t, 5.6, 5.9))}/>`;
    s += `<rect x="580" y="222" width="124" height="82" rx="12"${W}${D(inOut(prog(t, 5.2, 5.8)))}/>`;
    s += pop(642, 263, back(prog(t, 6, 6.3)), `<circle r="14" fill="${AC}"/>`);
    s += `<rect x="420" y="218" width="110" height="92" rx="4"${W}${D(inOut(prog(t, 6.2, 6.8)))}/>`;
    s += `<line x1="518" y1="236" x2="432" y2="236"${L(5)}${D(prog(t, 6.6, 6.9))}/>`;
    s += `<path d="M518 256H478M518 270H478M518 284H478M466 256H432M466 270H432M466 284H448"${L(2, 0.35)}${D(prog(t, 6.8, 7.3))}/>`;
    /* influencers: each voice spreads the message to its own followers */
    s += `<path d="M1040 320C1000 320 960 410 910 410"${HAIR} stroke-opacity=".35"${D(prog(t, 8, 8.5))}/>`;
    s += `<line x1="910" y1="410" x2="330" y2="410"${HAIR} stroke-dasharray="4 8" opacity="${prog(t, 8.3, 8.6).toFixed(3)}"/>`;
    S4_INF.forEach((x, i) => {
      if (t > 9) { const p = ((t - 9) * 0.7 + i * 0.3) % 1; s += ring(x, 402, 26 + 50 * p, 0.4 * (1 - p) * prog(t, 9, 9.3)); }
      S4_FOL.forEach(([dx, dy], k) => { const st = 9.2 + i * 0.3 + k * 0.18; s += pop(x + dx, 402 + dy, back(prog(t, st, st + 0.3)), `<circle r="6" fill="${k === 2 ? AC : INK}" fill-opacity="${k === 2 ? 1 : 0.4}"/>`); });
      const p = back(prog(t, 8.4 + i * 0.3, 8.8 + i * 0.3));
      s += pop(x, 402, p, `<circle r="27" fill="#fff" stroke="${AC}" stroke-width="2.5"/><circle cy="-7" r="7.5" fill="${INK}"/><path d="M-14 15C-14 5 -7 2 0 2S14 5 14 15Z" fill="${INK}"/>`);
    });
    /* the campaign creative itself */
    s += `<rect x="1040" y="170" width="160" height="180" rx="14"${W}${D(inOut(prog(t, 0.1, 0.8)))}/>`;
    s += pop(1120, 228, back(prog(t, 0.6, 0.9)), `<circle r="28" fill="${AC}"/>`);
    s += `<path d="M1176 290H1064"${L(3, 0.5)}${D(prog(t, 0.8, 1.1))}/><path d="M1176 312H1096"${L(2, 0.35)}${D(prog(t, 0.9, 1.2))}/>`;
    return `<g opacity="${fade(t, 12).toFixed(3)}">${s}</g>`;
  }

  /* ------------------------------------------------------------------ *
   * 5. القياس والتحليل: monitoring picks up mentions, listening sorts  *
   * them by sentiment, performance is charted, the campaign reported.  *
   * ------------------------------------------------------------------ */
  const R0 = [1080, 220];
  const S5_BL = [[60, -2.4], [95, -1.2], [40, 0.4], [100, 1.1], [75, 2.3], [30, -0.4], [88, 2.9]].map(([r, a]) => [R0[0] + r * Math.cos(a), R0[1] + r * Math.sin(a)]);
  const S5_BX = [800, 720, 640];
  const S5_BIN = [0, 0, 1, 0, 2, 0, 1, 0, 0, 1, 0, 2];
  const S5_CP = [[360, 300], [395, 288], [430, 295], [465, 262], [500, 250], [535, 214], [570, 180]];
  function analytics(t) {
    let s = "";
    /* monitoring: a radar sweeps and picks up mentions */
    [40, 80, 115].forEach((r, j) => { s += `<circle cx="${R0[0]}" cy="${R0[1]}" r="${r}"${HAIR}${D(inOut(prog(t, 0.1 + j * 0.15, 0.8 + j * 0.15)))} transform="rotate(-90 ${R0[0]} ${R0[1]})"/>`; });
    s += `<path d="M965 220H1195M1080 105V335"${L(2, 0.12)}${D(prog(t, 0.5, 1))}/>`;
    const so = prog(t, 0.9, 1.2);
    if (so > 0) {
      const a = t * 2.2, b = a - 0.6, P = (x) => [R0[0] + 115 * Math.cos(x), R0[1] + 115 * Math.sin(x)];
      const pa = P(a), pb = P(b);
      s += `<path d="M${R0[0]} ${R0[1]}L${f(pb[0])} ${f(pb[1])}A115 115 0 0 1 ${f(pa[0])} ${f(pa[1])}Z" fill="${AC}" opacity="${(0.1 * so).toFixed(3)}"/>`;
      s += `<line x1="${R0[0]}" y1="${R0[1]}" x2="${f(pa[0])}" y2="${f(pa[1])}" stroke="${AC}" stroke-width="2.5" stroke-linecap="round" opacity="${so.toFixed(3)}"/>`;
    }
    S5_BL.forEach((b, k) => {
      const st = 1.1 + k * 0.28, q = prog(t, st, st + 0.6);
      if (q > 0 && q < 1) s += ring(b[0], b[1], 6 + 20 * out(q), 1 - q);
      s += dot(b, 6, k % 3 === 0 ? AC : INK, (k % 3 === 0 ? 1 : 0.6) * prog(t, st, st + 0.2));
    });
    s += `<circle cx="${R0[0]}" cy="${R0[1]}" r="6" fill="${INK}" opacity="${prog(t, 0.5, 0.8).toFixed(3)}"/>`;
    if (t > 1) s += T(R0[0], 380, 20, `${n0(lerp(0, 1460, prog(t, 1, 3.2)))} ${AR ? "إشارة" : "mentions"}`, 0.6 * prog(t, 1, 1.3));
    /* listening: every mention is sorted into a sentiment */
    s += `<line x1="610" y1="400" x2="830" y2="400"${HAIR}${D(prog(t, 3.2, 3.6))}/>`;
    (AR ? ["إيجابي", "محايد", "سلبي"] : ["Positive", "Neutral", "Negative"]).forEach((lab, i) => { s += T(S5_BX[i], 432, 18, lab, 0.55 * prog(t, 3.4, 3.7)); });
    const cnt = [0, 0, 0];
    S5_BIN.forEach((bin, k) => {
      const st = 3.4 + k * 0.22, p = prog(t, st, st + 0.9);
      if (p >= 1) { cnt[bin]++; return; }
      if (p <= 0) return;
      const pos = quad([965, 220], [(965 + S5_BX[bin]) / 2, 110], [S5_BX[bin], 250], inOut(p));
      s += pop(pos[0], pos[1], 1, `<g opacity="${(1 - prog(p, 0.85, 1)).toFixed(3)}"><path d="M-15 -10H15A4 4 0 0 1 19 -6V6A4 4 0 0 1 15 10H-2L-9 17V10H-15A4 4 0 0 1 -19 6V-6A4 4 0 0 1 -15 -10Z"${W} stroke-width="2" ${bin === 0 ? `stroke="${AC}"` : ""}/></g>`);
    });
    cnt.forEach((c, i) => { if (c) s += `<rect x="${S5_BX[i] - 23}" y="${400 - c * 20}" width="46" height="${c * 20}" rx="4" fill="${i === 0 ? AC : INK}" fill-opacity="${[1, 0.45, 0.2][i]}"/>`; });
    const tot = cnt[0] + cnt[1] + cnt[2];
    if (tot) s += T(S5_BX[0], 400 - cnt[0] * 20 - 12, 18, `${Math.round((cnt[0] / tot) * 100)}%`, 1, `fill="${AC}" font-weight="600" font-family="Effra, ${FONT}"`).replace(`fill="${INK}" `, "").replace('direction="rtl"', 'direction="ltr"');
    /* performance: the account growth is charted */
    s += `<path d="M350 110V330H590"${L(2, 0.5)}${D(inOut(prog(t, 6.4, 7)))}/>`;
    [165, 220, 275].forEach((y, i) => { s += `<line x1="350" y1="${y}" x2="590" y2="${y}"${L(2, 0.08)}${D(prog(t, 6.6 + i * 0.08, 7 + i * 0.08))}/>`; });
    const area = prog(t, 8, 8.5);
    if (area > 0) s += `<polygon points="${S5_CP.map((p) => p.join(",")).join(" ")} 570,330 360,330" fill="${AC}" opacity="${(0.1 * area).toFixed(3)}"/>`;
    s += `<polyline points="${S5_CP.map((p) => p.join(",")).join(" ")}"${LINE}${D(inOut(prog(t, 6.8, 8.2)))}/>`;
    const end = prog(t, 8.1, 8.4);
    if (end > 0) { s += pop(570, 180, back(end), `<circle r="7" fill="${AC}"/>`); const r = (t * 18) % 22; s += ring(570, 180, 7 + r, 0.5 * (1 - r / 22)); }
    if (t > 7.6) s += T(546, 140, 26, `+${Math.round(lerp(0, 38, inOut(prog(t, 7.6, 9))))}%`, prog(t, 7.6, 7.9), `font-weight="600" font-family="Effra, ${FONT}"`).replace(`fill="${INK}"`, `fill="${AC}"`).replace('direction="rtl"', 'direction="ltr"');
    /* campaign report: the numbers fly into a report that gets signed off */
    [0, 1, 2, 3].forEach((k) => { const p = prog(t, 9.7 + k * 0.2, 10.4 + k * 0.2); if (p > 0 && p < 1) s += dot(quad([570, 180], [380, 50], [180, 210], inOut(p)), 5, AC, 1); });
    s += `<rect x="92" y="107" width="200" height="280" rx="10"${HAIR} stroke-opacity=".3" opacity="${prog(t, 10.8, 11.1).toFixed(3)}"/>`;
    s += `<rect x="80" y="95" width="200" height="280" rx="10"${W}${D(inOut(prog(t, 9.6, 10.3)))}/>`;
    s += `<line x1="262" y1="125" x2="170" y2="125"${L(5)}${D(prog(t, 10.1, 10.4))}/>`;
    s += `<line x1="262" y1="145" x2="205" y2="145"${L(2, 0.35)}${D(prog(t, 10.2, 10.5))}/>`;
    s += `<line x1="100" y1="250" x2="262" y2="250"${HAIR}${D(prog(t, 10.3, 10.6))}/>`;
    [[230, 70, 0], [190, 45, 0], [150, 92, 1]].forEach(([x, h, a], i) => { const hh = h * inOut(prog(t, 10.4 + i * 0.15, 10.8 + i * 0.15)); if (hh > 0) s += `<rect x="${x - 13}" y="${f(250 - hh)}" width="26" height="${f(hh)}" rx="3" fill="${a ? AC : INK}" fill-opacity="${a ? 1 : 0.2}"/>`; });
    s += `<path d="M262 280H110M262 300H140M262 320H120"${L(2, 0.35)}${D(prog(t, 10.8, 11.3))}/>`;
    const q = prog(t, 11.3, 11.7);
    if (q > 0) s += `<g transform="translate(118 342) scale(${(1.5 - 0.5 * out(q)).toFixed(3)})" opacity="${out(q).toFixed(3)}"><circle r="24" fill="#fff" stroke="${AC}" stroke-width="2.5"/><path d="M-9 0l6 7l12 -13"${L(3, 1, AC)}/></g>`;
    return `<g opacity="${fade(t, 13).toFixed(3)}">${s}</g>`;
  }


  /* ------------------------------------------------------------------ *
   * تأسيس وإدارة المراكز الإعلامية: the annual media plan is set, the   *
   * centre's structure starts running, the archive is filed, and the   *
   * team is trained.                                                   *
   * ------------------------------------------------------------------ */
  const M_ROWS = [[150, 0], [96, 1], [124, 0], [70, 1], [110, 0]];
  const M_OB = [690, 770, 850];
  function media(t) {
    let s = "";
    /* strategy & plans: a target, then the year's work laid out on the plan */
    s += `<rect x="990" y="95" width="200" height="280" rx="14"${W}${D(inOut(prog(t, 0.1, 0.8)))}/>`;
    [34, 22, 10].forEach((r, k) => { s += `<circle cx="1090" cy="160" r="${r}"${k === 2 ? L(2.5, 1, AC) : L(2, 0.4)}${D(prog(t, 0.6 + k * 0.15, 1.1 + k * 0.15))}/>`; });
    s += `<line x1="1172" y1="98" x2="1098" y2="154"${L(3, 1, AC)}${D(out(prog(t, 1.2, 1.5)))}/>`;
    const hit = prog(t, 1.5, 2.1);
    if (hit > 0 && hit < 1) s += ring(1090, 160, 10 + 40 * out(hit), 0.7 * (1 - hit));
    s += `<line x1="1170" y1="222" x2="1010" y2="222"${HAIR}${D(prog(t, 1.4, 1.8))}/>`;
    M_ROWS.forEach(([w, a], k) => {
      const y = 246 + k * 24, x0 = 1170 - k * 12, p = out(prog(t, 1.7 + k * 0.2, 2.2 + k * 0.2));
      if (p > 0) s += `<rect x="${f(x0 - w * p)}" y="${y - 7}" width="${f(w * p)}" height="14" rx="7" fill="${a ? AC : INK}" fill-opacity="${a ? 1 : 0.7}"/>`;
    });
    /* operations: the centre's structure is set up and starts running */
    s += `<rect x="725" y="96" width="90" height="44" rx="10"${W}${D(inOut(prog(t, 3.3, 3.8)))}/>`;
    s += pop(770, 118, back(prog(t, 3.7, 4)), `<circle r="8" fill="${AC}"/>`);
    M_OB.forEach((x, k) => {
      const a = 3.8 + k * 0.15;
      s += `<path d="M770 140V180H${x}V210"${HAIR}${D(prog(t, a, a + 0.5))}/>`;
      s += `<rect x="${x - 34}" y="210" width="68" height="44" rx="10"${W}${D(inOut(prog(t, a + 0.3, a + 0.8)))}/>`;
      s += `<path d="M${x + 20} 227H${x - 20}M${x + 20} 239H${x - 6}"${L(2, 0.35)}${D(prog(t, a + 0.7, a + 1))}/>`;
      s += `<line x1="${x}" y1="254" x2="${x}" y2="300"${HAIR}${D(prog(t, a + 0.9, a + 1.2))}/>`;
      s += person(x, 326, 0.9 * back(prog(t, a + 1, a + 1.3)));
    });
    if (t > 5.3) M_OB.forEach((x, k) => {
      const u = ((t - 5.3) * 0.55 + k / 3) % 1;
      const pt = u < 0.4 ? mix([770, 140], [770, 180], u / 0.4) : u < 0.7 ? mix([770, 180], [x, 180], (u - 0.4) / 0.3) : mix([x, 180], [x, 210], (u - 0.7) / 0.3);
      s += dot(pt, 5, AC, prog(t, 5.3, 5.6) * Math.sin(Math.PI * u));
    });
    if (t > 5.6) s += dot([830, 104], 5, AC, prog(t, 5.6, 5.9) * (Math.floor(t * 2) % 2 ? 1 : 0.25));
    /* archiving: photos and files are filed into the archive, then found again */
    s += `<rect x="410" y="180" width="150" height="200" rx="10"${W}${D(inOut(prog(t, 6.4, 7)))}/>`;
    [246, 312].forEach((y, k) => { s += `<line x1="560" y1="${y}" x2="410" y2="${y}"${L(2, 0.5)}${D(prog(t, 6.8 + k * 0.1, 7.1 + k * 0.1))}/>`; });
    [213, 279, 345].forEach((y, k) => { s += `<line x1="500" y1="${y}" x2="470" y2="${y}"${L(4, 0.6)}${D(prog(t, 7 + k * 0.1, 7.2 + k * 0.1))}/>`; });
    for (let k = 0; k < 6; k++) {
      const t0 = 7.2 + k * 0.28, p = prog(t, t0, t0 + 0.7);
      if (p <= 0 || p >= 1) continue;
      const end = [485, 213 + (k % 3) * 66], start = [440 + (k % 2) * 90, 70];
      const pt = quad(start, [start[0], end[1] - 60], end, inOut(p));
      s += `<g transform="translate(${f(pt[0])} ${f(pt[1])}) scale(${(1 - 0.5 * p).toFixed(3)})" opacity="${(1 - prog(p, 0.75, 1)).toFixed(3)}"><rect x="-22" y="-16" width="44" height="32" rx="4" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M-16 10l9 -10l7 7l5 -4l11 7"${L(2, 0.5)}/><circle cx="11" cy="-7" r="3.5" fill="${AC}"/></g>`;
    }
    s += `<rect x="410" y="122" width="150" height="34" rx="17"${W}${D(inOut(prog(t, 8.9, 9.3)))}/>`;
    s += pop(540, 139, back(prog(t, 9.1, 9.35)), `<circle r="7"${L(2.5)}/><line x1="-5" y1="5" x2="-10" y2="10"${L(2.5)}/>`);
    s += `<line x1="520" y1="139" x2="${f(lerp(520, 440, prog(t, 9.2, 9.5)))}" y2="139"${L(2, 0.35)} opacity="${prog(t, 9.2, 9.25).toFixed(3)}"/>`;
    s += `<rect x="414" y="250" width="142" height="58" rx="6"${L(2.5, 1, AC)}${D(prog(t, 9.3, 9.7))}/>`;
    /* training: a session at the board, and each member's skills grow */
    s += `<rect x="150" y="100" width="170" height="130" rx="10"${W}${D(inOut(prog(t, 9.7, 10.2)))}/>`;
    s += `<path d="M190 230L178 272M280 230L292 272"${L(2.5)}${D(prog(t, 10, 10.3))}/>`;
    s += `<path d="M166 208L200 188L234 196L268 160L304 130"${L(3, 1, AC)}${D(prog(t, 10.3, 11))}/>`;
    s += person(112, 214, 1.1 * back(prog(t, 10.1, 10.4)));
    s += `<line x1="126" y1="200" x2="152" y2="178"${L(2.5)}${D(prog(t, 10.4, 10.6))}/>`;
    [175, 235, 295].forEach((x, k) => {
      s += person(x, 344, 0.85 * back(prog(t, 10.6 + k * 0.12, 10.9 + k * 0.12)));
      const a = 11.2 + k * 0.25;
      s += `<line x1="${x + 20}" y1="384" x2="${x - 20}" y2="384"${L(4, 0.15)}${D(prog(t, a - 0.3, a))}/>`;
      const g = out(prog(t, a, a + 0.8));
      if (g > 0) s += `<line x1="${x + 20}" y1="384" x2="${f(x + 20 - 40 * g * [0.9, 0.7, 1][k])}" y2="384"${L(4, 1, AC)}/>`;
    });
    return `<g opacity="${fade(t, 13).toFixed(3)}">${s}</g>`;
  }

  /* ------------------------------------------------------------------ *
   * العلاقات العامة: the release reaches the outlets, the conference    *
   * fills, the spokesperson is coached, a crisis is contained, and the *
   * organisation stays linked to its partners.                         *
   * ------------------------------------------------------------------ */
  const P_OUT = [[1080, 370], [1130, 370], [1180, 370]];
  const P_ICON = [
    `<rect x="-5" y="-12" width="10" height="16" rx="5" fill="${INK}"/><path d="M-9 0A9 9 0 0 0 9 0M0 9V13"${L(2)}/>`,
    `<path d="M-9 -9H9V9H-9ZM-5 -4H5M-5 1H5M-5 5H2"${L(2)}/>`,
    `<path d="M-11 -8H11V8H-11Z"${L(2)}/><circle r="4" fill="${AC}"/>`,
  ];
  const P_NODE = [[100, 120], [256, 120], [100, 370], [256, 370]];
  function pr(t) {
    let s = "";
    /* media relations: a press release goes out to the outlets */
    s += `<rect x="1070" y="96" width="120" height="160" rx="10"${W}${D(inOut(prog(t, 0.1, 0.7)))}/>`;
    s += `<line x1="1172" y1="124" x2="1110" y2="124"${L(5)}${D(prog(t, 0.6, 0.9))}/>`;
    [148, 166, 184, 202, 220].forEach((y, k) => { s += `<line x1="1172" y1="${y}" x2="${[1088, 1100, 1092, 1120, 1104][k]}" y2="${y}"${L(2, 0.35)}${D(prog(t, 0.8 + k * 0.08, 1.1 + k * 0.08))}/>`; });
    P_OUT.forEach(([x, y], k) => {
      s += `<path d="M1130 256Q1130 300 ${x} ${y - 24}"${HAIR}${D(prog(t, 1.2 + k * 0.1, 1.6 + k * 0.1))}/>`;
      s += `<circle cx="${x}" cy="${y}" r="24"${W}${D(inOut(prog(t, 1.4 + k * 0.15, 1.8 + k * 0.15)))}/>`;
      s += pop(x, y, back(prog(t, 1.8 + k * 0.15, 2.1 + k * 0.15)), P_ICON[k]);
    });
    if (t > 2.1) P_OUT.forEach(([x, y], k) => { const u = ((t - 2.1) * 0.6 + k / 3) % 1; s += dot(quad([1130, 256], [1130, 300], [x, y - 24], u), 5, AC, prog(t, 2.1, 2.4) * Math.sin(Math.PI * u)); });
    /* conferences & events: the stage is set and the seats fill */
    s += `<rect x="800" y="92" width="180" height="100" rx="10"${W}${D(inOut(prog(t, 3.1, 3.7)))}/>`;
    s += `<line x1="960" y1="118" x2="880" y2="118"${L(5, 1, AC)}${D(prog(t, 3.6, 3.9))}/>`;
    s += `<path d="M960 142H850M960 160H880"${L(2, 0.35)}${D(prog(t, 3.8, 4.1))}/>`;
    s += person(890, 226, 0.95 * back(prog(t, 4.4, 4.7)));
    s += `<path d="M860 300L868 240H912L920 300Z"${W}${D(inOut(prog(t, 3.9, 4.4)))}/>`;
    s += `<path d="M900 240V224l12 -8"${L(2.5)}${D(prog(t, 4.3, 4.6))}/>`;
    [820, 855, 890, 925, 960].forEach((x, k) => { s += person(x, 372, 0.7 * back(prog(t, 4.7 + k * 0.1, 5 + k * 0.1))); });
    [0, 1].forEach((j) => { const p = ((t - 5.3 - j * 0.6) % 1.4) / 1.4; if (t > 5.3 + j * 0.6 && p < 0.5) s += ring(840 + j * 100, 330, 6 + 22 * out(p * 2), 0.7 * (1 - p * 2)); });
    /* spokesperson training: on camera, each message lands */
    s += person(662, 304, 1.5 * back(prog(t, 6.1, 6.5)));
    s += `<path d="M600 100H730Q742 100 742 112V160Q742 172 730 172H684L668 190V172H600Q588 172 588 160V112Q588 100 600 100Z"${W}${D(inOut(prog(t, 6.4, 7)))}/>`;
    [124, 140, 156].forEach((y, k) => {
      s += `<line x1="722" y1="${y}" x2="${[650, 664, 656][k]}" y2="${y}"${L(2, 0.35)}${D(prog(t, 6.9 + k * 0.1, 7.2 + k * 0.1))}/>`;
      s += pop(622, y, back(prog(t, 7.4 + k * 0.45, 7.7 + k * 0.45)), `<path d="M-6 0l4 5l8 -9"${L(2.5, 1, AC)}/>`);
    });
    s += `<rect x="560" y="312" width="52" height="36" rx="6"${W}${D(inOut(prog(t, 6.5, 6.9)))}/>`;
    s += `<path d="M612 322L628 314V346L612 338"${L(2.5)}${D(prog(t, 6.8, 7.1))}/>`;
    s += pop(586, 330, back(prog(t, 6.9, 7.2)), `<circle r="9"${L(2.5)}/>`);
    if (t > 7.2) s += dot([570, 302], 4, AC, prog(t, 7.2, 7.4) * (Math.floor(t * 2) % 2 ? 1 : 0.25));
    /* crisis management: the warning is turned into a shield, the curve recovers */
    const sh = prog(t, 10.2, 10.8);
    s += `<path d="M415 92L462 172H368Z"${L(3, 1, AC)}${D(inOut(prog(t, 9.1, 9.6)))} opacity="${(1 - sh).toFixed(3)}"/>`;
    s += `<path d="M415 118V142M415 156V157"${L(3.5, 1, AC)} opacity="${((1 - sh) * prog(t, 9.5, 9.7)).toFixed(3)}"/>`;
    s += `<path d="M415 88L458 104V138Q458 170 415 186Q372 170 372 138V104Z"${W}${D(inOut(sh))}/>`;
    s += pop(415, 136, back(prog(t, 10.8, 11.1)), `<path d="M-12 0l8 9l16 -18"${L(3.5, 1, AC)}/>`);
    s += `<line x1="500" y1="384" x2="330" y2="384"${HAIR}${D(prog(t, 9.2, 9.5))}/>`;
    s += `<path d="M330 300L370 296L400 352L430 342"${L(2.5)}${D(prog(t, 9.4, 10.2))}/>`;
    s += `<path d="M430 342L460 300L500 266"${L(3, 1, AC)}${D(prog(t, 10.4, 11.2))}/>`;
    /* corporate communications & partners: one message, kept flowing between the organisation and its partners */
    P_NODE.forEach(([x, y], k) => { const e = mix([178, 236], [x, y], 0.8); s += `<line x1="178" y1="236" x2="${f(e[0])}" y2="${f(e[1])}"${HAIR}${D(prog(t, 12.4 + k * 0.1, 12.8 + k * 0.1))}/>`; });
    if (t > 13) P_NODE.forEach(([x, y], k) => { const u = ((t - 13) * 0.55 + k * 0.27) % 1; s += dot(mix([178, 236], mix([178, 236], [x, y], 0.8), k % 2 ? u : 1 - u), 5, AC, prog(t, 13, 13.3) * Math.sin(Math.PI * u)); });
    s += `<path d="M136 284V214L178 188L220 214V284Z"${W}${D(inOut(prog(t, 12.1, 12.6)))}/>`;
    s += `<path d="M152 222V276M166 222V276M190 222V276M204 222V276"${L(2, 0.4)}${D(prog(t, 12.5, 12.8))}/>`;
    s += pop(178, 206, back(prog(t, 12.6, 12.9)), `<circle r="6" fill="${AC}"/>`);
    P_NODE.forEach(([x, y], k) => { s += person(x, y + 6, 1.05 * back(prog(t, 12.6 + k * 0.12, 12.9 + k * 0.12))); });
    const pu = prog(t, 13.4, 14.4);
    if (pu > 0 && pu < 1) s += ring(178, 236, 30 + 70 * out(pu), 0.6 * (1 - pu));
    return `<g opacity="${fade(t, 15).toFixed(3)}">${s}</g>`;
  }

  /* ------------------------------------------------------------------ *
   * صناعة الحملات الإبداعية: insight, idea, look, production, launch.   *
   * ------------------------------------------------------------------ */
  const C_RAYS = [-150, -115, -65, -30, 15, 165].map((a) => (a * Math.PI) / 180);
  const C_SW = [AC, INK, "#4cc0af", "#fff"];
  function creative(t) {
    let s = "";
    /* planning: the audience is studied and the insights are drawn out */
    s += `<rect x="1070" y="92" width="120" height="140" rx="12"${W}${D(inOut(prog(t, 0.1, 0.7)))}/>`;
    s += person(1130, 150, 1.3 * back(prog(t, 0.5, 0.8)));
    s += `<path d="M1166 196H1094M1166 212H1110"${L(2, 0.35)}${D(prog(t, 0.7, 1))}/>`;
    const mg = inOut(prog(t, 1, 2.2)), mx = lerp(1096, 1164, mg), my = lerp(128, 186, mg) - 24 * Math.sin(Math.PI * mg);
    s += pop(mx, my, back(prog(t, 0.9, 1.2)), `<circle r="24" fill="#fff" fill-opacity=".35"${L(2.5)}/><line x1="17" y1="17" x2="32" y2="32"${L(4)}/>`);
    [282, 316, 350].forEach((y, k) => {
      s += pop(1182, y, back(prog(t, 1.9 + k * 0.25, 2.2 + k * 0.25)), `<circle r="7" fill="${AC}"/>`);
      s += `<line x1="1164" y1="${y}" x2="${[1080, 1104, 1092][k]}" y2="${y}"${L(2.5, 0.45)}${D(prog(t, 2 + k * 0.25, 2.4 + k * 0.25))}/>`;
    });
    /* concepts: a rough scribble becomes a clear idea */
    const bulb = prog(t, 3.9, 4.6);
    s += `<path d="M850 210c20 -44 76 -44 84 -4s-62 52 -72 12s52 -64 74 -32s-30 62 -62 44"${L(2.5, 0.6)}${D(inOut(prog(t, 3.1, 3.9)))} opacity="${(1 - bulb).toFixed(3)}"/>`;
    s += `<circle cx="895" cy="178" r="44" fill="${AC}" fill-opacity="${(t > 5 ? 0.1 + 0.08 * Math.sin((t - 5) * 3) : 0).toFixed(3)}"${L(2.5)}${D(inOut(bulb))}/>`;
    s += `<path d="M877 220V246H913V220M882 260H908"${L(2.5)}${D(prog(t, 4.4, 4.8))}/>`;
    C_RAYS.forEach((a, k) => { const p = out(prog(t, 4.7 + k * 0.06, 5 + k * 0.06)); if (p > 0) s += `<line x1="${f(895 + 56 * Math.cos(a))}" y1="${f(178 + 56 * Math.sin(a))}" x2="${f(895 + (56 + 18 * p) * Math.cos(a))}" y2="${f(178 + (56 + 18 * p) * Math.sin(a))}"${L(3, 1, AC)}/>`; });
    /* art direction & visual identity: layout, type and colours */
    s += `<rect x="580" y="92" width="160" height="210" rx="10"${W}${D(inOut(prog(t, 6.1, 6.7)))}/>`;
    s += `<rect x="596" y="108" width="128" height="80" rx="6"${L(2, 0.4)}${D(prog(t, 6.5, 6.9))}/>`;
    s += `<path d="M602 182l30 -32l22 20l16 -12l48 24"${L(2, 0.5)}${D(prog(t, 6.8, 7.2))}/>`;
    s += pop(704, 128, back(prog(t, 7, 7.3)), `<circle r="7" fill="${AC}"/>`);
    if (t > 7.2) s += T(660, 250, 40, AR ? "أب" : "Aa", 0.85 * prog(t, 7.2, 7.5), 'font-weight="600"');
    s += `<path d="M724 276H596"${L(2, 0.35)}${D(prog(t, 7.4, 7.7))}/>`;
    C_SW.forEach((c, k) => { s += pop(720 - k * 40, 350, back(prog(t, 7.7 + k * 0.15, 8 + k * 0.15)), `<circle r="14" fill="${c}" stroke="${INK}" stroke-width="${c === "#fff" ? 2 : 0}"/>`); });
    /* production: the take is clapped and the frames roll */
    const clap = t < 9.7 ? -24 : t < 9.85 ? lerp(-24, 0, (t - 9.7) / 0.15) : 0;
    s += `<rect x="350" y="200" width="130" height="90" rx="6"${W}${D(inOut(prog(t, 9.1, 9.5)))}/>`;
    s += `<path d="M366 226H464M366 246H440"${L(2, 0.35)}${D(prog(t, 9.4, 9.7))}/>`;
    if (t > 9.3) s += `<g transform="rotate(${f(clap)} 350 200)" opacity="${prog(t, 9.3, 9.45).toFixed(3)}"><rect x="350" y="180" width="130" height="20" rx="4" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M372 180l-12 20M402 180l-12 20M432 180l-12 20M462 180l-12 20"${L(2.5)}/></g>`;
    const hitc = prog(t, 9.85, 10.4);
    if (hitc > 0 && hitc < 1) s += ring(350, 200, 8 + 30 * out(hitc), 0.7 * (1 - hitc));
    s += `<rect x="330" y="330" width="170" height="50" rx="6"${L(2.5)}${D(prog(t, 10, 10.4))}/>`;
    if (t > 10.4) for (let k = 0; k < 5; k++) {
      const x = 500 - (((t - 10.4) * 38 + k * 44) % 220);
      const o = prog(t, 10.4, 10.7) * Math.min(1, (x - 330) / 14, (500 - x) / 14);
      if (o > 0) s += `<rect x="${f(x - 30)}" y="340" width="30" height="30" rx="3" fill="${k % 2 ? AC : INK}" fill-opacity="${(k % 2 ? 0.9 : 0.6) * o}"/>`;
    }
    /* launch & management: out across the channels, reach climbs */
    s += `<line x1="280" y1="384" x2="90" y2="384"${HAIR}${D(prog(t, 12.1, 12.4))}/>`;
    [[110, 50], [150, 80], [190, 116], [230, 158]].forEach(([x, h], k) => {
      const p = out(prog(t, 12.3 + k * 0.2, 12.9 + k * 0.2));
      if (p > 0) s += `<rect x="${x - 12}" y="${f(384 - h * p)}" width="24" height="${f(h * p)}" rx="4" fill="${k === 3 ? AC : INK}" fill-opacity="${k === 3 ? 1 : 0.7}"/>`;
    });
    s += `<path d="M100 320L150 284L190 250L262 180"${L(3, 1, AC)}${D(prog(t, 13, 13.6))}/>`;
    s += pop(262, 180, back(prog(t, 13.5, 13.8)), `<path d="M-14 -2L0 -14L2 4"${L(3, 1, AC)}/>`);
    if (t > 13.2) s += T(160, 150, 22, `${n0(lerp(0, 2400000, inOut(prog(t, 13.2, 13.9))))} ${AR ? "وصول" : "reach"}`, 0.6 * prog(t, 13.2, 13.5));
    return `<g opacity="${fade(t, 15).toFixed(3)}">${s}</g>`;
  }

  /* keyed by the scene name each service carries (SERVICES_*.scene), so reordering services keeps their drawings */
  const SCENES = {
    media: { draw: media, loop: 13, still: 11.9, steps: [[0, 3.2, 1], [3.2, 6.4, 0], [6.4, 9.6, 2], [9.6, 13, 3]] },
    social: { draw: social, defs: socialDefs, loop: 12, still: 11, steps: [[0, 3.6, 0], [3.6, 7.4, 1], [7.4, 12, 2]] },
    pr: { draw: pr, loop: 15, still: 14, steps: [[0, 3, 0], [3, 6, 1], [6, 9, 2], [9, 12, 3], [12, 15, 4]] },
    content: { draw: content, loop: 13, still: 11.9, steps: [[0, 3.2, 2], [3.2, 6.2, 1], [6.2, 9.2, 0], [9.2, 13, 3]] },
    coverage: { draw: coverage, loop: 13, still: 11.9, steps: [[0, 3.4, 1], [3.4, 6.4, 0], [6.4, 9.4, 2], [9.4, 13, 3]] },
    campaigns: { draw: campaigns, loop: 12, still: 11, steps: [[0, 4, 0], [4, 8, 1], [8, 12, 2]] },
    analytics: { draw: analytics, loop: 13, still: 11.9, steps: [[0, 3.2, 1], [3.2, 6.4, 2], [6.4, 9.6, 0], [9.6, 13, 3]] },
    creative: { draw: creative, loop: 15, still: 14, steps: [[0, 3, 0], [3, 6, 1], [6, 9, 2], [9, 12, 3], [12, 15, 4]] },
  };
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  const SVGNS = "http://www.w3.org/2000/svg";

  /* ------------------------- drawings (anywhere on the page) ------------------------- */
  let cards = [], raf = 0, last = 0, uid = 0;
  const io = new IntersectionObserver((es) => es.forEach((e) => { const c = cards.find((k) => k.svg === e.target); if (c) c.on = e.isIntersecting; }), { rootMargin: "60px" });
  /* older pages (motion-lab.html) still number the scenes in the original five-service order */
  const LEGACY = ["social", "content", "coverage", "campaigns", "analytics"];
  const sceneOf = (art) => {
    const n = art.getAttribute("data-ss-scene");
    if (n && SCENES[n]) return n;
    if (n && /^\d+$/.test(n)) return LEGACY[+n];
    if (n) return "";
    const root = art.closest("[data-ss-root]");
    return root ? LEGACY[Array.from(root.querySelectorAll("[data-ss-art]")).indexOf(art)] || "" : "";
  };
  function syncArts() {
    cards = cards.filter((c) => (c.svg.isConnected && c.art.contains(c.svg)) || (io.unobserve(c.svg), false));
    document.querySelectorAll("[data-ss-art]").forEach((art) => {
      const sc = SCENES[sceneOf(art)];
      if (!sc) return;
      let svg = art.querySelector(":scope > svg");
      if (!svg) {
        const id = "ss" + uid++;
        svg = document.createElementNS(SVGNS, "svg");
        svg.setAttribute("viewBox", "0 0 1280 470");
        svg.setAttribute("aria-hidden", "true");
        svg.dataset.ssId = id;
        svg.innerHTML = `<defs>${sc.defs ? sc.defs(id) : ""}</defs><g></g>`;
        art.appendChild(svg);
      }
      let c = cards.find((x) => x.svg === svg);
      if (!c) { c = { sc, svg, art, id: svg.dataset.ssId, g: svg.querySelector("g"), t: 0, on: false, step: -2, name: null }; cards.push(c); io.observe(svg); }
      render(c);
    });
    if (!raf && cards.length) raf = requestAnimationFrame(tick);
  }
  function render(c) {
    const d = c.art.closest("[dir]");
    AR = !d || d.getAttribute("dir") !== "ltr";
    const t = RM.matches ? c.sc.still : c.t;
    c.g.innerHTML = c.sc.draw(t, c.id);
    const st = c.sc.steps.find(([a, b]) => t >= a && t < b), k = st ? st[2] : -1;
    const items = (c.art.getAttribute("data-ss-items") || "").split("|");
    const name = k >= 0 ? items[k] || "" : "";
    const box = c.art.closest("[data-ss-card]");
    const cap = box && box.querySelector(".ss-cap > span");
    if (k !== c.step) {
      c.step = k; c.name = name;
      /* the sub-service list beside the drawing (services page) */
      const sec = c.art.closest("[data-ss-scope]");
      const list = sec && sec.querySelector("[data-ss-list]");
      if (list) Array.from(list.children).forEach((el, j) => { if (j === k) el.setAttribute("data-on", "1"); else el.removeAttribute("data-on"); });
      if (cap) { cap.classList.add("swap"); setTimeout(() => { cap.textContent = c.name; cap.classList.remove("swap"); }, 160); }
    } else if (cap && name !== c.name) { c.name = name; cap.textContent = name; }
  }
  /* ~30fps is plenty for line drawings; a card hidden under the next stacked panel is not drawn at all */
  const hidden = (c) => { const h = c.hold === undefined ? (c.hold = c.art.closest(".ss-hold")) : c.hold; return !!h && parseFloat(h.style.opacity || "1") < 0.04; };
  function tick(now) {
    if (last && now - last < 31) { raf = requestAnimationFrame(tick); return; }
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    cards.forEach((c) => { if (!c.on || RM.matches || !c.svg.isConnected || hidden(c)) return; c.t = (c.t + dt) % c.sc.loop; render(c); });
    raf = cards.length ? requestAnimationFrame(tick) : 0;
    if (!raf) last = 0;
  }
  RM.addEventListener("change", () => cards.forEach(render));

  /* ------------------------- home: stacked panels ------------------------- */
  function arm(root) {
    if (root._ss) return;
    root._ss = true;
    let active = -1, ups = 0, dead = false;
    const panels = () => Array.from(root.querySelectorAll("[data-panel]"));
    /* a panel sticks centred on the screen (by its bottom edge when taller than the screen), so the next card
       already peeks in from below and each step takes about one card of scrolling, not a full screen;
       the card under the incoming one shrinks and fades */
    function fit() {
      const vh = innerHeight;
      panels().forEach((p) => { const d = vh - p.offsetHeight; p.style.top = Math.round(d < 0 ? d : Math.min(d, d / 2 + 28)) + "px"; });
    }
    function setActive(i) {
      root.querySelectorAll(".ss-titles > span").forEach((s, j) => s.classList.toggle("on", j === i));
      root.querySelectorAll(".ss-index [data-go]").forEach((b, j) => b.setAttribute("aria-current", String(j === i)));
      active = i;
    }
    function update() {
      ups = 0;
      if (dead) return;
      if (!root.isConnected) { dispose(); return; }
      const vh = innerHeight, ps = panels();
      let idx = 0;
      ps.forEach((panel, i) => {
        if (panel.getBoundingClientRect().top <= vh * 0.5) idx = i;
        const next = ps[i + 1], hold = panel.querySelector(".ss-hold");
        if (!hold) return;
        const top = parseFloat(panel.style.top) || 0;
        const covered = next ? clamp(1 - (next.getBoundingClientRect().top - top) / panel.offsetHeight) : 0;
        hold.style.opacity = String(Math.max(0, 1 - covered * 1.4));
        hold.style.transform = RM.matches ? "" : `scale(${(1 - covered * 0.06).toFixed(4)}) translateY(${(-covered * 40).toFixed(1)}px)`;
      });
      if (idx !== active || !root.querySelector(".ss-titles > span.on")) setActive(idx);
    }
    const schedule = () => { if (!ups) ups = requestAnimationFrame(update); };
    const onResize = () => { fit(); schedule(); };
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", onResize);
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-go]");
      if (!b || !root.contains(b)) return;
      const i = +b.getAttribute("data-go"), ps = panels();
      const top = root.getBoundingClientRect().top + scrollY + ps.slice(0, i).reduce((a, p) => a + p.offsetHeight, 0);
      scrollTo({ top: top + 2, behavior: RM.matches ? "auto" : "smooth" });
    });
    const own = (n) => { const el = n.nodeType === 1 ? n : n.parentNode; return !!(el && el.closest && el.closest("[data-ss-art] svg, .ss-cap")); };
    const mo = new MutationObserver((ms) => { if (ms.every((m) => own(m.target))) return; fit(); active = -1; schedule(); });
    mo.observe(root, { childList: true, subtree: true, characterData: true });
    function dispose() {
      dead = true; mo.disconnect(); cancelAnimationFrame(ups);
      removeEventListener("scroll", schedule); removeEventListener("resize", onResize);
    }
    fit(); update();
  }

  /* watch the page (the site re-renders on every route / language change); ignore our own drawing updates */
  const own = (n) => { const el = n.nodeType === 1 ? n : n.parentNode; return !!(el && el.closest && el.closest("[data-ss-art] svg, .ss-cap, [data-ss-list]")); };
  const scan = () => { document.querySelectorAll("[data-ss-root]").forEach(arm); syncArts(); };
  let queued = false;
  new MutationObserver((ms) => {
    if (queued || ms.every((m) => own(m.target))) return;
    queued = true; setTimeout(() => { queued = false; scan(); }, 120);
  }).observe(document.documentElement, { childList: true, subtree: true });
  scan();
})();
