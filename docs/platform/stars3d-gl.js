// 3D 星盤的繪圖引擎：只管怎麼畫（WebGL2，沒有外部套件）。畫什麼、怎麼操作在 stars3d.js。
// 單位：球的半徑是 1，球心在原點，y 朝上。顏色用線性光，最後一步才轉成螢幕的顏色。
const HEAD = `#version 300 es
precision highp float; precision highp int;
const float TAU = 6.2831853;
float sq(float x) { return x * x; }   // pow(負數, 2.) 在有些顯示卡會算出無效值`;

// 金屬和水晶反射的環境：右後上方一盞暖燈，左邊一道冷光，下面一點金色反光
const ENV = `
vec3 env(vec3 d, float rough) {
  float s = mix(60., 4., rough);
  vec3 c = mix(vec3(.012, .013, .018), vec3(.05, .06, .085), d.y * .5 + .5);
  c += vec3(3.4, 2.3, 1.15) * pow(max(dot(d, normalize(vec3(.45, .8, -.5))), 0.), s);
  c += vec3(.5, .85, 1.4) * pow(max(dot(d, normalize(vec3(-.9, .35, .15))), 0.), s * .6);
  c += vec3(1.5, .8, .32) * pow(max(dot(d, normalize(vec3(.35, .1, .95))), 0.), s * .5);
  c += vec3(1.1, .68, .32) * exp(-sq((d.y - .12) * mix(12., 3.5, rough))) * .4;
  return c;
}`;
const NOISE = `
float hash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p) { float a = .5, s = 0.; for (int i = 0; i < 6; i++) { s += a * noise(p); p = p * 2.03 + 17.3; a *= .5; } return s; }`;

// 攤平：球從南極打開，貼到過球心的平面上。F 是攤開了多少，G 是靠到平面版的位置多少，span 是球面的弧長換成圓盤的半徑。和 stars3d.js 的 unroll 同一條式子，那邊改了這裡要跟著改
const UNROLL = `
uniform float F, G, span;
vec3 unroll(vec3 q) {
  float l = max(1e-4, length(q)), down = acos(clamp(q.y / l, -1., 1.)), k = 1. - F, c = mix(span, 1., k * k), a = down * k, lift = (l - 1.) * mix(1., .3, F);
  vec2 d = q.xz / max(1e-5, length(q.xz));
  float rad = c * (k > .001 ? sin(a) / k : down) + sin(a) * lift, y = k - c * (k > .001 ? (1. - cos(a)) / k : 0.) + cos(a) * lift;
  return vec3(d.x * rad, y, d.y * rad);
}
vec3 lay(vec3 q, vec2 f) { return F <= 0. ? q : mix(unroll(q), vec3(f.x, (max(1e-4, length(q)) - 1.) * .3, f.y), G); }`;

const FULL = `${HEAD}
out vec2 uv; void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); uv = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

const SHADERS = {
  // 星雲：開頭算一次，存成一張環景圖
  nebula: [FULL, `${HEAD}${NOISE}
in vec2 uv; out vec4 o;
void main() {
  float a = uv.x * TAU, b = (uv.y - .5) * 3.14159265; vec3 d = vec3(sin(a) * cos(b), sin(b), cos(a) * cos(b));
  vec3 q = vec3(fbm(d * 2.1), fbm(d * 2.1 + 5.2), fbm(d * 2.1 + 9.7));
  float f = fbm(d * 2.6 + 2.2 * q), lane = fbm(d * 6. + 2. * q);
  float band = exp(-sq((dot(d, normalize(vec3(.62, -.40, .50))) + .10 * (q.y - .5)) * 2.6));
  vec3 c = vec3(.0016, .0021, .0036);
  c += vec3(.014, .062, .105) * pow(smoothstep(.36, .68, f), 1.5) * (.30 + 1.1 * band);
  c += vec3(.44, .17, .042) * pow(smoothstep(.40, .68, f), 1.7) * band * smoothstep(.36, .60, q.x) * 1.3;
  c += vec3(.80, .42, .16) * pow(smoothstep(.50, .72, f), 3.) * band * smoothstep(.42, .62, q.x);
  c += vec3(.016, .007, .022) * smoothstep(.45, .7, q.y) * band;
  c *= mix(.12, 1.2, smoothstep(.34, .60, lane));
  c /= 1. + max(c.r, max(c.g, c.b)) * 8.;      // 轉到哪個方向都要讀得到星和字，亮的雲壓下來
  o = vec4(c, 1.);
}`],
  sky: [FULL, `${HEAD}
