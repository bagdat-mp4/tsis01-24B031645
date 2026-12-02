/*
 * background.js — animated "shader gradient" background written in plain WebGL (design decision D-02).
 * - Renders at reduced resolution for performance (NFR-06).
 * - Pauses when the tab is hidden; draws one static frame when prefers-reduced-motion is on (NFR-02).
 * - If WebGL is not available, nothing happens and the CSS gradient on .bg stays visible (NFR-08).
 */
(function () {
  "use strict";

  var canvas = document.getElementById("bg-canvas");
  if (!canvas) return;
  var gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl) return;

  var VERT = "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }";

  // Domain-warped value noise mixed into a dark palette with lime / violet / pink accents.
  var FRAG = [
    "precision mediump float;",
    "uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse;",
    "float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }",
    "float noise(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); vec2 u = f*f*(3.0-2.0*f);",
    "  return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), u.x), mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), u.x), u.y); }",
    "float fbm(vec2 p){ float v = 0.0; float a = 0.5; for(int i = 0; i < 5; i++){ v += a*noise(p); p *= 2.02; a *= 0.5; } return v; }",
    "void main(){",
    "  vec2 uv = gl_FragCoord.xy / uRes.xy;",
    "  vec2 p = uv * vec2(uRes.x/uRes.y, 1.0) * 1.6;",
    "  float t = uTime * 0.045;",
    "  vec2 q = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t));",
    "  vec2 r = vec2(fbm(p + 3.0*q + vec2(1.7, 9.2) + 0.6*t), fbm(p + 3.0*q + vec2(8.3, 2.8) - 0.4*t));",
    "  float f = fbm(p + 2.5*r + (uMouse - 0.5) * 0.6);",
    "  vec3 bg = vec3(0.027, 0.027, 0.051);",
    "  vec3 violet = vec3(0.545, 0.424, 1.0);",
    "  vec3 lime = vec3(0.776, 1.0, 0.239);",
    "  vec3 pink = vec3(1.0, 0.373, 0.635);",
    "  vec3 col = mix(bg, violet * 0.55, smoothstep(0.35, 0.95, f));",
    "  col = mix(col, pink * 0.35, smoothstep(0.55, 1.0, r.x) * 0.6);",
    "  col = mix(col, lime * 0.45, smoothstep(0.62, 1.0, q.y) * 0.5);",
    "  col *= 0.55 + 0.45 * smoothstep(1.2, 0.2, length(uv - vec2(0.5, 0.75)));",  // vignette keeps text readable
    "  gl_FragColor = vec4(col, 1.0);",
    "}"
  ].join("\n");

  function compile(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
    return s;
  }

  var vs = compile(gl.VERTEX_SHADER, VERT);
  var fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;
  var prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); // one big triangle
  var loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  var uRes = gl.getUniformLocation(prog, "uRes");
  var uTime = gl.getUniformLocation(prog, "uTime");
  var uMouse = gl.getUniformLocation(prog, "uMouse");

  var SCALE = 0.35; // render at 35 % resolution; the blur of the gradient hides it
  var FRAME_MS = 1000 / 30; // R-08: the gradient moves slowly, 30 fps is enough and halves GPU work
  var mouse = [0.5, 0.5], target = [0.5, 0.5];
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var running = false, start = performance.now(), raf = 0, lastFrame = 0, lost = false;

  function resize() {
    var w = Math.max(1, Math.floor(window.innerWidth * SCALE));
    var h = Math.max(1, Math.floor(window.innerHeight * SCALE));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  }

  function draw(now) {
    mouse[0] += (target[0] - mouse[0]) * 0.03;
    mouse[1] += (target[1] - mouse[1]) * 0.03;
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, reduce.matches ? 20.0 : (now - start) / 1000);
    gl.uniform2f(uMouse, mouse[0], mouse[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function loop(now) {
    if (now - lastFrame >= FRAME_MS) { lastFrame = now; draw(now); }
    raf = running ? requestAnimationFrame(loop) : 0;
  }

  function update() {
    if (lost) return;
    var shouldRun = !document.hidden && !reduce.matches;
    if (shouldRun && !running) { running = true; raf = requestAnimationFrame(loop); }
    if (!shouldRun) { running = false; cancelAnimationFrame(raf); draw(performance.now()); }
  }

  window.addEventListener("resize", function () { resize(); if (!running) draw(performance.now()); });
  window.addEventListener("pointermove", function (e) {
    target[0] = e.clientX / window.innerWidth;
    target[1] = 1 - e.clientY / window.innerHeight;
  }, { passive: true });
  document.addEventListener("visibilitychange", update);
  // R-21: if the GPU drops the context, stop drawing and show the CSS gradient again
  canvas.addEventListener("webglcontextlost", function (e) {
    e.preventDefault();
    lost = true;
    running = false;
    cancelAnimationFrame(raf);
    canvas.parentElement.classList.remove("webgl-ready");
  });
  if (reduce.addEventListener) reduce.addEventListener("change", update);

  resize();
  draw(performance.now());
  canvas.parentElement.classList.add("webgl-ready");
  update();
})();
