// Shared Astra-tier WebGL2 materials, 3x3 PCF shadows, micro-grain, wet puddles & GPU rain.
// Promoted from the-dry-footprint-p1-codex/storm.js for reuse across all Roblox reels.
import { gl, program, camera, collectDraws, norm, cross } from './runtime.js';

function compilePipeline(vertex, fragment) {
  const result = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, '#version 300 es\n' + source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(result, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(result);
  if (!gl.getProgramParameter(result, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(result));
  const u = {};
  for (let i = 0; i < gl.getProgramParameter(result, gl.ACTIVE_UNIFORMS); i++) {
    const name = gl.getActiveUniform(result, i).name;
    u[name] = gl.getUniformLocation(result, name);
  }
  return { use: () => gl.useProgram(result), u };
}

const transform = `
layout(location=0) in vec3 position;
uniform mat3 basis, sunView;
uniform vec3 offset, focus;
`;
const cameraUniforms = `
uniform vec3 eye, right, up, forward;
uniform vec2 lens;
vec4 projectPoint(vec3 p) {
  vec3 v = p - eye;
  float z = dot(v, forward);
  return vec4(dot(v, right) * lens.x, dot(v, up) * lens.y, 1.0006 * z - .10, z);
}
`;
const vertex = transform + cameraUniforms + `
layout(location=1) in vec3 normal;
layout(location=2) in vec3 color;
layout(location=3) in float glow;
layout(location=4) in vec4 surface;
out vec3 p, n, c;
out vec4 material;
out float emit;
void main() {
  p = basis * position + offset;
  n = basis * normal;
  c = color;
  emit = glow;
  material = surface;
  gl_Position = projectPoint(p);
}
`;
const fragment = `
precision highp float;
precision highp sampler2DShadow;
in vec3 p, n, c;
in vec4 material;
in float emit;
uniform vec3 eye, sun, focus, sky, tint, source, maps, grade;
uniform mat3 sunView;
uniform float figure, alpha, night, power, fog, shadows, wet, exposure, gloss, stageLevel;
uniform float filmic, grain, vignette, frameSeed;
uniform sampler2DShadow depthMap;
uniform sampler2D albedo, metalRough, normalMap;
out vec4 pixel;

vec3 acesFilm(vec3 x) {
  const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

float visibility(vec3 N) {
  vec3 uv = .5 + .5 * (sunView * (p - focus + N * .012));
  float edge = max(abs(uv.x - .5), abs(uv.y - .5));
  if (edge > .49 || shadows <= 0.) return 1.;
  float lit = 0.;
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++)
    lit += texture(depthMap, vec3(uv.xy + vec2(i, j) / 1024., uv.z - .00042));
  return 1. - shadows * (1. - lit / 9.) * (1. - smoothstep(.41, .49, edge));
}

vec3 mappedNormal(vec3 N, vec2 uv) {
  vec3 dx = dFdx(p), dy = dFdy(p);
  vec2 u = dFdx(uv), v = dFdy(uv);
  vec3 a = cross(dy, N), b = cross(N, dx);
  vec3 T = a * u.x + b * v.x, B = a * u.y + b * v.y;
  float len = max(dot(T, T), dot(B, B));
  if (len < 1e-16) return N;
  vec3 tex = texture(normalMap, uv).rgb * 2. - 1.;
  return normalize(N * tex.z + (T * tex.x + B * tex.y) * inversesqrt(len));
}

void main() {
  vec3 N = normalize(n), V = normalize(eye - p);
  vec3 color = c * tint;
  vec2 uv = material.xy;
  if (stageLevel < 3.) color = vec3(.75, .73, .70);
  if (stageLevel >= 4. && maps.x > .5) color *= texture(albedo, uv).rgb;
  // Procedural micro-grain & brushed graze eliminates plastic box look
  vec2 s = abs(N.y) > .6 ? p.xz : vec2(p.x + p.z, p.y);
  vec2 cell = floor(s * 267.);
  float speck = fract(52.982 * fract(dot(cell, vec2(.06711056, .00583715))));
  float graze = sin(23. * s.x + 1.6 * sin(s.y * 10.)) * sin(43. * s.y + s.x * 6.);
  if (stageLevel >= 4. && figure < .5) color *= .92 + .17 * speck + .045 * graze;
  if (stageLevel < 5.) {
    pixel = vec4(color * (.68 + .32 * max(dot(N, sun), 0.)), alpha);
    return;
  }
  if (maps.z > .5) N = mappedNormal(N, uv);
  vec2 rm = material.zw;
  if (maps.y > .5) rm *= texture(metalRough, uv).gb;
  // Wet horizontal puddle roughness mask (keeps vertical walls matte)
  float street = smoothstep(.8, .96, N.y) * (1. - step(.1, emit)) * (1. - step(.5, figure));
  float pools = .5 + .25 * sin(p.x * 3. + sin(p.z * 7.)) + .25 * sin(p.z * 4.8 + p.x * .8);
  float rainMask = street * wet * (.45 + .55 * smoothstep(.2, .8, pools));
  float rough = mix(max(.08, rm.x), .09, rainMask);
  float metal = rm.y;
  vec3 H = normalize(V + sun);
  float shine = pow(max(dot(N, H), 0.), mix(110., 5., rough));
  float diffuse = max(dot(N, sun), 0.);
  float sunVis = visibility(N) * (1. - night * .87);
  vec3 fill = mix(vec3(.56, .62, .72), vec3(.24, .34, .54), night) * (.92 + .21 * N.y);
  fill *= mix(vec3(1.), sky / vec3(.65, .78, .88), .5);
  vec3 rgb = color * (fill + vec3(.64, .49, .31) * diffuse * sunVis + vec3(.28, .24, .19) * figure);
  // Warm practical inverse-square point light
  vec3 delta = source - p;
  float att = power / (1. + 1.15 * dot(delta, delta));
  vec3 Lp = normalize(delta);
  rgb += color * vec3(1., .76, .42) * att * max(.22, dot(N, Lp));
  vec3 Hp = normalize(V + Lp);
  rgb += mix(vec3(.04), color, metal) * vec3(1., .84, .58) * att * pow(max(dot(N, Hp), 0.), mix(120., 6., rough)) * (1. + gloss * 2.2);
  rgb += vec3(.32, .42, .56) * shine * (.18 + rainMask * .85 + gloss * .55);
  rgb = mix(rgb, color * 1.12, emit) * exposure;
  float mist = 1. - exp(-fog * length(p - eye));
  vec3 outColor = mix(rgb, sky, clamp(mist, 0., .82));
  // Optional Point 5 cinema post-FX (zero extra render passes!)
  outColor *= grade;
  if (filmic > 0.0) outColor = mix(outColor, acesFilm(outColor), clamp(filmic, 0.0, 1.0));
  if (vignette > 0.0) {
    vec2 ndc = (gl_FragCoord.xy / vec2(720.0, 1280.0)) * 2.0 - 1.0;
    float r2 = dot(ndc, ndc);
    outColor *= 1.0 - clamp(vignette * r2 * 0.5, 0.0, 0.72);
  }
  if (grain > 0.0) {
    float g = fract(sin(dot(gl_FragCoord.xy + frameSeed * 17.3, vec2(12.9898, 78.233))) * 43758.5453);
    outColor += (g - 0.5) * grain;
  }
  pixel = vec4(clamp(outColor, 0.0, 1.0), alpha);
}
`;

const shadowVert = transform + `
void main() {
  vec3 p = basis * position + offset;
  vec3 s = sunView * (p - focus);
  gl_Position = vec4(s.x, s.y, s.z * .5, 1.);
}
`;
const shadowFrag = `precision highp float; void main() {}`;

const rainVert = cameraUniforms + `
uniform float time;
out float alpha;
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
void main() {
  float id = floor(float(gl_VertexID) / 2.);
  float tail = mod(float(gl_VertexID), 2.);
  float speed = 9. + hash(id + 3.) * 5.;
  vec3 pos = vec3(
    (hash(id) - .5) * 20.,
    mod(hash(id + 1.) * 16. - time * speed, 16.) - 2.,
    (hash(id + 2.) - .5) * 20.
  );
  pos += vec3(.08, .55, 0.) * tail * (.35 + hash(id + 4.) * .35);
  alpha = mix(.22, .05, tail);
  gl_Position = projectPoint(pos);
}
`;
const rainFrag = `
precision highp float;
in float alpha;
out vec4 pixel;
void main() { pixel = vec4(.72, .85, .98, alpha); }
`;

export function createMaterialsRenderer() {
  const main = compilePipeline(vertex, fragment);
  const shadow = compilePipeline(shadowVert, shadowFrag);
  const streaks = compilePipeline(rainVert, rainFrag);

  const depth = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, depth);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, 1024, 1024, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  const fb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const fallback = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, fallback);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));

  const sun = norm([-0.46, 0.78, 0.42]);
  const across = norm(cross([0, 1, 0], sun));
  const above = cross(sun, across);
  const white = [1, 1, 1];
  const noMaps = [];

  function setCam(u) {
    const c = camera();
    gl.uniform3fv(u.eye, c.eye);
    gl.uniform3fv(u.right, c.right);
    gl.uniform3fv(u.up, c.up);
    gl.uniform3fv(u.forward, c.forward);
    gl.uniform2fv(u.lens, c.lens);
  }
  function submit(u, d) {
    gl.uniformMatrix3fv(u.basis, false, d.basis);
    gl.uniform3fv(u.offset, d.offset);
    gl.bindVertexArray(d.geometry.vao);
    gl.drawArrays(gl.TRIANGLES, 0, d.geometry.count);
  }

  /**
   * Render a full frame with PCF shadows, micro-grain, wet puddles, and optional GPU rain.
   * @param {number} frame - 0-based frame index @ 30fps
   * @param {object} options - { source, power, sky, night, fog, rain, wet, exposure, shadows, radius, focus, layer }
   * @param {function} stage - Callback issuing draw()/perform() calls
   * @param {object} [setPose={draws:[]}] - Optional Sculta set.pose(...) draws
   */
  return function render(frame, options, stage, setPose = { draws: [] }) {
    const {
      source = [-1.6, 2.38, -.48], power = 1.2, sky = [.65, .78, .88], night = 0, fog = .016,
      rain = 0, wet = 0, exposure = 1, shadows = .82, radius = 12, focus = [0, 1, 0], layer = 8,
      filmic = 0, grain = 0, vignette = 0, grade = [1, 1, 1],
    } = options || {};
    const { draws, state } = collectDraws(stage);
    const all = [...(setPose.draws || []), ...draws];
    const opaque = all.filter(d => !(d.alpha < 1));
    const glass = all.filter(d => d.alpha < 1);
    const matrix = [0, 1, 2].flatMap(i => [across[i] / radius, above[i] / radius, -sun[i] / 60]);
    let calls = 0;

    function usePass(pass) {
      pass.use();
      gl.uniformMatrix3fv(pass.u.sunView, false, matrix);
      gl.uniform3fv(pass.u.focus, focus);
    }

    if (shadows > 0) {
      usePass(shadow);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.viewport(0, 0, 1024, 1024);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.6, 2);
      for (const d of opaque) submit(shadow.u, d);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      calls += opaque.length;
    }

    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    gl.clearColor(...sky, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    usePass(main);
    const u = main.u;
    setCam(u);
    gl.uniform1f(u.stageLevel, layer);
    for (const [k, v] of Object.entries({ source, sky, sun, grade })) gl.uniform3fv(u[k], v);
    for (const [k, v] of Object.entries({ power, night, wet, fog, exposure, shadows, filmic, grain, vignette, frameSeed: frame })) gl.uniform1f(u[k], v);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, depth);
    gl.uniform1i(u.depthMap, 0);
    for (const [i, key] of ['albedo', 'metalRough', 'normalMap'].entries()) gl.uniform1i(u[key], i + 1);

    let lastMaps;
    function paint(d) {
      const maps = d.maps || noMaps;
      if (maps !== lastMaps) {
        for (let i = 0; i < 3; i++) {
          gl.activeTexture(gl.TEXTURE1 + i);
          gl.bindTexture(gl.TEXTURE_2D, maps[i] || fallback);
        }
        gl.uniform3f(u.maps, +!!maps[0], +!!maps[1], +!!maps[2]);
        lastMaps = maps;
      }
      gl.uniform1f(u.figure, d.figure ?? 0);
      gl.uniform1f(u.alpha, d.alpha ?? 1);
      gl.uniform1f(u.gloss, d.gloss ?? 0);
      gl.uniform3fv(u.tint, d.tint || white);
      submit(u, d);
      calls++;
    }
    gl.vertexAttrib4f(4, 0, 0, .68, 0);
    for (const d of opaque) paint(d);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    for (const d of glass) paint(d);
    if (rain > 0) {
      streaks.use();
      setCam(streaks.u);
      gl.uniform1f(streaks.u.time, frame / 30);
      gl.bindVertexArray(null);
      gl.drawArrays(gl.LINES, 0, 2 * Math.round(3600 * rain));
      calls++;
    }
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.activeTexture(gl.TEXTURE0);
    gl.useProgram(program);
    return { ...state, drawCalls: calls };
  };
}