in vec2 uv; out vec4 o; uniform sampler2D tex; uniform vec3 R, U, F; uniform vec4 lens;   // lens：tan、寬高比、畫面中心
void main() {
  vec2 n = uv * 2. - 1.; vec3 d = normalize(F + R * (n.x - lens.z) * lens.x * lens.y + U * (n.y - lens.w) * lens.x);
  o = vec4(textureLod(tex, vec2(atan(d.x, d.z) / TAU, asin(clamp(d.y, -1., 1.)) / 3.14159265 + .5), 0.).rgb, 1.);
}`],
  // 遠方的星和球裡、球外的星塵
  dots: [`${HEAD}
layout(location=0) in vec4 a; layout(location=1) in vec4 b; uniform mat4 VP; uniform vec3 eye; uniform float t, px, far, F; out vec3 c;
void main() {
  vec3 p = a.xyz; float s = a.w;
  if (far > .5) { p = eye + p * 30.; s *= px; }
  else { float w = t * b.w, r = length(p.xz); p.xz = mat2(cos(w), sin(w), -sin(w), cos(w)) * p.xz; p.y += sin(t * .25 + r * 9. + a.w * 40.) * .02; }
  gl_Position = VP * vec4(p, 1.);
  if (far < .5) s *= px * 5. / gl_Position.w;
  gl_PointSize = max(1.4, s); c = b.rgb * (.65 + .35 * sin(t * (.6 + fract(a.w * 91.) * 1.4) + a.x * 50.)) * min(1., s / 1.4) * (1. - .8 * F * (1. - far) * step(length(a.xyz), 1.25));
}`, `${HEAD}
in vec3 c; out vec4 o; void main() { float d = length(gl_PointCoord - .5) * 2.; o = vec4(c * pow(max(0., 1. - d), 1.6), 0.); }`],
  // 黃銅環。兩面都刻刻度；最外圈的刻度是各區的進度，亮到哪裡就是點亮多少。stand 是每一區在畫面的上半還是下半，字照它轉正
  ring: [`${HEAD}
layout(location=0) in vec3 a; layout(location=1) in vec3 n; layout(location=2) in vec3 m; uniform mat4 VP, M; out vec3 P, N, Q; out vec3 S;
void main() { vec4 w = M * vec4(a, 1.); P = w.xyz; N = mat3(M) * n; Q = a; S = m; gl_Position = VP * w; }`, `${HEAD}${ENV}${NOISE}
in vec3 P, N, Q, S; out vec4 o; uniform vec3 eye; uniform float kind, R, half_, heat; uniform float prog[5]; uniform float pick[5]; uniform float stand[5]; uniform vec3 core; uniform sampler2D words;
void main() {
  vec3 n = normalize(N), v = normalize(eye - P);
  float th = S.x, across = S.y, px = length(fwidth(Q)), age = noise(vec3(Q.xz * 7., Q.y * 7.)), fine = noise(vec3(th * 26., across * half_ * 900., R * 7. + S.z));
  vec3 side = normalize(vec3(P.x, 0., P.z)); n = normalize(n + side * (fine - .5) * .16 + (age - .5) * .10);
  float groove = 0., glow = 0.;
  bool under = abs(S.z - 4.) < .5;      // 底面，內外和左右都是反的
  if (S.z < .5 || under) {
    if (under) across = -across;
    float y = across * half_;
    groove = 1. - smoothstep(0., px * 1.3, abs(abs(y) - half_ * .8) - .0012);
    if (kind > .5) {
      float N1 = kind > 1.5 ? 360. : 180., k = th / TAU * N1, i = floor(k + .5), d = abs(k - i) / N1 * TAU * R;
      float five = step(abs(mod(i + .5, 5.) - .5), .1), top = kind > 1.5 ? mix(.16, .36, five) : mix(.5, 1.2, five);
      float tick = (1. - smoothstep(.0011, .0011 + px * 1.3, d)) * step(-.74, across) * step(across, -.74 + top);
      groove = max(groove, tick);
      if (kind > 1.5) {
        // 內側的刻度是進度；外側刻著各區的主題，選中的那一區發光
        float s = fract(.1 - th / TAU) * 5.; int si = int(floor(s)); float on = 1. - smoothstep(-.003, .003, fract(s) - prog[si]), high = stand[si];
        bool turn = under != (high > 0.); vec2 at = vec2((float(si) + (turn ? 1. - fract(s) : fract(s))) / 5., (across + .30) / 1.08); if (high < 0.) at.y = 1. - at.y;
        float word = textureGrad(words, at, vec2(dFdx(th) / TAU, dFdx(across) / 1.08), vec2(dFdy(th) / TAU, dFdy(across) / 1.08)).r * step(-.30, across) * step(across, .78) * smoothstep(0., .2, abs(high));
        groove = max(groove, 1. - smoothstep(0., px * 1.3, abs(y + half_ * .34) - .0008));
        glow = max(tick * on * 1.5, word * (.06 + .52 * pick[si])); groove = max(groove, word * .9);
      }
    }
  }
  vec3 F0 = mix(vec3(.93, .62, .27), vec3(.55, .30, .13), smoothstep(.35, .8, age) * .55);
  float fr = pow(1. - max(dot(n, v), 0.), 5.);
  vec3 r = reflect(-v, n), c = (env(r, .32 + age * .2) * .37 + env(r, .9) * .15 + .03) * mix(F0, vec3(1.), fr * .6);
  float d = length(P - core); c += F0 * heat * max(0., dot(n, normalize(core - P)) * .6 + .4) * .16 / (.06 + d * d);
  c *= mix(1., .10, groove); c *= .82 + .36 * fine; if (kind > 1.5) c *= .30;      // 外圈一直對著鏡頭，會整圈反光，壓暗才不會搶過星星
  c += vec3(1., .60, .20) * glow * 2.6;
  o = vec4(c, 1.);
}`],
  // 玻璃球：線條刻在表面。畫兩次，先畫背面、再畫正面；正面那一層會把球裡和背面的東西壓暗
  globe: [`${HEAD}
