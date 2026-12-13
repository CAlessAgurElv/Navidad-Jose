/* Navidad · Jose Sierra — nieve, luces, fuegos artificiales, música y carta */
const $ = id => document.getElementById(id);
const rnd = (a, b) => Math.random() * (b - a) + a;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const inFrame = window.self !== window.top;
const music = inFrame ? null : $("musica");
const isHome = !!$("startButton");

/* ---------- Nieve ---------- */
(function () {
  const box = $("snow"); if (!box) return;
  const n = reduce ? 0 : innerWidth <= 480 ? 28 : 55;
  for (let i = 0; i < n; i++) {
    const f = document.createElement("span");
    f.className = "snowflake"; f.textContent = "❄";
    f.style.cssText = `left:${rnd(0, 100)}%;font-size:${rnd(7, 19)}px;animation-duration:${rnd(6, 14)}s;animation-delay:${rnd(0, 10)}s`;
    box.appendChild(f);
  }
})();

/* ---------- Luces de Navidad ---------- */
function buildLights() {
  let box = document.querySelector(".lights");
  if (!box) { box = document.createElement("div"); box.className = "lights"; document.body.appendChild(box); }
  const w = innerWidth, n = Math.max(8, Math.round(w / 48)), step = w / n;
  const cols = ["#ff4d4d", "#ffd86b", "#5dff9a", "#6bb8ff", "#ff8bd1"];
  let d = "M0 6", bulbs = "";
  for (let i = 0; i < n; i++) {
    const x0 = i * step;
    d += ` Q${x0 + step / 2} 46 ${x0 + step} 6`;
    bulbs += `<i class="bulb" style="left:${x0 + step / 2}px;top:25px;--c:${cols[i % 5]};animation-delay:${(i % 5) * .3}s"></i>`;
  }
  box.innerHTML = `<svg viewBox="0 0 ${w} 70" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="#0b1a15" stroke-width="2"/></svg>${bulbs}`;
}
buildLights();
addEventListener("resize", buildLights);

/* ---------- Fuegos artificiales ---------- */
let cv = $("fireworks");
if (!cv) { cv = document.createElement("canvas"); cv.id = "fireworks"; document.body.appendChild(cv); }
const cx = cv.getContext("2d");
let W, H, rockets = [], parts = [], showTimer = null, running = false, count = 0;
const PAL = [["#ffd36b", "#fff1c4"], ["#ff5c5c", "#ffb3b3"], ["#5dff9a", "#c9ffd9"], ["#6bb8ff", "#d0e8ff"], ["#ff8bd1", "#ffd0ec"], ["#ffffff", "#ffe9a8"]];

function fit() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
fit(); addEventListener("resize", fit);

function dogPoints(x, y, s) {
  const c = document.createElement("canvas"); c.width = 150; c.height = 110;
  const g = c.getContext("2d"); g.fillStyle = "#fff"; g.beginPath();
  g.ellipse(68, 53, 39, 18, 0, 0, 7); g.ellipse(110, 37, 18, 19, 0, 0, 7); g.ellipse(124, 44, 12, 9, 0, 0, 7);
  g.ellipse(98, 25, 8, 16, -.5, 0, 7); g.ellipse(119, 22, 8, 13, .5, 0, 7);
  g.moveTo(34, 49); g.quadraticCurveTo(12, 37, 18, 19); g.quadraticCurveTo(30, 12, 39, 35); g.fill();
  [[42, 62, 28], [62, 63, 27], [88, 62, 28], [103, 59, 31]].forEach(l => g.fillRect(l[0], l[1], 9, l[2]));
  const px = g.getImageData(0, 0, 150, 110).data, pts = [];
  for (let j = 0; j < 110; j += 3) for (let i = 0; i < 150; i += 3)
    if (px[(j * 150 + i) * 4 + 3] > 100) pts.push([x + (i - 75) * s, y + (j - 55) * s]);
  return pts;
}
function heartPoints(x, y, s) {
  const pts = [];
  for (let t = 0; t < 6.283; t += .06) for (const k of [1, .6, .3])
    pts.push([x + 16 * Math.sin(t) ** 3 * s * k, y - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s * k]);
  return pts;
}

