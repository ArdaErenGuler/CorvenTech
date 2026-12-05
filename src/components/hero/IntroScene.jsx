import { useEffect, useRef } from 'react';

/*
 * Giriş sahnesinin efektleri (Hero.jsx > .intro): monitörün çevresinde akan mor duman (WebGL) ve
 * kaydırdıkça hızlanan ışık parçacıkları. İkisi de dekoratiftir (aria-hidden), animasyon bitince ve
 * sekme gizliyken durur. Duman düşük çözünürlükte çizilip büyütülür; yumuşak olduğu için fark edilmez,
 * ekran kartını da yormaz.
 */

const SMOKE_VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const SMOKE_FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform float uP;
uniform vec4 uRect;
uniform vec2 uMouse;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  // ekranın (monitör camının) kenarına işaretli uzaklık: içi negatif
  vec2 rc = (gl_FragCoord.xy - uRect.xy) / uRes.y;
  vec2 bd = abs(rc) - uRect.zw / uRes.y;
  float sd = length(max(bd, 0.0)) + min(max(bd.x, bd.y), 0.0);

  // yaklaştıkça duman dışa doğru açılır
  vec2 q = uv / (1.0 + uP * 2.5) + uMouse * 0.03;
  float t = uTime;
  vec2 w = vec2(fbm(q * 1.4 + vec2(0.0, -t * 0.05)), fbm(q * 1.4 + vec2(5.2 + t * 0.04, 1.3)));
  float d = fbm(q * 2.0 + 2.2 * w + vec2(-t * 0.03, -t * 0.07));
  float d2 = fbm(q * 3.5 - 1.5 * w + vec2(t * 0.05, -t * 0.02));

  float smoke = smoothstep(0.45, 0.86, d);
  float wisps = smoothstep(0.6, 0.92, d2) * 0.7;
  float near = exp(-max(sd, 0.0) * 1.8);
  float far = smoothstep(1.4, 0.2, length(uv));
  // yerde biriken sis: monitörün ayağı bunun içine oturur, boynu açıkta kalır
  float floorFog = smoothstep(-0.2, -0.48, uv.y) * smoothstep(0.35, 0.8, d) * 0.8;
  float hole = smoothstep(0.0, 0.035, sd);
  float dens = ((smoke * (0.15 + 0.9 * near) + wisps * (0.3 + 0.7 * near)) * (0.4 + 0.6 * far) + floorFog) * hole;
  float rim = exp(-max(sd, 0.0) * 14.0) * hole;

  vec3 deep = vec3(0.1, 0.02, 0.28);
  vec3 mid = vec3(0.45, 0.18, 0.95);
  vec3 hi = vec3(0.85, 0.75, 1.0);
  vec3 col = mix(deep, mid, smoothstep(0.42, 0.78, d));
  col = mix(col, hi, smoothstep(0.62, 0.9, max(d, d2)) * (0.35 + 0.65 * near));
  col += mid * rim * 0.6;
  float a = clamp(dens * 0.75 + rim * 0.35, 0.0, 0.85) * (1.0 - smoothstep(0.75, 1.0, uP));
  gl_FragColor = vec4(col * a, a);
}
`;

/**
 * Mor duman: monitörün çevresinde yavaşça kıvrılıp yükselen, tabanda yere çöken sis. Monitör camının
 * içine girmez (sitenin okunurluğu bozulmasın), kenarında ekranın ışığıyla parlar. Kaydırdıkça dışa
 * açılıp kaybolur. WebGL yoksa çizilmez; arkadaki mor ışık (CSS) yine görünür.
 */
export function IntroSmoke() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const wrap = canvas?.closest('.intro');
    const screen = wrap?.querySelector('.intro-screen');
    const gl = canvas?.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    });
    if (!gl || !screen) return undefined;

    const shader = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
    };
    const vs = shader(gl.VERTEX_SHADER, SMOKE_VERT);
    const fs = shader(gl.FRAGMENT_SHADER, SMOKE_FRAG);
    if (!vs || !fs) return undefined;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return undefined;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(['uRes', 'uTime', 'uP', 'uRect', 'uMouse'].map((n) => [n, gl.getUniformLocation(prog, n)]));

    // Düşük çözünürlük: duman yumuşak olduğu için yarı (geniş ekranda daha az) boyutta çizmek yeter
    let scale = 0.5;
    const resize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      scale = w > 1600 ? 0.4 : 0.5;
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    let frame = 0;
    let time = Math.random() * 50;
    let last = performance.now();

    const draw = (now) => {
      frame = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const p = Number.parseFloat(wrap.style.getPropertyValue('--p')) || 0;
      if (p >= 0.999) {
        gl.clear(gl.COLOR_BUFFER_BIT);
        return;
      }
      time = (time + dt * (1 + p * 6)) % 1000;

      const box = canvas.getBoundingClientRect();
      const r = screen.getBoundingClientRect();
      gl.uniform2f(u.uRes, canvas.width, canvas.height);
      gl.uniform1f(u.uTime, time);
      gl.uniform1f(u.uP, p);
      gl.uniform4f(
        u.uRect,
        (r.left + r.width / 2 - box.left) * scale,
        (box.height - (r.top + r.height / 2 - box.top)) * scale,
        (r.width / 2) * scale,
        (r.height / 2) * scale,
      );
      gl.uniform2f(
        u.uMouse,
        Number.parseFloat(wrap.style.getPropertyValue('--mx')) || 0,
        -(Number.parseFloat(wrap.style.getPropertyValue('--my')) || 0),
      );
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      schedule();
    };
    const schedule = () => {
      if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
    };
    const wake = () => {
      last = performance.now();
      schedule();
    };

    resize();
    schedule();
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', wake, { passive: true });
    document.addEventListener('visibilitychange', wake);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', wake);
      document.removeEventListener('visibilitychange', wake);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, []);

  return <canvas ref={ref} className="intro-smoke" aria-hidden="true" />;
}

/**
 * Işık parçacıkları: derinlikte yavaşça süzülen küçük noktalar. Kaydırma hızlandıkça kameraya doğru
 * akıp ışık çizgilerine dönüşür (ekrana dalış hissi). Animasyon bitince ve sekme gizliyken durur.
 */
export function IntroParticles() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return undefined;

    const root = document.documentElement;
    const COUNT = window.innerWidth < 640 ? 40 : 90;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    const stars = Array.from({ length: COUNT }, () => spawn(Math.random()));
    let frame = 0;
    let last = performance.now();
    let lastY = window.scrollY;
    let speed = 0;

    function spawn(z = 1) {
      return { x: (Math.random() - 0.5) * 2.4, y: (Math.random() - 0.5) * 1.6, z: 0.15 + z * 0.85, pz: 0, tint: Math.random() < 0.3 };
    }

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const tick = (now) => {
      frame = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const y = window.scrollY;
      const end = Number(root.dataset.introEnd) || 0;
      const p = end ? Math.min(1, y / end) : 1;
      // kaydırma hızı (görüntü yüksekliği/sn) yumuşatılarak akış hızına eklenir
      const v = Math.abs(y - lastY) / Math.max(1, h) / Math.max(dt, 0.001);
      lastY = y;
      speed += (Math.min(v, 4) - speed) * 0.12;

      ctx.clearRect(0, 0, w, h);
      if (p >= 1) return;
      const fade = 1 - p;
      const cx = w / 2;
      const cy = h * 0.46;
      const f = Math.max(w, h) * 0.38;
      const dz = (0.025 + speed * 0.55) * dt;

      for (const s of stars) {
        s.pz = s.z;
        s.z -= dz;
        if (s.z < 0.06) {
          Object.assign(s, spawn());
          continue;
        }
        const sx = cx + (s.x / s.z) * f;
        const sy = cy + (s.y / s.z) * f;
        if (sx < -20 || sx > w + 20 || sy < -20 || sy > h + 20) {
          Object.assign(s, spawn());
          continue;
        }
        const px = cx + (s.x / s.pz) * f;
        const py = cy + (s.y / s.pz) * f;
        const near = 1 - s.z;
        const alpha = Math.min(1, near * 1.3) * 0.75 * fade;
        const color = s.tint ? `rgba(167,139,250,${alpha})` : `rgba(244,244,245,${alpha * 0.8})`;
        const size = 0.5 + near * 1.6;
        const streak = Math.hypot(sx - px, sy - py);
        if (streak > 1.5) {
          ctx.strokeStyle = color;
          ctx.lineWidth = size;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        } else {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(sx, sy, size * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      schedule();
    };

    const schedule = () => {
      if (!frame && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      last = performance.now();
      schedule();
    };

    resize();
    schedule();
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', wake, { passive: true });
    document.addEventListener('visibilitychange', wake);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', wake);
      document.removeEventListener('visibilitychange', wake);
    };
  }, []);

  return <canvas ref={ref} className="intro-particles" aria-hidden="true" />;
}