layout(location=0) in vec3 a; uniform mat4 VP, M; out vec3 Q, P; void main() { Q = a; vec4 w = M * vec4(a, 1.); P = w.xyz; gl_Position = VP * w; }`, `${HEAD}${ENV}
in vec3 Q, P; out vec4 o; uniform float edge[3]; uniform float pick[5]; uniform float prog[5]; uniform vec3 eye; uniform float show, t, near, heat, fade;
float ln(float d, float px, float w) { return 1. - smoothstep(w, w + px * 1.4, abs(d)); }
float grid(float x, float cell, float px) { return ln((abs(fract(x / cell + .5) - .5)) * cell, px, .0004) * clamp(1.15 - 3.2 * px / cell, 0., 1.); }
void main() {
  vec3 q = normalize(Q), n = normalize(P), v = normalize(eye - P), dx = dFdx(q), dy = dFdy(q);
  float down = acos(clamp(q.y, -1., 1.)), th = atan(q.x, -q.z), s2 = max(1e-4, q.x * q.x + q.z * q.z), sn = sqrt(s2), nv = dot(n, v);
  float pd = fwidth(down), pt = (abs(q.x * dx.z - q.z * dx.x) + abs(q.x * dy.z - q.z * dy.x)) / s2, tilt[5];      // 一個像素是多少弧度
  for (int k = 0; k < 5; k++) { float a = float(k) * TAU / 5.; tilt[k] = dot(q, vec3(sin(a) * .80, .60, cos(a) * .80)); }
  float L = 0.; for (int k = 0; k < 5; k++) L += .24 * ln(tilt[k], fwidth(tilt[k]), .0005);      // 交錯的大圓：古天球儀的網
  if (down > show || (nv > 0.) != (near > .5)) discard;
  float s = fract(.1 - th / TAU) * 5.; int si = int(floor(s)); float f = fract(s), seam = min(f, 1. - f) / 5. * TAU * sn;
  for (int i = 0; i < 2; i++) {
    float e = edge[i], d = down - e; L += .55 * (ln(d + .040, pd, .0007) + ln(d - .040, pd, .0007));
    for (int k = 0; k < 3; k++) { float a = th * 50. + float(k) * TAU / 3.; L += .34 * ln((d - .025 * sin(a)) / sqrt(1. + sq(.025 * 50. * cos(a) / sn)), max(pd, pt * sn), .0004) * step(abs(d), .036) * step(.012, abs(d)); }
  }
  float pole = min(down, 3.14159265 - down);
  L += .8 * ln(pole - .200, pd, .0008) + .45 * ln(pole - .180, pd, .0005);
  if (pole < .18) for (int k = 0; k < 3; k++) { float a = th * 5. + float(k) * TAU / 3.; L += .5 * ln((pole - .115 - .055 * sin(a)) / sqrt(1. + sq(.055 * 5. * cos(a) / max(.02, sn))), pd, .0005); }
  L += step(.2, pole) * (.17 * grid(down, TAU / 60., pd) + .17 * grid(th, TAU / 60., pt));
  float S = ln(seam - .007, pt * sn, .0007) * step(.2, pole);
  float on = pick[si], lit = prog[si], rim = pow(1. - abs(nv), 3.), front = near;
  vec3 gold = vec3(1., .60, .22), c = gold * L * (.045 + .13 * on + .05 * lit) + gold * S * (.13 + .10 * on);
  c += gold * on * (.010 + .012 * smoothstep(.02, .0, seam - .05) + .03 * rim) + gold * lit * .006;
  c += (env(reflect(-v, n * sign(nv)), .22) * (.018 + .22 * rim) + vec3(.20, .34, .62) * pow(1. - abs(nv), 5.) * .22 + gold * heat * pow(1. - abs(nv), 4.) * .16) * front;
  c += vec3(1., .7, .35) * exp(-sq((down - show) * 16.)) * step(show, 3.2) * .8;
  c *= mix(.30, 1., front);
  o = vec4(c, mix(.22, .40 + .25 * rim, front)) * fade;
}`],
  // 盤面：攤平之後墊在星下面。五個扇形、三圈，選中的那一區亮一點；把後面的星雲壓暗，哪顆亮哪顆沒亮才分得清楚
  plate: [`${HEAD}
