// A single instanced field. Scroll only changes the common envelope.
// The wave never reads a transform back from the moving character.
const vertex = `#version 300 es
layout(location=0) in vec4 particle;
layout(location=1) in vec4 ink;
uniform vec4 view;
uniform vec4 pose;
uniform vec2 mouse;
out vec4 tint;
out float diameter;
void main(){
 float x=particle.x, v=particle.y, t=pose.x;
 float age=pose.z;
 float farSide=smoothstep(.02,.608,abs(x));
 float hill=.44*sin(x*4.9+v*3.1+t*.28+mouse.x*.5+1.9)
   +.25*sin(8.9*x-v*3.8+t*.48)+.22*cos(v*5.2+x*2.5+t*.34);
 float swell=(hill+.89*(v-.49))*farSide+.095*sin(x*9.-v*2.+t*.46)+.085*(v-.5);
 float X=x+.009*sin(3.*v+t*.36)+.022*mouse.x*v;
 float amp=view.w*(1.-pose.w*.83);
 float Y=pose.y+amp*(swell+mouse.y*.12*v+.06*sin(t*.31))+particle.z;
 if(age<1.9){
   float d=(abs(x)-age*1.04)*8.;
   Y-=.22*amp*exp(-d*d*.4)*sin(age*2.1);
 }
 gl_Position=vec4(X,1.-2.*Y/view.y,0.,1.);
 diameter=2.*particle.w*view.z;
 gl_PointSize=ceil(diameter+1.);
 tint=ink;
}`;
const fragment = `#version 300 es
precision highp float;
in vec4 tint;
in float diameter;
out vec4 color;
void main(){
 float r=length(gl_PointCoord-.5)*ceil(diameter+1.);
 float a=tint.a*(1.-smoothstep(-.55,.55,r-.5*diameter));
 color=vec4(tint.rgb*a,a);
}`;
function waves(canvas) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(program, sh);
    gl.deleteShader(sh);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  for (const i of [0, 1]) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16);
  }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const u = (s) => gl.getUniformLocation(program, s);
  const view = u("view"),
    pose = u("pose"),
    mouse = u("mouse");
  let count;
  return {
    upload(data, w, h, scale, amp) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      gl.uniform4f(view, w, h, scale, amp);
      count = data.length / 8;
    },
    draw(t, y, age, close, x, my) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform4f(pose, t, y, age, close);
      gl.uniform2f(mouse, x, my);
      gl.drawArrays(gl.POINTS, 0, count);
    },
  };
}
const { sin, min, max, abs } = Math;
const clip = (x) => max(0, min(1, x));
const ease = (x) => clip(x) ** 2 * (3 - 2 * clip(x));
export function field() {
  const layer = document.querySelector("#points"),
    hero = document.querySelector(".hero"),
    seat = hero.querySelector(".seat"),
    controls = hero.querySelector(".playback");
  const gpu = location.search.includes("no3d") ? null : waves(layer);
  const ctx = gpu ? null : layer.getContext("2d");
  let w,
    h,
    amp,
    home,
    frame = 0,
    last = 0,
    time = 0,
    impulse = -20,
    mx = 0,
    my = 0,
    tx = 0,
    ty = 0;
  let still = false,
    visible = true,
    start = 0,
    anchor,
    points = [];
  const palette = [
    [68, 136, 250],
    [115, 116, 252],
    [174, 124, 251],
    [232, 123, 208],
    [255, 144, 157],
  ];
  const update = () => {
    if (!frame && visible && !document.hidden && start < 0.7) frame = requestAnimationFrame(draw);
  };
  function resize() {
    const box = seat.getBoundingClientRect();
    home = box.top - hero.getBoundingClientRect().top + box.height * 0.545;
    if (w === layer.clientWidth && h === layer.clientHeight) return update();
    w = layer.clientWidth;
    h = layer.clientHeight;
    const scale = min(devicePixelRatio || 1, 2, Math.sqrt(4.5e6 / (w * h)));
    layer.width = w * scale;
    layer.height = h * scale;
    amp = min(215, max(105, w * 0.14), h * 0.255);
    let seed = 36578;
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const cols = Math.floor(min(300, max(114, w / 5.9))),
      rows = w < 700 ? 44 : 62;
    const data = [];
    points = [];
    for (let j = 0; j < rows; j++) {
      const v = (j + 0.5) / rows;
      for (let i = 0; i < cols; i++) {
        const x = (((i + 0.5 * (j % 2)) / cols) * 2 - 1) * (1.025 + 0.58 * v);
        const speck = rand() < 0.125,
          r = rand();
        const off = (speck ? 42 : 1.55) * (rand() + rand() - 1);
        if (abs(x) > 1.05) continue;
        const t = min(3.999, 4 * clip(0.5 + 0.41 * x + 0.135 * sin(v * 6 + x * 5))),
          k = Math.floor(t);
        const rgb = palette[k].map((c, n) => Math.round(c + (palette[k + 1][n] - c) * (t - k)));
        const alpha =
          (0.48 + 0.49 * r) *
          (0.27 + 0.67 * sin(v * 2.7 + 0.05)) *
          (speck ? 0.52 : 1) *
          (0.13 + 0.82 * ease((abs(x) - 0.075) * 2.1)) *
          (w < 700 ? 0.8 : 1);
        const radius =
          (0.48 + 0.7 * v) *
          (0.58 + 0.62 * r) *
          (speck ? 1.44 : 1) *
          min(1.25, max(0.8, w / 1400)) *
          (w < 700 ? 0.88 : 1);
        if (gpu) data.push(x, v, off, radius, ...rgb.map((a) => a / 255), alpha);
        else if (i % 2 === 0)
          points.push({ x, v, off, radius, color: "rgba(" + rgb.join(",") + "," + alpha + ")" });
      }
    }
    gpu?.upload(data, w, h, scale, amp);
    ctx?.setTransform(scale, 0, 0, scale, 0, 0);
    update();
  }
  function draw(now) {
    frame = 0;
    if (!visible || document.hidden || start >= 0.7) {
      last = 0;
      return;
    }
    const dt = last ? min((now - last) / 1000, 0.06) : 0.016;
    last = now;
    if (!still) time += dt;
    mx += (tx - mx) * 0.08;
    my += (ty - my) * 0.08;
    const center = anchor ?? home,
      close = ease(start / 0.69);
    if (gpu) gpu.draw(time, center, time - impulse, close, mx, my);
    else if (ctx) {
      ctx.clearRect(0, 0, w, h);
      for (const { x, v, off, radius, color } of points) {
        const y =
          center +
          amp *
            (1 - close * 0.83) *
            (0.52 * sin(x * 5 + v * 3 + time * 0.34) + v - 0.5) *
            ease(abs(x) * 1.6) +
          off;
        ctx.fillStyle = color;
        ctx.fillRect((x + 1) * w * 0.5, y, radius * 2, radius * 2);
      }
    }
    if (!still) update();
  }
  const pulse = () => {
    impulse = time;
    update();
  };
  pulse.move = (value, y) => {
    if (start === value && anchor === y) return;
    const wasHidden = start >= 0.7;
    start = value;
    anchor = y;
    if (wasHidden && value >= 0.7) return;
    const fade = ease((value - 0.04) / 0.64);
    hero.style.setProperty("--blend", fade);
    hero.style.setProperty("--controls", 1 - ease(value / 0.19));
    if (controls.inert !== value > 0.17) controls.inert = value > 0.17;
    layer.style.opacity = String(1 - fade);
    if (wasHidden) last = 0;
    update();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(seat);
  observer.observe(layer);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(layer);
  document.addEventListener("visibilitychange", update);
  window.addEventListener(
    "pointermove",
    (e) => {
      if (start > 0.7) return;
      tx = e.clientX / w - 0.5;
      ty = e.clientY / h - 0.5;
    },
    { passive: true },
  );
  function pref() {
    still = document.documentElement.hasAttribute("data-still");
    if (still) pulse.move(0);
    update();
  }
  window.addEventListener("atlas-motion", pref);
  resize();
  pref();
  return pulse;
}
