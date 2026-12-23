const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const still = matchMedia('(prefers-reduced-motion: reduce)');
let moving = !still.matches, clock = 6;

// Where each agent's station stands in the marble run. The right side sits a little lower.
const narrow = matchMedia('(max-width: 1000px)');
const WIDE = [[-1.5, 2.15], [1.5, 1.6], [-1.5, .4], [1.5, -.15], [-1.5, -1.35], [1.5, -1.9]], COLUMN = [0, 1, 2, 3, 4, 5].map(i => [0, 5.35 - i * 2.1]);
const at = i => (narrow.matches ? COLUMN : WIDE)[i], camera = name => name === 'school' && narrow.matches ? [7, .1, 24, 20, .1, 0, 2] : SCENES[name];

// scene number, camera tilt, distance, width share, lift, backdrop, pixel size
const SCENES = {
  hero: [0, .3, 8.8, 1.05, .05, 0, 3], w1: [1, .42, 7.6, 1, -.1, 1, 2], w2: [4, .05, 6.6, 1, 0, 1, 2], w3: [5, .6, 9.4, 1, -.5, 1, 2], w4: [6, .3, 6.6, 1, -.4, 1, 2],
  c1: [1, .45, 8, .75, -.35, 1, 3], c2: [2, .16, 8.2, .75, -.5, 1, 3], c3: [3, .42, 7.4, .75, -.5, 1, 3], c4: [4, .05, 8, .75, -.15, 1, 3],
  school: [7, .14, 11.6, 1.18, .1, 0, 3], voice: [9, .06, 8.2, .92, -.05, 0, 3], ask: [6, .32, 7.4, 1, -.4, 0, 3], astute: [4, .05, 6.8, 1, 0, 0, 3], crowd: [8, .1, 5.6, .4, -.05, 0, 3]
};

/* ---------- one shared WebGL canvas, copied into each picture that is on screen ---------- */
const glc = document.createElement('canvas'), gl = glc.getContext('webgl2', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false });
function program(fs) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
  }
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
  return { p, u: null };
}
// Shaders compile in the background; a picture waits for its own instead of freezing the page.
function ready(g) {
  if (g.u) return true;
  if (background && !gl.getProgramParameter(g.p, background.COMPLETION_STATUS_KHR)) return false;
  const p = g.p, u = g.u = {};
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p), gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)).join());
 const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
  for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[name] = gl.getUniformLocation(p, name); }
  return true;
}
const progs = {}, background = gl && gl.getExtension('KHR_parallel_shader_compile');
const prog = name => progs[name] ||= program(SCENE_SHADER(name));
if (gl) {
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
}
const slots = $$('.art').map(el => {
  const canvas = document.createElement('canvas'), s = { el, canvas, name: el.dataset.scene, ctx: canvas.getContext('2d'), shown: 0, mouse: [0, 0, 0], want: 0, dirty: true, w: 0, h: 0 };
  el.append(canvas);
  new ResizeObserver(([e]) => { s.w = Math.round(e.contentRect.width); s.h = Math.round(e.contentRect.height); s.dirty = true; }).observe(el);
  const area = el.closest('a, li, .hero, .voice, .ask, .school, footer') || el;
  area.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = el.getBoundingClientRect(); s.mouse[0] = e.clientX - r.left; s.mouse[1] = e.clientY - r.top; s.want = 1; });
  area.addEventListener('pointerleave', () => s.want = 0);
  return s;
});