uniform mat4 VP, M; uniform float R; out vec3 Q; void main() { vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; Q = vec3(p.x, 0., p.y) * R * 1.02; gl_Position = VP * M * vec4(Q, 1.); }`, `${HEAD}
in vec3 Q; out vec4 o; uniform float edge[3]; uniform float pick[5]; uniform float prog[5]; uniform float fade, R;
float ln(float d, float px, float w) { return 1. - smoothstep(w, w + px * 1.4, abs(d)); }
void main() {
  float r = length(Q.xz), th = atan(Q.x, -Q.z), px = length(fwidth(Q.xz)) * .7;
  if (r > R) discard;
  float s = fract(.1 - th / TAU) * 5.; int si = int(floor(s)); float f = fract(s), seam = min(f, 1. - f) / 5. * TAU * r, L = 0.;
  for (int i = 0; i < 2; i++) L += .5 * (ln(r - edge[i] - .022, px, .0006) + ln(r - edge[i] + .022, px, .0006));
  L += .9 * ln(r - R + .014, px, .0008) + .5 * ln(r - R + .034, px, .0005) + .6 * ln(r - .085, px, .0006);
  float S = ln(seam, px, .0008) * step(.085, r), on = pick[si], lit = prog[si];
  vec3 gold = vec3(1., .60, .22), c = gold * L * (.05 + .10 * on) + gold * S * (.10 + .08 * on);
  c += gold * on * (.008 + .028 * sq(r / R)) + gold * lit * .012 * sq(r / R);
  o = vec4(c, .62 * (1. - smoothstep(R - .05, R, r))) * fade;
}`],
  // 水晶：一顆星。亮了從裡面發光
  gem: [`${HEAD}
layout(location=0) in vec3 a; layout(location=1) in vec3 n; layout(location=2) in vec3 e; layout(location=3) in vec4 pos; layout(location=4) in vec4 col; layout(location=5) in vec4 opt;
uniform mat4 VP; uniform mat3 tip; uniform float t; out vec3 P, N, E; flat out vec4 C; flat out vec4 O;
void main() { float w = t * .35 * opt.y + opt.x; mat3 Y = tip * mat3(cos(w), 0, -sin(w), 0, 1, 0, sin(w), 0, cos(w)); P = pos.xyz + Y * a * pos.w; N = Y * n; E = e; C = col; O = opt; gl_Position = VP * vec4(P, 1.); }`, `${HEAD}${ENV}
in vec3 P, N, E; flat in vec4 C; flat in vec4 O; out vec4 o; uniform vec3 eye;
void main() {
  vec3 n = normalize(N), v = normalize(eye - P), r = reflect(-v, n); float nv = max(dot(n, v), 0.), fr = pow(1. - nv, 3.);
  float rim = min(E.x, min(E.y, E.z)), line = 1. - smoothstep(0., fwidth(rim) * 1.6 + .03, rim);
  vec3 metal = env(r, .3) * vec3(.95, .64, .3), glass = env(r, .12) * mix(C.rgb, vec3(1.), .35) * (.55 + fr) + env(refract(-v, n, .7), .4) * C.rgb * .5;
  vec3 c = mix(glass, metal, O.z);
  c += C.rgb * C.a * (.30 + .75 * nv * nv + .5 * line) + C.rgb * line * .10 * (1. - O.z);
  o = vec4(c, 1.);
}`],
  // 連線：朝著鏡頭的光帶，繞到球背面的暗下去。reach 是光走到哪裡，flow 是線上有沒有流動的光
  link: [`${HEAD}
layout(location=0) in vec3 a; layout(location=1) in vec3 b; layout(location=2) in vec4 m; layout(location=3) in vec4 c; layout(location=4) in vec4 e; uniform mat4 VP; uniform vec2 view; uniform vec3 eye; out vec4 C; out vec4 D;${UNROLL}
void main() { vec4 p = VP * vec4(lay(a, e.xy), 1.), q = VP * vec4(lay(b, e.zw), 1.); vec2 d = normalize((q.xy / q.w - p.xy / p.w) * view + 1e-5); gl_Position = p; gl_Position.xy += vec2(-d.y, d.x) * m.x * m.z / view * p.w; C = c; D = m;
  C.rgb *= mix(mix(.13, 1., smoothstep(-.10, .22, (dot(a / max(length(a), .3), eye) - 1.) / (length(eye) - 1.))), 1., F); }`, `${HEAD}