function burst(x, y, kind) {
  const [c1, c2] = PAL[Math.floor(rnd(0, PAL.length))];
  if (kind === "dog" || kind === "heart") {
    const s = (innerWidth <= 480 ? .75 : 1) * (kind === "heart" ? 4.2 : 1.6);
    const pts = kind === "dog" ? dogPoints(x, y, s) : heartPoints(x, y, s);
    pts.forEach(p => parts.push({ x, y, tx: p[0], ty: p[1], a: 1, r: rnd(1, 2.3), col: Math.random() > .35 ? "#e6c17c" : "#fff4d6", e: rnd(.04, .09), dec: .004, shape: true }));
    return;
  }
  const n = reduce ? 40 : 90, ring = Math.random() > .5;
  for (let i = 0; i < n; i++) {
    const a = Math.PI * 2 * i / n, v = ring ? 3.6 : rnd(1, 4.6);
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: 1, r: rnd(1, 2.4), col: Math.random() > .3 ? c1 : c2, dec: rnd(.009, .018) });
  }
}
function launch(kind) {
  rockets.push({ x: rnd(W * .15, W * .85), y: H, ty: rnd(H * .18, H * .5), vy: rnd(-9, -7), kind, col: PAL[Math.floor(rnd(0, 6))][1] });
}
function loop() {
  cx.globalCompositeOperation = "destination-out"; cx.fillStyle = "rgba(0,0,0,.2)"; cx.fillRect(0, 0, W, H);
  cx.globalCompositeOperation = "lighter";
  rockets = rockets.filter(r => {
    r.y += r.vy; r.vy *= .985;
    cx.fillStyle = r.col; cx.beginPath(); cx.arc(r.x, r.y, 2, 0, 7); cx.fill();
    if (r.y <= r.ty || r.vy > -1.5) { burst(r.x, r.y, r.kind); return false; }
    return true;
  });
  parts = parts.filter(p => {
    if (p.shape) { p.x += (p.tx - p.x) * p.e; p.y += (p.ty - p.y) * p.e + .05; }
    else { p.vx *= .98; p.vy = p.vy * .98 + .05; p.x += p.vx; p.y += p.vy; }
    p.a -= p.dec; if (p.a <= 0) return false;
    cx.globalAlpha = p.a; cx.fillStyle = p.col; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill();
    return true;
  });
  cx.globalAlpha = 1;
  requestAnimationFrame(loop);
}
loop();

function startShow(special) {
  if (running) return; running = true;
  const tick = () => {
    count++;
    launch(count % 5 === 0 ? special : "normal");
    if (!reduce && Math.random() > .5) setTimeout(() => launch("normal"), 350);
    showTimer = setTimeout(tick, reduce ? 3500 : rnd(1100, 1900));
  };
  tick();
}
function stopShow() { clearTimeout(showTimer); running = false; }
function celebrate(kind) { for (let i = 0; i < 4; i++) setTimeout(() => launch(i === 1 ? kind : "normal"), i * 450); }

/* ---------- Música ---------- */
const save = () => { if (music && !music.paused) sessionStorage.setItem("musicaTiempo", music.currentTime); };
if (music) { music.addEventListener("timeupdate", save); addEventListener("pagehide", save); }

let toggle = null;
function addToggle() {
  if (toggle || !music) return;
  toggle = document.createElement("button");
  toggle.className = "sound-toggle"; toggle.type = "button"; toggle.title = "Música";
  toggle.textContent = "♫"; toggle.style.opacity = ".6";
  toggle.onclick = () => { music.paused ? music.play().catch(() => {}) : music.pause(); };
  music.addEventListener("play", () => toggle.style.opacity = "1");
  music.addEventListener("pause", () => toggle.style.opacity = ".4");
  document.body.appendChild(toggle);
}

