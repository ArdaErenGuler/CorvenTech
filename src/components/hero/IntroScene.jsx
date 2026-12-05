import { useEffect, useRef } from 'react';
import { forced3d, hasSoftwareGL } from './gpu';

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
uniform float uBurst;
uniform float uFx;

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
  for (int i = 0; i < OCTAVES; i++) {
    v += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float r = length(uv);
  // ekranın (monitör camının) kenarına işaretli uzaklık: içi negatif
  vec2 rc = (gl_FragCoord.xy - uRect.xy) / uRes.y;
  vec2 bd = abs(rc) - uRect.zw / uRes.y;
  float sd = length(max(bd, 0.0)) + min(max(bd.x, bd.y), 0.0);

  // patlamada duman merkezden dışa savrulur, sonra monitörün çevresine geri çöker; yaklaştıkça açılır
  float push = 0.3 * uBurst + 1.3 * sin(uBurst * 3.14159);
  vec2 q = uv / (1.0 + uP * 2.5 + push) + uMouse * 0.03;
  float t = uTime;
  vec2 w = vec2(fbm(q * 1.4 + vec2(0.0, -t * 0.05)), fbm(q * 1.4 + vec2(5.2 + t * 0.04, 1.3)));
  float d = fbm(q * 2.0 + 2.2 * w + vec2(-t * 0.03, -t * 0.07));
  float d2 = fbm(q * 3.5 - 1.5 * w + vec2(t * 0.05, -t * 0.02));

  float smoke = smoothstep(0.3, 0.78, d);
  float wisps = smoothstep(0.52, 0.86, d2) * 0.85;
  // arka planda yavaş dönen geniş bulut katmanı: derinlik verir, boşluklar simsiyah kalmaz
  float haze = smoothstep(0.3, 0.75, fbm(q * 0.7 + w * 0.6 + vec2(t * 0.012, -t * 0.008))) * 0.4;
  float near = exp(-max(sd, 0.0) * 1.8);
  float far = smoothstep(1.4, 0.2, r);
  // yerde biriken sis: monitörün ayağı bunun içine oturur, boynu açıkta kalır
  float floorFog = smoothstep(-0.2, -0.48, uv.y) * smoothstep(0.35, 0.8, d) * 0.85;
  float hole = mix(1.0, smoothstep(0.0, 0.035, sd), uBurst);
  // patlamadan önce ortayı yoğun bir bulut doldurur, monitör onun arkasında kalır
  float cloud = (1.0 - uBurst) * smoothstep(0.28, 0.68, d) * smoothstep(1.15, 0.05, r) * 1.15;
  float dens = ((smoke * (0.45 + 1.0 * near) + wisps * (0.5 + 0.8 * near)) * (0.7 + 0.45 * far) + floorFog + haze) * hole + cloud;
  float rim = exp(-max(sd, 0.0) * 14.0) * hole * uBurst;

  // şok dalgası ve parlama: patlamanın ilk anında merkezden yayılan ışık halkası
  float live = step(0.001, uBurst) * (1.0 - uBurst) * uFx;
  float shock = exp(-pow((r - uBurst * 1.6) / 0.09, 2.0)) * live * (0.6 + 0.4 * d);
  float flash = exp(-uBurst * 9.0) * step(0.001, uBurst) * smoothstep(1.2, 0.0, r) * uFx;

  vec3 deep = vec3(0.1, 0.02, 0.3);
  vec3 mid = vec3(0.47, 0.18, 0.96);
  vec3 pink = vec3(0.78, 0.32, 0.92);
  vec3 hi = vec3(0.9, 0.82, 1.0);
  vec3 col = mix(deep, mid, smoothstep(0.4, 0.76, d));
  col = mix(col, pink, smoothstep(0.62, 0.9, d2) * 0.35);
  col = mix(col, hi, smoothstep(0.62, 0.9, max(d, d2)) * (0.35 + 0.65 * near));
  col += mid * rim * 0.6;
  col = mix(col, hi, clamp(shock * 1.2 + flash, 0.0, 1.0));
  float a = clamp(dens * 0.85 + rim * 0.35 + shock * 0.7 + flash * 0.6, 0.0, 0.96) * (1.0 - smoothstep(0.75, 1.0, uP));
  gl_FragColor = vec4(col * a, a);
}
`;

/**
 * Mor duman: açılışta ortayı yoğun bir bulut doldurur ve monitörü saklar. "Patlama" anında
 * (useIntroZoom, intro:burst olayı) bir ışık halkasıyla dışa savrulur ve monitör ortaya çıkar (en üste
 * dönülünce intro:gather ile yeniden toplanır); sonra
 * monitörün çevresinde kıvrılıp yükselir, tabanda yere çöker. Monitör camının içine girmez (site
 * okunur kalsın), kenarında ekranın ışığıyla parlar. Kaydırdıkça dışa açılıp kaybolur. WebGL yoksa çizilmez; arkadaki mor ışık (CSS) yine görünür.
 */
export function IntroSmoke() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const wrap = canvas?.closest('.intro');
    const screen = wrap?.querySelector('.intro-screen');
    // Ekran kartı kullanılamıyorsa duman takılır: çizilmez, arkadaki mor ışık (CSS) kalır
    if (!canvas || (hasSoftwareGL() && !forced3d())) return undefined;
    const gl = canvas.getContext('webgl', {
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
    // Kalite: güçlü bilgisayarda daha detaylı (5 kat gürültü) ve daha keskin; telefonda ve zayıf
    // cihazda 4 kat ve daha düşük çözünürlük. Yetişemeyen cihazda akıcılık koruması ayrıca düşürür.
    const weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
    const rich = !weak && window.innerWidth >= 768;
    const vs = shader(gl.VERTEX_SHADER, SMOKE_VERT);
    const fs = shader(gl.FRAGMENT_SHADER, `#define OCTAVES ${rich ? 5 : 4}