function place(s, cx, cy) {
  gl.viewport(0, 0, cx, cy); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
}
function size(w, h) { if (glc.width < w || glc.height < h) { glc.width = Math.max(glc.width, w); glc.height = Math.max(glc.height, h); } }
function copy(s, w, h, W, H) {
  if (s.canvas.width !== W || s.canvas.height !== H) { s.canvas.width = W; s.canvas.height = H; } else s.ctx.clearRect(0, 0, W, H);
  s.ctx.imageSmoothingEnabled = false; s.ctx.drawImage(glc, 0, glc.height - h, w, h, 0, 0, W, H);
}
function drawScene(s) {
  const [id, tilt, dist, wide, lift, back, size3] = camera(s.name), px = s.w < 330 ? 2 : size3, g = prog(id); if (!ready(g)) return false;
  const { p, u } = g;
  const w = Math.ceil(s.w / px), h = Math.ceil(s.h / px), d = Math.min(devicePixelRatio || 1, 2);
  size(w, h); place(s, w, h); gl.useProgram(p);
  gl.uniform2f(u.uR, w, h); gl.uniform1f(u.uTm, clock); gl.uniform1f(u.uP, s.shown); gl.uniform1f(u.uBgA, back);
  gl.uniform3f(u.uK, s.name === 'school' ? school.agent : s.name === 'c1' ? 1 + Math.floor(clock / 1.6) % 5 : 0, s.name === 'school' ? school.lift : 1, lift); if (u.uB) { gl.uniform3fv(u.uB, school.ball); gl.uniform1f(u.uN, +narrow.matches); }
  gl.uniform3f(u.uM, s.mouse[0] / s.w * 2 - 1, 1 - s.mouse[1] / s.h * 2, s.mouse[2]); gl.uniform3f(u.uCam, tilt, dist, wide);
  gl.drawArrays(gl.TRIANGLES, 0, 3); copy(s, w, h, Math.round(w * px * d), Math.round(h * px * d)); return true;
}

// Without WebGL the pictures become plain panels and simple arrows join the steps.
if (!gl) root.classList.add('flat');

/* ---------- one job, passed from agent to agent ---------- */
const school = { el: $('.school'), agent: 1, lift: 1, ball: [0, 9, 0], start: null };
const steps = $$('.flow li'), WORK = 1.5, ROLL = 1.1, REST = 1.6;
const spot = i => [at(i)[0], at(i)[1] - .25, .42], edge = i => [at(i)[0] * .56, at(i)[1] - .25, narrow.matches ? .92 : .3];
function flow() {
  const r = school.el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) { school.start = null; return; }
  if (school.start === null) { if (r.top > innerHeight * .6) return; school.start = clock; }
  const t = still.matches ? 0 : (clock - school.start) % (6 * WORK + 5 * ROLL + REST), i = Math.min(5, Math.floor(t / (WORK + ROLL))), into = t - i * (WORK + ROLL);
  const next = Math.min(5, i + 1), k = i < 5 ? clamp((into - WORK) / ROLL) : 0, now = k > .75 ? next : i;
  // Along the platform, down the arrow, onto the next platform.
  const path = [spot(i), edge(i), edge(next), spot(next)], u = k * k * (2 - k), leg = u < .2 ? 0 : u < .8 ? 1 : 2, f = [u / .2, (u - .2) / .6, (u - .8) / .2][leg];
  school.ball = path[leg].map((v, n) => mix(v, path[leg + 1][n], clamp(f)));
  if (i === 0 && into < .5) school.ball[1] += (1 - (into / .5) ** 2) * 2.2;
  if (i === 5 && into > WORK) school.ball[1] += ((into - WORK) / REST) ** 2 * -4;
  school.lift = now === i ? clamp(into / .3 + (i ? 1 : 0)) * clamp((WORK + ROLL * .5 - into) / .3 + (i === 5 ? 9 : 0)) : clamp((k - .75) * 4);
  if (school.agent !== now + 1 || !$('.flow .on')) { school.agent = now + 1; steps.forEach((s, n) => s.classList.toggle('on', n === now)); }
}
// Same camera as the shader, so each text lines up with its station.
function project(x, y, z, w, h) {
  const [, tilt, dist, wide, lift] = camera('school'), c = Math.cos(-tilt), n = Math.sin(-tilt), Y = y - lift;
  const cy = Y * c + z * n, cz = z * c - Y * n, k = 1.9 / (dist - cz) * Math.min(h, w * wide);
  return [w / 2 + x * k, h / 2 - cy * k, k];
}
new ResizeObserver(([e]) => {
  const { width: w, height: h } = e.contentRect;
  steps.forEach((s, i) => { const [x, y, k] = project(...at(i), 0, w, h); s.style.setProperty('--y', y + 'px'); s.style.setProperty('--gap', Math.abs(x - w / 2) + k * .72 + 'px'); });
  $('.arrows').innerHTML = '<defs><marker id="tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 10 5 0 10z" fill="#296a6c"/></marker></defs>' + [0, 1, 2, 3, 4].map(i => { const [a, b] = [i, i + 1].map(n => project(at(n)[0] * 1.3, at(n)[1], 0, w, h)); return `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="#296a6c" stroke-width="3" marker-end="url(#tip)"/>`; }).join('');
}).observe($('.arrows'));