/* ---------- Página de inicio ---------- */
if (isHome) {
  const btn = $("startButton"), go = $("continueButton"), status = $("musicStatus"), txt = $("buttonText");

  btn.addEventListener("click", async () => {
    btn.disabled = true;
    try {
      await music.play();
      txt.textContent = "Reproduciendo canción";
      status.textContent = "Disfrute esta melodía... ❤️";
      sessionStorage.setItem("musicaActiva", "true");
      addToggle();
    } catch (e) {
      if (e.name === "NotAllowedError") {
        btn.disabled = false;
        status.textContent = "Toque de nuevo para reproducir la canción.";
        return;
      }
      status.textContent = "Aún no se encontró la canción; puede abrir la carta igual. ✨";
    }
    celebrate("dog");
    startShow("dog");
  });

  /* La carta se abre encima del inicio, sin cambiar de página,
     para que la canción siga sonando sin cortes */
  const frame = document.createElement("iframe");
  frame.className = "carta-frame";
  frame.title = "Carta";
  frame.hidden = true;
  document.body.appendChild(frame);

  const showLetter = () => {
    if (!frame.getAttribute("src")) frame.src = "carta.html";
    frame.hidden = false;
    document.body.style.overflow = "hidden";
    stopShow();
  };
  const hideLetter = () => {
    frame.hidden = true;
    document.body.style.overflow = "";
    if (music && !music.paused) startShow("dog");
  };

  go.addEventListener("click", e => {
    e.preventDefault();
    history.pushState({ carta: true }, "");
    showLetter();
  });
  addEventListener("popstate", hideLetter);
}

/* ---------- Página de la carta ---------- */
if ($("envelope")) {
  const env = $("envelope"), btn = $("openLetterButton"), msg = $("letterMessage"),
        ins = $("envelopeInstruction"), gal = $("fotografias");
  const textoInicial = ins.textContent;

  /* Si la carta se abre sola (sin el inicio), retomar la música guardada */
  if (sessionStorage.getItem("musicaActiva") === "true" && music) {
    const resume = () => {
      music.currentTime = Number(sessionStorage.getItem("musicaTiempo")) || 0;
      return music.play().then(addToggle);
    };
    music.addEventListener("loadedmetadata", () => resume().catch(() =>
      addEventListener("pointerdown", () => resume().catch(() => {}), { once: true })), { once: true });
    if (music.readyState >= 1) music.dispatchEvent(new Event("loadedmetadata"));
  }

  /* Abrir y cerrar la carta */
  let opened = false, tLetter = null, tGallery = null;

  const open = () => {
    opened = true;
    env.classList.add("open");
    btn.classList.add("hide");
    ins.textContent = "Toque la carta para cerrarla ♡";
    tLetter = setTimeout(() => {
      msg.classList.add("show");
      celebrate("dog");
      startShow("dog");
      setTimeout(() => msg.scrollIntoView({ behavior: "smooth", block: "start" }), 300);
    }, 1100);
    tGallery = setTimeout(() => gal.classList.add("show"), 6500);
  };

  const close = () => {
    opened = false;
    clearTimeout(tLetter);
    clearTimeout(tGallery);
    msg.classList.remove("show");
    gal.classList.remove("show");
    env.classList.remove("open");
    btn.classList.remove("hide");
    ins.textContent = textoInicial;
    stopShow();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleLetter = () => (opened ? close() : open());

  btn.addEventListener("click", toggleLetter);
  env.addEventListener("click", toggleLetter);
  msg.addEventListener("click", close);

  /* Fotos que aún no existen: mostrar marco con copo de nieve */
  document.querySelectorAll(".photo-card img").forEach(img => {
    const bad = () => img.parentElement.classList.add("empty");
    img.addEventListener("error", bad);
    if (img.complete && img.naturalWidth === 0) bad();
  });
}