/**
 * ANEZ Psikolojik Danışmanlık Merkezi — 3D & Shader Showstopper Engine
 * Built with AnimatedWebs Pro Systems:
 *  1. Sylva Living World (Procedural 3D Moss Arch, Swaying Ferns, Wildflowers,
 *     Drifting Pollen, Cursor Moss-Parting, Survey Wavefront & 3D Butterfly)
 *  2. 5-Pass WebGL2 Liquid-Metal Dispersion CTA Button
 *  3. Velox Ray-Marched 3D Pearlescent Liquid Breathing Sculpture
 *  4. Vantrix Three.js 3D Cylindrical Spiral Photo Ribbon
 */
(function () {
  "use strict";

  var REDUCED =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Shared state read by the 3D breathing orb and written by app.js
  window.__anezBreathState = window.__anezBreathState || {
    scale: 0.82,
    active: false,
    glow: 0.0
  };

  /* =====================================================================
   * PART 1: 5-PASS WEBGL2 LIQUID-METAL DISPERSION CTA BUTTON
   * ===================================================================== */
  function mountLiquidMetal(host, visibilityRef) {
    var cv = host.querySelector(".liquid-fx");
    var btn = host.querySelector(".liquid-button");
    if (!cv || !btn) return;

    var gl = cv.getContext("webgl2", {
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
      powerPreference: "high-performance"
    });
    if (!gl) {
      host.classList.add("liquid-fallback");
      return;
    }

    var VERT = "#version 300 es\nin vec2 position; void main(){ gl_Position = vec4(position,0.,1.); }";
    var HEAD = [
      "#version 300 es",
      "precision highp float;",
      "out vec4 o;",
      "uniform vec2 uC;",
      "uniform vec2 uHalf;",
      "uniform float uT;",
      "uniform float uHover;",
      "uniform float uPress;",
      "uniform vec4 uRip[3];",
      "uniform vec4 uRipK;",
      "uniform vec4 uRipK2;",
      "uniform vec4 uPtr;",
      "uniform vec4 uPtrK;",
      "#define PI 3.14159265",
      "float sdPill(vec2 p, vec2 b, float r){",
      "  vec2 q = abs(p) - b + r;",
      "  return min(max(q.x,q.y),0.) + length(max(q,0.)) - r;",
      "}",
      "float ripple(vec2 p, float t){",
      "  float sum = 0.;",
      "  for(int i = 0; i < 3; i++){",
      "    if(uRip[i].w < 0.5) continue;",
      "    float age = t - uRip[i].z;",
      "    if(age < 0. || age > 4.) continue;",
      "    vec2 rp = p - uRip[i].xy;",
      "    float facet = 1. + uRipK2.x * cos(uRipK2.y * atan(rp.y, rp.x) + age * 2.1 + float(i) * 2.4);",
      "    float x = (length(rp) - age * uRipK.x * facet) / uRipK.y;",
      "    sum += exp(-pow(abs(x) + 1e-4, uRipK2.z)) * exp(-age * uRipK.z);",
      "  }",
      "  return sum;",
      "}",
      "float pointerW(vec2 p){",
      "  if(uPtr.z < 0.001) return 0.;",
      "  float d = length(p - uPtr.xy) / uPtrK.x;",
      "  return exp(-d*d) * uPtr.z;",
      "}",
      "vec2 pointerWarp(vec2 p){",
      "  float w = pointerW(p);",
      "  if(w <= 0.) return vec2(0.);",
      "  return normalize(p - uPtr.xy + vec2(1e-5)) * w * (uPtrK.y + uPtrK.z * uPtr.w);",
      "}"
    ].join("\n") + "\n";

    var FRAG_RIM = HEAD + [
      "uniform float uBw;",
      "uniform float uE[8];",
      "float perim(vec2 d, float a, float r){",
      "  float P = 4.*a + 2.*PI*r;",
      "  float s;",
      "  if(d.x >= a){ float th = atan(d.y, d.x - a); if(th < 0.) th += 2.*PI; s = (th <= PI*0.5) ? r*th : P - r*(2.*PI - th); }",
      "  else if(d.x <= -a){ float th = atan(d.y, d.x + a); if(th < 0.) th += 2.*PI; s = r*PI*0.5 + 2.*a + r*(th - PI*0.5); }",
      "  else if(d.y >= 0.){ s = r*PI*0.5 + (a - d.x); }",
      "  else { s = r*PI*1.5 + 2.*a + (d.x + a); }",
      "  return s / P;",
      "}",
      "float pb(float u, float w){ u = fract(u); float x = min(u, 1.-u); return exp(-(x*x)/(w*w)); }",
      "float rimHot(float s, float t){",
      "  float v = uE[0];",
      "  v += 0.62 * pb(s - t*uE[4], 0.075);",
      "  v += 0.44 * pb(s + t*uE[4]*0.63 + 0.41, 0.135);",
      "  v += 0.30 * pb(s - t*uE[4]*0.34 + 0.73, 0.200);",
      "  return v;",
      "}",
      "float rimBand(float sd, float off){ return 1. - smoothstep(0., uBw*1.05, abs(sd + uBw*0.55 + off)); }",
      "void main(){",
      "  vec2 d = gl_FragCoord.xy - uC;",
      "  float sd = sdPill(d, uHalf, uHalf.y);",
      "  if(sd > uBw*2.5 || sd < -uBw*3.5){ o = vec4(0.); return; }",
      "  float a = max(uHalf.x - uHalf.y, 0.);",
      "  float s = perim(d, a, uHalf.y);",
      "  float top = mix(1., 0.5 + 0.5 * (d.y / uHalf.y), uE[5]);",
      "  vec2 p = vec2(d.x, -d.y) / (uHalf.y * 2.);",
      "  float lift = 1. + uPress * uE[6] + ripple(p, uT) * uE[7] + pointerW(p) * uPtrK.w;",
      "  o = vec4(vec3(",
      "    rimBand(sd, uE[2]) * rimHot(s + uE[3], uT),",
      "    rimBand(sd, 0.) * rimHot(s, uT),",
      "    rimBand(sd, -uE[2]) * rimHot(s - uE[3], uT)",
      "  ) * uE[1] * top * lift, 1.);",
      "}"
    ].join("\n");

    var FRAG_SCENE = HEAD + [
      "uniform float uP[21];",
      "float h21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }",
      "float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); float a = h21(i), b = h21(i+vec2(1,0)), c = h21(i+vec2(0,1)), d = h21(i+vec2(1,1)); return mix(mix(a,b,f.x), mix(c,d,f.x), f.y) * 2. - 1.; }",
      "float fbm(vec2 p, float g){ float s = 0., a = 1., n = 0.; for(int i=0;i<4;i++){ s += a*vn(p); n += a; p = p*2.03 + 11.7; a *= g; } return s / n; }",
      "float wig(float x, float t, float seed){ return vn(vec2(x, t*0.150 + seed)) * 0.60 + vn(vec2(x*2.07 + 4., t*0.105 + seed)) * 0.27 + vn(vec2(x*4.30 - 7., t*0.080 + seed)) * 0.13; }",
      "float valleyAt(vec2 p, float t){ return wig(p.x*uP[0], t, 0.0) * uP[1]; }",
      "float densAt(vec2 p, float t){ return uP[2] * exp(uP[3] * wig(p.x*uP[4] + 9.0, t, 2.7)); }",
      "float surface(vec2 p, float t){ float V = (p.y - valleyAt(p,t)) * densAt(p,t); V += uP[5] * fbm(p*vec2(0.8, 1.7)*uP[6] + vec2(t*0.05, -t*0.03), uP[17]); return V - uP[7]; }",
      "float tone(float v){ float u = fract(v); float e = uP[9], W = uP[10] * 0.5; return smoothstep(0.5-W-e, 0.5-W, u) * (1. - smoothstep(0.5+W, 0.5+W+e, u)); }",
      "vec3 spec(float t){ return clamp(vec3(1.5) - abs(4.*t - vec3(3.,2.,1.)), 0., 1.); }",
      "void main(){",
      "  vec2 d = gl_FragCoord.xy - uC;",
      "  float sd = sdPill(d, uHalf, uHalf.y);",
      "  float pill = 1. - smoothstep(-1., 1., sd);",
      "  float S = uHalf.y * 2.;",
      "  float t = uT;",
      "  if(uHover <= 0.0015 || pill <= 0.0015){ o = vec4(0., 0., 0., pill); return; }",
      "  vec2 p = vec2(d.x, -d.y) / S;",
      "  vec2 q = p + pointerWarp(p);",
      "  float h0 = surface(q, t);",
      "  vec2 gp = vec2(dFdx(h0), -dFdy(h0)) * S;",
      "  float V = surface(q - gp * uP[8] / max(uP[2], .001), t);",
      "  float rip = ripple(p, t);",
      "  float well = pointerW(p);",
      "  V += rip * uRipK.w;",
      "  const int N = 17;",
      "  float mid = 1. - pow(0.5, uP[12]);",
      "  vec3 col = vec3(0.), wsum = vec3(0.);",
      "  for(int i=0;i<N;i++){",
      "    float k = float(i)/float(N-1);",
      "    vec3 w = spec(k);",
      "    col += w * tone(V + ((1. - pow(1. - k, uP[12])) - mid) * uP[11]);",
      "    wsum += w;",
      "  }",
      "  col /= wsum;",
      "  col = pow(col, vec3(uP[15]));",
      "  float lit = smoothstep(uP[18], uP[19], q.y - valleyAt(q, t));",
      "  lit *= mix(1., lit, 0.55);",
      "  col *= uP[16] * lit;",
      "  col = col * (1. + rip * 1.15 + well * 0.60);",
      "  o = vec4(col * pill * uHover, pill);",
      "}"
    ].join("\n");

    var FRAG_DOWN = [
      "#version 300 es",
      "precision highp float;",
      "out vec4 o;",
      "uniform sampler2D uTex, uTex2;",
      "uniform vec2 uDstTexel;",
      "uniform float uAdd;",
      "void main(){",
      "  vec2 uv = gl_FragCoord.xy * uDstTexel;",
      "  vec2 e = uDstTexel * 0.25;",
      "  vec4 s = (texture(uTex, uv + vec2(-e.x,-e.y)) + texture(uTex, uv + vec2(e.x,-e.y)) + texture(uTex, uv + vec2(-e.x,e.y)) + texture(uTex, uv + vec2(e.x,e.y))) * 0.25;",
      "  if(uAdd > 0.5){",
      "    vec4 r = (texture(uTex2, uv + vec2(-e.x,-e.y)) + texture(uTex2, uv + vec2(e.x,-e.y)) + texture(uTex2, uv + vec2(-e.x,e.y)) + texture(uTex2, uv + vec2(e.x,e.y))) * 0.25;",
      "    s.rgb += r.rgb;",
      "  }",
      "  o = s;",
      "}"
    ].join("\n");

    var FRAG_BLUR = [
      "#version 300 es",
      "precision highp float;",
      "out vec4 o;",
      "uniform sampler2D uTex; uniform vec2 uTexel; uniform vec2 uDir; uniform float uR;",
      "void main(){",
      "  vec2 uv = gl_FragCoord.xy * uTexel;",
      "  vec2 st = uTexel * uDir * uR;",
      "  vec4 s = texture(uTex, uv) * 0.1964;",
      "  s += (texture(uTex, uv + st*1.4118) + texture(uTex, uv - st*1.4118)) * 0.2969;",
      "  s += (texture(uTex, uv + st*3.2941) + texture(uTex, uv - st*3.2941)) * 0.0944;",
      "  s += (texture(uTex, uv + st*5.1765) + texture(uTex, uv - st*5.1765)) * 0.0104;",
      "  o = s;",
      "}"
    ].join("\n");

    var FRAG_COMP = HEAD + [
      "uniform sampler2D uSoft, uRim, uGlow;",
      "uniform vec2 uRes;",
      "uniform float uGlowGain, uGlowIn, uOccl, uDim, uPunch;",
      "void main(){",
      "  vec2 uv = gl_FragCoord.xy / uRes;",
      "  vec3 glow = texture(uGlow, uv).rgb;",
      "  vec2 d = gl_FragCoord.xy - uC;",
      "  float sd = sdPill(d, uHalf, uHalf.y);",
      "  float pill = 1. - smoothstep(-1., 1., sd);",
      "  vec4 m = texture(uSoft, uv);",
      "  float veil = 1. - smoothstep(0.46, 0.88, abs(d.y) / uHalf.y);",
      "  vec3 metal = pow(max(m.rgb / max(m.a, 1e-3), 0.), vec3(uPunch));",
      "  vec3 core = metal * pill * mix(1., uDim, veil) + texture(uRim, uv).rgb;",
      "  float rip = ripple(vec2(d.x, -d.y) / (uHalf.y * 2.), uT);",
      "  core += vec3(rip * rip) * uRipK2.w * pill * mix(1., 0.42, veil);",
      "  float sdSh = sdPill(d + vec2(0., uHalf.y * 0.62), uHalf * 0.94, uHalf.y * 0.94);",
      "  float occl = uOccl * exp(-max(sdSh, 0.) / (uHalf.y * 0.75));",
      "  vec3 rgb = core + glow * uGlowGain * mix(1., uGlowIn, pill) * (1. - occl * (1. - pill));",
      "  float a = clamp(max(rgb.r, max(rgb.g, rgb.b)), 0., 1.);",
      "  o = vec4(min(rgb, vec3(1.)), a);",
      "}"
    ].join("\n");

    function sh(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return null;
      return s;
    }
    function prog(fs) {
      var vs = sh(gl.VERTEX_SHADER, VERT);
      var f = sh(gl.FRAGMENT_SHADER, fs);
      if (!vs || !f) return null;
      var p = gl.createProgram();
      gl.attachShader(p, vs);
      gl.attachShader(p, f);
      gl.bindAttribLocation(p, 0, "position");
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
      var u = {};
      var n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (var i = 0; i < n; i++) {
        var info = gl.getActiveUniform(p, i);
        u[info.name.replace("[0]", "")] = gl.getUniformLocation(p, info.name);
      }
      return { p: p, u: u };
    }

    var pScene = prog(FRAG_SCENE),
      pRim = prog(FRAG_RIM),
      pDown = prog(FRAG_DOWN),
      pBlur = prog(FRAG_BLUR),
      pComp = prog(FRAG_COMP);
    if (!pScene || !pRim || !pDown || !pBlur || !pComp) return;

    var vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    var vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    var hasFloat = !!gl.getExtension("EXT_color_buffer_half_float");
    function makeTarget() {
      var tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      var fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      return { tex: tex, fbo: fbo, w: 0, h: 0 };
    }
    function sizeTarget(t, w, h) {
      if (t.w === w && t.h === h) return;
      t.w = w;
      t.h = h;
      gl.bindTexture(gl.TEXTURE_2D, t.tex);
      if (hasFloat) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    }

    var T_core = makeTarget(),
      T_rim = makeTarget(),
      T_s1 = makeTarget(),
      T_s2 = makeTarget(),
      T_a = makeTarget(),
      T_b = makeTarget();

    var uArr = new Float32Array([
      0.5, 0.55, 2.4, 2.2, 0.32, 0.12, 1.6, 0.05, 0.18, 0.04, 0.46,
      0.3, 1.5, 0.0, 9.0, 1.0, 1.9, 0.32, -0.26, 0.1, 0.44
    ]);
    var eArr = new Float32Array([0.24, 0.86, 0.42, 0.03, 0.072, 0.35, 0.85, 1.6]);

    var W = 0, H = 0, DPR = 1, BW = 0, BH = 0, CX = 0, CY = 0, DOWN = 4;
    var GLOW_TEX = 129;
    var needResize = true;

    function resize() {
      var r = host.getBoundingClientRect();
      var br = btn.getBoundingClientRect();
      if (!r.width || !r.height) return;
      DPR = Math.min(window.devicePixelRatio || 1, 1.75);
      var w = Math.max(2, Math.round(r.width * DPR));
      var h = Math.max(2, Math.round(r.height * DPR));
      if (w !== W || h !== H) {
        W = w;
        H = h;
        cv.width = W;
        cv.height = H;
      }
      BW = br.width * DPR;
      BH = Math.max(2, br.height * DPR);
      CX = (br.left - r.left) * DPR + BW / 2;
      CY = H - ((br.top - r.top) * DPR + BH / 2);
      sizeTarget(T_core, W, H);
      sizeTarget(T_rim, W, H);
      var hw = Math.max(2, Math.ceil(W / 2)),
        hh = Math.max(2, Math.ceil(H / 2));
      sizeTarget(T_s1, hw, hh);
      sizeTarget(T_s2, hw, hh);
      DOWN = Math.max(1, Math.min(4, Math.round(BH / GLOW_TEX)));
      sizeTarget(T_a, Math.max(2, Math.ceil(W / DOWN)), Math.max(2, Math.ceil(H / DOWN)));
      sizeTarget(T_b, Math.max(2, Math.ceil(W / DOWN)), Math.max(2, Math.ceil(H / DOWN)));
      needResize = false;
    }

    if ("ResizeObserver" in window) {
      new ResizeObserver(function () {
        needResize = true;
      }).observe(host);
    }

    function drawTo(t) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fbo : null);
      gl.viewport(0, 0, t ? t.w : W, t ? t.h : H);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    var hover = 0.25, hoverTarget = 0.22, press = 0, pressTarget = 0, clock = 0, last = performance.now();
    var RIP = [0, 1, 2].map(function () { return { x: 0, y: 0, t: -99, on: 0 }; });
    var ripArr = new Float32Array(12);
    var ripNext = 0;
    var ptr = { x: 0, y: 0 }, ptrS = { x: 0, y: 0 }, ptrAmt = 0, ptrSpeed = 0;
    var on = { over: false, press: false, focus: false };
    var lastDraw = 0;

    function localPt(e) {
      var b = btn.getBoundingClientRect(), s = Math.max(1, b.height);
      return [(e.clientX - (b.left + b.width / 2)) / s, (e.clientY - (b.top + b.height / 2)) / s];
    }
    function addRipple(x, y) {
      var r = RIP[ripNext];
      ripNext = (ripNext + 1) % RIP.length;
      r.x = x; r.y = y; r.t = clock; r.on = 1;
    }
    function sync() {
      // Keep a subtle 0.22 idle molten shimmer so the CTA immediately catches the eye
      hoverTarget = on.over || on.press || on.focus ? 1 : 0.22;
      pressTarget = on.press ? 1 : 0;
      host.classList.toggle("hot", hoverTarget > 0.5);
      host.classList.toggle("press", on.press);
    }

    btn.addEventListener("pointerenter", function (e) {
      if (e.pointerType !== "mouse") return;
      var pt = localPt(e);
      ptr.x = ptrS.x = pt[0];
      ptr.y = ptrS.y = pt[1];
      ptrSpeed = 0;
      on.over = true;
      sync();
    });
    btn.addEventListener("pointerleave", function (e) {
      if (e.pointerType === "mouse") {
        on.over = false;
        sync();
      }
    });
    window.addEventListener(
      "pointermove",
      function (e) {
        if (!on.over && !on.press) return;
        var pt = localPt(e);
        ptr.x = pt[0];
        ptr.y = pt[1];
      },
      { passive: true }
    );
    btn.addEventListener("pointerdown", function (e) {
      var pt = localPt(e);
      ptr.x = pt[0];
      ptr.y = pt[1];
      on.press = true;
      sync();
      addRipple(ptr.x, ptr.y);
    });
    window.addEventListener("pointerup", function () {
      if (on.press) {
        on.press = false;
        sync();
      }
    });

    function frame(now) {
      requestAnimationFrame(frame);
      if ((visibilityRef && !visibilityRef.visible) || document.hidden) {
        last = now;
        return;
      }
      var dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!REDUCED) clock += dt;

      var k = hoverTarget > hover ? 1 - Math.pow(0.0012, dt) : 1 - Math.pow(0.00012, dt);
      hover += (hoverTarget - hover) * k;
      var pk = pressTarget > press ? 1 - Math.pow(1e-9, dt) : 1 - Math.pow(0.004, dt);
      press += (pressTarget - press) * pk;

      for (var i = 0; i < RIP.length; i++) {
        var r = RIP[i];
        if (r.on && clock - r.t > 4) r.on = 0;
        ripArr[i * 4] = r.x;
        ripArr[i * 4 + 1] = r.y;
        ripArr[i * 4 + 2] = r.t;
        ripArr[i * 4 + 3] = r.on;
      }
      var ripLive = RIP.some(function (x) { return x.on; });

      var lag = 1 - Math.pow(0.0016, dt);
      var dx = (ptr.x - ptrS.x) * lag,
        dy = (ptr.y - ptrS.y) * lag;
      ptrS.x += dx;
      ptrS.y += dy;
      var inst = Math.min(Math.hypot(dx, dy) / Math.max(dt, 1e-3) / 4.5, 1);
      ptrSpeed += (inst - ptrSpeed) * (1 - Math.pow(inst > ptrSpeed ? 0.001 : 0.02, dt));
      var wantWell = on.over || on.press ? 1 : 0;
      ptrAmt += (wantWell - ptrAmt) * (1 - Math.pow(0.004, dt));

      if (needResize) resize();
      if (!W || !H) return;

      var idle = !on.over && !on.press && !ripLive && ptrAmt < 0.004;
      if (idle && now - lastDraw < 34) return;
      lastDraw = now;

      var bw = Math.max(1.5, 3.2 * (BH / 516));
      gl.bindVertexArray(vao);

      gl.useProgram(pScene.p);
      gl.uniform2f(pScene.u.uC, CX, CY);
      gl.uniform2f(pScene.u.uHalf, BW / 2, BH / 2);
      gl.uniform1f(pScene.u.uT, clock);
      gl.uniform1f(pScene.u.uHover, hover);
      gl.uniform1f(pScene.u.uPress, press);
      gl.uniform4fv(pScene.u.uRip, ripArr);
      gl.uniform4f(pScene.u.uRipK, 1.85, 0.2, 1.35, 1.35);
      gl.uniform4f(pScene.u.uRipK2, 0.18, 6.0, 1.15, 0.45);
      gl.uniform4f(pScene.u.uPtr, ptrS.x, ptrS.y, ptrAmt, ptrSpeed);
      gl.uniform4f(pScene.u.uPtrK, 0.55, 0.32, 0.4, 0.8);
      gl.uniform1fv(pScene.u.uP, uArr);
      drawTo(T_core);

      gl.useProgram(pRim.p);
      gl.uniform2f(pRim.u.uC, CX, CY);
      gl.uniform2f(pRim.u.uHalf, BW / 2, BH / 2);
      gl.uniform1f(pRim.u.uT, clock);
      gl.uniform1f(pRim.u.uBw, bw);
      gl.uniform1f(pRim.u.uPress, press);
      gl.uniform4fv(pRim.u.uRip, ripArr);
      gl.uniform4f(pRim.u.uRipK, 1.85, 0.2, 1.35, 1.35);
      gl.uniform4f(pRim.u.uRipK2, 0.18, 6.0, 1.15, 0.45);
      gl.uniform4f(pRim.u.uPtr, ptrS.x, ptrS.y, ptrAmt, ptrSpeed);
      gl.uniform4f(pRim.u.uPtrK, 0.55, 0.32, 0.4, 0.8);
      gl.uniform1fv(pRim.u.uE, eArr);
      drawTo(T_rim);

      gl.useProgram(pDown.p);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, T_core.tex);
      gl.uniform1i(pDown.u.uTex, 0);
      gl.uniform1f(pDown.u.uAdd, 0);
      gl.uniform2f(pDown.u.uDstTexel, 1 / T_s1.w, 1 / T_s1.h);
      drawTo(T_s1);

      gl.useProgram(pBlur.p);
      gl.uniform1i(pBlur.u.uTex, 0);
      gl.uniform2f(pBlur.u.uTexel, 1 / T_s1.w, 1 / T_s1.h);
      var sigTex = 0.24 * (BH * 0.5) * 0.95;
      if (sigTex > 0.1) {
        var iters = Math.min(3, Math.max(1, Math.ceil(sigTex / 3.0)));
        gl.uniform1f(pBlur.u.uR, sigTex / Math.sqrt(iters) / 1.95);
        for (var b = 0; b < iters; b++) {
          gl.bindTexture(gl.TEXTURE_2D, T_s1.tex);
          gl.uniform2f(pBlur.u.uDir, 1, 0);
          drawTo(T_s2);
          gl.bindTexture(gl.TEXTURE_2D, T_s2.tex);
          gl.uniform2f(pBlur.u.uDir, 0, 1);
          drawTo(T_s1);
        }
      }

      gl.useProgram(pDown.p);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, T_s1.tex);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, T_rim.tex);
      gl.uniform1i(pDown.u.uTex, 0);
      gl.uniform1i(pDown.u.uTex2, 1);
      gl.uniform1f(pDown.u.uAdd, 1);
      gl.uniform2f(pDown.u.uDstTexel, 1 / T_a.w, 1 / T_a.h);
      drawTo(T_a);

      gl.useProgram(pBlur.p);
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(pBlur.u.uTex, 0);
      gl.uniform2f(pBlur.u.uTexel, 1 / T_a.w, 1 / T_a.h);
      var rs = (1.3 * (BH / DOWN)) / GLOW_TEX;
      var radii = [1.0 * rs, 2.5 * rs, 6.2 * rs];
      for (var ri = 0; ri < radii.length; ri++) {
        gl.uniform1f(pBlur.u.uR, radii[ri]);
        gl.bindTexture(gl.TEXTURE_2D, T_a.tex);
        gl.uniform2f(pBlur.u.uDir, 1, 0);
        drawTo(T_b);
        gl.bindTexture(gl.TEXTURE_2D, T_b.tex);
        gl.uniform2f(pBlur.u.uDir, 0, 1);
        drawTo(T_a);
      }

      gl.useProgram(pComp.p);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, T_s1.tex);
      gl.uniform1i(pComp.u.uSoft, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, T_rim.tex);
      gl.uniform1i(pComp.u.uRim, 1);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, T_a.tex);
      gl.uniform1i(pComp.u.uGlow, 2);
      gl.uniform2f(pComp.u.uRes, W, H);
      gl.uniform2f(pComp.u.uC, CX, CY);
      gl.uniform2f(pComp.u.uHalf, BW / 2, BH / 2);
      gl.uniform1f(pComp.u.uT, clock);
      gl.uniform4fv(pComp.u.uRip, ripArr);
      gl.uniform4f(pComp.u.uRipK, 1.85, 0.2, 1.35, 1.35);
      gl.uniform4f(pComp.u.uRipK2, 0.18, 6.0, 1.15, 0.45);
      gl.uniform1f(pComp.u.uGlowGain, 1.85);
      gl.uniform1f(pComp.u.uGlowIn, 0.3);
      gl.uniform1f(pComp.u.uOccl, 0.62);
      gl.uniform1f(pComp.u.uDim, 0.44);
      gl.uniform1f(pComp.u.uPunch, 1.5);
      drawTo(null);
    }

    resize();
    requestAnimationFrame(frame);
  }

  /* =====================================================================
   * PART 2: SYLVA LIVING WORLD 3D PROCEDURAL BOTANICAL HERO
   * ===================================================================== */
  (function initSylvaHero() {
    var hero = document.getElementById("sylva-hero");
    var canvas = document.getElementById("sylva-scene");
    var stageEl = document.getElementById("sylva-stage");
    if (!hero) return;

    var heroVis = { visible: true };
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        function (entries) {
          entries.forEach(function (e) {
            heroVis.visible = e.isIntersecting;
          });
        },
        { threshold: 0.02 }
      ).observe(hero);
    }

    // Mount WebGL2 Liquid-Metal buttons inside hero
    var lmHosts = hero.querySelectorAll("[data-liquid-metal]");
    for (var lmi = 0; lmi < lmHosts.length; lmi++) {
      mountLiquidMetal(lmHosts[lmi], heroVis);
    }

    // Stepped pixel-dot portal image scan reveal
    function revealPortals() {
      if (REDUCED) return;
      var figs = hero.querySelectorAll(".sylva-portal");
      figs.forEach(function (fig) {
        var img = fig.querySelector("img");
        var cv = fig.querySelector(".sylva-pixel-reveal");
        var media = fig.querySelector(".sylva-portal-media");
        if (!img || !cv || !media) return;
        var delay = parseFloat(fig.getAttribute("data-delay") || "750");

        function launch() {
          setTimeout(function () {
            var box = cv.getBoundingClientRect();
            if (!box.width || !box.height) return;
            var dpr = Math.min(window.devicePixelRatio || 1, 2);
            cv.width = Math.max(1, Math.round(box.width * dpr));
            cv.height = Math.max(1, Math.round(box.height * dpr));
            var ctx = cv.getContext("2d");
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            var cols = 44;
            var rows = Math.max(16, Math.round((cols * box.height) / box.width));
            cv.style.opacity = "1";
            var started = performance.now();

            function paint(now) {
              var t = Math.min(1, (now - started) / 1350);
              var stepped = Math.floor(t * 12) / 12;
              var tail = t < 0.88 ? 1 : (1 - t) / 0.12;
              ctx.clearRect(0, 0, box.width, box.height);
              for (var y = 0; y < rows; y++) {
                for (var x = 0; x < cols; x++) {
                  var delta = (x + 0.5) / cols - stepped;
                  if (delta < -0.15 || delta > 0.15) continue;
                  var band = 1 - Math.abs(delta) / 0.15;
                  var pulse = 0.68 + 0.32 * Math.sin(x * 2.71 + y * 1.93 + t * 24);
                  var a = Math.max(0, band * pulse * tail);
                  if (a < 0.08) continue;
                  var px = ((x + 0.5) * box.width) / cols + Math.sin(y * 3.1 + x) * (1 - band) * 4;
                  var py = ((y + 0.5) * box.height) / rows + Math.cos(x * 2.4 - y) * (1 - band) * 4;
                  ctx.fillStyle = "rgba(226, 240, 210, " + (a * 0.88).toFixed(3) + ")";
                  ctx.beginPath();
                  ctx.arc(px, py, 0.7 + band * 1.3, 0, Math.PI * 2);
                  ctx.fill();
                }
              }
              if (t < 1) requestAnimationFrame(paint);
              else {
                ctx.clearRect(0, 0, box.width, box.height);
                cv.style.opacity = "0";
              }
            }
            requestAnimationFrame(paint);
          }, delay);
        }
        if (img.complete && img.naturalWidth) launch();
        else img.addEventListener("load", launch, { once: true });
      });
    }

    // Boot hero entrance classes
    void hero.offsetHeight;
    hero.classList.add("is-ready");
    revealPortals();
    setTimeout(function () {
      hero.classList.add("intro-done");
    }, REDUCED ? 0 : 2700);

    // Chapter Switcher inside Sylva Hero
    var burstFn = null;
    var chapBtns = hero.querySelectorAll("[data-sylva-chapter]");
    var kickerEl = hero.querySelector("[data-sylva-kicker]");
    var titleEl = hero.querySelector("[data-sylva-title]");
    var descEl = hero.querySelector("[data-sylva-desc]");
    var ctaLinkEl = hero.querySelector("[data-sylva-cta]");
    var ctaLblEl = hero.querySelector("[data-sylva-cta-lbl]");

    chapBtns.forEach(function (cb) {
      cb.addEventListener("click", function (e) {
        chapBtns.forEach(function (b) {
          var act = b === cb;
          b.classList.toggle("is-active", act);
          b.setAttribute("aria-selected", act ? "true" : "false");
        });
        if (kickerEl) kickerEl.textContent = cb.getAttribute("data-kicker") || "";
        if (titleEl) titleEl.innerHTML = cb.getAttribute("data-title-html") || "";
        if (descEl) descEl.textContent = cb.getAttribute("data-desc") || "";
        if (ctaLinkEl) ctaLinkEl.setAttribute("href", cb.getAttribute("data-href") || "randevu.html");
        if (ctaLblEl) ctaLblEl.textContent = cb.getAttribute("data-cta") || "Randevu Oluştur";
        if (burstFn && e.clientX) burstFn(e.clientX, e.clientY);
      });
    });

    if (!canvas || !stageEl || !window.THREE) return;
    var THREE = window.THREE;

    var pointer = { x: 0, y: 0 },
      smooth = { x: 0, y: 0 },
      ndc = { x: 10, y: 10 },
      lastPX = null,
      lastPY = null;

    if (!REDUCED) {
      hero.addEventListener(
        "pointermove",
        function (e) {
          if (e.pointerType === "touch") return;
          pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
          pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
          var r = hero.getBoundingClientRect();
          ndc.x = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
          ndc.y = -((e.clientY - r.top) / Math.max(1, r.height)) * 2 + 1;
        },
        { passive: true }
      );
      hero.addEventListener("pointerleave", function () {
        pointer.x = pointer.y = 0;
        ndc.x = 10;
      });
    }

    var NARROW = window.matchMedia("(max-width: 1024px)");
    var ARCH = { w: 1900, left: -160, top: 298, aspect: 2800 / 1377 };
    var ARCH_N = { w: 1120, left: -240, top: 440, aspect: 2800 / 1377 };
    var FAR = { w: 1150, left: -30, top: 312, aspect: 1600 / 757, z: -260 };
    var FAR_N = { w: 780, left: -90, top: 490, aspect: 1600 / 757, z: -260 };

    // Deterministic RNG & noise
    var rng = (function () {
      var a = 0x3f9a1c7b;
      return function () {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        var t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    })();
    function rand(lo, hi) { return lo + (hi - lo) * rng(); }
    function sstep(a, b, x) { var t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); }
    function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
    function hash2(x, y) {
      var n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    }
    function vnoise(x, y) {
      var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
      var ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
      var a = hash2(ix, iy), b = hash2(ix + 1, iy), c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
      var t = a + (b - a) * ux;
      return t + (c + (d - c) * ux - t) * uy;
    }
    function fbm2(x, y) {
      var s = 0, amp = 0.5, nx, ny;
      for (var i = 0; i < 4; i++) {
        s += amp * vnoise(x, y);
        nx = 0.8 * x + 0.6 * y;
        ny = -0.6 * x + 0.8 * y;
        x = nx * 2.07 + 3.1;
        y = ny * 2.07 - 1.7;
        amp *= 0.5;
      }
      return s / 0.9375;
    }

    var UP = new THREE.Vector3(0, 1, 0);
    var TAU = Math.PI * 2;
    var BOXW = 10;

    function makeP(aspect) {
      var bh = BOXW / aspect;
      return function (fx, fy, z) {
        return new THREE.Vector3((fx - 0.5) * BOXW, (0.5 - fy) * bh, z || 0);
      };
    }

    function transportFrames(curve, segs) {
      var pts = [], tans = [], nrms = [], i;
      for (i = 0; i <= segs; i++) {
        pts.push(curve.getPointAt(i / segs));
        tans.push(curve.getTangentAt(i / segs).normalize());
      }
      var ref = Math.abs(tans[0].y) < 0.9 ? UP : new THREE.Vector3(1, 0, 0);
      nrms.push(new THREE.Vector3().crossVectors(tans[0], ref).normalize());
      for (i = 1; i <= segs; i++) {
        var axis = new THREE.Vector3().crossVectors(tans[i - 1], tans[i]);
        var n = nrms[i - 1].clone();
        if (axis.lengthSq() > 1e-12) {
          axis.normalize();
          n.applyAxisAngle(axis, Math.acos(Math.min(1, Math.max(-1, tans[i - 1].dot(tans[i])))));
        }
        nrms.push(n.normalize());
      }
      return { pts: pts, tans: tans, nrms: nrms };
    }

    function mossCap(p, n, steep) {
      var upness = n.y + n.z * (0.1 + 0.42 * steep) - n.x * (0.05 + 0.45 * steep);
      var fray = fbm2(p.x * 2.3 + 4.4, p.z * 2.3 - p.y * 1.9) - 0.5;
      var tongue = fbm2(p.x * 0.95 + 21.0, p.z * 0.95 - p.y * 0.8) - 0.5;
      var patch = fbm2(p.x * 0.52 + 9.3, p.z * 0.52 + p.y * 0.44);
      var c = sstep(0.16, 0.7, upness + fray * 0.4 + tongue * 0.52);
      return c * sstep(0.1, 0.5, patch);
    }
    function mossLump(p) {
      return 0.66 + 0.48 * fbm2(p.x * 2.4 - 2.2, p.z * 2.4 + p.y * 2.0) + 0.18 * fbm2(p.x * 7.3 + 5.1, p.z * 7.3 - p.y * 4.4) - 0.09;
    }
    function table(vals) {
      return function (t) {
        var x = clamp01(t) * (vals.length - 1);
        var i = Math.min(vals.length - 2, Math.floor(x));
        return vals[i] + (vals[i + 1] - vals[i]) * (x - i);
      };
    }
    var knot = function (t, a, b) {
      return 1 + a * Math.sin(t * 23.0 + 1.3) + b * Math.sin(t * 57.0 + 0.4) + b * 0.5 * Math.sin(t * 103.0 + 2.2);
    };

    function makeLimb(P, pts, opt) {
      var v3 = pts.map(function (q) { return P(q[0], q[1], q[2]); });
      var curve = new THREE.CatmullRomCurve3(v3, false, "centripetal", 0.5);
      var rw = opt.rw, moss = opt.moss;
      if (opt.rt) {
        var rt = table(opt.rt);
        rw = function (t) { return rt(t) * 0.52 * knot(t, 0.05, 0.024); };
        moss = function (t) { return rt(t) * 0.88; };
      }
      return {
        curve: curve,
        segs: opt.segs,
        radial: opt.radial,
        rw: rw,
        moss: moss,
        blade: opt.blade || function (t) { return moss(t) * 0.055 + 0.014; },
        sink: opt.sink || 0,
        vScale: opt.vScale,
        fr: transportFrames(curve, opt.segs),
        len: curve.getLength()
      };
    }

    var _fp = new THREE.Vector3(), _ft = new THREE.Vector3(), _fn = new THREE.Vector3(), _fb = new THREE.Vector3();
    function limbFrame(L, t) {
      var f = clamp01(t) * L.segs;
      var i = Math.min(L.segs - 1, Math.floor(f)), a = f - i;
      _fp.copy(L.fr.pts[i]).lerp(L.fr.pts[i + 1], a);
      if (L.sink) _fp.y -= L.moss(t) * L.sink;
      _ft.copy(L.fr.tans[i]).lerp(L.fr.tans[i + 1], a).normalize();
      _fn.copy(L.fr.nrms[i]).lerp(L.fr.nrms[i + 1], a);
      _fn.addScaledVector(_ft, -_fn.dot(_ft)).normalize();
      _fb.crossVectors(_ft, _fn).normalize();
    }
    function limbSurface(L, t, th, outP, outN) {
      limbFrame(L, t);
      var steep = Math.min(1, Math.abs(_ft.y) * 1.15);
      var c = Math.cos(th), s = Math.sin(th);
      outN.set(_fn.x * c + _fb.x * s, _fn.y * c + _fb.y * s, _fn.z * c + _fb.z * s).normalize();
      var rw = L.rw(t);
      outP.copy(_fp).addScaledVector(outN, rw);
      var cap = mossCap(outP, outN, steep);
      var d = rw + L.moss(t) * cap * mossLump(outP);
      outP.copy(_fp).addScaledVector(outN, d);
      return cap;
    }

    function tessellate(L, bag) {
      var S = L.segs, R = L.radial;
      var base = bag.pos.length / 3;
      var grid = new Float32Array((S + 1) * (R + 1) * 3);
      var gnrm = new Float32Array((S + 1) * (R + 1) * 3);
      var caps = new Float32Array((S + 1) * (R + 1));
      var p = new THREE.Vector3(), n = new THREE.Vector3();
      var i, j, k;
      for (i = 0; i <= S; i++) {
        for (j = 0; j <= R; j++) {
          var cap = limbSurface(L, i / S, (j / R) * TAU, p, n);
          k = (i * (R + 1) + j) * 3;
          grid[k] = p.x; grid[k + 1] = p.y; grid[k + 2] = p.z;
          caps[i * (R + 1) + j] = cap;
        }
      }
      var a = new THREE.Vector3(), b = new THREE.Vector3(), du = new THREE.Vector3(), dv = new THREE.Vector3();
      function get(i2, j2, out) {
        i2 = Math.min(S, Math.max(0, i2));
        j2 = (j2 + R) % R;
        var q = (i2 * (R + 1) + j2) * 3;
        return out.set(grid[q], grid[q + 1], grid[q + 2]);
      }
      for (i = 0; i <= S; i++) {
        for (j = 0; j <= R; j++) {
          get(i + 1, j, a); get(i - 1, j, b); du.subVectors(a, b);
          get(i, j + 1, a); get(i, j - 1, b); dv.subVectors(a, b);
          n.crossVectors(dv, du);
          if (n.lengthSq() < 1e-12) limbSurface(L, i / S, (j / R) * TAU, p, n);
          else n.normalize();
          k = (i * (R + 1) + j) * 3;
          bag.pos.push(grid[k], grid[k + 1], grid[k + 2]);
          bag.nor.push(n.x, n.y, n.z);
          bag.inf.push(1 - Math.abs(2 * (j / R) - 1), (i / S) * L.vScale, caps[i * (R + 1) + j]);
          gnrm[k] = n.x; gnrm[k + 1] = n.y; gnrm[k + 2] = n.z;
        }
      }
      for (i = 0; i < S; i++) {
        for (j = 0; j < R; j++) {
          var q0 = base + i * (R + 1) + j, q1 = q0 + R + 1;
          bag.idx.push(q0, q1, q0 + 1, q1, q1 + 1, q0 + 1);
        }
      }
      L.grid = grid; L.gnrm = gnrm; L.gcaps = caps; L.S = S; L.R = R;
    }

    function plantBlades(L, count, bag) {
      var S = L.S, R = L.R, grid = L.grid, gn = L.gnrm, caps = L.gcaps;
      if (!grid) return 0;
      var cells = S * R, cdf = new Float64Array(cells), total = 0, i, j;
      for (i = 0; i < S; i++) {
        for (j = 0; j < R; j++) {
          var q00 = (i * (R + 1) + j) * 3, q10 = q00 + 3, q01 = ((i + 1) * (R + 1) + j) * 3;
          var ax = grid[q10] - grid[q00], ay = grid[q10 + 1] - grid[q00 + 1], az = grid[q10 + 2] - grid[q00 + 2];
          var bx = grid[q01] - grid[q00], by = grid[q01 + 1] - grid[q00 + 1], bz = grid[q01 + 2] - grid[q00 + 2];
          var cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
          var area = Math.sqrt(cx * cx + cy * cy + cz * cz);
          var cap = 0.25 * (caps[i * (R + 1) + j] + caps[i * (R + 1) + j + 1] + caps[(i + 1) * (R + 1) + j] + caps[(i + 1) * (R + 1) + j + 1]);
          total += area * cap * cap;
          cdf[i * R + j] = total;
        }
      }
      if (total <= 0) return 0;
      var planted = 0;
      for (var b = 0; b < count; b++) {
        var target = rng() * total, lo = 0, hi = cells - 1;
        while (lo < hi) {
          var mid = (lo + hi) >> 1;
          if (cdf[mid] < target) lo = mid + 1;
          else hi = mid;
        }
        i = (lo / R) | 0;
        j = lo - i * R;
        var u = rng(), v = rng();
        var i0 = i * (R + 1) + j, i1 = i0 + 1, i2 = i0 + R + 1, i3 = i2 + 1;
        var w0 = (1 - u) * (1 - v), w1 = u * (1 - v), w2 = (1 - u) * v, w3 = u * v;
        var cap2 = caps[i0] * w0 + caps[i1] * w1 + caps[i2] * w2 + caps[i3] * w3;
        if (cap2 < 0.05) continue;
        var p0 = i0 * 3, p1 = i1 * 3, p2 = i2 * 3, p3 = i3 * 3;
        var px = grid[p0] * w0 + grid[p1] * w1 + grid[p2] * w2 + grid[p3] * w3;
        var py = grid[p0 + 1] * w0 + grid[p1 + 1] * w1 + grid[p2 + 1] * w2 + grid[p3 + 1] * w3;
        var pz = grid[p0 + 2] * w0 + grid[p1 + 2] * w1 + grid[p2 + 2] * w2 + grid[p3 + 2] * w3;
        var nx = gn[p0] * w0 + gn[p1] * w1 + gn[p2] * w2 + gn[p3] * w3;
        var ny = gn[p0 + 1] * w0 + gn[p1 + 1] * w1 + gn[p2 + 1] * w2 + gn[p3 + 1] * w3;
        var nz = gn[p0 + 2] * w0 + gn[p1 + 2] * w1 + gn[p2 + 2] * w2 + gn[p3 + 2] * w3;
        var nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        bag.off.push(px, py, pz);
        bag.nrm.push(nx / nl, ny / nl, nz / nl);
        var stray = rng() < 0.06 ? rand(1.4, 1.9) : 1.0;
        bag.rnd.push(rng() * TAU, L.blade((i + v) / S) * (0.45 + 0.6 * cap2) * (0.58 + 0.5 * rng()) * stray, (rng() - 0.5) * 1.15, rng());
        bag.aux.push(fbm2(px * 0.85 + 17.0, pz * 0.85 - py * 0.7) * 0.62 + fbm2(px * 5.6 - 3.3, pz * 5.6 + py * 2.1) * 0.38);
        planted++;
      }
      return planted;
    }

    function growOffshoot(list, start, dir, len, r0, gen) {
      var side = new THREE.Vector3().crossVectors(dir, UP);
      if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
      side.normalize();
      var up = new THREE.Vector3().crossVectors(side, dir).normalize();
      var bow = gen === 0 ? rand(0.1, 0.46) : rand(-0.34, 0.42);
      var kink = rand(-0.26, 0.26);
      function node(f, u2, k) {
        return start.clone().addScaledVector(dir, len * f).addScaledVector(up, len * u2).addScaledVector(side, len * k);
      }
      var pts = [start.clone(), node(0.32, bow * 0.3, kink * 0.7), node(0.68, bow * 0.85, kink * 0.24), node(1.0, bow, kink * 0.44)];
      var curve = new THREE.CatmullRomCurve3(pts, false, "centripetal", 0.5);
      var r1 = r0 * 0.52;
      var L = {
        curve: curve,
        segs: gen === 0 ? 15 : 10,
        radial: gen === 0 ? 9 : 7,
        rw: function (t) { return (r0 + (r1 - r0) * t) * (1 - 0.86 * sstep(0.9, 1.0, t)); },
        moss: function (t) { return (r0 + (r1 - r0) * t) * 0.95 * (1 - 0.55 * t); },
        blade: function (t) { return (r0 + (r1 - r0) * t) * 0.3 * (1 - 0.55 * t) + 0.035; },
        vScale: len * 7.0
      };
      L.fr = transportFrames(curve, L.segs);
      L.len = curve.getLength();
      list.push(L);
      if (gen >= 1) return;
      var kids = Math.round(rand(1, 2));
      for (var i = 0; i < kids; i++) {
        var tt = 0.34 + (i / Math.max(kids, 1)) * 0.5 + rand(-0.06, 0.06);
        var pt = curve.getPointAt(Math.min(tt, 0.98));
        var tan = curve.getTangentAt(Math.min(tt, 0.98)).normalize();
        var ax = new THREE.Vector3().crossVectors(tan, UP);
        if (ax.lengthSq() < 1e-6) ax.set(1, 0, 0);
        ax.normalize().applyAxisAngle(tan, rng() * TAU);
        var kdir = tan.clone().applyAxisAngle(ax, rand(0.45, 1.05)).addScaledVector(UP, 0.16).normalize();
        growOffshoot(list, pt, kdir, len * rand(0.5, 0.74), (r0 + (r1 - r0) * tt) * rand(0.58, 0.78), gen + 1);
      }
    }

    function buildNearRoot() {
      var P = makeP(ARCH.aspect);
      var limbs = [];
      limbs.push(
        makeLimb(
          P,
          [
            [-0.075, 0.845, -0.62], [0.0, 0.79, -0.38], [0.107, 0.695, 0.04],
            [0.196, 0.588, 0.28], [0.25, 0.566, 0.34], [0.304, 0.603, 0.22],
            [0.411, 0.733, -0.1], [0.5, 0.779, -0.28], [0.585, 0.742, -0.05],
            [0.696, 0.661, 0.2], [0.75, 0.672, 0.14], [0.85, 0.64, -0.08],
            [0.93, 0.626, -0.3], [1.03, 0.634, -0.55], [1.09, 0.638, -0.7]
          ],
          { segs: 260, radial: 24, vScale: 30, rt: [0.575, 0.59, 0.63, 0.68, 0.695, 0.615, 0.58, 0.48, 0.55, 0.55, 0.52], sink: 0.5 }
        )
      );
      var legRw = table([0.3, 0.28, 0.26, 0.25, 0.24, 0.23, 0.22]);
      var legMoss = table([0.24, 0.24, 0.23, 0.22, 0.21, 0.2, 0.19]);
      limbs.push(
        makeLimb(
          P,
          [[0.532, 0.86, 0.2], [0.572, 0.7, 0.28], [0.612, 0.54, 0.34], [0.652, 0.39, 0.33], [0.69, 0.263, 0.26], [0.722, 0.18, 0.15], [0.752, 0.163, 0.02]],
          { segs: 115, radial: 18, vScale: 22, rw: function (t) { return legRw(t) * knot(t, 0.05, 0.022); }, moss: legMoss }
        )
      );
      var legR = table([0.23, 0.25, 0.27, 0.3, 0.33, 0.36, 0.4]);
      var legRm = table([0.19, 0.2, 0.21, 0.22, 0.24, 0.25, 0.26]);
      limbs.push(
        makeLimb(
          P,
          [[0.706, 0.176, -0.02], [0.74, 0.158, 0.02], [0.772, 0.245, -0.08], [0.797, 0.4, -0.18], [0.816, 0.57, -0.22], [0.836, 0.76, -0.18], [0.858, 0.95, -0.08], [0.888, 1.18, 0.04]],
          { segs: 130, radial: 18, vScale: 22, rw: function (t) { return legR(t) * knot(t, 0.05, 0.022); }, moss: legRm }
        )
      );
      return limbs;
    }

    function buildFarRoot() {
      var P = makeP(FAR.aspect);
      return [
        makeLimb(
          P,
          [[-0.06, 0.88, -0.35], [0.1, 0.762, -0.05], [0.21, 0.698, 0.22], [0.3, 0.57, 0.3], [0.41, 0.467, 0.18], [0.5, 0.5, -0.05], [0.6, 0.622, -0.22], [0.72, 0.748, -0.26], [0.8, 0.788, -0.08], [0.9, 0.66, 0.14], [0.99, 0.454, 0.28]],
          { segs: 180, radial: 18, vScale: 26, rt: [0.76, 0.9, 0.9, 0.96, 0.925, 0.95, 1.02, 1.02, 0.99, 1.1, 1.3], sink: 0.5 }
        )
      ];
    }

    var LIGHT_GLSL = [
      "uniform vec3 uKeyDir, uKeyCol, uFillDir, uFillCol, uAmbCol, uHazeCol;",
      "uniform float uHaze, uFog, uMaskOn, uHazeLift;",
      "uniform vec4 uMask;",
      "vec3 litSurface(vec3 N, vec3 albedo, float ao){",
      "  float k = max(dot(N, uKeyDir), 0.0);",
      "  float f = max(dot(N, uFillDir), 0.0);",
      "  float sky = 0.5 + 0.5 * N.y;",
      "  return albedo * (uKeyCol * (0.09 + 1.05 * k) + uFillCol * (0.04 + 0.34 * f) + uAmbCol * (0.35 + 0.65 * sky)) * ao;",
      "}",
      "vec3 aerial(vec3 c, float h){",
      "  float amt = clamp(uFog + uHaze * smoothstep(0.05, 0.95, h), 0.0, 1.0);",
      "  float gain = smoothstep(0.003, 0.075, dot(c, vec3(0.30, 0.59, 0.11)));",
      "  return mix(c, uHazeCol, amt * mix(uHazeLift, 1.0, gain));",
      "}",
      "uniform vec3 uScanO;",
      "uniform float uScanR, uScanOn;",
      "bool unscanned(vec3 w, float lag){",
      "  if (uScanOn < 0.5) return false;",
      "  float wob = sin(w.y * 0.011 + w.x * 0.007) * 36.0 + sin(w.z * 0.021 + w.y * 0.013) * 17.0;",
      "  return distance(w, uScanO) > uScanR - lag + wob;",
      "}",
      "float maskAt(vec3 lp, float boxH){",
      "  if (uMaskOn < 0.5) return 1.0;",
      "  float e = 1.0 - smoothstep(uMask.x, uMask.y, lp.x);",
      "  float l = smoothstep(uMask.z, uMask.w, lp.y / boxH + 0.5);",
      "  return clamp(e * l, 0.0, 1.0);",
      "}"
    ].join("\n");

    var NOISE_GLSL = [
      "vec2 hash22(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return -1.0 + 2.0 * fract(sin(p) * 43758.5453123); }",
      "float gnoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f); return mix(mix(dot(hash22(i), f), dot(hash22(i + vec2(1,0)), f - vec2(1,0)), u.x), mix(dot(hash22(i + vec2(0,1)), f - vec2(0,1)), dot(hash22(i + vec2(1,1)), f - vec2(1,1)), u.x), u.y); }",
      "const mat2 ROT = mat2(0.80, 0.60, -0.60, 0.80);",
      "float gfbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++){ s += a * gnoise(p); p = ROT * p * 2.03; a *= 0.5; } return s; }",
      "float ridged(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a * (1.0 - abs(gnoise(p) * 2.0)); p = ROT * p * 2.11; a *= 0.5; } return s; }"
    ].join("\n");

    var WIND_GLSL = [
      "uniform float uTime;",
      "uniform float uWind;",
      "vec3 windOffset(vec3 p){",
      "  float ph = p.x * 0.42 + p.y * 0.30 + p.z * 0.70;",
      "  float a = 0.030 * uWind;",
      "  return vec3((sin(uTime * 0.58 + ph) + 0.45 * sin(uTime * 1.37 + ph * 2.3)) * a, sin(uTime * 0.79 + ph * 1.7) * a * 0.42, sin(uTime * 0.51 + ph * 0.9) * a * 0.55);",
      "}"
    ].join("\n") + "\n";

    function barkMaterial(cfg) {
      return new THREE.ShaderMaterial({
        uniforms: cfg.uniforms,
        extensions: { derivatives: true },
        vertexShader: WIND_GLSL + [
          "attribute vec3 inf;",
          "varying vec3 vN; varying vec3 vW; varying vec3 vInf; varying float vH; varying vec3 vL;",
          "uniform float uBoxH;",
          "void main(){ vInf = inf; vN = normalize(normal); vec3 p = position + windOffset(position) * (0.35 + 0.65 * inf.z); vL = p; vH = clamp(p.y / uBoxH + 0.5, 0.0, 1.0); vec4 wp = modelMatrix * vec4(p, 1.0); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }"
        ].join("\n"),
        fragmentShader: NOISE_GLSL + "\n" + LIGHT_GLSL + "\n" + [
          "precision highp float;",
          "uniform float uAlpha; uniform float uBoxH;",
          "varying vec3 vN; varying vec3 vW; varying vec3 vInf; varying float vH; varying vec3 vL;",
          "vec2 barkDomain(vec2 uv){ return vec2(uv.x * 7.0, uv.y * 0.62); }",
          "float barkHeight(vec2 uv){ vec2 q = barkDomain(uv); vec2 w = vec2(gfbm(q * 0.5), gfbm(q * 0.5 + 9.1)); vec2 p = q + w * 0.60; float ridge = ridged(p); float plate = smoothstep(-0.25, 0.45, gfbm(q * 0.34)); float crack = smoothstep(0.30, 0.86, ridged(p * 1.9 + 4.0)); float fine = gfbm(p * 5.5) * 0.5 + 0.5; return (ridge - 0.5) * 1.85 * mix(0.35, 1.0, plate) - crack * 0.42 + fine * 0.20; }",
          "vec3 bumped(vec3 N, vec3 p, float h, float k){ vec3 dpx = dFdx(p), dpy = dFdy(p); float dhx = dFdx(h) * k, dhy = dFdy(h) * k; vec3 r1 = cross(dpy, N), r2 = cross(N, dpx); float det = dot(dpx, r1); vec3 grad = sign(det) * (dhx * r1 + dhy * r2); return normalize(abs(det) * N - grad); }",
          "void main(){",
          "  if (unscanned(vW, 520.0)) discard;",
          "  vec2 uv = vInf.xy; float cap = vInf.z; float m = smoothstep(0.05, 0.42, cap); vec3 N = normalize(vN);",
          "  float h = barkHeight(uv); N = bumped(N, vW, h, mix(0.26, 0.06, m));",
          "  vec2 q = barkDomain(uv); float grain = gfbm(q * 1.25) * 0.5 + 0.5; float mottle = gfbm(q * 0.28 + 21.0) * 0.5 + 0.5; float crack = smoothstep(0.30, 0.86, ridged(q * 1.9 + 4.0));",
          "  vec3 silver = mix(vec3(0.020, 0.019, 0.018), vec3(0.290, 0.283, 0.264), grain);",
          "  vec3 umber = mix(vec3(0.024, 0.019, 0.016), vec3(0.175, 0.140, 0.110), grain);",
          "  vec3 wood = mix(silver, umber, mottle * 0.78) * (1.0 - 0.70 * crack);",
          "  float mo = gfbm(vec2(vW.x * 2.6, vW.z * 2.6 + vW.y * 1.9)) * 0.5 + 0.5;",
          "  vec3 moss = mix(vec3(0.0204, 0.0311, 0.0050), vec3(0.0914, 0.1392, 0.0227), mo) * (0.80 + 0.42 * cap);",
          "  vec3 col = mix(wood, moss, m);",
          "  float lich = smoothstep(0.56, 0.84, gfbm(q * 0.62 + 31.0) * 0.5 + 0.5) * (1.0 - m) * smoothstep(-0.10, 0.70, N.y) * smoothstep(0.15, 0.50, h);",
          "  col = mix(col, vec3(0.162, 0.176, 0.132), lich * 0.78);",
          "  float contact = smoothstep(0.0, 0.16, cap) * (1.0 - smoothstep(0.16, 0.60, cap));",
          "  col *= 1.0 - 0.48 * contact;",
          "  float ao = mix(0.30, 1.02, smoothstep(-0.40, 0.62, h)) * mix(1.0, 0.86, m);",
          "  vec3 lit = litSurface(N, col, ao);",
          "  vec3 V = normalize(cameraPosition - vW);",
          "  lit += col * uAmbCol * pow(1.0 - max(dot(N, V), 0.0), 4.0) * 0.85;",
          "  float a = uAlpha * maskAt(vL, uBoxH); if (a < 0.004) discard;",
          "  gl_FragColor = vec4(aerial(lit, vH), a);",
          "  #include <tonemapping_fragment>",
          "  #include <encodings_fragment>",
          "}"
        ].join("\n"),
        transparent: cfg.transparent === true,
        depthWrite: cfg.depthWrite !== false,
        side: THREE.DoubleSide
      });
    }

    function grassMaterial(cfg) {
      return new THREE.ShaderMaterial({
        uniforms: cfg.uniforms,
        side: THREE.DoubleSide,
        transparent: cfg.transparent === true,
        depthWrite: cfg.depthWrite !== false,
        vertexShader: WIND_GLSL + [
          "attribute vec3 offset; attribute vec3 nrm; attribute vec4 rnd; attribute float aux;",
          "uniform vec3 uMouse; uniform float uMouseR; uniform float uBoxH;",
          "varying float vT; varying float vShade; varying float vDark; varying float vTone; varying float vH; varying vec3 vN; varying vec3 vW; varying vec3 vL;",
          "void main(){",
          "  float t = uv.y; vT = t; float len = rnd.y;",
          "  vec3 ref = abs(nrm.y) < 0.95 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);",
          "  vec3 T0 = normalize(cross(nrm, ref)); vec3 B0 = cross(nrm, T0);",
          "  float ca = cos(rnd.x), sa = sin(rnd.x);",
          "  vec3 widthDir = T0 * ca + B0 * sa; vec3 leanDir = T0 * -sa + B0 * ca;",
          "  float bend = t * t;",
          "  float gust = (sin(uTime * 1.75 + offset.x * 1.6 + rnd.x) * 0.12 + sin(uTime * 0.85 + offset.x * 0.55) * 0.07) * uWind;",
          "  vec3 world = offset + windOffset(offset) + nrm * (t * len) + widthDir * (position.x * len * 0.62) + leanDir * (rnd.z * 0.42 * len) * bend + (T0 * gust + B0 * gust * 0.6) * bend * len * 1.6;",
          "  vec3 toB = offset - uMouse;",
          "  float infl = smoothstep(uMouseR, 0.0, length(toB * vec3(1.0, 1.0, 0.30))); infl *= infl;",
          "  vec3 push = toB - nrm * dot(toB, nrm); float pl = length(push); push = pl > 0.0001 ? push / pl : T0;",
          "  world += push * infl * bend * len * 2.2; world -= nrm * infl * bend * len * 1.0; vDark = infl;",
          "  vShade = (0.66 + 0.34 * rnd.w) * (0.82 + 0.18 * sin(rnd.x * 2.0)) * (0.46 + 0.54 * clamp(nrm.y * 0.5 + 0.62, 0.0, 1.0));",
          "  vTone = smoothstep(0.16, 0.86, aux);",
          "  vN = normalize(mix(nrm, normalize(leanDir * rnd.z + nrm), 0.35));",
          "  vL = world; vH = clamp(world.y / uBoxH + 0.5, 0.0, 1.0);",
          "  vec4 wp = modelMatrix * vec4(world, 1.0); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp;",
          "}"
        ].join("\n"),
        fragmentShader: LIGHT_GLSL + "\n" + [
          "precision highp float;",
          "uniform float uAlpha; uniform float uBoxH;",
          "varying float vT; varying float vShade; varying float vDark; varying float vTone; varying float vH; varying vec3 vN; varying vec3 vW; varying vec3 vL;",
          "void main(){",
          "  if (unscanned(vW, 520.0)) discard;",
          "  vec3 deep = vec3(0.0126, 0.0192, 0.0031); vec3 mid = vec3(0.0488, 0.0744, 0.0121); vec3 tip = vec3(0.1222, 0.1860, 0.0304); vec3 tipHi = vec3(0.2600, 0.3900, 0.0640);",
          "  vec3 col = mix(deep, mid, smoothstep(0.0, 0.62, vT)); col = mix(col, tip, smoothstep(0.38, 1.0, vT) * (0.35 + 0.65 * vTone));",
          "  col *= (0.62 + 0.72 * vTone) * vShade * (1.0 - vDark * 0.55);",
          "  vec3 N = normalize(vN);",
          "  vec3 lit = litSurface(N, col, mix(0.40, 1.10, smoothstep(0.0, 0.88, vT)) * (0.70 + 0.52 * vTone));",
          "  lit += tipHi * smoothstep(0.68, 1.0, vT) * vTone * (0.30 + 0.70 * max(dot(N, uKeyDir), 0.0)) * 0.95;",
          "  vec3 V = normalize(cameraPosition - vW); lit += col * uKeyCol * pow(max(dot(V, -uKeyDir), 0.0), 2.2) * 0.55 * vT;",
          "  float a = uAlpha * maskAt(vL, uBoxH); if (a < 0.004) discard;",
          "  gl_FragColor = vec4(aerial(lit, vH), a);",
          "  #include <tonemapping_fragment>",
          "  #include <encodings_fragment>",
          "}"
        ].join("\n")
      });
    }

    function fernGeometry() {
      var pos = [], uv = [], idx = [], PAIRS = 12, SEG = 3;
      function rachis(s, out) { out.set(0, s * (1.06 - 0.44 * s * s), 0.36 * s * s); return out; }
      var a = new THREE.Vector3(), b = new THREE.Vector3();
      for (var i = 1; i <= PAIRS; i++) {
        var s = i / (PAIRS + 0.6);
        rachis(s, a);
        var pl = 0.36 * Math.pow(Math.sin(Math.PI * Math.pow(s, 0.62)), 0.75) * (1 - 0.18 * s);
        for (var side = -1; side <= 1; side += 2) {
          var base = pos.length / 3;
          for (var k = 0; k <= SEG; k++) {
            var f = k / SEG;
            var w = 0.088 * pl * Math.pow(Math.sin(Math.PI * Math.min(f * 1.25, 1)), 0.7) * (1 - 0.35 * f);
            rachis(s + f * pl * 0.34, b);
            pos.push(side * f * pl, b.y - 0.22 * pl * f * f - w, b.z + 0.06 * pl * f, side * f * pl, b.y - 0.22 * pl * f * f + w, b.z + 0.06 * pl * f);
            uv.push(f, 0, f, 1);
          }
          for (var k2 = 0; k2 < SEG; k2++) {
            var q = base + k2 * 2;
            idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2);
          }
        }
      }
      var g = new THREE.InstancedBufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      var tmp = new THREE.BufferGeometry();
      tmp.setAttribute("position", g.getAttribute("position"));
      tmp.setIndex(idx);
      tmp.computeVertexNormals();
      g.setAttribute("normal", tmp.getAttribute("normal"));
      return g;
    }

    function fernMaterial(cfg) {
      return new THREE.ShaderMaterial({
        uniforms: cfg.uniforms,
        side: THREE.DoubleSide,
        vertexShader: WIND_GLSL + [
          "attribute vec3 iPos; attribute vec4 iQuat; attribute vec2 iRnd; uniform float uBoxH;",
          "varying vec2 vUv; varying vec3 vN; varying vec3 vW; varying float vH; varying float vTint; varying vec3 vL;",
          "vec3 qrot(vec4 q, vec3 v){ return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }",
          "void main(){ vUv = uv; vTint = iRnd.y; vec3 local = qrot(iQuat, position * iRnd.x); vN = normalize(qrot(iQuat, normal)); float sway = sin(uTime * 1.15 + iRnd.y * 6.28) * 0.055 * uWind; local += vec3(sway, 0.0, sway * 0.45) * clamp(position.y, 0.0, 1.2) * iRnd.x; vec3 p = iPos + windOffset(iPos) + local; vL = p; vH = clamp(p.y / uBoxH + 0.5, 0.0, 1.0); vec4 wp = modelMatrix * vec4(p, 1.0); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }"
        ].join("\n"),
        fragmentShader: LIGHT_GLSL + "\n" + [
          "precision highp float;",
          "uniform float uAlpha; uniform float uBoxH;",
          "varying vec2 vUv; varying vec3 vN; varying vec3 vW; varying float vH; varying float vTint; varying vec3 vL;",
          "void main(){",
          "  if (unscanned(vW, 520.0)) discard;",
          "  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;",
          "  vec3 V = normalize(cameraPosition - vW);",
          "  vec3 base = mix(vec3(0.027, 0.045, 0.01), vec3(0.069, 0.115, 0.025), vTint) * (0.8 + 0.3 * smoothstep(0.0, 0.8, vUv.x));",
          "  vec3 lit = litSurface(N, base, 0.9) + base * uKeyCol * pow(max(dot(V, -uKeyDir), 0.0), 2.0) * 1.05;",
          "  float a = uAlpha * maskAt(vL, uBoxH); if (a < 0.004) discard;",
          "  gl_FragColor = vec4(aerial(lit, vH), a);",
          "  #include <tonemapping_fragment>",
          "  #include <encodings_fragment>",
          "}"
        ].join("\n")
      });
    }

    var flowerTex = null;
    function makeFlowerTexture() {
      if (flowerTex) return flowerTex;
      var c = document.createElement("canvas");
      c.width = c.height = 64;
      var g = c.getContext("2d");
      var FLORETS = [[32, 22, 7.4], [22, 33, 6.0], [42, 33, 6.2], [27, 44, 5.0], [39, 45, 5.4], [32, 33, 4.4], [46, 22, 4.2], [18, 22, 4.0]];
      for (var f = 0; f < FLORETS.length; f++) {
        var cx = FLORETS[f][0], cy = FLORETS[f][1], r = FLORETS[f][2];
        g.save(); g.translate(cx, cy); g.rotate(f * 1.31);
        for (var p = 0; p < 5; p++) {
          g.save(); g.rotate((p / 5) * TAU);
          g.fillStyle = "rgba(255,255,251," + (0.72 + 0.28 * (r / 7.4)) + ")";
          g.beginPath(); g.ellipse(0, -r * 0.55, r * 0.34, r * 0.55, 0, 0, TAU); g.fill();
          g.restore();
        }
        g.fillStyle = "#f0e7bd";
        g.beginPath(); g.arc(0, 0, r * 0.24, 0, TAU); g.fill();
        g.restore();
      }
      flowerTex = new THREE.CanvasTexture(c);
      if ("sRGBEncoding" in THREE) flowerTex.encoding = THREE.sRGBEncoding;
      return flowerTex;
    }

    function flowerMaterial(cfg) {
      return new THREE.ShaderMaterial({
        uniforms: cfg.uniforms,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        vertexShader: WIND_GLSL + [
          "attribute vec3 iPos; attribute vec2 iRnd; uniform float uBoxH;",
          "varying vec2 vUv; varying float vH; varying vec3 vL; varying vec3 vW;",
          "void main(){ vUv = uv; vec3 p = iPos + windOffset(iPos) * 1.6 + vec3(sin(uTime * 1.5 + iRnd.y * 6.28), 0.0, 0.0) * 0.02 * uWind; vL = p; vH = clamp(p.y / uBoxH + 0.5, 0.0, 1.0); vW = (modelMatrix * vec4(p, 1.0)).xyz; vec4 mv = modelViewMatrix * vec4(p, 1.0); float ws = length(modelMatrix[0].xyz); mv.xy += position.xy * iRnd.x * ws; gl_Position = projectionMatrix * mv; }"
        ].join("\n"),
        fragmentShader: LIGHT_GLSL + "\n" + [
          "precision highp float;",
          "uniform sampler2D uMap; uniform float uAlpha; uniform float uBoxH;",
          "varying vec2 vUv; varying float vH; varying vec3 vL; varying vec3 vW;",
          "void main(){",
          "  if (unscanned(vW, 520.0)) discard;",
          "  vec4 t = texture2D(uMap, vUv); if (t.a < 0.14) discard;",
          "  vec3 col = t.rgb * t.rgb * (uKeyCol * 0.62 + uAmbCol * 0.9);",
          "  gl_FragColor = vec4(aerial(col, vH), t.a * uAlpha * maskAt(vL, uBoxH));",
          "  #include <tonemapping_fragment>",
          "  #include <encodings_fragment>",
          "}"
        ].join("\n")
      });
    }

    var uTime = { value: 0 };
    var uWind = { value: REDUCED ? 0.0 : 1.0 };
    var uMouseNear = { value: new THREE.Vector3(9999, 9999, 9999) };
    var uMouseFar = { value: new THREE.Vector3(9999, 9999, 9999) };
    var uScanO = { value: new THREE.Vector3(-900, -260, 240) };
    var uScanR = { value: 0 };
    var uScanOn = { value: 0 };
    var uWire = { value: 0 };
    var wireMeshes = [];

    function buildWire(L, out) {
      if (!L.grid) return;
      var S = L.S, R = L.R, g = L.grid, i, j, a, b;
      var ringEvery = Math.max(2, Math.round(S / 44)), longEvery = Math.max(2, Math.round(R / 8));
      for (i = 0; i <= S; i += ringEvery) {
        for (j = 0; j < R; j++) {
          a = (i * (R + 1) + j) * 3; b = a + 3;
          out.push(g[a], g[a + 1], g[a + 2], g[b], g[b + 1], g[b + 2]);
        }
      }
      for (j = 0; j < R; j += longEvery) {
        for (i = 0; i < S; i++) {
          a = (i * (R + 1) + j) * 3; b = ((i + 1) * (R + 1) + j) * 3;
          out.push(g[a], g[a + 1], g[a + 2], g[b], g[b + 1], g[b + 2]);
        }
      }
    }

    function wireMaterial() {
      return new THREE.ShaderMaterial({
        uniforms: { uScanO: uScanO, uScanR: uScanR, uWire: uWire, uTime: uTime },
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
        vertexShader: "varying vec3 vW; void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }",
        fragmentShader: [
          "precision highp float; uniform vec3 uScanO; uniform float uScanR, uWire, uTime; varying vec3 vW;",
          "void main(){ float d = distance(vW, uScanO); float rim = exp(-pow((d - uScanR) / 135.0, 2.0)); float trail = smoothstep(uScanR, uScanR - 950.0, d); float a = (rim * 1.6 + trail * 0.34) * uWire; if (a < 0.004) discard; a *= 0.66 + 0.34 * sin(d * 0.045 - uTime * 7.0); vec3 col = mix(vec3(0.32, 0.74, 0.48), vec3(0.88, 1.0, 0.9), rim); gl_FragColor = vec4(col, clamp(a, 0.0, 1.0)); }"
        ].join("\n")
      });
    }

    var KEY = new THREE.Vector3(-0.3, 0.92, 0.28).normalize();
    var FILL = new THREE.Vector3(0.12, -0.86, 0.5).normalize();

    function lightUniforms(extra) {
      var u = {
        uTime: uTime, uWind: uWind,
        uKeyDir: { value: KEY.clone() },
        uKeyCol: { value: new THREE.Color(1.16, 1.08, 0.88) },
        uFillDir: { value: FILL.clone() },
        uFillCol: { value: new THREE.Color(0.78, 0.78, 0.62) },
        uAmbCol: { value: new THREE.Color(0.086, 0.092, 0.08) },
        uHazeCol: { value: new THREE.Color(0.176, 0.195, 0.145) },
        uHaze: { value: 0.14 }, uHazeLift: { value: 0.2 }, uFog: { value: 0.0 }, uAlpha: { value: 1.0 },
        uBoxH: { value: BOXW / ARCH.aspect },
        uMask: { value: new THREE.Vector4(0, 1, 0, 1) }, uMaskOn: { value: 0 },
        uScanO: uScanO, uScanR: uScanR, uScanOn: uScanOn,
        uMouse: { value: uMouseNear.value }, uMouseR: { value: 1.5 }
      };
      for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) u[k] = extra[k];
      return u;
    }

    function bladeGeometry() {
      var SEGS = 3, verts = [], uvs = [], idx = [], i;
      for (i = 0; i <= SEGS; i++) {
        var t = i / SEGS, w = 0.5 * (1 - t * t);
        verts.push(-w, t, 0, w, t, 0);
        uvs.push(0, t, 1, t);
      }
      verts[verts.length - 6] = 0; verts[verts.length - 3] = 0;
      for (i = 0; i < SEGS; i++) {
        var a = i * 2, b = a + 1, c = a + 2, d = a + 3;
        idx.push(a, b, c, b, d, c);
      }
      var g = new THREE.InstancedBufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
      g.setIndex(idx);
      return g;
    }

    function assembleRoot(limbs, opt) {
      var group = new THREE.Group();
      var uni = lightUniforms({
        uBoxH: { value: BOXW / opt.aspect },
        uHaze: { value: opt.haze }, uFog: { value: opt.fog },
        uHazeCol: { value: new THREE.Color().fromArray(opt.hazeCol || [0.176, 0.195, 0.145]) },
        uHazeLift: { value: opt.hazeLift === undefined ? 0.2 : opt.hazeLift },
        uAlpha: { value: opt.alpha },
        uMask: { value: new THREE.Vector4(opt.mask ? opt.mask[0] : 0, opt.mask ? opt.mask[1] : 1, opt.mask ? opt.mask[2] : 0, opt.mask ? opt.mask[3] : 1) },
        uMaskOn: { value: opt.mask ? 1 : 0 },
        uMouse: { value: opt.mouse.value }, uMouseR: { value: opt.mouseR }
      });
      var soft = !!opt.mask || opt.alpha < 1;

      var bag = { pos: [], nor: [], inf: [], idx: [] };
      for (var i = 0; i < limbs.length; i++) tessellate(limbs[i], bag);
      var geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(bag.pos, 3));
      geo.setAttribute("normal", new THREE.Float32BufferAttribute(bag.nor, 3));
      geo.setAttribute("inf", new THREE.Float32BufferAttribute(bag.inf, 3));
      geo.setIndex(bag.idx);
      var shell = new THREE.Mesh(geo, barkMaterial({ uniforms: uni, transparent: soft, depthWrite: true }));
      shell.frustumCulled = false;
      shell.renderOrder = opt.order;
      group.add(shell);

      var fur = { off: [], nrm: [], rnd: [], aux: [] };
      var total = 0;
      for (i = 0; i < limbs.length; i++) total += limbs[i].len;
      for (i = 0; i < limbs.length; i++) plantBlades(limbs[i], Math.round((opt.blades * limbs[i].len) / total), fur);
      var bg = bladeGeometry();
      bg.setAttribute("offset", new THREE.InstancedBufferAttribute(new Float32Array(fur.off), 3));
      bg.setAttribute("nrm", new THREE.InstancedBufferAttribute(new Float32Array(fur.nrm), 3));
      bg.setAttribute("rnd", new THREE.InstancedBufferAttribute(new Float32Array(fur.rnd), 4));
      bg.setAttribute("aux", new THREE.InstancedBufferAttribute(new Float32Array(fur.aux), 1));
      bg.instanceCount = fur.off.length / 3;
      var grass = new THREE.Mesh(bg, grassMaterial({ uniforms: uni, transparent: soft, depthWrite: true }));
      grass.frustumCulled = false;
      grass.renderOrder = opt.order + 0.1;
      group.add(grass);

      var host = limbs.slice(0, opt.mainLimbs || limbs.length);
      var plantMaxX = opt.mask ? opt.mask[0] + 0.25 : 1e9;
      var fP = [], fQ = [], fR = [], wP = [], wR = [];
      var p = new THREE.Vector3(), n = new THREE.Vector3(), q = new THREE.Quaternion(), face = new THREE.Vector3();
      var guard, k;
      for (k = 0, guard = 0; k < opt.ferns && guard < opt.ferns * 60; guard++) {
        var Lf = host[Math.floor(rng() * host.length)];
        var t = rng(), th = rng() * TAU;
        if (limbSurface(Lf, t, th, p, n) < 0.55 || p.x > plantMaxX || n.y < 0.25) continue;
        face.copy(n).addScaledVector(UP, 0.18).addScaledVector(new THREE.Vector3(rand(-0.62, 0.62), rand(-0.2, 0.05), rand(0.15, 0.75)), 1).normalize();
        q.setFromUnitVectors(UP, face);
        q.multiply(new THREE.Quaternion().setFromAxisAngle(UP, rng() * TAU));
        fP.push(p.x, p.y, p.z); fQ.push(q.x, q.y, q.z, q.w); fR.push(rand(opt.fernSize[0], opt.fernSize[1]), rng());
        k++;
      }
      for (k = 0, guard = 0; k < opt.flowers && guard < opt.flowers * 60; guard++) {
        var Lw = host[Math.floor(rng() * host.length)];
        var t0 = rng(), th0 = rng() * TAU;
        for (var c2 = 0; c2 < 9 && k < opt.flowers; c2++) {
          var tt = clamp01(t0 + rand(-0.008, 0.008)), tth = th0 + rand(-0.24, 0.24);
          if (limbSurface(Lw, tt, tth, p, n) < 0.45 || p.x > plantMaxX) continue;
          p.addScaledVector(n, rand(0.02, 0.16));
          wP.push(p.x, p.y, p.z); wR.push(rand(opt.flowerSize[0], opt.flowerSize[1]), rng());
          k++;
        }
      }
      if (fP.length) {
        var fg = fernGeometry();
        fg.setAttribute("iPos", new THREE.InstancedBufferAttribute(new Float32Array(fP), 3));
        fg.setAttribute("iQuat", new THREE.InstancedBufferAttribute(new Float32Array(fQ), 4));
        fg.setAttribute("iRnd", new THREE.InstancedBufferAttribute(new Float32Array(fR), 2));
        fg.instanceCount = fP.length / 3;
        var fern = new THREE.Mesh(fg, fernMaterial({ uniforms: uni }));
        fern.frustumCulled = false;
        fern.renderOrder = opt.order + 0.2;
        group.add(fern);
      }
      if (wP.length) {
        var wg = new THREE.InstancedBufferGeometry();
        wg.setAttribute("position", new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
        wg.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
        wg.setIndex([0, 1, 2, 0, 2, 3]);
        wg.setAttribute("iPos", new THREE.InstancedBufferAttribute(new Float32Array(wP), 3));
        wg.setAttribute("iRnd", new THREE.InstancedBufferAttribute(new Float32Array(wR), 2));
        wg.instanceCount = wP.length / 3;
        var fm = flowerMaterial({ uniforms: uni });
        fm.uniforms.uMap = { value: makeFlowerTexture() };
        var blooms = new THREE.Mesh(wg, fm);
        blooms.frustumCulled = false;
        blooms.renderOrder = opt.order + 0.3;
        group.add(blooms);
      }
      if (opt.wire) {
        var wpos = [];
        for (i = 0; i < limbs.length; i++) buildWire(limbs[i], wpos);
        if (wpos.length) {
          var wgeo = new THREE.BufferGeometry();
          wgeo.setAttribute("position", new THREE.Float32BufferAttribute(wpos, 3));
          var wmesh = new THREE.LineSegments(wgeo, wireMaterial());
          wmesh.frustumCulled = false;
          wmesh.renderOrder = 8;
          group.add(wmesh);
          wireMeshes.push(wmesh);
        }
      }
      for (i = 0; i < limbs.length; i++) limbs[i].grid = limbs[i].gnrm = limbs[i].gcaps = null;
      group.userData = { uni: uni };
      return group;
    }

    function radialTexture(size, stops) {
      var c = document.createElement("canvas");
      c.width = c.height = size;
      var g = c.getContext("2d");
      var grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      stops.forEach(function (s) { grad.addColorStop(s[0], s[1]); });
      g.fillStyle = grad;
      g.fillRect(0, 0, size, size);
      var t = new THREE.CanvasTexture(c);
      t.minFilter = THREE.LinearFilter;
      if ("sRGBEncoding" in THREE) t.encoding = THREE.sRGBEncoding;
      return t;
    }

    // 3D Butterfly
    function buildButterfly(host, limbs, uni) {
      function wingGeo(hind) {
        var NS = 24, NU = 8, pos = [], uv = [], idx = [], i, j;
        for (i = 0; i < NS; i++) {
          var sp = i / (NS - 1), span = hind ? 0.78 : 0.95;
          var lead = hind ? -0.06 - 0.26 * sp : 0.1 + 0.32 * sp - 0.14 * sp * sp;
          var chord = (0.55 + 0.47 * sp) * Math.pow(Math.max(0, 1 - Math.pow(sp, hind ? 2.2 : 2.6)), 0.55);
          chord = Math.max(0.014, chord * (0.26 + 0.74 * sstep(0, 0.32, sp)));
          for (j = 0; j < NU; j++) {
            var u = j / (NU - 1);
            pos.push(0.018 + sp * span, 0.028 * Math.sin(Math.PI * u) * (1 - 0.35 * sp), lead - chord * u);
            uv.push(sp, u);
          }
        }
        for (i = 0; i < NS - 1; i++) for (j = 0; j < NU - 1; j++) {
          var a = i * NU + j, b = a + NU;
          idx.push(a, b, a + 1, b, b + 1, a + 1);
        }
        var g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
        g.setIndex(idx);
        g.computeVertexNormals();
        return g;
      }
      var bend = { fore: { value: 0 }, hind: { value: 0 } };
      function wingMat(bVal) {
        return new THREE.ShaderMaterial({
          uniforms: { uKeyDir: uni.uKeyDir, uKeyCol: uni.uKeyCol, uAmbCol: uni.uAmbCol, uBend: bVal },
          side: THREE.DoubleSide,
          vertexShader: "uniform float uBend; varying vec2 vUv; varying vec3 vN; varying vec3 vW; void main(){ vUv = uv; vec3 p = position; float s = uv.x; p.y += uBend * s * s; vN = normalize(normalMatrix * normal); vec4 wp = modelMatrix * vec4(p, 1.0); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }",
          fragmentShader: [
            "precision highp float; uniform vec3 uKeyDir, uKeyCol, uAmbCol; varying vec2 vUv; varying vec3 vN; varying vec3 vW;",
            "void main(){",
            "  float s = vUv.x, u = vUv.y; vec3 N = normalize(vN); if(!gl_FrontFacing) N = -N;",
            "  vec3 V = normalize(cameraPosition - vW); float facing = abs(dot(N, V));",
            "  vec3 wing = mix(vec3(0.062, 0.19, 0.014), vec3(0.36, 0.58, 0.05), pow(facing, 0.65));",
            "  float border = max(smoothstep(0.62, 0.78, s), smoothstep(0.80, 0.95, u));",
            "  vec3 c = mix(wing, vec3(0.03, 0.026, 0.014), border);",
            "  float wrap = dot(N, uKeyDir) * 0.5 + 0.5;",
            "  vec3 lit = c * (uKeyCol * (0.34 + 1.05 * wrap) + uAmbCol * 1.4);",
            "  gl_FragColor = vec4(lit, 1.0);",
            "  #include <tonemapping_fragment>",
            "  #include <encodings_fragment>",
            "}"
          ].join("\n")
        });
      }
      var group = new THREE.Group();
      var fg = wingGeo(false), hg = wingGeo(true), fm = wingMat(bend.fore), hm = wingMat(bend.hind);
      var wR1 = new THREE.Mesh(fg, fm), wL1 = new THREE.Mesh(fg, fm), wR2 = new THREE.Mesh(hg, hm), wL2 = new THREE.Mesh(hg, hm);
      wL1.scale.x = -1; wL2.scale.x = -1;
      group.add(wR1, wL1, wR2, wL2);
      group.scale.setScalar(0.21);
      group.renderOrder = 5;
      host.add(group);

      var L = limbs[0], pp = new THREE.Vector3(), pn = new THREE.Vector3(), pP = new THREE.Vector3(), pN = new THREE.Vector3(), bestY = -2;
      for (var i = 0; i < 48; i++) {
        limbSurface(L, 0.29, (i / 48) * TAU, pP, pN);
        var sc = pN.y + pN.z * 0.42;
        if (sc > bestY) { bestY = sc; pp.copy(pP); pn.copy(pN); }
      }
      var perch = pp.clone().addScaledVector(pn, 0.16);
      var st = { pos: perch.clone().add(new THREE.Vector3(-0.9, 1.0, 0.45)), vel: new THREE.Vector3(0.4, 0, 0), tgt: perch.clone(), mode: "approach", timer: 7.0, settle: 0, flap: 0 };

      return function (dt, t) {
        var m = uMouseNear.value;
        var near = m.x < 999 ? clamp01(1 - st.pos.distanceTo(m) / 0.65) : 0;
        st.timer -= dt;
        if (st.mode === "approach" && (st.pos.distanceTo(perch) < 0.14 || st.timer <= 0)) { st.mode = "landed"; st.timer = rand(6, 9); }
        else if (st.mode === "landed" && (st.timer <= 0 || near > 0.25)) {
          st.mode = "cruise"; st.timer = rand(5, 8);
          st.tgt.set(perch.x + rand(-1.1, 1.6), perch.y + rand(0.45, 1.2), perch.z + rand(-0.1, 0.7));
        } else if (st.mode === "cruise" && st.timer <= 0) { st.mode = "approach"; st.timer = 10; st.tgt.copy(perch); }

        var landing = st.mode === "landed";
        st.settle += ((landing ? 1 : 0) - st.settle) * Math.min(1, dt * 3.8);
        var beat = 8.4 * (1 - st.settle) + 0.35 * st.settle;
        st.flap += dt * beat * TAU;
        var phi = ((20 + 46 * Math.sin(st.flap)) * (1 - st.settle) + (18 + 6 * Math.sin(st.flap)) * st.settle) * (Math.PI / 180);
        wR1.rotation.z = phi; wL1.rotation.z = -phi; wR2.rotation.z = phi * 0.94; wL2.rotation.z = -phi * 0.94;
        bend.fore.value = -Math.cos(st.flap) * beat * 0.01;
        bend.hind.value = -Math.cos(st.flap) * beat * 0.012;

        var goal = st.mode === "approach" ? perch : st.tgt;
        var dir = goal.clone().sub(st.pos);
        var d = dir.length();
        if (d > 0.01) dir.normalize().multiplyScalar(Math.min(1.4, 0.22 + d));
        dir.x += Math.sin(t * 2.8) * 0.18 * (1 - st.settle);
        dir.y += Math.cos(t * 2.1) * 0.24 * (1 - st.settle);
        st.vel.lerp(dir, 1 - Math.pow(0.04, dt));
        st.pos.addScaledVector(st.vel, dt * (1 - st.settle));
        if (st.settle > 0.01) st.pos.lerp(perch, Math.min(1, dt * 5 * st.settle));
        group.position.copy(st.pos);
        group.rotation.set(-0.22 * st.settle, Math.sin(t * 0.6) * 0.25, 0);
      };
    }

    var renderer, scene, camera, nearGroup, farGroup, motes, shadowMesh, glowMesh, bf = null, clock = null;
    var W = 1, H = 1, DIST = 1400, poleTex = null;
    var scanning = false, scanT = 0, scanMax = 3000, SCAN_DUR = 3.1;
    var SPRAY_N = 480, SPRAY_LIFE = 1.6, spray = null, sprayPos, sprayVel, sprayBirth, sprayRnd, sprayHead = 0, sprayDirty = false;
    var sprayPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -240);
    var sprayAt = new THREE.Vector3(), sprayLast = new THREE.Vector3(9999, 0, 0), sprayStep = new THREE.Vector3();
    var raycaster = new THREE.Raycaster();
    var crownPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    var hitWorld = new THREE.Vector3(), tmpLocal = new THREE.Vector3(), mouseLive = false;

    function spawnSpray(p, boost) {
      var k = boost || 1;
      var i = sprayHead;
      sprayHead = (sprayHead + 1) % SPRAY_N;
      var o = i * 3;
      sprayPos[o] = p.x + rand(-15, 15) * k;
      sprayPos[o + 1] = p.y + rand(-15, 15) * k;
      sprayPos[o + 2] = p.z + rand(-45, 45);
      sprayVel[o] = rand(-38, 38) * k;
      sprayVel[o + 1] = (rand(4, 64) + 22 * (k - 1)) * k;
      sprayVel[o + 2] = rand(-26, 26) * k;
      sprayBirth[i] = uTime.value;
      sprayRnd[i * 2] = rand(0.55, 1.15);
      sprayRnd[i * 2 + 1] = rng();
      sprayDirty = true;
    }

    function flushSpray() {
      if (!spray || !sprayDirty) return;
      var at = spray.geometry.attributes;
      at.position.needsUpdate = at.aVel.needsUpdate = at.aBirth.needsUpdate = at.aRnd.needsUpdate = true;
      sprayDirty = false;
    }

    burstFn = function (clientX, clientY) {
      if (!spray || !camera || REDUCED) return;
      var r = hero.getBoundingClientRect();
      var bNdc = { x: ((clientX - r.left) / Math.max(1, r.width)) * 2 - 1, y: -((clientY - r.top) / Math.max(1, r.height)) * 2 + 1 };
      var bV = new THREE.Vector3();
      raycaster.setFromCamera(bNdc, camera);
      if (!raycaster.ray.intersectPlane(sprayPlane, bV)) return;
      for (var i = 0; i < 48; i++) spawnSpray(bV, 2.4);
      flushSpray();
    };

    function layout() {
      if (!renderer) return;
      W = Math.max(1, hero.clientWidth);
      H = Math.max(1, hero.clientHeight);
      renderer.setSize(W, H, false);
      camera.fov = (2 * Math.atan(H / 2 / DIST) * 180) / Math.PI;
      camera.aspect = W / H;
      camera.updateProjectionMatrix();

      var narrow = NARROW.matches;
      var s = stageEl.getBoundingClientRect();
      var h = hero.getBoundingClientRect();
      var u = narrow ? W / 760 : s.width / 1600;
      var ox = narrow ? 0 : s.left - h.left;
      var oy = narrow ? H * 0.14 : s.top - h.top;
      function wx(px) { return ox + px * u - W / 2; }
      function wy(py) { return H / 2 - (oy + py * u); }

      var A = narrow ? ARCH_N : ARCH, F = narrow ? FAR_N : FAR;
      var cover = narrow ? 1 : Math.max(1, W / Math.max(1, s.width));

      function place(group, box, pinFx, pinFy, z) {
        var boxH = box.w / box.aspect;
        var scale = (box.w * u * cover) / BOXW;
        var k = (DIST - z) / DIST;
        var lx = (pinFx - 0.5) * BOXW, ly = (0.5 - pinFy) * (BOXW / box.aspect);
        var px = wx(box.left + pinFx * box.w), py = wy(box.top + pinFy * boxH);
        group.scale.setScalar(scale * k);
        group.position.set((px - lx * scale) * k, (py - ly * scale) * k, z);
      }

      place(nearGroup, A, 0.732, 0.06, 0);
      place(farGroup, F, 0.41, 0.32, F.z);

      var aw = A.w * u * cover, ah = aw / A.aspect;
      var cx = wx(A.left + 0.5 * A.w), cy = wy(A.top + 0.5 * (A.w / A.aspect));
      shadowMesh.scale.set(aw * 1.02, ah * 0.72, 1);
      shadowMesh.position.set(cx, cy - ah * 0.4, -70);
      glowMesh.scale.set(aw * 1.15, ah * 1.5, 1);
      glowMesh.position.set(cx - aw * 0.06, cy - ah * 0.18, -320);

      nearGroup.updateMatrixWorld(true);
      uScanO.value.set(-5.2, -0.9, 1.8);
      nearGroup.localToWorld(uScanO.value);
      scanMax = Math.hypot(W, H) * 1.3 + 900;

      var half = renderer.getDrawingBufferSize(new THREE.Vector2()).y * 0.5;
      motes.material.uniforms.uSize.value = Math.max(5, 9 * u);
      motes.material.uniforms.uScale.value = half;
      if (spray) {
        spray.material.uniforms.uScale.value = half;
        spray.material.uniforms.uSize.value = Math.max(7, 13 * u);
      }
    }

    function build() {
      var narrow = NARROW.matches;
      var small = narrow || window.innerWidth * window.innerHeight < 620000;
      var BLADES_NEAR = small ? 55000 : 145000;
      var BLADES_FAR = small ? 18000 : 45000;

      renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: !small });
      renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.85));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.32;
      if ("sRGBEncoding" in THREE) renderer.outputEncoding = THREE.sRGBEncoding;

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(40, 1, 10, 8000);
      camera.position.set(0, 0, DIST);

      var nearLimbs = buildNearRoot();
      var mainCount = nearLimbs.length;
      var hp = new THREE.Vector3(), hn = new THREE.Vector3(), extra = [];
      for (var i = 0; i < 12; i++) {
        var r = rng();
        var src = nearLimbs[r < 0.62 ? 0 : r < 0.82 ? 1 : 2];
        var t = rand(0.04, 0.96), th = rng() * TAU;
        limbSurface(src, t, th, hp, hn);
        if (hn.y < -0.35) continue;
        limbFrame(src, t);
        var dir = hn.clone().multiplyScalar(rand(0.5, 1.2)).addScaledVector(_ft, rand(-0.6, 1.5)).addScaledVector(UP, rand(-0.5, 0.55)).normalize();
        hp.addScaledVector(hn, -src.rw(t) * 0.55);
        growOffshoot(extra, hp.clone(), dir, rand(0.28, 0.72), src.rw(t) * rand(0.22, 0.4), 0);
      }
      nearLimbs = nearLimbs.concat(extra);

      nearGroup = assembleRoot(nearLimbs, {
        aspect: ARCH.aspect, haze: 0.15, fog: 0.0, alpha: 1.0, order: 2,
        blades: BLADES_NEAR, ferns: small ? 22 : 44, flowers: small ? 110 : 240,
        fernSize: [0.22, 0.5], flowerSize: [0.055, 0.118], mainLimbs: mainCount, wire: true,
        mouse: uMouseNear, mouseR: 1.2
      });
      scene.add(nearGroup);
      if (!small) bf = buildButterfly(nearGroup, nearLimbs, nearGroup.userData.uni);

      farGroup = assembleRoot(buildFarRoot(), {
        aspect: FAR.aspect, haze: 0.16, fog: 0.26, alpha: 1.0, order: 0,
        hazeCol: [0.15, 0.164, 0.12], hazeLift: 0.92,
        blades: BLADES_FAR, ferns: small ? 8 : 15, flowers: small ? 36 : 80,
        fernSize: [0.26, 0.56], flowerSize: [0.034, 0.062],
        mask: [0.4, 3.4, 0.0, 0.42], wire: true,
        mouse: uMouseFar, mouseR: 1.4
      });
      scene.add(farGroup);

      var geo = new THREE.PlaneGeometry(1, 1, 1, 1);
      shadowMesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
        map: radialTexture(256, [[0, "rgba(12,16,10,0.62)"], [0.45, "rgba(12,16,10,0.26)"], [1, "rgba(12,16,10,0)"]]),
        transparent: true, depthWrite: false, depthTest: false
      }));
      shadowMesh.renderOrder = 1;
      shadowMesh.position.z = -70;
      scene.add(shadowMesh);

      glowMesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
        map: radialTexture(256, [[0, "rgba(226,236,212,0.32)"], [0.42, "rgba(214,226,200,0.11)"], [1, "rgba(214,226,200,0)"]]),
        transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending
      }));
      glowMesh.renderOrder = -1;
      glowMesh.position.z = -320;
      scene.add(glowMesh);

      var COUNT = small ? 1300 : 3600;
      var pos = new Float32Array(COUNT * 3), seed = new Float32Array(COUNT * 4);
      for (var m = 0; m < COUNT; m++) {
        pos[m * 3] = (Math.random() - 0.5) * 3400;
        pos[m * 3 + 1] = (Math.random() - 0.5) * 1500;
        pos[m * 3 + 2] = -380 + Math.random() * 1000;
        seed[m * 4] = Math.random() * 6.283;
        seed[m * 4 + 1] = 0.25 + Math.random() * 0.9;
        seed[m * 4 + 2] = 0.4 + Math.random() * 1.4;
        seed[m * 4 + 3] = 0.7 + 1.05 * Math.pow(Math.random(), 2.2);
      }
      var pg = new THREE.BufferGeometry();
      pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      pg.setAttribute("seed", new THREE.BufferAttribute(seed, 4));
      poleTex = radialTexture(64, [[0, "rgba(255,253,238,1)"], [0.35, "rgba(238,244,218,0.52)"], [1, "rgba(236,244,224,0)"]]);
      motes = new THREE.Points(pg, new THREE.ShaderMaterial({
        uniforms: { uTime: uTime, uMap: { value: poleTex }, uSize: { value: 9 }, uScale: { value: 440 } },
        transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
        vertexShader: [
          "attribute vec4 seed; uniform float uTime, uSize, uScale; varying float vFade;",
          "void main(){ float ph = seed.x, sp = seed.y, am = seed.z; vec3 p = position; p.x += sin(uTime * sp * 0.35 + ph) * 34.0 * am; float climb = mod(uTime * 11.0 * sp + ph * 60.0, 1500.0) - 750.0; p.y += climb; p.z += cos(uTime * sp * 0.28 + ph) * 24.0 * am; vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_PointSize = uSize * seed.w * (uScale / max(-mv.z, 1.0)); float edge = 1.0 - abs(climb) / 750.0; float twinkle = 0.55 + 0.45 * sin(uTime * (0.7 + sp * 1.6) + ph * 3.1); vFade = clamp(edge * 3.0, 0.0, 1.0) * twinkle; gl_Position = projectionMatrix * mv; }"
        ].join("\n"),
        fragmentShader: "precision highp float; uniform sampler2D uMap; varying float vFade; void main(){ vec4 t = texture2D(uMap, gl_PointCoord); gl_FragColor = vec4(t.rgb, t.a * vFade * 0.55); }"
      }));
      motes.frustumCulled = false;
      motes.renderOrder = 6;
      scene.add(motes);

      if (!REDUCED) {
        sprayPos = new Float32Array(SPRAY_N * 3);
        sprayVel = new Float32Array(SPRAY_N * 3);
        sprayBirth = new Float32Array(SPRAY_N);
        sprayRnd = new Float32Array(SPRAY_N * 2);
        for (var si = 0; si < SPRAY_N; si++) sprayBirth[si] = -999;
        var sg = new THREE.BufferGeometry();
        sg.setAttribute("position", new THREE.BufferAttribute(sprayPos, 3));
        sg.setAttribute("aVel", new THREE.BufferAttribute(sprayVel, 3));
        sg.setAttribute("aBirth", new THREE.BufferAttribute(sprayBirth, 1));
        sg.setAttribute("aRnd", new THREE.BufferAttribute(sprayRnd, 2));
        spray = new THREE.Points(sg, new THREE.ShaderMaterial({
          uniforms: { uTime: uTime, uMap: { value: poleTex }, uSize: { value: 13 }, uScale: { value: 440 }, uLife: { value: SPRAY_LIFE } },
          transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
          vertexShader: [
            "attribute vec3 aVel; attribute float aBirth; attribute vec2 aRnd; uniform float uTime, uSize, uScale, uLife; varying float vA;",
            "void main(){ float age = uTime - aBirth; if (age < 0.0 || age > uLife) { vA = 0.0; gl_PointSize = 0.0; gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } float u = age / uLife; vec3 p = position + aVel * age * (1.0 - 0.34 * u) + vec3(sin(aRnd.y * 6.28 + age * 2.6) * 22.0 * u, 46.0 * age, 0.0); vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_PointSize = uSize * aRnd.x * (uScale / max(-mv.z, 1.0)) * (0.45 + 0.55 * (1.0 - u)); vA = smoothstep(0.0, 0.09, u) * (1.0 - smoothstep(0.40, 1.0, u)); gl_Position = projectionMatrix * mv; }"
          ].join("\n"),
          fragmentShader: "precision highp float; uniform sampler2D uMap; varying float vA; void main(){ vec4 t = texture2D(uMap, gl_PointCoord); gl_FragColor = vec4(t.rgb, t.a * vA * 0.88); }"
        }));
        spray.frustumCulled = false;
        spray.renderOrder = 7;
        scene.add(spray);
      }

      layout();
      window.addEventListener("resize", layout, { passive: true });
      clock = new THREE.Clock();
      if (!REDUCED && !document.hidden) {
        uScanOn.value = 1;
        uScanR.value = 0;
        scanning = true;
      }
      canvas.classList.add("is-ready");
      renderFrame();
      requestAnimationFrame(loop);
    }

    function renderFrame() {
      var dt = Math.min(clock.getDelta(), 0.05);
      if (!REDUCED) uTime.value += dt;

      if (!REDUCED) {
        smooth.x += (pointer.x - smooth.x) * 0.055;
        smooth.y += (pointer.y - smooth.y) * 0.055;
        var nx = Math.round(smooth.x * 1000) / 1000, ny = Math.round(smooth.y * 1000) / 1000;
        if (nx !== lastPX || ny !== lastPY) {
          lastPX = nx; lastPY = ny;
          hero.style.setProperty("--px", nx);
          hero.style.setProperty("--py", ny);
        }
        camera.position.x = -smooth.x * 24;
        camera.position.y = smooth.y * 15;
        camera.lookAt(camera.position.x * 0.42, camera.position.y * 0.42, 0);
        nearGroup.rotation.y = smooth.x * 0.05;
        nearGroup.rotation.x = smooth.y * 0.024;
        nearGroup.rotation.z = Math.sin(uTime.value * 0.22) * 0.0022;
        farGroup.rotation.y = smooth.x * 0.028;
      }

      if (scanning) {
        scanT += dt / SCAN_DUR;
        var e = Math.min(1, scanT);
        uScanR.value = (1 - Math.pow(1 - e, 1.35)) * scanMax;
        uWire.value = Math.min(1, e / 0.06) * (1 - sstep(0.72, 1.0, e));
        if (e >= 1) {
          scanning = false;
          uScanOn.value = 0;
          uWire.value = 0;
          for (var wi = 0; wi < wireMeshes.length; wi++) {
            var wm = wireMeshes[wi];
            if (wm.parent) wm.parent.remove(wm);
            wm.geometry.dispose();
            wm.material.dispose();
          }
          wireMeshes.length = 0;
        }
      }

      if (bf && !REDUCED) bf(dt, uTime.value);

      if (ndc.x > 2 || REDUCED) mouseLive = false;
      else {
        raycaster.setFromCamera(ndc, camera);
        mouseLive = !!raycaster.ray.intersectPlane(crownPlane, hitWorld);
      }
      [[nearGroup, uMouseNear], [farGroup, uMouseFar]].forEach(function (pair) {
        var g = pair[0], u2 = pair[1];
        if (!g) return;
        if (!mouseLive) { u2.value.set(9999, 9999, 9999); return; }
        tmpLocal.copy(hitWorld);
        g.worldToLocal(tmpLocal);
        if (u2.value.x > 999) u2.value.copy(tmpLocal);
        else u2.value.lerp(tmpLocal, 1 - Math.pow(0.0002, dt));
      });

      if (spray) {
        if (!mouseLive || !raycaster.ray.intersectPlane(sprayPlane, sprayAt)) sprayLast.x = 9999;
        else if (sprayLast.x > 9000) sprayLast.copy(sprayAt);
        else {
          var dist = sprayAt.distanceTo(sprayLast);
          var n = Math.min(12, Math.floor(dist / 8));
          for (var k = 1; k <= n; k++) {
            sprayStep.lerpVectors(sprayLast, sprayAt, k / n);
            spawnSpray(sprayStep);
          }
          if (n > 0) sprayLast.copy(sprayAt);
          flushSpray();
        }
      }

      renderer.render(scene, camera);
    }

    function loop() {
      requestAnimationFrame(loop);
      if (!heroVis.visible || document.hidden) {
        if (clock) clock.getDelta();
        return;
      }
      if (!REDUCED || scanning) renderFrame();
    }

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        try {
          build();
        } catch (err) {
          console.error(err);
        }
      });
    });
  })();

  /* =====================================================================
   * PART 3: VELOX RAY-MARCHED 3D PEARLESCENT BREATHING ORB (#aw-breath-gl)
   * ===================================================================== */
  (function initLiquidFormBreathingOrb() {
    var canvas = document.getElementById("aw-breath-gl");
    if (!canvas) return;

    var gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: false });
    if (!gl) return;

    var vsSrc = "attribute vec2 a_pos; void main(){ gl_Position = vec4(a_pos, 0.0, 1.0); }";
    var fsSrc = [
      "precision highp float;",
      "uniform vec2 u_res;",
      "uniform float u_time;",
      "uniform vec2 u_mouse;",
      "uniform float u_radius;",
      "uniform float u_morph;",
      "#define MAX_STEPS 54",
      "#define MAX_DIST 14.0",
      "#define SURF_DIST 0.003",
      "vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}",
      "vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}",
      "vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}",
      "vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}",
      "float snoise(vec3 v){",
      "  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);",
      "  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);",
      "  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);",
      "  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy; i=mod289(i);",
      "  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));",
      "  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;",
      "  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);",
      "  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);",
      "  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw); vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0;",
      "  vec4 sh=-step(h,vec4(0.0)); vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;",
      "  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);",
      "  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));",
      "  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;",
      "  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;",
      "  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));",
      "}",
      "float map(vec3 p, float t){",
      "  float m = snoise(p * 0.85 + t * 0.14) * 0.21 + snoise(p * 1.6 - t * 0.08 + 7.0) * 0.08;",
      "  return length(p) - u_radius + m * u_morph;",
      "}",
      "vec3 calcNormal(vec3 p, float t){",
      "  vec2 e = vec2(0.003, 0.0);",
      "  return normalize(vec3(map(p+e.xyy,t)-map(p-e.xyy,t), map(p+e.yxy,t)-map(p-e.yxy,t), map(p+e.yyx,t)-map(p-e.yyx,t)));",
      "}",
      "void main(){",
      "  vec2 uv = (gl_FragCoord.xy - u_res * 0.5) / min(u_res.x, u_res.y);",
      "  float t = u_time * 0.9;",
      "  vec3 ro = vec3(0.0, 0.0, 5.2);",
      "  vec3 look = vec3(u_mouse.x * 0.2, u_mouse.y * 0.2, 0.0);",
      "  vec3 fwd = normalize(look - ro);",
      "  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), fwd));",
      "  vec3 up = cross(fwd, right);",
      "  vec3 rd = normalize(fwd + uv.x * right + uv.y * up);",
      "  float d = 0.0; bool hit = false;",
      "  for(int i=0; i<MAX_STEPS; i++){",
      "    vec3 p = ro + rd * d;",
      "    float ds = map(p, t);",
      "    if(abs(ds) < SURF_DIST){ hit = true; break; }",
      "    d += ds;",
      "    if(d > MAX_DIST) break;",
      "  }",
      "  if(!hit){",
      "    float halo = exp(-length(uv) * 3.8) * 0.35;",
      "    gl_FragColor = vec4(vec3(0.58, 0.72, 0.54) * halo, halo);",
      "    return;",
      "  }",
      "  vec3 p = ro + rd * d;",
      "  vec3 n = calcNormal(p, t);",
      "  vec3 ref = reflect(rd, n);",
      "  float fres = pow(1.0 - max(dot(n, -rd), 0.0), 3.2);",
      "  vec3 keyDir = normalize(vec3(0.5 + u_mouse.x * 0.6, 1.0 + u_mouse.y * 0.4, 1.1));",
      "  float diff = max(dot(n, keyDir), 0.0);",
      "  float spec = pow(max(dot(ref, keyDir), 0.0), 36.0);",
      "  vec3 base = mix(vec3(0.24, 0.35, 0.23), vec3(0.68, 0.79, 0.62), diff * 0.8 + 0.2);",
      "  vec3 rimCol = vec3(0.96, 0.86, 0.68) * fres * 1.15;",
      "  vec3 col = base + rimCol + vec3(1.0, 0.97, 0.90) * spec * 1.1;",
      "  col = col / (col + 0.55);",
      "  col = pow(col, vec3(1.0 / 2.2));",
      "  gl_FragColor = vec4(col, 1.0);",
      "}"
    ].join("\n");

    function comp(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    }
    var vs = comp(gl.VERTEX_SHADER, vsSrc), fs = comp(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return;
    var prg = gl.createProgram();
    gl.attachShader(prg, vs);
    gl.attachShader(prg, fs);
    gl.linkProgram(prg);
    if (!gl.getProgramParameter(prg, gl.LINK_STATUS)) return;
    gl.useProgram(prg);

    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var aPos = gl.getAttribLocation(prg, "a_pos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    var uRes = gl.getUniformLocation(prg, "u_res"),
      uTime = gl.getUniformLocation(prg, "u_time"),
      uMouse = gl.getUniformLocation(prg, "u_mouse"),
      uRad = gl.getUniformLocation(prg, "u_radius"),
      uMorph = gl.getUniformLocation(prg, "u_morph");

    var mx = 0, my = 0, tmx = 0, tmy = 0, curRad = 1.55, vis = false, start = performance.now();

    function resize() {
      var r = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(2, Math.round(r.width * dpr));
      canvas.height = Math.max(2, Math.round(r.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });

    var card = canvas.closest("[data-breath-widget]") || canvas;
    card.addEventListener(
      "pointermove",
      function (e) {
        var r = card.getBoundingClientRect();
        tmx = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
        tmy = -(((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1);
      },
      { passive: true }
    );

    function draw(now) {
      var st = window.__anezBreathState;
      var targetRad = st.active ? 1.2 + st.scale * 0.78 : 1.56 + Math.sin((now - start) * 0.0014) * 0.08;
      curRad += (targetRad - curRad) * 0.1;
      mx += (tmx - mx) * 0.06;
      my += (tmy - my) * 0.06;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, (now - start) * 0.001);
      gl.uniform2f(uMouse, mx, my);
      gl.uniform1f(uRad, curRad);
      gl.uniform1f(uMorph, st.active ? 0.65 + (st.scale - 0.76) * 1.2 : 0.85);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (vis && !document.hidden && (!REDUCED || st.active)) requestAnimationFrame(draw);
    }

    draw(start);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        function (entries) {
          entries.forEach(function (en) {
            vis = en.isIntersecting;
            if (vis) requestAnimationFrame(draw);
          });
        },
        { threshold: 0.05 }
      ).observe(canvas);
    }
  })();
})();
