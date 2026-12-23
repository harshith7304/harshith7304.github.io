// BrandOS: a supervisor passes one brief through five specialist rooms.
// Uses the helpers and characters from agents.js.
const CREW = [
  { name: 'Research', say: ['Research, what do people', 'love on rainy days?'], look: LOOKS.search, scale: .66 },
  { name: 'Ideas', say: ['Ideas, which format', 'will work best?'], scale: .56,
    look: `${legs(20, -30)}<path d="M-26-30v-24a62 62 0 1 1 52 0v24z" fill="#8f7bff"/><path d="M-26-44h52" stroke="${INK}" stroke-width="6"/>${eye(-22, -112, 16)}${eye(22, -112, 16)}<path d="M-12-80q12 12 24 0" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>` },
  { name: 'Content', say: ['Content, make the reel', 'in our brand style.'], look: LOOKS.see, scale: .62 },
  { name: 'Publishing', say: ['Publishing, send it out', 'everywhere.'], look: LOOKS.speak, scale: .5 },
  { name: 'Post management', say: ['Post manager, look after', 'the comments.'], scale: .62,
    look: `${legs(20, -34)}<path d="M0-22C-34-46-76-72-76-112c0-46 58-54 76-16 18-38 76-30 76 16 0 40-42 66-76 90z" fill="#ff7fb0"/>${eye(-27, -106, 16)}${eye(27, -106, 16)}<path d="M-14-74q14 14 28 0" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>` }
];
const label = (x, y, text, fill = '#fff', size = 13, more = '') => `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="700" ${more}>${text}</text>`;
const part = (u, from, to) => ease((u - from) / (to - from));

