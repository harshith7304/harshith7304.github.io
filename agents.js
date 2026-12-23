const INK = '#1a1430', $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const eye = (x, y, r) => `<g transform="translate(${x} ${y})"><g class="eye"><circle r="${r}" fill="#fff"/><circle class="pupil" r="${r * .48}" fill="${INK}"/></g></g>`;
const legs = (x, y) => `<path d="M${-x} ${y}V0h-9M${x} ${y}V0h9" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
// Every agent is drawn standing on 0,0.
const LOOKS = {
  plan: `${legs(28, -34)}<g class="arm"><path d="M60-112 104-150" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M98-128 116-190" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g><path d="M-70-30v-140a70 70 0 0 1 140 0v140z" fill="#2f45ff"/>${eye(-25, -168, 19)}${eye(25, -168, 19)}<path d="M-15-126q15 14 30 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
  search: `${legs(24, -36)}<path d="m44-78 32 34" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><circle cy="-94" r="66" fill="#ff6240"/>${eye(-34, -108, 13)}${eye(18, -104, 31)}<circle cx="18" cy="-104" r="33" fill="none" stroke="${INK}" stroke-width="8"/><path d="M-22-58h22" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`,
  see: `${legs(40, -30)}<path d="M-32-116-42-138M0-122v-24M32-116 42-138" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M-96-28a96 96 0 0 1 192 0z" fill="#ffc52e"/>${eye(0, -72, 36)}`,
  speak: `${legs(28, -34)}<rect x="-58" y="-186" width="116" height="156" rx="14" fill="#0b8a5f"/>${eye(-23, -152, 15)}${eye(23, -152, 15)}<g transform="translate(0 -88)"><g class="mouth"><ellipse rx="34" ry="28" fill="${INK}"/><path d="M-22 12q22-18 44 0-22 26-44 0" fill="#ff6240"/></g></g>`
};
const HEAD = { plan: 240, search: 160, see: 148, speak: 186 };
const TASKS = [
  { name: 'Launch a mango drink', use: ['search', 'see', 'speak'], work: 'Search finds what people like, See draws the ad, Speak records the voice.', done: 'Three parts, one finished campaign.' },
  { name: 'Make a cinematic film', use: ['search', 'see', 'speak'], film: true, loop: 17.8, still: 16 },
  { name: 'Practise a sales call', use: ['search', 'speak'], work: 'Search reads up on the buyer, Speak plays the part.', done: 'Ready to practise. See wasn’t needed.' },
  { name: 'Why is checkout slow?', use: ['search'], work: 'Search turns the question into a query.', done: 'Answered. See and Speak weren’t needed.' }
];
const WIDE = { box: [1200, 440], bubble: [205, 50, 22], doc: [410, 208], screen: [750, 114, 2.15], card: 1, plan: [205, 415, 1.12], search: [625, 415, 1.12], see: [860, 415, 1.12], speak: [1085, 415, 1.12] };
const TALL = { box: [380, 580], bubble: [190, 30, 18], doc: [286, 126], screen: [190, 364, 1.38], card: .76, plan: [112, 290, .88], search: [66, 565, .66], see: [190, 565, .62], speak: [314, 565, .66] };
const PARTS = {
  search: `<path class="grow" pathLength="1" d="M-46-12h92M-46 4h60M-46 18h76" stroke="#ff6240" stroke-width="8" stroke-linecap="round"/>`,
  see: `<g class="pop"><rect x="-58" y="-24" width="116" height="50" rx="4" fill="#ffc52e"/><circle cx="24" cy="-2" r="15" fill="#ff6240"/><path d="M-58 22-24-6 6 26h-60q-4 0-4-4z" fill="#0b8a5f"/></g>`,
  speak: `<g class="bars">${Array.from({ length: 11 }, (_, i) => `<rect x="${-52 + i * 10}" y="-20" width="5" height="40" rx="2.5" fill="#0b8a5f"/>`).join('')}</g>`
};
// The film card: story lines, then three pictures, then a moving scene, then sound.
const shot = (x, art) => `<g transform="translate(${x} 0)"><g class="shot"><rect x="-23" y="-34" width="46" height="68" rx="3" fill="#28348c"/>${art}</g></g>`;
const FILM = `<clipPath id="reel"><rect x="-78" y="-43" width="156" height="86" rx="3"/></clipPath>
  <rect x="-84" y="-49" width="168" height="98" rx="8" fill="${INK}"/><g clip-path="url(#reel)"><rect x="-78" y="-43" width="156" height="86" fill="#fff"/>
  <path class="grow" id="f-story" pathLength="1" d="M-60-24H46M-60-6H60M-60 12H34M-60 30H12" stroke="#ff6240" stroke-width="8" stroke-linecap="round"/>
  ${shot(-51, '<circle cy="-8" r="13" fill="#ffd75e"/>')}${shot(0, '<path d="M-16 6h32l-7 13h-18zM-1-22v25h-14zM3-15 14 3H3z" fill="#fff"/>')}${shot(51, '<path d="M-14 34V2L0-12 14 2v32z" fill="#ff6240"/><path d="M-5 10H5v11H-5z" fill="#ffd75e"/>')}
  <g id="f-scene"><rect x="-78" y="-43" width="156" height="86" fill="#28348c"/><circle cx="-38" cy="-18" r="13" fill="#ffd75e"/><path d="M-66-32h.1M-8-34h.1M18-22h.1M36-36h.1M-62-4h.1M4-12h.1" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M46 24V-6L60-20 74-6v30z" fill="#ff6240"/><path d="M55 0h10v10H55z" fill="#ffd75e"/><path d="M30 24q24-10 60 0v20H30z" fill="#0b8a5f"/>
    <g id="f-boat"><path d="M-16 6h32l-7 13h-18zM-1-22v25h-14zM3-15 14 3H3z" fill="#fff"/></g>
    <path id="f-sea" d="M-130 18${'q8-7 16 0t16 0'.repeat(8)}V50H-130z" fill="#2f6bff"/></g>
  <g id="f-sound">${Array.from({ length: 17 }, (_, i) => `<rect x="${-65.5 + i * 8}" width="3.5" rx="1.7" fill="#ffb8d2"/>`).join('')}</g>
  <g id="f-cine"><defs>
    <linearGradient id="g-night" x2="0" y2="1"><stop stop-color="#0b1038"/><stop offset=".65" stop-color="#2b3a9e"/><stop offset="1" stop-color="#7a6fd0"/></linearGradient>
    <linearGradient id="g-storm" x2="0" y2="1"><stop stop-color="#0a1a3f"/><stop offset="1" stop-color="#1f5f8f"/></linearGradient>
    <linearGradient id="g-dawn" x2="0" y2="1"><stop stop-color="#3a2a78"/><stop offset=".5" stop-color="#ff6f61"/><stop offset=".8" stop-color="#ffc56b"/></linearGradient>
    <linearGradient id="g-beam"><stop stop-color="#fff3c4" stop-opacity=".95"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient>
    <radialGradient id="g-glow"><stop stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient></defs>
  <g class="cut"><rect x="-120" y="-70" width="240" height="140" fill="url(#g-night)"/>
    <path d="M-66-28h.1M-48-14h.1M-22-31h.1M-6-20h.1M52-30h.1M66-15h.1M-72-6h.1M8-32h.1" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="30" cy="-8" r="40" fill="url(#g-glow)"/><circle cx="30" cy="-8" r="17" fill="#fff1c9"/>
    <path class="far" d="M-130 14-96-6-70 9-44-10-12 13 20 3 52 14 84-4 130 14V24H-130z" fill="#1c2670"/>
    <rect x="-130" y="13" width="260" height="60" fill="#141c5c"/>
    <path class="glint" d="M20 17h20M14 21h30M22 25h18M10 29h36M18 33h24" stroke="#ffe9a8" stroke-width="1.5" stroke-linecap="round"/>
    <g class="ship"><path d="M-7 3H7L4 8h-8zM-.5-10V1h-6zM1-7l5 8H1z" fill="#fff"/></g></g>
  <g class="cut"><rect x="-120" y="-70" width="240" height="140" fill="url(#g-storm)"/>
    <path class="far" d="M-150 2q18-14 36 0t36 0 36 0 36 0 36 0 36 0 36 0 36 0V60H-150z" fill="#1b4f86"/>
    <g class="ship"><circle cx="19" cy="4" r="20" fill="url(#g-glow)"/><path d="M-1-50v56" stroke="#5b2b1e" stroke-width="2.6"/><path d="M-4-48V2h-27q18-20 27-50z" fill="#fff"/><path d="M3-40Q18-20 21 2H3z" fill="#ffb8d2"/><path d="M-36 6h72q-6 19-18 21h-38q-12-3-16-21z" fill="#ff6240"/><path d="M-34 12h68" stroke="#fff" stroke-width="2"/><circle cx="19" cy="3" r="2.6" fill="#ffd75e"/></g>
    <path class="near" d="M-160 20q20-15 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0V70H-160z" fill="#2f86d1"/>
    <path class="spray" d="M-44 14l-5-9M-37 11l-1-10M42 14l6-8M36 10l2-9" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></g>
  <g class="cut"><rect x="-120" y="-70" width="240" height="140" fill="url(#g-dawn)"/>
    <circle class="sun" cx="-24" cy="14" r="15" fill="#fff1c9"/><path class="far" d="M-130 13-90 3-60 12-20 6 10 13 130 13v5H-130z" fill="#b0476e"/>
    <rect x="-130" y="13" width="260" height="60" fill="#5a2f7a"/><path class="glint" d="M-38 18h28M-32 22h18M-42 26h36M-30 30h14" stroke="#ffd08a" stroke-width="1.6" stroke-linecap="round"/>
    <g class="beam"><path d="M0-2 120-17v34L0 2z" fill="url(#g-beam)" transform="scale(-1 1)"/></g>
    <path d="M24 34q14-23 40-23 34 0 70 23v30H24z" fill="#1a1430"/><path d="m51 13 3-34h10l3 34z" fill="#fff"/><path d="m52.500-4 .9-8h11.200l.9 8zM51 13l.8-8h15.400l.8 8z" fill="#ff6240"/><path d="M53-21h12v-7H53z" fill="#ffe9a8"/><path d="m51-28 8-6 8 6z" fill="#1a1430"/>
    <g class="ship"><path d="M-12 4h24l-5 8H-7zM-1-18V2h-10zM1-13 10 2H1z" fill="#1a1430"/></g></g>
  <path d="M-80-45H80v11H-80zM-80 34H80v11H-80z" fill="#000"/></g></g>`;
