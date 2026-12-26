/* Bei „Effekte: voll“ läuft das fertige Bild zusätzlich durch die Grafikkarte. Dort kommt dazu, was Canvas 2D nicht kann:
   echtes Überstrahlen heller Stellen und Verzerrungen durch Druckwelle, Hitze und Hacker.
   Gezeichnet wird weiter mit Canvas 2D, ohne WebGL bleibt einfach dessen Bild stehen. */
import { $, min, max, sin, ceil, TAU } from '../util.js';
import { cv, calm, cam, W, H, Z } from '../canvas.js';
import { game } from '../state.js';
import { allEffects } from './level.js';
import { drawGlowMap } from './effects.js';

const screen = $('gl');
let gl = null,
  failed = false,
  tools = null;

const VERTEX = `attribute vec2 p; varying vec2 uv;
void main() { uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

/* Nur was hell ist und in der Nähe einer Lichtquelle liegt, strahlt über. Sonst würde jedes Blatt Papier leuchten. */
const BRIGHT = `precision mediump float; varying vec2 uv; uniform sampler2D image, glow;
void main() {
  vec3 c = texture2D(image, uv).rgb, l = texture2D(glow, uv).rgb;
  float top = max(c.r, max(c.g, c.b));
  gl_FragColor = vec4(c * smoothstep(.55, 1., top) * min(1., dot(l, vec3(.8))) + l * .12, 1.);
}`;

const BLUR = `precision mediump float; varying vec2 uv; uniform sampler2D image; uniform vec2 dir;
void main() {
  vec3 c = texture2D(image, uv).rgb * .227;
  c += (texture2D(image, uv + dir * 1.385).rgb + texture2D(image, uv - dir * 1.385).rgb) * .316;
  c += (texture2D(image, uv + dir * 3.231).rgb + texture2D(image, uv - dir * 3.231).rgb) * .0703;
  gl_FragColor = vec4(c, 1.);
}`;

/* Orte und Längen in Pixeln der Seite, von links oben. wave: Mitte, Radius und Stärke. */
const FINAL = `precision highp float; varying vec2 uv;
uniform sampler2D image, near, far;
uniform vec2 size; uniform float time, heat, storm; uniform vec4 waves[3]; uniform vec4 hacker;
float hash(vec2 q) { return fract(sin(dot(q, vec2(41.3, 289.1))) * 43758.5); }
void main() {
  vec2 q = vec2(uv.x, 1. - uv.y) * size, shift = vec2(0.);
  float split = 0.;
  for (int i = 0; i < 3; i++) {
    vec4 w = waves[i];
    vec2 d = q - w.xy;
    float l = length(d) + .001, x = (l - w.z) / 60.;
    float push = exp(-x * x) * w.w;
    shift -= d / l * push;
    split += push * .12;
  }
  /* Hitze steigt in Schlieren auf */
  shift.x += heat * (sin(q.y * .045 + time * 5.) + sin(q.y * .11 - time * 7.3 + q.x * .02)) * .9;
  shift.y += heat * sin(q.x * .05 + time * 4.) * .5;
  /* Bildstörung: verschobene Streifen, die sechsmal in der Sekunde wechseln, ohne hell und dunkel */
  float tick = floor(time * 6.), band = floor(q.y / 9.);
  float close = hacker.w * (1. - smoothstep(hacker.z * .4, hacker.z, distance(q, hacker.xy)));
  float power = max(close, storm * .35);
  float r = hash(vec2(band, tick));
  if (r > .62) shift.x += (hash(vec2(tick, band)) - .5) * 22. * power;
  split += power * 3.;
  vec2 at = (q + shift) / size;
  vec2 one = vec2(1. / size.x, 0.);
  at.y = 1. - at.y;
  vec3 c = vec3(texture2D(image, at + one * split).r, texture2D(image, at).g, texture2D(image, at - one * split).b);
  /* wo es schon hell ist, kommt weniger dazu, sonst werden Figuren zu weißen Flecken */
  c += (texture2D(near, at).rgb * .42 + texture2D(far, at).rgb * .7) * (1. - c * .75);
  /* etwas mehr Kontrast und dunklere Ecken wie bei einer Kamera */
  c = mix(c, c * c * (3. - 2. * c), .16);
  vec2 e = uv - .5;
  c *= 1. - dot(e, e) * .42;
  gl_FragColor = vec4(c, 1.);
}`;

function program(fragment) {
  const p = gl.createProgram();
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const s = gl.createShader(kind);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  gl.bindAttribLocation(p, 0, 'p');
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const places = {};
  return { p, at: (k) => (places[k] ??= gl.getUniformLocation(p, k)) };
}
function texture() {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  for (const [k, v] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  return t;
}
const target = () => ({ t: texture(), f: gl.createFramebuffer(), w: 0, h: 0 });

function start() {
  gl = screen.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) throw new Error('kein WebGL');
  /* Wo nur der Prozessor eine Grafikkarte nachahmt, wäre es zu langsam. Nicht jeder Browser lehnt das von selbst ab. */
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  if (
    info &&
    /swiftshader|llvmpipe|basic render/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
  )
    throw new Error('keine echte Grafikkarte');
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  tools = {
    bright: program(BRIGHT),
    blur: program(BLUR),
    final: program(FINAL),
    image: texture(),
    glow: texture(),
    map: document.createElement('canvas'),
    near: [target(), target()],
    far: [target(), target()],
  };
}

const bind = (unit, t) => {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, t);
};
const upload = (t, source) => {
  bind(0, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
};
function resize(o, w, h) {
  if (o.w !== w || o.h !== h) {
    Object.assign(o, { w, h });
    bind(0, o.t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, o.f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.t, 0);
  }
}
/* Zeichnet das Ergebnis eines Programms bildfüllend in o oder auf den Schirm */
function pass({ p, at }, o, textures, set) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, o ? o.f : null);
  gl.viewport(0, 0, o ? o.w : screen.width, o ? o.h : screen.height);
  gl.useProgram(p);
  Object.entries(textures).forEach(([k, t], i) => {
    bind(i, t);
    gl.uniform1i(at(k), i);
  });
  set?.(at);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function blur([a, b], w, h, source) {
  resize(a, w, h);
  resize(b, w, h);
  pass(tools.blur, b, { image: source }, (at) => gl.uniform2f(at('dir'), 1 / w, 0));
  pass(tools.blur, a, { image: b.t }, (at) => gl.uniform2f(at('dir'), 0, 1 / h));
}

/* Verzerrungen des Augenblicks. Mit „weniger Bewegung“ gibt es keine. */
function disturbances() {
  const o = { waves: new Float32Array(12), heat: 0, storm: 0, hacker: [0, 0, 1, 0] };
  if (calm) return o;
  const page = (q) => [(q.x - cam.x) * Z + W / 2, (q.y - cam.y) * Z + H / 2];
  game.flares
    .filter((q) => q.k !== 'promotion')
    .slice(-3)
    .forEach((q, i) => {
      const k = min(1, q.t / (q.k === 'boss' ? 1.5 : q.n)),
        grow = 1 - (1 - k) ** 2;
      o.waves.set(
        [...page(q), (60 + (q.k === 'boss' ? 1150 : 420) * grow) * Z, (1 - k) * 26 * Z],
        i * 4,
      );
    });
  if (game.ev?.k === 'fire') o.heat = min(1, (game.ev.n - game.ev.t) * 2, game.ev.t);
  const e = game.boss?.k === 'hacker' && game.boss;
  if (e)
    o.hacker = [...page(e), 210 * Z, e.port ? 0.7 : 0.32 + 0.2 * max(0, sin(game.T * 0.7 * TAU))];
  if (game.swap && game.swap.warn <= 0) o.storm = 1;
  return o;
}

/* Nach jedem Bild der Runde aufrufen. t ist die Zeit in Sekunden. */
export function post(t, active) {
  const on = active && allEffects() && !failed;
  if (screen.hidden === on) screen.hidden = !on;
  if (!on) return;
  try {
    if (!gl) start();
    if (screen.width !== cv.width || screen.height !== cv.height) {
      screen.width = cv.width;
      screen.height = cv.height;
    }
    const w = ceil(cv.width / 4),
      h = ceil(cv.height / 4),
      { near, far, map } = tools;
    drawGlowMap(map, ceil(W / 6), ceil(H / 6));
    upload(tools.image, cv);
    upload(tools.glow, map);
    resize(near[0], w, h);
    pass(tools.bright, near[0], { image: tools.image, glow: tools.glow });
    blur(near, w, h, near[0].t);
    blur(far, ceil(w / 3), ceil(h / 3), near[0].t);
    blur(far, ceil(w / 3), ceil(h / 3), far[0].t);
    const o = disturbances();
    pass(tools.final, null, { image: tools.image, near: near[0].t, far: far[0].t }, (at) => {
      gl.uniform2f(at('size'), W, H);
      gl.uniform1f(at('time'), t % 600);
      gl.uniform1f(at('heat'), o.heat);
      gl.uniform1f(at('storm'), o.storm);
      gl.uniform4fv(at('waves[0]'), o.waves);
      gl.uniform4f(at('hacker'), ...o.hacker);
    });
  } catch (e) {
    /* Grafikkarte kann oder will nicht: Das Bild von Canvas 2D liegt fertig darunter */
    failed = true;
    screen.hidden = true;
  }
}
screen.addEventListener('webglcontextlost', () => {
  failed = true;
  screen.hidden = true;
});