// What each room's screen shows while its agent works. u runs from 0 to 1.
const SCREENS = [
  u => [['Rainy evenings', .95], ['Street chai', .7], ['Iced tea', .28]].map(([name, v], i) =>
    label(14, 23 + i * 34, name) + `<rect x="14" y="${29 + i * 34}" width="${172 * v * part(u, .1 + i * .15, .5 + i * .15)}" height="9" rx="4.5" fill="${i === 0 && u > .82 ? '#ffc52e' : '#ff6240'}"/>`).join('') +
    (u > 0 && u < .85 ? `<g transform="translate(${100 + Math.sin(u * 11) * 70} ${22 + u * 82})"><circle r="15" fill="#fff" fill-opacity=".22" stroke="#fff" stroke-width="4"/><path d="m11 11 10 10" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>` : ''),
  u => {
    const locked = u > .68, on = locked ? 0 : u > .05 ? Math.floor(u * 11) % 3 : -1;
    return [['Reel', '<path d="M-9-12 12 0-9 12z" fill="#ff6240"/>'], ['Carousel', '<path d="M-20-10h16v22h-16zM4-10h16v22H4z" fill="#a8d4ff"/><path d="M-10-14h20v30h-20z" fill="#2f45ff"/>'], ['Poster', '<path d="M-13-17h26v34h-26z" fill="#ffc52e"/><circle cy="-4" r="7" fill="#ff6240"/>']].map(([name, art], i) => {
      const pick = i === on, s = locked ? (i ? .88 : 1 + .06 * Math.sin(Math.PI * part(u, .68, .9))) : 1;
      return `<g transform="translate(${37 + i * 63} 60) scale(${s})" opacity="${locked && i ? .4 : 1}"><rect x="-28" y="-44" width="56" height="88" rx="6" fill="#fff" stroke="${pick ? '#ffc52e' : 'none'}" stroke-width="6"/><g transform="translate(0 -10)">${art}</g>${label(0, 33, name, INK, 11.5, 'text-anchor="middle"')}${locked && !i ? '<circle cx="24" cy="-40" r="12" fill="#0b8a5f"/><path d="m18-40 5 5 8-9" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>' : ''}</g>`;
    }).join('');
  },
  u => {
    const drop = Array.from({ length: 16 }, (_, i) => `M${12 + i * 12} ${8 + (i * 37 + u * 340) % 88}l-3 9`).join('');
    const steam = `M148 ${50}q-7-8 0-16t0-16M162 50q-7-8 0-16t0-16`;
    return `<g opacity="${part(u, 0, .12)}"><rect x="6" y="6" width="188" height="106" rx="4" fill="#2f45ff"/><path d="${drop}" stroke="#a8d4ff" stroke-width="2.5" stroke-linecap="round"/></g>
      <g transform="translate(155 80) scale(${part(u, .15, .32)}) translate(-155 -80)"><path d="M174 64h8q9 0 9 9t-9 9h-8" fill="none" stroke="#fff" stroke-width="5"/><path d="M130 57h46v20q0 18-18 18h-10q-18 0-18-18z" fill="#fff"/><path d="M130 57h46v7h-46z" fill="#ff6240"/></g>
      <path d="${steam}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="${part(u, .32, .45)}" transform="translate(0 ${Math.sin(u * 14) * 2})"/>
      ${label(15, 44, 'Rain outside.'.slice(0, Math.round(part(u, .4, .6) * 13)), '#fff', 15)}${label(15, 64, 'Chai inside.'.slice(0, Math.round(part(u, .58, .78) * 12)), '#ffc52e', 15)}
      <rect x="14" y="101" width="172" height="4" rx="2" fill="#fff" opacity=".35"/><rect x="14" y="101" width="${172 * part(u, .7, 1)}" height="4" rx="2" fill="#ffc52e"/>`;
  },
  u => ['Reels', 'Stories', 'Feed'].map((name, i) => {
    const on = part(u, .12 + i * .24, .26 + i * .24), y = 25 + i * 34;
    return label(14, y + 5, name, '#fff', 15) + `<g opacity="${on}">${label(98, y + 5, 'Live', '#5fe3ae', 13)}</g><rect x="142" y="${y - 11}" width="44" height="22" rx="11" fill="${on > .5 ? '#0b8a5f' : '#574f74'}"/><circle cx="${153 + on * 22}" cy="${y}" r="8" fill="#fff"/>`;
  }).join(''),
  u => {
    const a = part(u, .05, .2), b = part(u, .4, .56);
    const hearts = [0, 1, 2, 3].map(i => { const v = (u * 1.7 + i * .27) % 1; return u > .15 ? `<path d="M0 5C-9-1-8-9-3-9q3 0 3 4 0-4 3-4c5 0 6 8-3 14z" fill="#ff7fb0" opacity="${1 - v}" transform="translate(${176 + Math.sin(v * 6 + i) * 7} ${52 - v * 44}) scale(1.2)"/>` : ''; }).join('');
    return `<g transform="translate(12 12) scale(${a})"><rect width="146" height="36" rx="10" fill="#fff"/>${label(11, 23, 'Where can I buy it?', INK, 13)}</g>
      <g transform="translate(188 104) scale(${b})"><rect x="-142" y="-40" width="142" height="36" rx="10" fill="#ff7fb0"/>${label(-131, -17, 'Link is in our bio!', INK, 13)}</g>${b < .1 && u > .24 ? `<g fill="#fff">${[0, 1, 2].map(i => `<circle cx="${158 + i * 11}" cy="${82 + Math.sin(u * 40 + i) * 3}" r="3.5"/>`).join('')}</g>` : ''}${hearts}`;
  }
];

const crew = $('#crew'), START = 1.9, STEP = 3.7, FINISH = START + STEP * CREW.length, CREW_LOOP = FINISH + 5.5;
const RW = 228, RH = 276;
let G, crewTime = 0;

crew.innerHTML = `<g id="k-tubes"></g><g id="k-base"></g>` +
  CREW.map((c, i) => `<g class="room" id="k-${i}"><path class="wire" d="M0 ${RH}v44"/><g class="pulse"></g><rect class="wall" x="${-RW / 2}" width="${RW}" height="${RH}" rx="10"/><rect class="light" x="${-RW / 2}" width="${RW}" height="${RH}" rx="10"/>
    <text class="title" y="29" text-anchor="middle" font-size="18" font-weight="800">${c.name}</text>
    <g class="inside"><rect x="-100" y="42" width="200" height="118" rx="8" fill="${INK}"/><g class="screen" transform="translate(-100 42)"></g><g class="who">${c.look}</g></g></g>`).join('') +
  `<g id="k-top"><path id="k-floor"/><g id="k-boss">${LOOKS.plan.replaceAll(INK, '#fdf3f7')}</g>
    <g id="k-chat"><g id="k-you"><rect width="196" height="56" rx="12" fill="#ffb8d2"/>${label(14, 24, 'Plan our monsoon', INK, 15.5)}${label(14, 44, 'chai campaign.', INK, 15.5)}</g><g id="k-reply"><rect width="224" height="60" rx="12" fill="#fff"/><text font-size="15.5" font-weight="700" fill="${INK}"><tspan x="14" y="26"></tspan><tspan x="14" y="46"></tspan></text></g></g>
    <g id="k-board">${CREW.map((c, i) => `<g transform="translate(0 ${i * 34})"><circle cx="13" cy="13" r="12" class="dot"/><path class="tick" d="m7 13 5 5 8-10" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>${label(36, 19, c.name, '#fff', 16.5)}</g>`).join('')}</g></g>
  <g id="k-brief"><rect x="-21" y="-15" width="42" height="30" rx="5" fill="#fff" stroke="${INK}" stroke-width="3"/><g></g></g>`;