in vec4 C; in vec4 D; out vec4 o; uniform float t;
void main() {
  float s = abs(D.x), u = D.y; if (u > C.a) discard;
  float body = exp(-s * s * 9.) + .22 * exp(-s * 2.6) * (1. - s), run = fract(u * .8 - t * .16 + D.w * 7.13), comet = D.w > 0. ? pow(run, 14.) * 5. : 0.;
  float head = C.a < 1. ? exp(-(C.a - u) * 16.) * 6. : 0.; o = vec4(C.rgb * body * (1. + comet + head), 0.);
}`],
  // 光：光暈、星芒、光柱、地上的光圈，都是一片片貼圖
  quad: [`${HEAD}
layout(location=0) in vec3 c; layout(location=1) in vec3 x; layout(location=2) in vec3 y; layout(location=3) in vec4 col; layout(location=4) in vec2 k; uniform mat4 VP; out vec2 p; flat out vec4 C; flat out vec2 K;
void main() { p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; C = col; K = k; gl_Position = VP * vec4(c + x * p.x + y * p.y, 1.); }`, `${HEAD}${NOISE}
in vec2 p; flat in vec4 C; flat in vec2 K; out vec4 o; uniform float t;
void main() {
  float d = length(p), a = 0.;
  if (K.x < .5) a = pow(max(0., 1. - d), 2.4) * .6 + exp(-d * d * 60.) * .8;
  else if (K.x < 1.5) { vec2 q = abs(p), z = abs(vec2(p.x + p.y, p.x - p.y)) * .7071;
    a = exp(-q.x * 46.) * pow(max(0., 1. - q.y), 3.) + .75 * exp(-q.y * 46.) * pow(max(0., 1. - q.x), 4.) + .3 * (exp(-z.x * 60.) + exp(-z.y * 60.)) * pow(max(0., 1. - d * 1.9), 3.) + exp(-d * d * 90.) * 1.2; }
  else if (K.x < 2.5) { float h = clamp(p.y * .5 + .5, 0., 1.), n = noise(vec3(p.x * 5., h * 2.4 - t * .35, t * .2 + K.y)); a = (exp(-p.x * p.x * 26.) * 1.1 + exp(-p.x * p.x * 5.) * .35 * n) * pow(1. - h, 1.5) * smoothstep(0., .03, h) * (1. - smoothstep(.7, 1., abs(p.x))); }
  else a = exp(-sq((d - .86) * 26.)) + .18 * smoothstep(.3, .86, d) * step(d, .86);
  o = vec4(max(C.rgb * C.a * a, 0.), 0.);
}`],
  // 中央的光核
  core: [`${HEAD}
layout(location=0) in vec3 a; uniform mat4 VP; uniform vec4 at; out vec3 N, P; void main() { N = a; P = at.xyz + a * at.w; gl_Position = VP * vec4(P, 1.); }`, `${HEAD}${NOISE}
in vec3 N, P; out vec4 o; uniform vec3 eye; uniform float t, heat;
void main() { float f = fbm(N * 3. + vec3(0., -t * .25, t * .1)), nv = max(dot(normalize(N), normalize(eye - P)), 0.); vec3 c = mix(vec3(.5, .16, .03), vec3(1., .72, .36), smoothstep(.3, .75, f)); o = vec4(c * (.35 + 2.6 * heat) * (.5 + f) * (.5 + .8 * sq(1. - nv) + nv * .6), 1.); }`],
  down: [FULL, `${HEAD}
in vec2 uv; out vec4 o; uniform sampler2D tex; uniform vec2 px; uniform float first;
vec3 s(vec2 d) { vec3 c = clamp(textureLod(tex, uv + d * px, 0.).rgb, 0., 40.); if (first > .5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(.12, .9, l) / (1. + l * .12); } return c; }
void main() { o = vec4(s(vec2(0)) * .25 + (s(vec2(-1, -1)) + s(vec2(1, -1)) + s(vec2(-1, 1)) + s(vec2(1, 1))) * .125 + (s(vec2(-2, 0)) + s(vec2(2, 0)) + s(vec2(0, -2)) + s(vec2(0, 2))) * .0625, 1.); }`],
  up: [FULL, `${HEAD}
in vec2 uv; out vec4 o; uniform sampler2D tex; uniform vec2 px; uniform float k;
vec3 s(float x, float y) { return textureLod(tex, uv + vec2(x, y) * px, 0.).rgb; }
void main() { o = vec4((s(0., 0.) * 4. + (s(-1., 0.) + s(1., 0.) + s(0., -1.) + s(0., 1.)) * 2. + s(-1., -1.) + s(1., -1.) + s(-1., 1.) + s(1., 1.)) / 16. * k, 1.); }`],
  final: [FULL, `${HEAD}