${SMOKE_FRAG}`);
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
    const u = Object.fromEntries(['uRes', 'uTime', 'uP', 'uRect', 'uMouse', 'uBurst', 'uFx'].map((n) => [n, gl.getUniformLocation(prog, n)]));

    // Düşük çözünürlük: duman yumuşak olduğu için ekranın yarısından az boyutta çizmek yeter (tarayıcı büyütür)
    let scale = 0.4;
    let lowRes = 1;
    const resize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      scale = (rich ? (w > 1600 ? 0.36 : 0.42) : 0.3) * (weak ? 0.75 : 1) * lowRes;
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    let frame = 0;
    let time = Math.random() * 50;
    let last = performance.now();
    // patlama: başladığı an; sayfa zaten patlamış hâlde açıldıysa (geri gelindiyse) doğrudan sonda
    let burstAt = wrap.dataset.burst ? -1e9 : null;
    let drawnAt = 0;

    // Akıcılık koruması (useIntroZoom, intro:fx): 1. kademede çözünürlük düşer, 2.'de duman kapanır
    let off = false;
    const onFx = (event) => {
      if (event.detail === 1) {
        lowRes = 0.55;
        resize();
      } else if (event.detail >= 2 && !off) {
        off = true;
        cancelAnimationFrame(frame);
        gl.clear(gl.COLOR_BUFFER_BIT);
        canvas.classList.add('is-off');
      }
    };
    // en üste dönülünce duman yeniden ortada toplanır (ışık halkası ve parlama olmadan)
    let gatherAt = null;
    let gatherFrom = 0;
    let lastBurst = burstAt === null ? 0 : 1;
    const onBurst = () => {
      burstAt = performance.now();
      gatherAt = null;
      wake();
    };
    const onGather = () => {
      gatherAt = performance.now();
      gatherFrom = lastBurst;
      burstAt = null;
      wake();
    };

    const draw = (now) => {
      frame = 0;
      if (off) return;
      // duman yavaş akar: saniyede 30 kare yeter, ekran kartının yarı işi kalır
      if (now - drawnAt < 30) {
        schedule();
        return;
      }
      drawnAt = now;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const p = Number.parseFloat(wrap.style.getPropertyValue('--p')) || 0;
      if (p >= 0.999) {
        gl.clear(gl.COLOR_BUFFER_BIT);
        return;
      }
      let burst = burstAt === null ? 0 : 1 - (1 - Math.min(1, (now - burstAt) / 1800)) ** 3;
      if (gatherAt !== null) {
        const k = Math.min(1, (now - gatherAt) / 1400);
        burst = gatherFrom * (1 - k * k * (3 - 2 * k));
      }
      lastBurst = burst;
      // patlama sırasında duman hızla çalkalanır
      time = (time + dt * (1 + p * 6 + (burstAt === null ? 0 : (1 - burst) * 14))) % 1000;

      const box = canvas.getBoundingClientRect();
      const r = screen.getBoundingClientRect();
      gl.uniform2f(u.uRes, canvas.width, canvas.height);
      gl.uniform1f(u.uTime, time);
      gl.uniform1f(u.uP, p);
      gl.uniform1f(u.uBurst, burst);
      gl.uniform1f(u.uFx, gatherAt === null ? 1 : 0);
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
    // pencere değil tuvalin kendisi izlenir: ilk anda gizliyse (0 genişlik) görünür olunca da boyutlanır
    const observer = new ResizeObserver(() => {
      resize();
      wake();
    });
    observer.observe(canvas);
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('intro:burst', onBurst);
    window.addEventListener('intro:gather', onGather);
    window.addEventListener('intro:fx', onFx);
    document.addEventListener('visibilitychange', wake);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', wake);
      window.removeEventListener('intro:burst', onBurst);
      window.removeEventListener('intro:gather', onGather);
      window.removeEventListener('intro:fx', onFx);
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
    const dpr = 1;
    let w = 0;
    let h = 0;
    const stars = Array.from({ length: COUNT }, () => spawn(Math.random()));
    let frame = 0;
    let last = performance.now();
    let lastY = window.scrollY;
    let speed = 0;
    let kick = 0; // patlamada parçacıklar bir anlığına ışık çizgisi olup savrulur
    let off = false; // cihaz yetişemiyorsa (useIntroZoom'un akıcılık koruması, 2. kademe) parçacıklar kapanır
    const onBurst = () => {
      kick = 5;
      wake();
    };
    const onLowFx = (event) => {
      if (event.detail < 2) return;
      off = true;
      cancelAnimationFrame(frame);
      ctx.clearRect(0, 0, w, h);
    };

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
      kick *= 0.94 ** (dt * 60);
      const dz = (0.025 + (speed + kick) * 0.55) * dt;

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
      if (!frame && !off && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      last = performance.now();
      schedule();
    };

    resize();
    schedule();
    // pencere değil tuvalin kendisi izlenir: ilk anda gizliyse (0 genişlik) görünür olunca da boyutlanır
    const observer = new ResizeObserver(() => {
      resize();
      wake();
    });
    observer.observe(canvas);
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('intro:burst', onBurst);
    window.addEventListener('intro:fx', onLowFx);
    document.addEventListener('visibilitychange', wake);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', wake);
      window.removeEventListener('intro:burst', onBurst);
      window.removeEventListener('intro:fx', onLowFx);
      document.removeEventListener('visibilitychange', wake);
    };
  }, []);

  return <canvas ref={ref} className="intro-particles" aria-hidden="true" />;
}

/** Açılış yazısı: kelime kelime belirir; patlamada kameraya doğru büyüyüp kaybolur (index.css). */
export function IntroWelcome() {
  const words = ['web', 'sitesine', 'hoş', 'geldiniz'];
  return (
    <div className="intro-welcome">
      <p className="welcome-text">
        <span className="welcome-brand" style={{ '--i': 0 }}>
          CorvenTech
        </span>
        <span className="welcome-line">
          {words.map((word, i) => (
            <span key={word} className="welcome-word" style={{ '--i': i + 1 }}>
              {word}
            </span>
          ))}
        </span>
      </p>
    </div>
  );
}