$$('#k-boss .pupil').forEach(e => e.setAttribute('fill', INK));
const rooms = CREW.map((_, i) => $(`#k-${i}`)), at = (el, x, y, s = 1) => el.setAttribute('transform', `translate(${x} ${y}) scale(${s})`);

function crewLayout() {
  const W = Math.max(320, Math.min(1240, crew.parentElement.clientWidth)), full = W >= 1190, wide = W >= 620, top = wide ? 256 : 350;
  G = { W, full, wide, top, gap: full ? (W - RW * 5) / 4 : 22, y: top + 58 };
  const H = G.y + RH + 44 + 58;
  crew.setAttribute('viewBox', `0 0 ${W} ${H}`);
  crew.style.aspectRatio = `${W} / ${H}`;
  $('#k-floor').setAttribute('d', wide ? `M${W / 2 - 390} ${top}H${W / 2 + 390}` : `M20 ${top}H${W - 20}`);
  at($('#k-chat'), wide ? Math.max(0, W / 2 - 385) : (W - 300) / 2, wide ? 36 : 4);
  at($('#k-you'), 0, 0); at($('#k-reply'), wide ? 0 : 76, wide ? 74 : 66);
  $('#k-board').style.display = wide ? '' : 'none';
  at($('#k-board'), Math.min(W - 188, W / 2 + 190), 52);
  $('#k-base').innerHTML = ['Persistent memory', 'Brand data', 'MCP tools'].map((n, i) => {
    const w = (W - 16) / 3;
    return `<rect x="${i * (w + 8)}" y="${H - 58}" width="${w}" height="56" rx="8" fill="${['#ffc52e', '#a8d4ff', '#ffb8d2'][i]}"/>${label(i * (w + 8) + w / 2, H - 24, W < 440 && !i ? 'Memory' : n, INK, W < 440 ? 14 : 17, 'text-anchor="middle"')}`;
  }).join('');
}
const roomX = (i, cam, z) => G.full ? RW / 2 + i * (RW + G.gap) : G.W / 2 + (i - cam) * (RW + G.gap) * z;

