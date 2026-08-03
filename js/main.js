(() => {
  'use strict';

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  /* ---------- Particle network bg (About / Projects) ---------- */
  (function initNetworks() {
    function initNetwork(canvasId) {
      const canvas = document.getElementById(canvasId);
      if (!canvas) return;
      const section = canvas.parentElement;
      const ctx = canvas.getContext('2d');
      let W = 0, H = 0, particles = [], raf = null;
      let mx = -9999, my = -9999;

      function resize() {
        const r = section.getBoundingClientRect();
        W = Math.round(r.width);
        H = Math.round(r.height);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      function spawn() {
        particles = [];
        const count = Math.min(170, Math.max(80, Math.round((W * H) / 6000)));
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * W,
            y: Math.random() * H,
            vx: (Math.random() - 0.5) * 0.4,
            vy: (Math.random() - 0.5) * 0.4,
            r: 1.2 + Math.random() * 1.2,
          });
        }
      }

      function draw() {
        ctx.clearRect(0, 0, W, H);

        const linkDist = 150;
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const dx = p.x - q.x;
            const dy = p.y - q.y;
            const dist = Math.hypot(dx, dy);
            if (dist < linkDist) {
              ctx.strokeStyle = 'rgba(120, 160, 255, 0.18)';
              ctx.lineWidth = 0.8;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
            }
          }

          const dmx = p.x - mx;
          const dmy = p.y - my;
          const mdist = Math.hypot(dmx, dmy);
          if (mdist < 160) {
            ctx.strokeStyle = 'rgba(120, 160, 255, 0.45)';
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mx, my);
            ctx.stroke();
          }
        }

        for (const p of particles) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > W) p.vx *= -1;
          if (p.y < 0 || p.y > H) p.vy *= -1;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(140, 175, 255, 0.7)';
          ctx.fill();
        }

        raf = requestAnimationFrame(draw);
      }

      section.addEventListener('mousemove', (e) => {
        const r = canvas.getBoundingClientRect();
        mx = e.clientX - r.left;
        my = e.clientY - r.top;
      });
      section.addEventListener('mouseleave', () => {
        mx = -9999;
        my = -9999;
      });

      let resizeT;
      window.addEventListener('resize', () => {
        clearTimeout(resizeT);
        resizeT = setTimeout(() => {
          resize();
          spawn();
        }, 150);
      });

      resize();
      spawn();
      draw();
    }

    initNetwork('aboutCanvas');
    initNetwork('projectsCanvas');
  })();

  /* ---------- Splash screen ---------- */
  (function initSplash() {
    const splash = document.getElementById('splash');
    const fill = document.getElementById('splashFill');
    if (!splash || !fill) return;

    const hide = () => {
      splash.classList.add('hide');
      document.body.style.overflow = '';
      setTimeout(() => splash.remove(), 800);
    };

    document.body.style.overflow = 'hidden';

    const start = performance.now();
    const duration = 1400;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      fill.style.width = `${Math.round(t * 100)}%`;
      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        const reveal = () => hide();
        if (document.readyState === 'complete') {
          setTimeout(reveal, 250);
        } else {
          window.addEventListener('load', reveal, { once: true });
          setTimeout(reveal, 2500);
        }
      }
    };
    requestAnimationFrame(tick);
  })();

  /* ---------- Interactive dot portrait (Contact page only) ---------- */
  const portraitCanvas = $('#portraitCanvas');
  const isNight = () => document.body.dataset.theme === 'night';

  const portrait = new Image();
  portrait.src = window.PORTRAIT_DATA || 'me.jpg';

  if (portraitCanvas) {
    const ctx = portraitCanvas.getContext('2d');
    const contactSec = $('#contact');
    let CW = 0, CH = 0;
    let particles = [];
    let mouseX = -9999, mouseY = -9999;

    function sizeCanvas() {
      const r = contactSec.getBoundingClientRect();
      CW = Math.round(r.width);
      CH = Math.round(r.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      portraitCanvas.width = CW * dpr;
      portraitCanvas.height = CH * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    contactSec.addEventListener('mousemove', (e) => {
      const r = portraitCanvas.getBoundingClientRect();
      mouseX = e.clientX - r.left;
      mouseY = e.clientY - r.top;
    });

    contactSec.addEventListener('mouseleave', () => {
      mouseX = -9999;
      mouseY = -9999;
    });

    function makeParticles() {
      particles = [];
      if (!portrait.width || !CW) return;

      const scale = Math.min(CW / portrait.width, CH / portrait.height);
      const tw = Math.round(portrait.width * scale);
      const th = Math.round(portrait.height * scale);
      const ox = Math.round((CW - tw) / 2);
      const oy = Math.round((CH - th) / 2);

      const temp = document.createElement('canvas');
      temp.width = tw;
      temp.height = th;
      const tctx = temp.getContext('2d');
      tctx.drawImage(portrait, 0, 0, tw, th);
      const data = tctx.getImageData(0, 0, tw, th).data;

      const pts = [];
      const gridStep = 4;
      for (let y = 0; y < th; y += gridStep) {
        for (let x = 0; x < tw; x += gridStep) {
          const i = (y * tw + x) * 4;
          if (data[i + 3] > 128) {
            const r = data[i], g = data[i + 1], b = data[i + 2];
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;
            if (lum > 40) {
              const br = r * 0.85;
              const bg2 = g * 0.85;
              const bb = b * 0.85;
              pts.push({ x: ox + x, y: oy + y, col: `rgb(${br},${bg2},${bb})` });
            }
          }
        }
      }

      const cap = 8000;
      const step = pts.length > cap ? Math.ceil(pts.length / cap) : 1;
      for (let i = 0; i < pts.length; i += step) {
        particles.push({
          tx: pts[i].x,
          ty: pts[i].y,
          x: pts[i].x,
          y: pts[i].y,
          col: pts[i].col,
          r: 1.3 + Math.random() * 0.6,
          down: null,
        });
      }

      const gap = gridStep * step;
      const sorted = particles.slice().sort((a, b) => a.tx - b.tx || a.ty - b.ty);
      for (let i = 0; i < sorted.length - 1; i++) {
        const a = sorted[i];
        const n = sorted[i + 1];
        if (Math.abs(a.tx - n.tx) <= 2 && n.ty - a.ty > 0 && n.ty - a.ty <= gap * 1.6) {
          a.down = n;
        }
      }
    }

    function drawParticles() {
      if (!CW) {
        requestAnimationFrame(drawParticles);
        return;
      }
      ctx.clearRect(0, 0, CW, CH);

      for (const p of particles) {
        if (p.down) {
          ctx.globalAlpha = 0.25;
          ctx.strokeStyle = p.col;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.down.x, p.down.y);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      for (const p of particles) {
        p.x += (p.tx - p.x) * 0.045;
        p.y += (p.ty - p.y) * 0.045;

        const dxm = p.x - mouseX;
        const dym = p.y - mouseY;
        const dist = Math.hypot(dxm, dym);
        const R = 80;
        if (dist < R && dist > 0.1) {
          const force = (R - dist) / R;
          p.x += (dxm / dist) * force * 12;
          p.y += (dym / dist) * force * 12;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.col;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      requestAnimationFrame(drawParticles);
    }

    let resizeT;
    window.addEventListener('resize', () => {
      clearTimeout(resizeT);
      resizeT = setTimeout(() => {
        sizeCanvas();
        if (portrait.complete) makeParticles();
      }, 150);
    });

    portrait.onload = () => {
      sizeCanvas();
      makeParticles();
      requestAnimationFrame(drawParticles);
    };
    portrait.onerror = () => console.error('Portrait image failed to load');
  }

  /* ---------- Kinetic typography: staggered reveal ---------- */
  const nameEl = $('.hero-name');
  if (nameEl) {
    const text = nameEl.textContent;
    nameEl.textContent = '';
    [...text].forEach((ch, i) => {
      const span = document.createElement('span');
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      span.style.display = 'inline-block';
      span.style.opacity = '0';
      span.style.transform = 'translateY(24px) rotateX(60deg)';
      span.style.transition = `opacity 0.5s ${0.04 * i}s, transform 0.6s ${0.04 * i}s`;
      span.style.perspective = '600px';
      nameEl.appendChild(span);
    });
    requestAnimationFrame(() => {
      $$('.hero-name span').forEach((s) => {
        s.style.opacity = '1';
        s.style.transform = 'none';
      });
    });
  }

  /* ---------- Cursor-responsive parallax 3D ---------- */
  const hero = $('.hero');
  const heroCenter = $('.hero-center');

  if (hero && heroCenter && window.matchMedia('(hover: hover)').matches) {
    hero.addEventListener('mousemove', (e) => {
      const rect = hero.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;

      heroCenter.style.transform =
        `translate3d(${x * 16}px, ${y * 12}px, 0) rotateY(${x * 2.5}deg) rotateX(${y * -2.5}deg)`;
    });

    hero.addEventListener('mouseleave', () => {
      heroCenter.style.transform = '';
    });
  }

  /* ---------- Matrix digital rain (left to right) ---------- */
  (function initMatrixRain() {
    const canvas = document.getElementById('matrixCanvas');
    const hero = document.querySelector('.hero');
    if (!canvas || !hero) return;

    const ctx = canvas.getContext('2d');
    const LETTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const OPERATORS = '!@#$%^&*()-_=+[]{};:\'"<>,./?\\|`~';
    const CHARS = LETTERS + OPERATORS;

    const TYPE_LINES = [
      'Reehan Ahmed Shariff .S = Developer();',
      "code.load('portfolio') => welcome",
      'system: logged in as Reehan',
      "Iam a ({ Developer : 'Tech persion' })",
      "> npm run portfolio --done",
      "Let's Begin('/about/skills/projects/') ...scrole",
    ];

    let drops = [];
    let typedLines = [];
    let fs = 16;
    let w = 0;
    let h = 0;

    function setup() {
      const rect = hero.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      fs = Math.max(14, Math.round(rect.width / 110));
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const rows = Math.ceil(h / fs);
      drops = [];
      for (let i = 0; i < rows; i++) {
        drops.push({ x: Math.random() * w, speed: 0.6 + Math.random() * 1.3 });
      }

      typedLines = [];
      const count = Math.min(4, Math.max(2, Math.floor(h / 220)));
      for (let i = 0; i < count; i++) {
        typedLines.push({
          y: fs * (3 + i * Math.floor(h / fs / count)),
          text: '',
          target: TYPE_LINES[Math.floor(Math.random() * TYPE_LINES.length)],
          idx: 0,
          wait: 0,
          erasing: false,
        });
      }
    }

    const blue = () => {
      const n = isNight();
      return {
        head: n ? 'rgba(29, 92, 255, 0.95)' : 'rgba(120, 190, 255, 0.95)',
        trail: n ? 'rgba(29, 92, 255, 0.55)' : 'rgba(80, 160, 255, 0.55)',
      };
    };

    const randChar = () => CHARS[Math.floor(Math.random() * CHARS.length)];

    function draw() {
      const c = blue();

      ctx.fillStyle = 'rgba(5, 7, 15, 0.09)';
      ctx.fillRect(0, 0, w, h);

      ctx.font = `${fs}px "JetBrains Mono", monospace`;
      ctx.textBaseline = 'middle';

      /* Horizontal streams moving left to right */
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        const y = (i + 0.5) * fs;

        for (let j = 0; j < 14; j++) {
          const x = d.x - j * fs;
          if (x < -fs) break;
          const a = j === 0 ? 1 : 0.5 * (1 - j / 14);
          ctx.globalAlpha = a * (j === 0 ? 0.95 : 0.55);
          ctx.fillStyle = j === 0 ? c.head : c.trail;
          ctx.fillText(randChar(), x, y);
        }
        ctx.globalAlpha = 1;

        d.x += d.speed;
        if (d.x > w + 14 * fs) {
          d.x = -(Math.random() * 20 + 4) * fs;
        }
      }

      /* Typing lines */
      ctx.globalAlpha = 1;
      for (const t of typedLines) {
        const line = t.text + (Math.floor(performance.now() / 450) % 2 === 0 ? '▌' : ' ');
        ctx.fillStyle = c.head;
        ctx.fillText(line, 12, t.y);

        if (!t.erasing) {
          if (t.idx < t.target.length) {
            if (Math.random() < 0.35) {
              t.text += t.target[t.idx];
              t.idx++;
            }
          } else {
            t.wait++;
            if (t.wait > 90) { t.wait = 0; t.erasing = true; }
          }
        } else {
          if (t.text.length > 0) {
            if (Math.random() < 0.5) t.text = t.text.slice(0, -1);
          } else {
            t.erasing = false;
            t.target = TYPE_LINES[Math.floor(Math.random() * TYPE_LINES.length)];
            t.idx = 0;
          }
        }
      }

      requestAnimationFrame(draw);
    }

    setup();
    requestAnimationFrame(draw);
    window.addEventListener('resize', setup);
  })();

  /* ---------- Abstract glowing cipher drift (Skills background) ---------- */
  (function initSkillsCipher() {
    const canvas = document.getElementById('skillsCanvas');
    const section = document.getElementById('skills');
    if (!canvas || !section) return;

    const ctx = canvas.getContext('2d');
    const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789<>/;:{}[]#$%&*+-=@!?~|\\()_^`';
    const WORDS = [
      'const', 'function', 'return', 'if', 'else', 'while', 'for', 'import',
      'class', 'let', 'var', 'null', 'true', 'false', 'async', 'await',
      'new', 'typeof', 'static', 'npm', 'node', 'html', 'css', 'js',
      'react', 'python', 'git', 'api', 'data', 'code', 'debug', 'loop',
      'export', 'default', 'map', 'filter', 'reduce', 'push', 'fetch',
      'useState', 'useEffect', 'useReducer', 'useContext', 'component',
      'console', 'print', 'int', 'string', 'boolean', 'array', 'object',
      'request', 'response', 'axios', 'promise', 'callback', 'setTimeout',
      'addEventListener', 'querySelector', 'createElement', 'localStorage',
      'JSON', 'parse', 'stringify', 'lambda', 'socket', 'void', 'break',
      'continue', 'switch', 'case', 'try', 'catch', 'finally', 'throw',
      'div', 'span', 'p', 'a', 'img', 'button', 'body', 'head', 'ul', 'li',
      'form', 'input', 'script', 'style', 'section', 'header', 'footer',
      'nav', 'main', 'h1', 'h2', 'h3', 'table', 'meta', 'link', 'title',
    ];
    let w = 0;
    let h = 0;
    let glyphs = [];

    const colorFor = (a) =>
      isNight()
        ? `rgba(60, 110, 255, ${a})`
        : `rgba(90, 150, 255, ${a})`;

    function makeGlyph(scattered) {
      const isWord = Math.random() < 0.35;
      return {
        word: isWord ? WORDS[Math.floor(Math.random() * WORDS.length)] : null,
        ch: isWord ? null : CHARS[Math.floor(Math.random() * CHARS.length)],
        x: Math.random() * w,
        y: scattered ? Math.random() * h : -40,
        size: isWord ? 11 + Math.random() * 10 : 14 + Math.random() * 22,
        vx: (Math.random() - 0.5) * 0.5,
        vy: 0.15 + Math.random() * 0.6,
        rot: (Math.random() - 0.5) * 0.4,
        phase: Math.random() * Math.PI * 2,
      };
    }

    function setup() {
      const rect = section.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(220, Math.floor((w * h) / 9500));
      glyphs = [];
      for (let i = 0; i < count; i++) glyphs.push(makeGlyph(true));
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      ctx.textBaseline = 'middle';

      for (const g of glyphs) {
        g.phase += 0.02;
        const alpha = Math.max(0, Math.min(1, (Math.sin(g.phase * 2) * 0.5 + 0.5) * 0.9));
        g.x += g.vx;
        g.y += g.vy;
        g.rot += 0.002;

        if (g.y > h + 40) Object.assign(g, makeGlyph(false));

        ctx.save();
        ctx.translate(g.x, g.y);
        ctx.rotate(g.rot);
        ctx.font = `${Math.round(g.size)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = colorFor(alpha);
        ctx.shadowColor = '#3d7bff';
        ctx.shadowBlur = 12;
        ctx.fillText(g.word || g.ch, 0, 0);
        ctx.restore();
      }

      requestAnimationFrame(draw);
    }

    setup();
    requestAnimationFrame(draw);
    window.addEventListener('resize', setup);
  })();

  /* ---------- CursorGrid mouse tracker (ported from React Bits) ---------- */
  (function initCursorGrid() {
    const container = document.querySelector('.cursor-grid');
    const canvas = document.getElementById('cursorGridCanvas');
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const FALLOFF_CURVES = {
      linear: (t) => t,
      smooth: (t) => t * t * (3 - 2 * t),
      sharp: (t) => t * t * t,
    };

    const hexToRgb = (hex) => {
      const h = hex.replace('#', '');
      const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
      const num = parseInt(v.slice(0, 6), 16);
      return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
    };

    const props = {
      cellSize: 70,
      color: '#3D7BFF',
      radius: 150,
      falloff: 'smooth',
      holdTime: 400,
      fadeDuration: 800,
      lineWidth: 1.2,
      maxOpacity: 0.9,
      fillOpacity: 0,
      gridOpacity: 0,
      cellRadius: 0,
      clickPulse: true,
      pulseSpeed: 600,
    };

    let cols = 0;
    let rows = 0;
    let offX = 0;
    let offY = 0;
    let alphas = new Float32Array(0);
    let touched = new Float64Array(0);
    let w = 0;
    let h = 0;
    const pulses = [];
    let raf = 0;
    let running = false;
    let lastFrame = 0;

    const rebuild = () => {
      w = container.offsetWidth;
      h = container.offsetHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / props.cellSize) + 1;
      rows = Math.ceil(h / props.cellSize) + 1;
      offX = (w - cols * props.cellSize) / 2;
      offY = (h - rows * props.cellSize) / 2;
      alphas = new Float32Array(cols * rows);
      touched = new Float64Array(cols * rows);
    };

    const cellCenter = (i) => {
      const cx = offX + (i % cols) * props.cellSize + props.cellSize / 2;
      const cy = offY + Math.floor(i / cols) * props.cellSize + props.cellSize / 2;
      return [cx, cy];
    };

    const energize = (x, y, boost) => {
      const r = Math.max(props.radius, 1);
      const ease = FALLOFF_CURVES[props.falloff] || FALLOFF_CURVES.linear;
      const now = performance.now();
      const minCol = Math.max(0, Math.floor((x - r - offX) / props.cellSize));
      const maxCol = Math.min(cols - 1, Math.floor((x + r - offX) / props.cellSize));
      const minRow = Math.max(0, Math.floor((y - r - offY) / props.cellSize));
      const maxRow = Math.min(rows - 1, Math.floor((y + r - offY) / props.cellSize));
      for (let cRow = minRow; cRow <= maxRow; cRow++) {
        for (let cCol = minCol; cCol <= maxCol; cCol++) {
          const i = cRow * cols + cCol;
          const [cx, cy] = cellCenter(i);
          const dist = Math.hypot(cx - x, cy - y);
          if (dist > r) continue;
          const level = ease(1 - dist / r) * props.maxOpacity * (boost || 1);
          if (level > alphas[i]) {
            alphas[i] = level;
            touched[i] = now;
          } else if (level > 0) {
            touched[i] = now;
          }
        }
      }
    };

    const draw = (now) => {
      const dt = Math.min(now - lastFrame, 50);
      lastFrame = now;
      ctx.clearRect(0, 0, w, h);
      const [cr, cg, cb] = hexToRgb(props.color);

      if (props.gridOpacity > 0) {
        ctx.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, ${props.gridOpacity})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let cCol = 0; cCol <= cols; cCol++) {
          const x = Math.round(offX + cCol * props.cellSize) + 0.5;
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
        }
        for (let cRow = 0; cRow <= rows; cRow++) {
          const y = Math.round(offY + cRow * props.cellSize) + 0.5;
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
        }
        ctx.stroke();
      }

      for (let pi = pulses.length - 1; pi >= 0; pi--) {
        const pulse = pulses[pi];
        const age = (now - pulse.t0) / 1000;
        const ringR = age * props.pulseSpeed;
        if (ringR > Math.hypot(w, h)) {
          pulses.splice(pi, 1);
          continue;
        }
        const band = props.cellSize;
        const minCol = Math.max(0, Math.floor((pulse.x - ringR - band - offX) / props.cellSize));
        const maxCol = Math.min(cols - 1, Math.floor((pulse.x + ringR + band - offX) / props.cellSize));
        const minRow = Math.max(0, Math.floor((pulse.y - ringR - band - offY) / props.cellSize));
        const maxRow = Math.min(rows - 1, Math.floor((pulse.y + ringR + band - offY) / props.cellSize));
        for (let cRow = minRow; cRow <= maxRow; cRow++) {
          for (let cCol = minCol; cCol <= maxCol; cCol++) {
            const i = cRow * cols + cCol;
            const [cx, cy] = cellCenter(i);
            const dist = Math.hypot(cx - pulse.x, cy - pulse.y);
            if (Math.abs(dist - ringR) < band / 2 && props.maxOpacity > alphas[i]) {
              alphas[i] = props.maxOpacity;
              touched[i] = now;
            }
          }
        }
      }

      let anyVisible = pulses.length > 0;
      const fadeStep = dt / Math.max(props.fadeDuration, 16);
      const half = props.cellSize / 2;

      for (let i = 0; i < alphas.length; i++) {
        let a = alphas[i];
        if (a <= 0) continue;
        if (now - touched[i] > props.holdTime) {
          a = Math.max(0, a - fadeStep);
          alphas[i] = a;
          if (a <= 0) continue;
        }
        anyVisible = true;

        const [cx, cy] = cellCenter(i);
        const gradient = ctx.createRadialGradient(cx, cy, half * 0.1, cx, cy, props.cellSize);
        gradient.addColorStop(0, `rgba(${cr}, ${cg}, ${cb}, ${a})`);
        gradient.addColorStop(1, `rgba(${cr}, ${cg}, ${cb}, 0)`);

        const x = cx - half + 0.5;
        const y = cy - half + 0.5;
        const s = props.cellSize - 1;

        ctx.beginPath();
        if (props.cellRadius > 0) {
          ctx.roundRect(x, y, s, s, props.cellRadius);
        } else {
          ctx.rect(x, y, s, s);
        }
        if (props.fillOpacity > 0) {
          ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${a * props.fillOpacity})`;
          ctx.fill();
        }
        ctx.strokeStyle = gradient;
        ctx.lineWidth = props.lineWidth;
        ctx.stroke();
      }

      if (anyVisible) {
        raf = requestAnimationFrame(draw);
      } else {
        running = false;
        if (props.gridOpacity <= 0) ctx.clearRect(0, 0, w, h);
      }
    };

    const wake = () => {
      if (running) return;
      running = true;
      lastFrame = performance.now();
      raf = requestAnimationFrame(draw);
    };

    const toLocal = (e) => {
      const rect = canvas.getBoundingClientRect();
      return [e.clientX - rect.left, e.clientY - rect.top];
    };

    const onPointerMove = (e) => {
      const [x, y] = toLocal(e);
      energize(x, y);
      wake();
    };

    const onPointerDown = (e) => {
      if (!props.clickPulse) return;
      const [x, y] = toLocal(e);
      pulses.push({ x, y, t0: performance.now() });
      wake();
    };

    const ro = new ResizeObserver(() => {
      rebuild();
      wake();
    });
    ro.observe(container);
    rebuild();
    wake();

    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerdown', onPointerDown);
  })();


  /* ---------- Theme toggle (day/night) ---------- */
  const themeToggle = $('#themeToggle');
  const saved = localStorage.getItem('reehan-theme');
  if (saved) document.body.dataset.theme = saved;

  themeToggle.addEventListener('click', () => {
    const next = isNight() ? 'dark' : 'night';
    document.body.dataset.theme = next;
    localStorage.setItem('reehan-theme', next);
  });

  /* ---------- Rotating hobbies (edit me) ---------- */
  const hobbies = ['Riding Bike', 'Exploring New Things', 'Travelling', 'Designing', 'Editing'];
  const hobbyWord = $('#hobbyWord');
  if (hobbyWord) {
    let hobbyIndex = 0;
    hobbyWord.textContent = hobbies[0];
    setInterval(() => {
      hobbyIndex = (hobbyIndex + 1) % hobbies.length;
      hobbyWord.classList.add('fade-out');
      setTimeout(() => {
        hobbyWord.textContent = hobbies[hobbyIndex];
        hobbyWord.classList.remove('fade-out');
      }, 400);
    }, 2200);
  }

  /* ---------- Scroll reveals (replay on every entry) ---------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('visible', entry.isIntersecting);
      });
    },
    { threshold: 0.15 }
  );

  $$('.reveal').forEach((el) => revealObserver.observe(el));

  /* ---------- Navbar state + active link ---------- */
  const navbar = $('.navbar');
  const backToTop = $('#backToTop');
  const links = $$('.nav-links a');
  const sections = ['home', 'about', 'skills', 'projects', 'contact'];

  const scrollHint = $('#scrollHint');
  let scrollTimer = null;

  function onScroll() {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
    backToTop.classList.toggle('show', window.scrollY > 500);

    if (scrollHint) {
      const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      scrollHint.classList.remove('show');
      clearTimeout(scrollTimer);
      if (!nearBottom) {
        scrollTimer = setTimeout(() => scrollHint.classList.add('show'), 150);
      }
    }

    const pos = window.scrollY + 120;
    let current = 'home';
    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= pos) current = id;
    });
    links.forEach((a) =>
      a.classList.toggle('active', a.getAttribute('href') === `#${current}`)
    );
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  backToTop.addEventListener('click', () =>
    window.scrollTo({ top: 0, behavior: 'smooth' })
  );

  /* ---------- Mobile nav ---------- */
  const navToggle = $('#navToggle');
  const navLinks = $('#navLinks');

  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('open');
    navLinks.classList.toggle('open');
  });

  navLinks.addEventListener('click', (e) => {
    if (e.target.tagName === 'A') {
      navToggle.classList.remove('open');
      navLinks.classList.remove('open');
    }
  });

  /* ---------- Skills data (edit me) ---------- */
  const skills = [
    { icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg', name: 'HTML', level: 'Advanced' },
    { icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg', name: 'CSS', level: 'Advanced' },
    { icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg', name: 'JavaScript', level: 'Advanced' },
    { icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/java/java-original.svg', name: 'Java', level: 'Advanced' },
    { icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg', name: 'Python', level: 'Advanced' },
    { icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/c/c-original.svg', name: 'C', level: 'Intermediate' },
    { icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/cplusplus/cplusplus-original.svg', name: 'C++', level: 'Intermediate' },
    { icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original.svg', name: 'Node.js', level: 'Intermediate' },
    { icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mysql/mysql-original.svg', name: 'MySQL', level: 'Intermediate' },
    { icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/androidstudio/androidstudio-original.svg', name: 'Android Studio', level: 'Intermediate' },
    { icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/capacitor/capacitor-original.svg', name: 'Capacitor', level: 'Intermediate' },
  ];

  const skillsGrid = $('#skillsGrid');
  if (skillsGrid) {
    skillsGrid.innerHTML = skills
      .map(
        (s) => `
        <div class="iso-tile">
          <img class="iso-icon" src="${s.icon}" alt="${s.name}" loading="lazy">
          <span class="iso-name">${s.name}</span>
          <span class="iso-level">${s.level}</span>
        </div>`
      )
      .join('');
  }

  /* ---------- Tools chips (edit me) ---------- */
  const tools = ['Git', 'GitHub', 'Firebase', 'Figma', 'Postman', 'Gradle', 'SQLite', 'XML', 'Express'];

  const toolsChips = $('#toolsChips');
  if (toolsChips) {
    toolsChips.innerHTML = tools.map((t) => `<span class="tool-chip">${t}</span>`).join('');
  }

  /* ---------- Section titles: typewriter effect ---------- */
  (function initSkillsReveal() {
    const titles = document.querySelectorAll('.flip-title');
    titles.forEach((title) => {
      const text = title.textContent;
      title.textContent = '';
      const spans = [...text].map((ch) => {
        const span = document.createElement('span');
        span.className = 'type-letter';
        span.textContent = ch === ' ' ? '\u00A0' : ch;
        span.style.opacity = '0';
        title.appendChild(span);
        return span;
      });
      const caret = document.createElement('span');
      caret.className = 'type-caret';
      title.appendChild(caret);

      let typeTimer = null;
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            clearTimeout(typeTimer);
            let i = 0;
            const typeNext = () => {
              if (i >= spans.length) {
                caret.classList.add('done');
                return;
              }
              spans[i].style.opacity = '1';
              i += 1;
              typeTimer = setTimeout(typeNext, 130);
            };
            typeNext();
          } else {
            clearTimeout(typeTimer);
            spans.forEach((s) => (s.style.opacity = '0'));
            caret.classList.remove('done');
          }
        });
      }, { threshold: 0.3 });
      io.observe(title);
    });

    const waveIn = (el, i) => {
      el.classList.remove('wave-in-l', 'wave-in-r');
      el.style.animation = '';
      el.style.opacity = '0';
      void el.offsetWidth;
      el.classList.add(i % 2 === 0 ? 'wave-in-l' : 'wave-in-r');
      el.style.setProperty('--d', `${0.08 * i}s`);
      el.addEventListener('animationend', () => {
        el.classList.remove('wave-in-l', 'wave-in-r');
        el.style.opacity = '1';
        el.style.animation = 'none';
      }, { once: true });
    };

    const flipIn = (el, i) => {
      el.classList.remove('flip-in');
      el.style.animation = '';
      el.style.opacity = '0';
      void el.offsetWidth;
      el.classList.add('flip-in');
      el.style.setProperty('--d', `${0.08 * i}s`);
      el.addEventListener('animationend', () => {
        el.classList.remove('flip-in');
        el.style.opacity = '1';
        el.style.animation = 'none';
      }, { once: true });
    };

    const resetEl = (el) => {
      el.classList.remove('wave-in-l', 'wave-in-r', 'flip-in');
      el.style.animation = 'none';
      el.style.opacity = '0';
    };

    const grid = $('#skillsGrid');
    if (grid) {
      const tiles = grid.querySelectorAll('.iso-tile');
      const io2 = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            tiles.forEach((el, i) => flipIn(el, i));
          } else {
            tiles.forEach(resetEl);
          }
        });
      }, { threshold: 0.2 });
      io2.observe(grid);
    }

    const chips = $('#toolsChips');
    if (chips) {
      const chipsList = chips.querySelectorAll('.tool-chip');
      const io3 = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            chipsList.forEach((el, i) => waveIn(el, i));
          } else {
            chipsList.forEach(resetEl);
          }
        });
      }, { threshold: 0.2 });
      io3.observe(chips);
    }

    /* Scroll-linked movement: whole section drifts as you scroll */
    const skillsSection = $('#skills');
    if (skillsSection) {
      const targets = skillsSection.querySelectorAll(
        '.skills-big, .skills-label-row, .iso-tile, .tool-chip, .resume-wrap'
      );
      targets.forEach((el, i) => {
        if (el.classList.contains('skills-big')) el.dataset.depth = '6';
        else if (el.classList.contains('resume-wrap')) el.dataset.depth = '36';
        else if (el.classList.contains('skills-label-row')) el.dataset.depth = `${18 + (i % 2) * 12}`;
        else el.dataset.depth = `${10 + (i % 3) * 16}`;
      });

      let ticking = false;
      const moveEls = () => {
        const vh = window.innerHeight;
        const rect = skillsSection.getBoundingClientRect();
        const center = rect.top + rect.height / 2 - vh / 2;
        const maxMove = Math.min(vh * 0.45, 300);
        const shift = Math.max(-maxMove, Math.min(maxMove, center * 0.02));
        targets.forEach((el) => {
          const depth = parseFloat(el.dataset.depth || '0');
          el.style.transform = `translateY(${shift * (depth / 10) * 0.25}px)`;
        });
      };
      window.addEventListener('scroll', () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(() => {
            moveEls();
            ticking = false;
          });
        }
      }, { passive: true });
      moveEls();
    }
  })();

  /* ---------- Scroll-linked movement across every page ---------- */
  (function initPageParallax() {
    const scopes = [];

    document.querySelectorAll('.section').forEach((section) => {
      const container = section.querySelector('.container');
      if (container) {
        scopes.push({
          el: section,
          targets: Array.from(container.children),
        });
      }
    });

    const hero = document.getElementById('home');
    if (hero && hero.querySelector('.hero-inner')) {
      scopes.push({
        el: hero,
        targets: Array.from(hero.querySelector('.hero-inner').children),
      });
    }

    scopes.forEach(({ targets }) => {
      targets.forEach((el, i) => {
        const cls = typeof el.className === 'string' ? el.className : '';
        let depth = 6 + (i % 4) * 8;
        if (cls.includes('iso-grid')) depth = 18;
        else if (cls.includes('projects-grid')) depth = 20;
        else if (cls.includes('tools-chips')) depth = 26;
        else if (cls.includes('about-details')) depth = 22;
        else if (cls.includes('about-grid')) depth = 16;
        else if (cls.includes('resume-wrap')) depth = 30;
        el.dataset.depth = String(depth);
      });
    });

    let ticking = false;
    const move = () => {
      const vh = window.innerHeight;
      const maxMove = Math.min(vh * 0.45, 300);
      scopes.forEach(({ el, targets }) => {
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height / 2 - vh / 2;
        const shift = Math.max(-maxMove, Math.min(maxMove, center * 0.03));
        targets.forEach((t) => {
          const depth = parseFloat(t.dataset.depth || '0');
          t.style.transform = `translateY(${(shift * depth) / 100}px)`;
        });
      });
    };
    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          move();
          ticking = false;
        });
      }
    }, { passive: true });
    window.addEventListener('resize', move);
    move();
  })();

  /* ---------- Projects data (edit me) ---------- */
  const projects = [
    {
      num: '01',
      type: 'website',
      title: 'Generative Art Canvas',
      desc: 'Procedural particle and fluid-like simulations rendered on an HTML5 canvas with mouse interaction.',
      tags: ['Canvas', 'JavaScript', 'Generative'],
    },
    {
      num: '02',
      type: 'app',
      title: 'TaskFlow',
      desc: 'A slick task management app with drag-and-drop boards, local storage persistence and dark mode.',
      tags: ['JS', 'LocalStorage', 'UX'],
    },
    {
      num: '03',
      type: 'website',
      title: 'Isometric Portfolio UI',
      desc: 'A glassmorphism layout with isometric tile grids, kinetic typography and scroll-driven reveals.',
      tags: ['CSS 3D', 'UI', 'Creative'],
    },
    {
      num: '04',
      type: 'app',
      title: 'Indillidger',
      desc: 'A Khatabook-style digital ledger app to record credit/debit transactions, track customers and manage daily expenses.',
      tags: ['Ledger', 'Finance', 'Mobile'],
    },
  ];

  const projectsGrid = $('#projectsGrid');
  const renderProjects = (type) => {
    if (!projectsGrid) return;
    const list = type ? projects.filter((p) => p.type === type) : projects;
    projectsGrid.innerHTML = list
      .map(
        (p, i) => `
        <article class="project-card" data-type="${p.type}">
          <span class="project-num">/${String(i + 1).padStart(2, '0')}</span>
          <h3 class="project-title">${p.title}</h3>
          <p class="project-desc">${p.desc}</p>
          <div class="project-tags">
            ${p.tags.map((t) => `<span class="tag">${t}</span>`).join('')}
          </div>
        </article>`
      )
      .join('');

    /* Simple tilt on project cards */
    $$('.project-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          `translateY(-8px) perspective(700px) rotateY(${x * 8}deg) rotateX(${y * -8}deg)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  };

  renderProjects(null);

  const filterBtns = $$('.filter-btn');
  filterBtns.forEach((btn) => {
    const count = btn.querySelector('.filter-count');
    if (count) count.textContent = projects.filter((p) => p.type === btn.dataset.type).length;
    btn.addEventListener('click', () => {
      const active = btn.classList.contains('active');
      filterBtns.forEach((b) => b.classList.remove('active'));
      if (active) {
        btn.setAttribute('aria-selected', 'false');
        renderProjects(null);
      } else {
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        renderProjects(btn.dataset.type === 'all' ? null : btn.dataset.type);
      }
    });
  });

  /* ---------- Contact form ---------- */
  const form = $('#contactForm');
  const status = $('#formStatus');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      ['#name', '#email', '#message'].forEach((sel) => {
        const input = $(sel);
        const bad = !input.value.trim() ||
          (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value));
        input.classList.toggle('invalid', bad);
        if (bad) valid = false;
      });

      if (!valid) {
        status.textContent = 'Please fill in all fields correctly.';
        status.className = 'form-status error';
        return;
      }

      status.textContent = 'Message sent! I will get back to you soon.';
      status.className = 'form-status success';
      form.reset();
      setTimeout(() => {
        status.textContent = '';
        status.className = 'form-status';
      }, 5000);
    });
  }

  /* ---------- Glowing blue cursor ---------- */
  const glowCursor = $('#glowCursor');
  const glowDot = $('#glowCursorDot');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (finePointer && glowCursor && glowDot) {
    document.body.classList.add('glow-cursor-active');

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let dx = mx, dy = my;

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      glowDot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    });

    (function follow() {
      dx += (mx - dx) * 0.18;
      dy += (my - dy) * 0.18;
      glowCursor.style.transform = `translate(${dx}px, ${dy}px) translate(-50%, -50%)`;
      requestAnimationFrame(follow);
    })();

    $$('a, button, .iso-tile, .project-card, input, textarea, .theme-toggle').forEach((el) => {
      el.addEventListener('mouseenter', () => document.body.classList.add('glow-on'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('glow-on'));
    });
  }

  /* ---------- Footer year ---------- */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();
})();