in vec2 uv; out vec4 o; uniform sampler2D tex, glow; uniform float t; uniform vec2 mid;
void main() {
  vec2 q = uv - mid; vec3 c = clamp(textureLod(tex, uv, 0.).rgb, 0., 40.) + textureLod(glow, uv, 0.).rgb * .5;
  c *= 1. - .45 * smoothstep(.35, 1.05, length(q * vec2(1.05, 1.15))); c *= 1.12;
  c = clamp(c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14), 0., 1.);
  float g = fract(sin(dot(gl_FragCoord.xy + fract(t) * 91., vec2(12.9898, 78.233))) * 43758.5453) - .5;
  o = vec4(pow(c, vec3(1. / 2.2)) + g * .014, 1.);
}`],
};

/* ---- 矩陣，照 WebGL 的順序一欄一欄放 ---- */
export const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
export const spin = (axis, w) => { const c = Math.cos(w), s = Math.sin(w); return new Float32Array(axis === 'x' ? [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1] : axis === 'y' ? [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1] : [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
export const move = (x, y, z, k = 1) => new Float32Array([k, 0, 0, 0, 0, k, 0, 0, 0, 0, k, 0, x, y, z, 1]);
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// 繞著 to 看。elev 是高度：90° 正上方、0 平視、負的在底下，超過 90° 就翻過頂。右和上直接由角度算，正上方、正下方也不會翻掉
export function orbit(elev, side, dist, to) {
  const c = Math.cos(elev), s = Math.sin(elev), sx = Math.sin(side), cx = Math.cos(side), back = [c * sx, s, c * cx], right = [cx, 0, -sx], up = [-s * sx, c, -s * cx];
  const eye = to.map((v, i) => v + back[i] * dist), dot = (a) => -(a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2]);
  return { eye, right, up, back, view: new Float32Array([right[0], up[0], back[0], 0, right[1], up[1], back[1], 0, right[2], up[2], back[2], 0, dot(right), dot(up), dot(back), 1]) };
}

/* ---- 形狀 ---- */
function ringMesh(R, w, h) {      // 斷面是削角的長方形，繞一圈
  const b = Math.min(w, h) * .45, prof = [[-w + b, h], [w - b, h], [w, h - b], [w, -h + b], [w - b, -h], [-w + b, -h], [-w, -h + b], [-w, h - b]], N = 220, v = [], ix = [];
  prof.forEach((p, f) => {
    const q = prof[(f + 1) % 8], n = unit([q[1] - p[1], 0, 0].map((_, i) => (i === 0 ? -(q[1] - p[1]) : i === 1 ? q[0] - p[0] : 0))), base = v.length / 9;
    for (let i = 0; i <= N; i++) for (const [k, pt] of [[-1, p], [1, q]]) { const a = i / N * Math.PI * 2, s = Math.sin(a), c = -Math.cos(a); v.push(s * (R + pt[0]), pt[1], c * (R + pt[0]), s * n[0], n[1], c * n[0], a, k, f); }
    for (let i = 0; i < N; i++) { const o = base + i * 2; ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
  });
  return { v: new Float32Array(v), ix: new Uint32Array(ix) };
}
function gemMesh() {              // 六角雙錐，上長下短
  const v = [], P = Array.from({ length: 6 }, (_, i) => [Math.cos(i * Math.PI / 3) * .62, .12, Math.sin(i * Math.PI / 3) * .62]);
  for (let i = 0; i < 6; i++) for (const [tip, a, b] of [[[0, 1.35, 0], P[(i + 1) % 6], P[i]], [[0, -.95, 0], P[i], P[(i + 1) % 6]]]) {
    const n = unit(cross(sub(a, tip), sub(b, tip)));
    [tip, a, b].forEach((p, k) => v.push(...p, ...n, +(k === 0), +(k === 1), +(k === 2)));
  }
  return new Float32Array(v);
}
function ballMesh(N, K) {
  const v = [], ix = [];
  for (let k = 0; k <= K; k++) for (let i = 0; i <= N; i++) { const b = k / K * Math.PI, a = i / N * Math.PI * 2; v.push(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)); }
  for (let k = 0; k < K; k++) for (let i = 0; i < N; i++) { const o = k * (N + 1) + i; ix.push(o, o + 1, o + N + 1, o + 1, o + N + 2, o + N + 1); }
  return { v: new Float32Array(v), ix: new Uint32Array(ix) };
}

/* ---- 引擎。瀏覽器做不到就回 null，頁面改用平面的星盤 ---- */
export function makeEngine(canvas, { rings, dots, strip }) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) return null;
  const progs = {};
  for (const [name, [vs, fs]] of Object.entries(SHADERS)) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); p[type] = s; }
    gl.linkProgram(p);
    progs[name] = { p, at: {} };
  }
  for (const [name, { p }] of Object.entries(progs)) if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    console.error(`[stars3d] ${name}`, gl.getShaderInfoLog(p[gl.VERTEX_SHADER]), gl.getShaderInfoLog(p[gl.FRAGMENT_SHADER]), gl.getProgramInfoLog(p));
    return null;
  }
  let now = null;
  const use = (name, set = {}) => {
    now = progs[name]; gl.useProgram(now.p);
    for (const [k, v] of Object.entries(set)) {
      const l = now.at[k] ??= gl.getUniformLocation(now.p, k);
      if (typeof v === 'number') gl.uniform1f(l, v);
      else if (v.length === 16) gl.uniformMatrix4fv(l, false, v);
      else if (v.length === 9) gl.uniformMatrix3fv(l, false, v);
      else if (k.endsWith('[0]')) gl.uniform1fv(l, v);
      else gl[`uniform${v.length}fv`](l, v);
    }
  };
  const bind = (unit_, tex, name) => { gl.activeTexture(gl.TEXTURE0 + unit_); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(now.at[name] ??= gl.getUniformLocation(now.p, name), unit_); };
  // parts：[位置, 幾個數, 每個實例一份？]
  const mesh = (sets, ix) => {
    const vao = gl.createVertexArray(), bufs = [];
    gl.bindVertexArray(vao);
    for (const { data, parts, each } of sets) {
      const b = gl.createBuffer(), stride = parts.reduce((s, [, n]) => s + n, 0) * 4; let o = 0;
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      if (data) gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      for (const [loc, n] of parts) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, stride, o); if (each) gl.vertexAttribDivisor(loc, 1); o += n * 4; }
      bufs.push(b);
    }
    if (ix) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); }
    gl.bindVertexArray(null);
    return { vao, bufs, n: ix?.length ?? 0 };
  };
  const fill = (buf, data) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); };
  const solid = ({ v, ix }, parts) => mesh([{ data: v, parts }], ix);
  const M = {
    rings: rings.map((r) => solid(ringMesh(r.R, r.w, r.h), [[0, 3], [1, 3], [2, 3]])), globe: solid(ballMesh(112, 72), [[0, 3]]), ball: solid(ballMesh(32, 20), [[0, 3]]),
    gem: mesh([{ data: gemMesh(), parts: [[0, 3], [1, 3], [2, 3]] }, { parts: [[3, 4], [4, 4], [5, 4]], each: true }]),
    quad: mesh([{ parts: [[0, 3], [1, 3], [2, 3], [3, 4], [4, 2]], each: true }]),
    link: mesh([{ parts: [[0, 3], [1, 3], [2, 4], [3, 4], [4, 4]] }]), hot: mesh([{ parts: [[0, 3], [1, 3], [2, 4], [3, 4], [4, 4]] }]),
    far: mesh([{ data: dots.far, parts: [[0, 4], [1, 4]] }]), dust: mesh([{ data: dots.dust, parts: [[0, 4], [1, 4]] }]), none: gl.createVertexArray(),
  };
  const count = { link: 0, hot: 0 };

  const texture = (w, h, wrap = gl.CLAMP_TO_EDGE) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, f, w, h };
  };
  const target = (o) => { gl.bindFramebuffer(gl.FRAMEBUFFER, o?.f ?? null); gl.viewport(0, 0, o?.w ?? canvas.width, o?.h ?? canvas.height); };
  const full = () => { gl.bindVertexArray(M.none); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const nebula = texture(1024, 512, gl.REPEAT);
  target(nebula); use('nebula'); full();

  // 外圈的字：畫成一長條再捲上去。字型晚到就再畫一次
  const words = gl.createTexture();
  const letter = () => { gl.bindTexture(gl.TEXTURE_2D, words); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, strip(Math.min(8192, gl.getParameter(gl.MAX_TEXTURE_SIZE)))); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const f = gl.getExtension('EXT_texture_filter_anisotropic'); if (f) gl.texParameterf(gl.TEXTURE_2D, f.TEXTURE_MAX_ANISOTROPY_EXT, 8); };
  letter();

  let W = 0, H = 0, big = null, flat = null, chain = [];
  const drop = () => { for (const o of [flat, ...chain].filter(Boolean)) { gl.deleteTexture(o.t); gl.deleteFramebuffer(o.f); } if (big) { gl.deleteFramebuffer(big.f); big.r.forEach((r) => gl.deleteRenderbuffer(r)); } };
  function resize(w, h) {
    if (w === W && h === H) return;
    drop(); W = w; H = h; canvas.width = w; canvas.height = h;
    const f = gl.createFramebuffer(), r = [gl.createRenderbuffer(), gl.createRenderbuffer()], n = Math.min(4, gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES)[0] ?? 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    [[gl.RGBA16F, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]].forEach(([fmt, at], i) => { gl.bindRenderbuffer(gl.RENDERBUFFER, r[i]); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, fmt, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, r[i]); });
    big = { f, r, w, h }; flat = texture(w, h); chain = [];
    for (let i = 0, a = w, b = h; i < 6 && Math.min(a, b) > 12; i++) { a = Math.ceil(a / 2); b = Math.ceil(b / 2); chain.push(texture(a, b)); }
  }

  function draw(s) {
    const { VP, eye, model, t } = s, view = [W, H], base = { VP, eye, t };
    target(big); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(true); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT);
    const turned = (v) => [0, 4, 8].map((c) => model[c] * v[0] + model[c + 1] * v[1] + model[c + 2] * v[2]);      // 星雲和遠方的星跟著球一起轉，看起來才是人繞著它走
    use('sky', { R: turned(s.right), U: turned(s.up), F: turned(s.front), lens: s.lens }); bind(0, nebula.t, 'tex'); full();
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
    use('dots', { t, VP: mul(mul(VP, move(...eye)), model), eye: [0, 0, 0], px: s.px, far: 1, F: 0 }); gl.bindVertexArray(M.far.vao); gl.drawArrays(gl.POINTS, 0, dots.far.length / 8);

    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
    rings.forEach((r, i) => { use('ring', { VP, eye, M: s.rings[i], kind: r.kind, R: r.R, half_: r.w, heat: s.heat, core: s.core.slice(0, 3), 'prog[0]': s.prog, 'pick[0]': s.pick, 'stand[0]': s.stand }); bind(0, words, 'words'); gl.bindVertexArray(M.rings[i].vao); gl.drawElements(gl.TRIANGLES, M.rings[i].n, gl.UNSIGNED_INT, 0); });
    use('core', { ...base, at: s.core, heat: s.heat }); gl.bindVertexArray(M.ball.vao); gl.drawElements(gl.TRIANGLES, M.ball.n, gl.UNSIGNED_INT, 0);
    use('gem', { ...base, tip: s.tip }); gl.bindVertexArray(M.gem.vao); fill(M.gem.bufs[1], s.gems); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, s.gems.length / 12);

    gl.enable(gl.BLEND); gl.depthMask(false); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindVertexArray(M.globe.vao);
    if (s.glass > .001) for (const near of [0, 1]) { use('globe', { ...base, M: model, 'edge[0]': s.edge, 'pick[0]': s.pick, 'prog[0]': s.prog, show: s.show, heat: s.heat, near, fade: s.glass }); gl.drawElements(gl.TRIANGLES, M.globe.n, gl.UNSIGNED_INT, 0); }
    if (s.plate.fade > .001) { use('plate', { VP, M: model, R: s.plate.R, 'edge[0]': s.plate.edge, 'pick[0]': s.pick, 'prog[0]': s.prog, fade: s.plate.fade }); gl.bindVertexArray(M.none); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    gl.blendFunc(gl.ONE, gl.ONE);
    use('link', { VP: mul(VP, model), view, t, eye: turned(eye), F: s.flat, G: s.settle, span: s.span });
    for (const k of ['link', 'hot']) if (count[k]) { gl.bindVertexArray(M[k].vao); gl.drawArrays(gl.TRIANGLES, 0, count[k]); }
    use('dots', { ...base, VP: mul(VP, model), px: s.px, far: 0, F: s.flat }); gl.bindVertexArray(M.dust.vao); gl.drawArrays(gl.POINTS, 0, dots.dust.length / 8);
    use('quad', base); gl.bindVertexArray(M.quad.vao); fill(M.quad.bufs[0], s.quads); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, s.quads.length / 15);

    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, big.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, flat.f); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    // 泛光：一路縮小再一路加回來
    chain.forEach((c, i) => { const from = i ? chain[i - 1] : flat; target(c); use('down', { px: [1 / from.w, 1 / from.h], first: i ? 0 : 1 }); bind(0, from.t, 'tex'); full(); });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = chain.length - 1; i > 0; i--) { target(chain[i - 1]); use('up', { px: [1 / chain[i].w, 1 / chain[i].h], k: .8 }); bind(0, chain[i].t, 'tex'); full(); }
    gl.disable(gl.BLEND);
    target(null); use('final', { t, mid: s.mid }); bind(0, flat.t, 'tex'); bind(1, chain[0].t, 'glow'); full();
    gl.activeTexture(gl.TEXTURE0);
  }
  return { gl, resize, draw, letter, links(k, data) { count[k] = data.length / 18; if (count[k]) fill(M[k].bufs[0], data); } };
}