const stage = $('#stage'), names = Object.keys(LOOKS), others = names.slice(1);
stage.innerHTML = `<path id="floor" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>` +
  names.map(n => `<g id="a-${n}">${LOOKS[n]}</g>`).join('') +
  others.map(n => `<g id="c-${n}"><rect x="-68" y="-32" width="136" height="64" rx="8" fill="#fff" stroke="${INK}" stroke-width="4"/>${PARTS[n]}</g>`).join('') +
  `<g id="film">${FILM}</g>` +
  `<g id="bubble"><rect rx="12" fill="${INK}"/><path d="M-12-1h24L0 15z" fill="${INK}"/><text text-anchor="middle" fill="#fff" font-weight="700"></text></g>`;
$$('.solo').forEach(s => { s.innerHTML = LOOKS[s.dataset.who]; });
$('#crowd').innerHTML = names.map((n, i) => `<g transform="translate(${[80, 280, 480, 680][i]} 178) scale(.7)">${LOOKS[n]}</g>`).join('');
$$('#crowd path[stroke="' + INK + '"]').forEach(p => p.setAttribute('stroke', '#ffb8d2'));

const clamp = x => Math.min(1, Math.max(0, x)), ease = x => (x = clamp(x), x * x * (3 - 2 * x));
const small = matchMedia('(max-width: 560px)'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LOOP = 8.6, DONE = 6.8;
let L, task = 0, t = 0, clock = 1, playing = !calm;

$('.tasks').innerHTML = TASKS.map((k, i) => `<button type="button" data-i="${i}">${k.name}</button>`).join('');
function pick(i) {
  task = i; t = playing ? 0 : TASKS[i].still || DONE;
  $$('#stage .pupil').forEach(p => { p.setAttribute('cx', 0); p.setAttribute('cy', 0); });
  $$('.tasks button').forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  $('#bubble text').textContent = TASKS[i].name;
  sizeBubble(); draw();
}
function sizeBubble() {
  const [, , f] = L.bubble, text = $('#bubble text');
  text.setAttribute('font-size', f);
  const w = text.getComputedTextLength() + 36, h = f * 2.1, r = $('#bubble rect');
  r.setAttribute('x', -w / 2); r.setAttribute('width', w); r.setAttribute('y', -h); r.setAttribute('height', h);
  text.setAttribute('y', -h / 2 + f * .34);
}
function layout() {
  L = small.matches ? TALL : WIDE;
  stage.setAttribute('viewBox', `0 0 ${L.box.join(' ')}`);
  $('#floor').setAttribute('d', small.matches ? 'M14 292H366M14 567H366' : 'M40 417H1160');
}
const put = (id, x, y, s, o = 1) => { const g = $(id); g.setAttribute('transform', `translate(${x} ${y}) scale(${s})`); g.style.opacity = o; };

// Which agent holds the film card, and from when until when.
const REEL = { search: [1.6, 3], see: [3.6, 6.2], speak: [6.8, 8.1] }, SHOW = 9.1;
const filmLine = () => t < 1 ? 'Plan reads the task.' : t < 3 ? 'Search works out the story.' : t < 4.9 ? 'See draws the pictures.' : t < 6.2 ? 'See turns the pictures into video.' : t < 8.1 ? 'Speak adds the voice and sound.' : t < SHOW ? 'Plan puts it all together.' : 'One finished film, from story to sound.';
function drawFilm(k, fade) {
  $('#film').style.display = k.film ? '' : 'none';
  if (!k.film) return;
  const [px, py, ps] = L.plan, above = n => [L[n][0], L[n][1] - HEAD[n] * L[n][2] - 58 * L.card, L.card];
  const stops = [[px + 70 * ps, py - 150 * ps, L.card * .3], above('search'), above('see'), above('speak'), L.screen];
  const p = ease((t - 1) / .7) + ease((t - 3) / .6) + ease((t - 6.2) / .6) + ease(t - 8.1), i = Math.min(3, Math.floor(p)), f = p - i;
  const [x, y, s] = stops[i].map((v, j) => v + (stops[i + 1][j] - v) * f);
  put('#film', x, y - Math.sin(Math.PI * f) * 26, s, clamp((t - 1) * 6) * fade);
  const show = (id, o) => { $(id).style.opacity = clamp(o); };
  $('#f-story').style.strokeDashoffset = 1 - clamp((t - 1.7) / 1.1);
  show('#f-story', 1 - (t - 3.5) * 4);
  $$('#film .shot').forEach((g, j) => g.setAttribute('transform', `scale(${ease((t - 3.7 - j * .3) / .35)})`));
  show('#f-scene', (t - 5) * 2.5);
  const roll = Math.max(0, t - 5);
  $('#f-boat').setAttribute('transform', `translate(${-58 + roll * 8} ${2 + Math.sin(roll * 3) * 1.5}) rotate(${Math.sin(roll * 2.4) * 5})`);
  $('#f-sea').setAttribute('transform', `translate(${-(roll * 14) % 32} ${Math.sin(roll * 2) * 1.2})`);
  $$('#f-sound rect').forEach((b, j) => {
    const h = 16 * clamp((t - 6.9) * 14 - j) * (.25 + .75 * Math.abs(Math.sin(j * 1.7 + t * 6)));
    b.setAttribute('height', h); b.setAttribute('y', 33 - h / 2);
  });
  drawCinema();
}
// Three shots, each with its own slow camera move. No titles, just the film.
const CUTS = [[8.9, 11.7], [11.7, 14.3], [14.3, 17.6]];
function drawCinema() {
  $('#f-cine').style.opacity = clamp((t - 8.8) * 3);
  $('#f-sound').style.opacity = 1 - clamp((t - 8.6) * 4);
  $$('#f-cine .cut').forEach((g, i) => {
    const [from, to] = CUTS[i], u = t - from, on = u > -.3 && t < to + .3;
    g.style.display = on ? '' : 'none';
    if (!on) return;
    g.style.opacity = i ? clamp((u + .3) / .3) : 1;
    const move = (c, v) => { const e = g.querySelector('.' + c); if (e) e.setAttribute('transform', v); };
    if (i === 0) {
      g.setAttribute('transform', `translate(${8 - u * 5} ${u * .8}) scale(${1 + u * .07})`);
      move('far', `translate(${u * 3} 0)`);
      move('ship', `translate(${-34 + u * 9} ${15 + Math.sin(u * 3) * .8}) rotate(${Math.sin(u * 2.4) * 4})`);
    } else if (i === 1) {
      g.setAttribute('transform', `translate(${Math.sin(u * 1.5) * 3} ${Math.sin(u * 2.1) * 2}) rotate(${Math.sin(u * 1.7) * 2}) scale(${1.12 - u * .03})`);
      move('far', `translate(${-(u * 16) % 72} ${Math.sin(u * 2) * 2})`);
      move('near', `translate(${-(u * 34) % 80} ${Math.sin(u * 2.4 + 1) * 3})`);
      move('ship', `translate(${-8 + u * 5} ${Math.sin(u * 2.4) * 5}) rotate(${Math.sin(u * 2.4 + .8) * 9})`);
      g.querySelector('.spray').style.opacity = clamp(Math.sin(u * 4.8));
    } else {
      g.setAttribute('transform', `translate(${-u * 2.5} 0) scale(${1.14 - u * .035})`);
      move('sun', `translate(0 ${-u * 5})`);
      move('beam', `translate(59 -24.500) rotate(${-8 + Math.sin(u * 1.3) * 16})`);
      move('ship', `translate(${-52 + u * 15} ${12 + Math.sin(u * 2.6)}) rotate(${Math.sin(u * 2.2) * 3})`);
    }
    const glint = g.querySelector('.glint');
    if (glint) glint.setAttribute('stroke-dasharray', `${9 + Math.sin(u * 5) * 4} 3`);
  });
}
// Once the film starts, everyone looks up at the screen.
function watch(n) {
  const [ax, ay] = L[n], a = Math.atan2(L.screen[1] - ay, L.screen[0] - ax);
  $$(`#a-${n} .pupil`).forEach(e => { const r = e.r.baseVal.value * .85; e.setAttribute('cx', Math.cos(a) * r); e.setAttribute('cy', Math.sin(a) * r); });
}
function draw() {
  const k = TASKS[task], fade = 1 - clamp((t - (k.loop || LOOP) + .4) / .4), end = k.film ? 16.4 : 5.2 + k.use.length * .22;
  drawFilm(k, fade);
  const hop = t > end && t < end + 1 ? Math.abs(Math.sin((t - end) * Math.PI * 2)) * 22 : 0;
  const [px, py, ps] = L.plan;
  put('#a-plan', px, py - hop, ps);
  const busy = (t > .9 && t < 2.6) || (k.film && t > 8 && t < 9.4);
  $('#a-plan .arm').setAttribute('transform', `rotate(${busy ? Math.sin(t * 11) * 16 : 0} 60 -112)`);
  put('#bubble', L.bubble[0], L.bubble[1] + L.bubble[2] * .9, .6 + .4 * ease(t / .35), ease(t / .35) * fade);
  others.forEach(n => {
    const i = k.use.indexOf(n), [ax, ay, as] = L[n], used = i >= 0, d = i * .22;
    const out = used ? ease((t - 1.1 - d) / .9) : 0, work = used ? clamp((t - 2.1 - d) / 1.7) : 0, back = used ? ease((t - 4.2 - d) / .9) : 0;
    const on = k.film ? t > REEL[n][0] && t < REEL[n][1] : work > 0 && work < 1;
    put(`#a-${n}`, ax, ay - (on ? Math.abs(Math.sin(t * 7)) * 9 * as : 0), as);
    const lid = used || t < .9 ? (Math.sin(clock * 1.3 + ax) > .985 ? .1 : 1) : .16;
    $$(`#a-${n} .eye`).forEach(e => e.setAttribute('transform', `scale(1 ${lid})`));
    const m = $(`#a-${n} .mouth`);
    if (m) m.setAttribute('transform', `scale(1 ${on ? .35 + Math.abs(Math.sin(t * 9)) * .75 : used && t > end ? .8 : .22})`);
    if (k.film && t > SHOW - .6) watch(n);
    if (!used || k.film) return put(`#c-${n}`, 0, 0, 0, 0);
    const from = [px + 70 * ps, py - 150 * ps], up = [ax, ay - HEAD[n] * as - 48 * L.card], slot = [L.doc[0], L.doc[1] + i * 62 * L.card];
    const mix = (a, b, p) => a + (b - a) * p, arc = Math.sin(Math.PI * out) * 40 + Math.sin(Math.PI * back) * 40;
    put(`#c-${n}`, mix(mix(from[0], up[0], out), slot[0], back), mix(mix(from[1], up[1], out), slot[1], back) - arc, L.card * (.3 + .7 * out), clamp(out * 6) * fade);
    if (n === 'search') $('#c-search .grow').style.strokeDashoffset = 1 - work;
    if (n === 'see') $('#c-see .pop').setAttribute('transform', `scale(${ease(work * 1.4)})`);
    if (n === 'speak') $$('#c-speak .bars rect').forEach((b, j) => {
      const h = 40 * clamp(work * 11 - j) * (.35 + .65 * Math.abs(Math.sin(j * 1.9 + (on ? t * 8 : 0)))); b.setAttribute('height', h); b.setAttribute('y', -h / 2);
    });
  });
  const line = k.film ? filmLine() : t < 1.1 ? 'Plan reads the task.' : t < 2.1 ? 'Plan hands out the parts.' : t < end ? k.work : k.done;
  if ($('#caption').textContent !== line) $('#caption').textContent = line;
}
function drawLayers(c) {
  const p = c % 8;
  $('#scene').style.setProperty('--t', p < 1 ? 0 : p < 2.8 ? ease((p - 1) / 1.8) : p < 6 ? 1 : ease(1 - (p - 6) / 1.6));
}
// The paper search: type the name, then step through every citing paper.
const QUERY = $('#typed').textContent, results = $('#results'), rows = [...results.children], TOTAL = rows.length - 1;
let pt = 0, held = false, open = false;
function drawPapers() {
  const q = open ? TOTAL : Math.min(TOTAL, Math.max(0, (pt - 2.8) / 1.15)), base = Math.floor(q), at = base + ease((q - base) * 2), n = Math.round(at);
  $('#typed').textContent = open ? QUERY : QUERY.slice(0, Math.ceil(clamp((pt - .3) / 1.5) * QUERY.length));
  results.style.opacity = open ? 1 : clamp((pt - 1.9) / .3);
  $('#step').textContent = n && !open ? `${n} of ${TOTAL}` : '';
  $('#count').classList.toggle('done', q >= TOTAL);
  rows.forEach((li, i) => li.classList.toggle('now', !open && i === n));
  $('#reader').style.transform = `translateY(${-Math.sin(Math.PI * clamp((q - base) * 2)) * (q < TOTAL && !open ? 14 : 0)}px)`;
  if (open) return;
  const spot = i => rows[i].offsetTop + rows[i].offsetHeight / 2 - results.clientHeight / 2;
  const a = Math.floor(at), b = Math.min(TOTAL, a + 1);
  results.scrollTop = spot(a) + (spot(b) - spot(a)) * (at - a);
}
const finder = $('#finder');
// Hold still while someone is reaching for a link, then carry on.
let rest;
finder.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || !(e.movementX || e.movementY)) return;
  held = true; clearTimeout(rest);
  rest = setTimeout(() => { held = results.contains(document.activeElement); }, 2500);
});
finder.addEventListener('focusin', () => { held = true; });
finder.addEventListener('focusout', () => { held = false; });
$('#all').addEventListener('click', e => {
  open = !open; pt = 99;
  results.classList.toggle('open', open);
  e.target.textContent = open ? 'Show fewer' : `Show all ${TOTAL}`;
  e.target.setAttribute('aria-expanded', open);
  drawPapers();
});
let last;
function frame(now) {
  if (!playing) { last = undefined; return; }
  const dt = Math.min(.05, (now - (last ?? now)) / 1000); last = now; clock += dt; t += dt;
  if (t >= (TASKS[task].loop || LOOP)) pick((task + 1) % TASKS.length);
  if (stage.getBoundingClientRect().bottom > 0) draw();
  drawLayers(clock);
  if (window.crewTick) crewTick(dt);
  const box = finder.getBoundingClientRect();
  if (box.top < innerHeight * .8 && box.bottom > 0) {
    if (!held && !open) { pt += dt; if (pt > 2.8 + TOTAL * 1.15 + 5) pt = 0; drawPapers(); }
  } else if (!open && pt) { pt = 0; }
  requestAnimationFrame(frame);
}
function motion(on) {
  playing = on;
  $$('.pause').forEach(b => { b.textContent = on ? 'Pause' : 'Resume'; b.classList.toggle('off', !on); });
  if (on) requestAnimationFrame(frame);
}
addEventListener('pointermove', e => $$('.eye').forEach(g => {
  const b = g.getBoundingClientRect(), dx = e.clientX - b.x - b.width / 2, dy = e.clientY - b.y - b.height / 2;
  const p = g.lastElementChild, r = p.r.baseVal.value * .85, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 120) * r / d;
  p.setAttribute('cx', dx * k); p.setAttribute('cy', dy * k);
}), { passive: true });
$('.tasks').addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(+b.dataset.i); });
$$('.pause').forEach(b => b.addEventListener('click', () => motion(!playing)));
small.addEventListener('change', () => { layout(); sizeBubble(); draw(); });
layout(); pick(0); document.fonts.ready.then(sizeBubble);
if (calm) { $('#scene').style.setProperty('--t', 1); pt = 99; drawPapers(); }
motion(playing);
