/* ================================================================
   JAEFAR SALMAN — PORTFOLIO SCRIPT
   Vanilla JS (ES6+) — No frameworks, no build step
   ================================================================ */

/* ================================================================
   0. PROJECTS DATA — EDIT THIS ARRAY TO ADD NEW PROJECTS
   ================================================================
   To add a new project every semester, just add a new object here.
   Fields:
   - title:       Project name
   - category:    "webtools" | "embedded" | "iot"
   - status:      "Completed" | "In Progress"
   - description: Short one-line summary (shown on card)
   - stack:       Array of tech tags
   - demoAction:  "tool-ohms" | "tool-led" | "tool-iot" | "github" | "none"
   - github:      GitHub repo URL (or "#")
   - details:     { problem, solution, structure } for the modal
   ================================================================ */

const PROJECTS = [
  {
    title: "Ohm's Law & Power Calculator",
    category: "webtools",
    status: "Completed",
    description: "Interactive web tool that computes V, I, R, and P from any two known values.",
    stack: ["HTML5", "CSS3", "JavaScript"],
    demoAction: "tool-ohms",
    github: "https://github.com/jafardawod55-cyber",
    details: {
      problem: "Students and hobbyists frequently need quick conversions between voltage, current, resistance, and power while designing circuits.",
      solution: "A real-time calculator with smart input handling — enter any two fields and the rest auto-compute with correct units and formatting.",
      structure: "Single-page tool: input fields with live listeners → calculation engine → formatted output line."
    }
  },
  {
    title: "LED Current-Limiting Resistor Calculator",
    category: "webtools",
    status: "Completed",
    description: "Calculates the exact resistor for any LED, including nearest standard value and wattage check.",
    stack: ["HTML5", "CSS3", "JavaScript"],
    demoAction: "tool-led",
    github: "https://github.com/jafardawod55-cyber",
    details: {
      problem: "Choosing the wrong resistor for an LED can burn it instantly. Calculating it manually with E24 standard values is tedious.",
      solution: "Enter supply voltage, LED forward voltage (with color presets), and desired current — get exact resistance, nearest E24 standard value, and required power rating.",
      structure: "Preset buttons → formula R = (Vs - Vf) / I → E24 lookup → wattage = (Vs - Vf) × I → safety recommendation."
    }
  },
  {
    title: "Simulated IoT Sensor Dashboard",
    category: "iot",
    status: "In Progress",
    description: "Real-time animated telemetry dashboard simulating mechatronics sensors with live charts.",
    stack: ["HTML5", "CSS3", "JavaScript", "Canvas API"],
    demoAction: "tool-iot",
    github: "https://github.com/jafardawod55-cyber",
    details: {
      problem: "IoT dashboards are hard to test without real hardware — perfect for demonstrating web + embedded integration concepts.",
      solution: "Simulated sensor feeds (RPM, temperature, voltage, distance) update continuously with animated metrics, progress bars, and a rolling line chart drawn on canvas.",
      structure: "setInterval loop → random-walk data generator → DOM metric updates → canvas chart renderer → Start/Pause toggle."
    }
  }
];

/* ================================================================
   1. UTILITIES
   ================================================================ */

const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const round = (v, digits = 2) => Number(v.toFixed(digits));
const isNum = (v) => v !== '' && !isNaN(Number(v)) && isFinite(Number(v));

/* ================================================================
   2. ANIMATED BACKGROUND (Canvas particles)
   ================================================================ */