/* ---------- everything else that follows the scroll ---------- */
const words = $$('.words a'), stack = $('.stack'), cites = $('.cites');
// The first papers arrive with the title, the list passes at FAST times the scroll speed, and it stops with the last papers still showing.
const run = $('.run'), FAST = 2.6; let travel = 0, first = 0, moved = -1;
function measure() {
  if (still.matches) return;
  first = narrow.matches ? $('.tally').offsetHeight + 20 : $('.top').offsetHeight + 40;
  travel = Math.max(0, first + cites.offsetHeight + 40 - innerHeight); run.style.height = travel / FAST + innerHeight + 'px'; moved = -1;
}
const sized = new ResizeObserver(measure); sized.observe(cites); sized.observe($('.tally')); addEventListener('resize', measure); addEventListener('scroll', () => flyPast(), { passive: true });
function flyPast() {
  if (still.matches) return;
  const y = clamp(-run.getBoundingClientRect().top * FAST, 0, travel);
  if (y !== moved) { moved = y; cites.style.transform = `translateY(${first - y}px)`; }
}
// Tabbing to a paper scrolls the page to the moment it is in the middle of the screen.
cites.addEventListener('focusin', e => {
  if (still.matches || !e.target.matches(':focus-visible')) return;
  const li = e.target.closest('li');
  // The browser does its own scroll after this event, so ours waits for it.
  setTimeout(() => scrollTo({ top: run.getBoundingClientRect().top + scrollY + clamp(li.offsetTop + li.offsetHeight / 2 + (first - innerHeight) / 2, 0, travel) / FAST, behavior: 'instant' }), 60);
});
function follow() {
  const H = innerHeight;
  words.forEach((w, i) => { const r = w.getBoundingClientRect(); w.style.setProperty('--s', still.matches ? 0 : ((r.top + r.height / 2) / H - .5) * (i % 2 ? -1 : 1)); });
  const r = stack.getBoundingClientRect(), mid = (r.top + r.height / 2) / H;
  flyPast();
  stack.style.setProperty('--open', ease(clamp((1.02 - mid) / .5)) * ease(clamp((mid + .1) / .3)));
}
let last = 0, tick = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; tick++;
  if (moving) clock += dt;
  flow(); follow();
  if (gl) for (const s of slots) {
    if (!s.w) continue;
    const r = s.el.getBoundingClientRect(); if (r.bottom < -40 || r.top > innerHeight + 40) continue;
    if (r.top < innerHeight * .92 && s.shown < 1 && ready(prog(SCENES[s.name][0]))) { s.shown = still.matches ? 1 : Math.min(1, s.shown + dt / 1.5); s.dirty = true; }
    const m = s.mouse[2]; s.mouse[2] += (s.want - m) * Math.min(1, dt * 7); if (Math.abs(s.mouse[2] - m) > .001 || s.want) s.dirty = true;
    if (!(s.dirty || moving && tick % 2)) continue;
    if (drawScene(s)) s.dirty = false;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ---------- controls ---------- */
const pause = $('.pause');
function setMoving(on) { moving = on; pause.setAttribute('aria-label', on ? 'Pause animations' : 'Play animations'); pause.classList.toggle('off', !on); }
pause.onclick = () => setMoving(!moving); setMoving(moving);
