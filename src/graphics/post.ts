/* With "Effects: full" the finished picture also goes through the graphics card. That adds what Canvas 2D cannot do:
   real bloom on bright spots and distortions from shockwave, heat and hacker.
   Drawing still happens with Canvas 2D, without WebGL its picture simply stays. */
import { $, min, max, sin, ceil, TAU } from '../util.ts';
import { cv, calm, cam, W, H, Z } from '../canvas.ts';
import { game } from '../state.ts';
import { allEffects } from './level.ts';
import { drawGlowMap } from './effects.ts';
import type { Point } from '../types.ts';

interface Program {
  p: WebGLProgram;
  /* place of one of its values */
  at: (k: string) => WebGLUniformLocation | null;
}
/* A picture that a program draws into, with its size */
interface Target {
  t: WebGLTexture;
  f: WebGLFramebuffer;
  w: number;
  h: number;
}
interface Tools {
  bright: Program;
  blur: Program;
  final: Program;
  image: WebGLTexture;
  glow: WebGLTexture;
  map: HTMLCanvasElement;
  near: [Target, Target];
  far: [Target, Target];
}

const screen = $<HTMLCanvasElement>('gl');
/* Both exist from start() on, everything else here runs only after it */
let gl: WebGLRenderingContext,
  failed = false,
  tools: Tools;

const VERTEX = `attribute vec2 p; varying vec2 uv;
void main() { uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

/* Only what is bright and near a light source gets bloom. Otherwise every sheet of paper would glow. */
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

/* Positions and lengths in pixels of the page, from the top left. wave: centre, radius and strength. */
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
  /* heat rises in streaks */
  shift.x += heat * (sin(q.y * .045 + time * 5.) + sin(q.y * .11 - time * 7.3 + q.x * .02)) * .9;
  shift.y += heat * sin(q.x * .05 + time * 4.) * .5;
  /* glitch: shifted stripes that change six times a second, without light and dark */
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
  /* less is added where it is already bright, otherwise figures turn into white spots */
  c += (texture2D(near, at).rgb * .42 + texture2D(far, at).rgb * .7) * (1. - c * .75);
  /* a bit more contrast and darker corners as with a camera */
  c = mix(c, c * c * (3. - 2. * c), .16);
  vec2 e = uv - .5;
  c *= 1. - dot(e, e) * .42;
  gl_FragColor = vec4(c, 1.);
}`;

function program(fragment: string): Program {
  const p = gl.createProgram();
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const s = gl.createShader(kind)!;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  gl.bindAttribLocation(p, 0, 'p');
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)!);
  const places: Record<string, WebGLUniformLocation | null> = {};
  return { p, at: (k: string) => (places[k] ??= gl.getUniformLocation(p, k)) };
}
function texture(): WebGLTexture {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  for (const [k, v] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ] as const)
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  return t;
}
const target = (): Target => ({ t: texture(), f: gl.createFramebuffer(), w: 0, h: 0 });

function start() {
  const context = screen.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    failIfMajorPerformanceCaveat: true,
  });
  if (!context) throw new Error('no WebGL');
  gl = context;
  /* Where only the processor imitates a graphics card, it would be too slow. Not every browser refuses that by itself. */
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  if (
    info &&
    /swiftshader|llvmpipe|basic render/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
  )
    throw new Error('no real graphics card');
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

const bind = (unit: number, t: WebGLTexture) => {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, t);
};
const upload = (t: WebGLTexture, source: HTMLCanvasElement) => {
  bind(0, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
};
function resize(o: Target, w: number, h: number) {
  if (o.w !== w || o.h !== h) {
    Object.assign(o, { w, h });
    bind(0, o.t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, o.f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.t, 0);
  }
}
/* Draws the result of a program full-frame into o or onto the screen */
function pass(
  { p, at }: Program,
  o: Target | null,
  textures: Record<string, WebGLTexture>,
  set?: (at: Program['at']) => void,
) {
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
function blur([a, b]: [Target, Target], w: number, h: number, source: WebGLTexture) {
  resize(a, w, h);
  resize(b, w, h);
  pass(tools.blur, b, { image: source }, (at) => gl.uniform2f(at('dir'), 1 / w, 0));
  pass(tools.blur, a, { image: b.t }, (at) => gl.uniform2f(at('dir'), 0, 1 / h));
}

/* Distortions of the moment. With reduced motion there are none. */
function disturbances() {
  const o = {
    waves: new Float32Array(12),
    heat: 0,
    storm: 0,
    hacker: [0, 0, 1, 0] as [number, number, number, number],
  };
  if (calm) return o;
  const page = (q: Point): [number, number] => [
    (q.x - cam.x) * Z + W / 2,
    (q.y - cam.y) * Z + H / 2,
  ];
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

/* Call after every frame of the run. t is the time in seconds. */
export function post(t: number, active: boolean) {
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
    /* The graphics card cannot or will not: the picture from Canvas 2D lies finished underneath */
    failed = true;
    screen.hidden = true;
  }
}
screen.addEventListener('webglcontextlost', () => {
  failed = true;
  screen.hidden = true;
});