(function initBackground() {
  const canvas = $('#bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width, height;
  const particles = [];
  const PARTICLE_COUNT = 55;
  const mouse = { x: -9999, y: -9999 };

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  function createParticles() {
    particles.length = 0;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.8 + 0.6
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < 130) {
          const alpha = (1 - dist / 130) * 0.25;
          ctx.strokeStyle = `rgba(0, 229, 255, ${alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }

    // Draw particles
    for (const p of particles) {
      // Gentle mouse repulsion
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 120) {
        const force = (120 - dist) / 120;
        p.x += (dx / dist) * force * 1.5;
        p.y += (dy / dist) * force * 1.5;
      }

      // Move
      p.x += p.vx;
      p.y += p.vy;

      // Wrap
      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;

      // Draw
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 229, 255, 0.55)';
      ctx.fill();
    }

    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', () => {
    resize();
    createParticles();
  });

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener('mouseleave', () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });

  resize();
  createParticles();
  draw();
})();

/* ================================================================
   3. NAVBAR (sticky + mobile menu)
   ================================================================ */

(function initNavbar() {
  const navbar = $('#navbar');
  const hamburger = $('#hamburger');
  const navLinks = $('#nav-links');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 30);
  });

  hamburger?.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', open);
  });

  // Close mobile menu on link click
  $$('a', navLinks).forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });
})();

/* ================================================================
   4. SCROLL REVEAL
   ================================================================ */

(function initReveal() {
  const elements = $$('.reveal');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  elements.forEach((el) => observer.observe(el));
})();

/* ================================================================
   5. MAGNETIC BUTTONS (subtle hover effect)
   ================================================================ */

(function initMagneticButtons() {
  const buttons = $$('.magnetic');
  if (!buttons.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  buttons.forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
})();

/* ================================================================
   6. TOOLS TABS
   ================================================================ */

(function initTabs() {
  const tabs = $$('.tools-tabs .tab');
  const panels = $$('.tool-panel');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;

      tabs.forEach((t) => t.classList.toggle('active', t === tab));
      panels.forEach((p) => {
        p.classList.toggle('active', p.id === `tab-${target}`);
      });
    });
  });
})();

/* ================================================================
   7. TOOL 1 — OHM'S LAW & POWER CALCULATOR
   ================================================================
   Formulas:
   V = I × R
   P = V × I = I² × R = V² / R
   ================================================================ */

(function initOhmCalculator() {
  const fields = {
    v: $('#ohm-v'),
    i: $('#ohm-i'),
    r: $('#ohm-r'),
    p: $('#ohm-p')
  };
  const output = $('#ohm-output');
  if (!fields.v) return;

  function calculate() {
    const v = fields.v.value;
    const i = fields.i.value;
    const r = fields.r.value;
    const p = fields.p.value;

    const known = [v, i, r, p].filter(isNum).length;

    if (known < 2) {
      output.textContent = 'Enter any two values to compute the rest.';
      return;
    }

    let V = isNum(v) ? Number(v) : null;
    let I = isNum(i) ? Number(i) : null;
    let R = isNum(r) ? Number(r) : null;
    let P = isNum(p) ? Number(p) : null;

    // Solve based on which two are known
    try {
      if (V !== null && I !== null) {
        R = V / I;
        P = V * I;
      } else if (V !== null && R !== null) {
        I = V / R;
        P = V * I;
      } else if (V !== null && P !== null) {
        I = P / V;
        R = V / I;
      } else if (I !== null && R !== null) {
        V = I * R;
        P = V * I;
      } else if (I !== null && P !== null) {
        V = P / I;
        R = V / I;
      } else if (R !== null && P !== null) {
        I = Math.sqrt(P / R);
        V = I * R;
      } else {
        output.textContent = 'Cannot solve with the given values.';
        return;
      }
    } catch (err) {
      output.textContent = 'Error: check your inputs.';
      return;
    }

    // Update empty fields (only fill those that were blank)
    if (!isNum(v) && V !== null) fields.v.value = round(V, 3);
    if (!isNum(i) && I !== null) fields.i.value = round(I, 4);
    if (!isNum(r) && R !== null) fields.r.value = round(R, 3);
    if (!isNum(p) && P !== null) fields.p.value = round(P, 3);

    output.textContent =
      `V = ${round(V, 3)} V   |   I = ${round(I, 4)} A   |   R = ${round(R, 3)} Ω   |   P = ${round(P, 3)} W`;
  }

  Object.values(fields).forEach((f) => f.addEventListener('input', calculate));
})();

/* ================================================================
   8. TOOL 2 — LED CURRENT-LIMITING RESISTOR
   ================================================================
   Formula:
   R = (Vs - Vf) / I
   Nearest E24 standard value (rounded up for safety)
   Wattage = (Vs - Vf) × I
   ================================================================ */

(function initLedCalculator() {
  const vs = $('#led-vs');
  const vf = $('#led-vf');
  const i  = $('#led-i');
  const output = $('#led-output');
  if (!vs) return;

  // E24 standard resistor values (ohm) — extended range
  const E24 = [
    1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9,
    4.7, 5.6, 6.8, 8.2,
    10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82,
    100, 120, 150, 180, 220, 270, 330, 390, 470, 560, 680, 820,
    1000, 1200, 1500, 1800, 2200, 2700, 3300, 3900, 4700, 5600, 6800, 8200,
    10000, 12000, 15000, 18000, 22000, 27000, 33000, 39000, 47000, 56000, 68000, 82000
  ];

  function nearestE24(value) {
    // Find the smallest standard value >= value (safe for LED)
    for (const r of E24) {
      if (r >= value) return r;
    }
    return value; // fallback
  }

  function formatOhms(v) {
    if (v >= 1000) return `${round(v / 1000, 2)} kΩ`;
    return `${round(v, 1)} Ω`;
  }

  function calculate() {
    const Vs = parseFloat(vs.value);
    const Vf = parseFloat(vf.value);
    const I_mA = parseFloat(i.value);

    if (!isFinite(Vs) || !isFinite(Vf) || !isFinite(I_mA)) {
      output.textContent = 'Fill all values to compute.';
      return;
    }

    if (I_mA <= 0) {
      output.textContent = '⚠️ Current must be greater than 0 mA.';
      return;
    }

    const I = I_mA / 1000; // A
    const deltaV = Vs - Vf;

    if (deltaV <= 0) {
      output.textContent = `⚠️ Supply voltage (${Vs}V) must be greater than LED forward voltage (${Vf}V).`;
      return;
    }

    const R = deltaV / I;
    const Rstd = nearestE24(R);
    const P = deltaV * I;
    const P_recommended = P * 2; // safety margin 2x

    let powerRating;
    if (P_recommended <= 0.125) powerRating = '1/8 W (0.125W)';
    else if (P_recommended <= 0.25) powerRating = '1/4 W (0.25W)';
    else if (P_recommended <= 0.5) powerRating = '1/2 W (0.5W)';
    else if (P_recommended <= 1) powerRating = '1 W';
    else powerRating = '2 W or higher';

    output.textContent =
      `Exact R = ${formatOhms(R)}   →   Use ${formatOhms(Rstd)} (nearest E24)\n` +
      `Power = ${round(P * 1000, 2)} mW   →   Recommended: ${powerRating} resistor\n` +
      `Actual current with ${formatOhms(Rstd)}: ${round((deltaV / Rstd) * 1000, 2)} mA`;
  }

  [vs, vf, i].forEach((el) => el.addEventListener('input', calculate));

  // Preset buttons
  $$('.led-presets button').forEach((btn) => {
    btn.addEventListener('click', () => {
      vf.value = btn.dataset.vf;
      calculate();
    });
  });

  calculate();
})();

/* ================================================================
   9. TOOL 3 — SIMULATED IOT DASHBOARD
   ================================================================ */

(function initIoTDashboard() {
  const toggleBtn = $('#iot-toggle');
  const chartCanvas = $('#iot-chart');
  if (!toggleBtn || !chartCanvas) return;

  const ctx = chartCanvas.getContext('2d');
  const metrics = {
    rpm:  { el: $('#m-rpm'),  bar: $('#bar-rpm'),  min: 0,    max: 3000, value: 1500, target: 1500, color: '#00E5FF' },
    temp: { el: $('#m-temp'), bar: $('#bar-temp'), min: 20,   max: 80,   value: 45,   target: 45,   color: '#FFB547' },
    volt: { el: $('#m-volt'), bar: $('#bar-volt'), min: 0,    max: 24,   value: 12,   target: 12,   color: '#2EE6A8' },
    dist: { el: $('#m-dist'), bar: $('#bar-dist'), min: 0,    max: 200,  value: 80,   target: 80,   color: '#7DF9FF' }
  };

  const history = { rpm: [], temp: [], volt: [], dist: [] };
  const MAX_POINTS = 40;

  let running = false;
  let intervalId = null;

  function resizeChart() {
    const dpr = window.devicePixelRatio || 1;
    const rect = chartCanvas.getBoundingClientRect();
    chartCanvas.width = rect.width * dpr;
    chartCanvas.height = 180 * dpr;
    ctx.scale(dpr, dpr);
  }

  function updateMetric(key) {
    const m = metrics[key];
    // Random walk toward target, with small noise
    m.target = clamp(m.target + (Math.random() - 0.5) * (m.max - m.min) * 0.15, m.min, m.max);
    m.value = m.value + (m.target - m.value) * 0.2 + (Math.random() - 0.5) * (m.max - m.min) * 0.03;
    m.value = clamp(m.value, m.min, m.max);

    m.el.textContent = round(m.value, key === 'temp' ? 1 : 0);
    const pct = ((m.value - m.min) / (m.max - m.min)) * 100;
    m.bar.style.width = `${pct}%`;

    history[key].push(m.value);
    if (history[key].length > MAX_POINTS) history[key].shift();
  }

  function drawChart() {
    const rect = chartCanvas.getBoundingClientRect();
    const w = rect.width;
    const h = 180;
    ctx.clearRect(0, 0, w, h);

    // Grid lines
    ctx.strokeStyle = 'rgba(120, 140, 180, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = (h / 4) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Draw each metric
    const drawLine = (key) => {
      const data = history[key];
      if (data.length < 2) return;
      const m = metrics[key];
      const stepX = w / (MAX_POINTS - 1);

      ctx.beginPath();
      ctx.strokeStyle = m.color;
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';

      data.forEach((val, idx) => {
        const x = idx * stepX;
        const norm = (val - m.min) / (m.max - m.min);
        const y = h - norm * (h - 10) - 5;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    };

    Object.keys(metrics).forEach(drawLine);
  }

  function tick() {
    Object.keys(metrics).forEach(updateMetric);
    drawChart();
  }

  function start() {
    if (running) return;
    running = true;
    toggleBtn.textContent = '⏸ Pause';
    toggleBtn.classList.remove('btn-primary');
    toggleBtn.classList.add('btn-ghost');
    tick();
    intervalId = setInterval(tick, 700);
  }

  function pause() {
    running = false;
    clearInterval(intervalId);
    toggleBtn.textContent = '▶ Start';
    toggleBtn.classList.add('btn-primary');
    toggleBtn.classList.remove('btn-ghost');
  }

  toggleBtn.addEventListener('click', () => {
    running ? pause() : start();
  });

  window.addEventListener('resize', () => {
    resizeChart();
    drawChart();
  });

  // Init
  setTimeout(() => {
    resizeChart();
    // Seed initial history so chart isn't empty
    for (let i = 0; i < 10; i++) {
      Object.keys(metrics).forEach(updateMetric);
    }
    drawChart();
  }, 100);
})();

/* ================================================================
   10. PROJECTS RENDERING + FILTER + MODAL
   ================================================================ */

(function initProjects() {
  const grid = $('#projects-grid');
  const filterBar = $('#filter-bar');
  const modal = $('#modal');
  const modalContent = $('#modal-content');
  if (!grid) return;

  function projectCard(project, index) {
    const statusClass = project.status.toLowerCase().replace(/\s+/g, '');
    return `
      <article class="project-card glass" data-category="${project.category}" data-index="${index}">
        <div class="pc-head">
          <h3 class="pc-title">${project.title}</h3>
          <span class="pc-status ${statusClass}">${project.status}</span>
        </div>
        <p class="pc-desc">${project.description}</p>
        <div class="pc-stack">
          ${project.stack.map((s) => `<span class="pc-tag">${s}</span>`).join('')}
        </div>
        <div class="pc-actions">
          <button data-action="demo" data-index="${index}">Live Demo →</button>
          <button data-action="github" data-index="${index}">GitHub Repo</button>
        </div>
      </article>
    `;
  }

  function render(filter = 'all') {
    const filtered = filter === 'all'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === filter);

    grid.innerHTML = filtered.map((p) => {
      const originalIndex = PROJECTS.indexOf(p);
      return projectCard(p, originalIndex);
    }).join('');

    // Re-attach click listeners
    $$('.project-card', grid).forEach((card) => {
      card.addEventListener('click', (e) => {
        const actionBtn = e.target.closest('button');
        const idx = Number(card.dataset.index);
                const project = PROJECTS[idx];

        if (actionBtn) {
          e.stopPropagation();
          const action = actionBtn.dataset.action;
          if (action === 'github') {
            window.open(project.github, '_blank', 'noopener');
          } else if (action === 'demo') {
            handleDemo(project.demoAction);
          }
          return;
        }

        // Otherwise open modal
        openModal(project);
      });
    });
  }

  function handleDemo(demoAction) {
    if (demoAction === 'tool-ohms') {
      document.querySelector('[data-tab="ohms"]')?.click();
      $('#tools')?.scrollIntoView({ behavior: 'smooth' });
    } else if (demoAction === 'tool-led') {
      document.querySelector('[data-tab="led"]')?.click();
      $('#tools')?.scrollIntoView({ behavior: 'smooth' });
    } else if (demoAction === 'tool-iot') {
      document.querySelector('[data-tab="iot"]')?.click();
      $('#tools')?.scrollIntoView({ behavior: 'smooth' });
    } else if (demoAction === 'github') {
      window.open('#', '_blank');
    }
  }

  function openModal(project) {
    const statusClass = project.status.toLowerCase().replace(/\s+/g, '');
    modalContent.innerHTML = `
      <h3>${project.title}</h3>
      <span class="pc-status ${statusClass} md-status">${project.status}</span>

      <h4>Problem</h4>
      <p>${project.details.problem}</p>

      <h4>Solution</h4>
      <p>${project.details.solution}</p>

      <h4>Structure</h4>
      <p>${project.details.structure}</p>

      <h4>Tech Stack</h4>
      <div class="md-stack">
        ${project.stack.map((s) => `<span class="pc-tag">${s}</span>`).join('')}
      </div>
    `;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // Close modal handlers
  $$('[data-close]', modal).forEach((el) => el.addEventListener('click', closeModal));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  // Filter buttons
  if (filterBar) {
    $$('.filter-btn', filterBar).forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('.filter-btn', filterBar).forEach((b) => b.classList.toggle('active', b === btn));
        render(btn.dataset.filter);
      });
    });
  }

  // Initial render
  render('all');
})();

/* ================================================================
   11. COPY-TO-CLIPBOARD + TOAST
   ================================================================ */

(function initCopy() {
  const toast = $('#toast');
  let toastTimer;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
  }

  $$('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(text);
        showToast('✓ Copied: ' + text);
      } catch (err) {
        // Fallback for older browsers
        const input = document.createElement('input');
        input.value = text;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        showToast('✓ Copied to clipboard');
      }
    });
  });
})();

/* ================================================================
   12. CONTACT FORM (demo validation)
   ================================================================ */

(function initContactForm() {
  const form = $('#contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = $('#cf-name').value.trim();
    const email = $('#cf-email').value.trim();
    const msg = $('#cf-msg').value.trim();

    // Simple validation
    if (!name || !email || !msg) {
      showToast('⚠️ Please fill all fields');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast('⚠️ Please enter a valid email');
      return;
    }

    // Demo mode: show success, clear form
    showToast('✓ Message sent! (demo — connect Formspree for live)');
    form.reset();
  });

  function showToast(message) {
    const toast = $('#toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove('show'), 2500);
  }
})();

/* ================================================================
   DONE
   ================================================================ */