function drawCrew(all) {
  const T = crewTime, step = Math.floor((T - START) / STEP), s = T - START - step * STEP, busy = step >= 0 && step < CREW.length, done = T >= FINISH;
  const last = CREW.length - 1, back = done ? ease((T - FINISH - .2) / 1.1) : 0, cam = done ? (G.wide ? last - last / 2 * back : last * (1 - ease((T - FINISH - .4) / 4))) : Math.max(0, step - 1 + (step > 0 ? ease(s / .5) : 1));
  // On narrow screens the camera follows the brief, then pulls back to show everyone. Phones glide back past each room.
  const z = G.full || !G.wide ? 1 : 1 - back * (1 - G.W / (RW * 5 + G.gap * 4)), roomY = G.y + (RH + 44) * (1 - z);
  const xs = CREW.map((_, i) => roomX(i, cam, z)), mid = G.W / 2;
  $('#k-tubes').innerHTML = xs.map((x, i) => `<path class="tube${busy && i === step ? ' hot' : ''}" d="M${mid} ${G.top}V${G.top + 26}H${x}V${roomY + 6}"/>`).sort((a, b) => a.includes('hot') - b.includes('hot')).join('');

  rooms.forEach((room, i) => {
    const mine = busy && i === step, past = done || i < step, u = past ? 1 : mine ? clamp((s - .85) / 1.95) : 0, lit = past ? 1 : mine ? clamp((s - .55) * 5) : 0;
    at(room, xs[i], roomY, z);
    const works = mine && s > .85 && s < 2.8, $r = q => room.querySelector(q);
    if (all || mine || room.dataset.u != u) { $r('.screen').innerHTML = SCREENS[i](u); room.dataset.u = u; }
    $r('.light').style.opacity = lit;
    $r('.title').style.fill = lit > .5 ? INK : '#9cc4b8';
    $r('.inside').style.opacity = .38 + .62 * lit;
    room.classList.toggle('hot', mine && lit > 0);
    const hop = works ? Math.abs(Math.sin(s * 7)) * 7 : done && T < FINISH + 2.2 ? Math.abs(Math.sin((T - FINISH) * 5 - i * .6)) * 16 : 0;
    at($r('.who'), 0, RH - 8 - hop, CREW[i].scale);
    const lid = lit < .5 ? .14 : Math.sin(T * 1.6 + i * 2) > .985 ? .1 : 1;
    room.querySelectorAll('.eye').forEach(e => e.setAttribute('transform', `scale(1 ${lid})`));
    const mouth = $r('.mouth');
    if (mouth) mouth.setAttribute('transform', `scale(1 ${works ? .35 + Math.abs(Math.sin(T * 9)) * .7 : lit > .5 ? .6 : .2})`);
    // Facts travel up from the shared floor while the agent gets going.
    $r('.pulse').innerHTML = mine && s > .6 && s < 2.5 ? [0, 1, 2].map(j => { const v = (s * 1.5 + j / 3) % 1; return `<circle cy="${RH + 44 - v * 44}" r="6" fill="${['#ffc52e', '#a8d4ff', '#ffb8d2'][j]}"/>`; }).join('') : '';
  });

  // The brief goes down the tube, gets worked on, and comes back with one more stripe.
  const brief = $('#k-brief'), down = ease(s / .8), up = ease((s - 2.85) / .75);
  const travelling = busy && (s < .85 || s > 2.8);
  brief.style.display = travelling ? '' : 'none';
  if (travelling) {
    const x = xs[step], legsOf = [26, Math.abs(x - mid), G.y - G.top - 20], total = legsOf[0] + legsOf[1] + legsOf[2];
    let d = total * (s < 1 ? down : 1 - up), px = mid, py = G.top;
    if (d <= legsOf[0]) py += d;
    else if ((d -= legsOf[0]) <= legsOf[1]) { py += legsOf[0]; px += Math.sign(x - mid) * d; }
    else { py += legsOf[0] + d - legsOf[1]; px = x; }
    at(brief, px, py, 1);
    const n = step + (s > 1 ? 1 : 0);
    brief.lastElementChild.innerHTML = CREW.slice(0, n).map((_, j) => `<rect x="${-15 + j * 6.200}" y="-9" width="5" height="18" rx="1.500" fill="${['#ff6240', '#8f7bff', '#ffc52e', '#0b8a5f', '#ff7fb0'][j]}"/>`).join('');
  }

  const boss = $('#k-boss'), cheer = done && T < FINISH + 2 ? Math.abs(Math.sin((T - FINISH) * 5)) * 14 : 0;
  at(boss, mid, G.top - 1 - cheer, G.wide ? .92 : .82);
  boss.querySelector('.arm').setAttribute('transform', `rotate(${(busy && s < .9) || (T > .9 && T < START) ? Math.sin(T * 12) * 16 : 0} 60 -112)`);
  const says = done ? ['All done. Your reel is', 'live and looked after.'] : busy ? CREW[step].say : ['On it. I’ll get', 'the team started.'];
  const spans = $('#k-reply').querySelectorAll('tspan');
  says.forEach((words, i) => { if (spans[i].textContent !== words) spans[i].textContent = words; });
  $('#k-you').style.opacity = clamp(T * 3); $('#k-reply').style.opacity = clamp((T - .9) * 4);
  $('#k-board').querySelectorAll('.tick').forEach((tick, i) => {
    const ok = done || i < step || (i === step && s > 3.4);
    tick.style.opacity = ok ? 1 : 0;
    tick.previousElementSibling.style.fill = ok ? '#ffc52e' : i === step ? '#fff' : 'transparent';
  });
}
function crewTick(dt) {
  const b = crew.getBoundingClientRect();
  if (b.top > innerHeight * .75 || b.bottom < 0) { if (b.top > innerHeight && crewTime) { crewTime = 0; drawCrew(true); } return; }
  crewTime += dt;
  if (crewTime > CREW_LOOP) { crewTime = 0; drawCrew(true); } else drawCrew();
}
new ResizeObserver(() => { crewLayout(); drawCrew(true); }).observe(crew.parentElement);
if (calm) crewTime = FINISH + 3;
crewLayout(); drawCrew(true);
