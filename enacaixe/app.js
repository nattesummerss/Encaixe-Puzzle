(() => {
  const canvas = document.getElementById("board");
  const ctx = canvas.getContext("2d", { alpha: false });
  const thumbsEl = document.getElementById("thumbs");
  const timerEl = document.getElementById("timer");
  const movesEl = document.getElementById("moves");
  const progressEl = document.getElementById("progress");
  const bestEl = document.getElementById("best");
  const hintLine = document.getElementById("hint-line");
  const winEl = document.getElementById("win");
  const winCopy = document.getElementById("win-copy");
  const slideNote = document.getElementById("slide-note");
  const slideLabel = document.getElementById("slide-label");

  const ARTS = [
    { id: "aurora", name: "Aurora" },
    { id: "porto", name: "Porto" },
    { id: "oceano", name: "Oceano" },
    { id: "floresta", name: "Floresta" },
    { id: "cosmos", name: "Cosmos" },
    { id: "vitral", name: "Vitral" }
  ];

  const GRIDS = {
    "3x3": { cols: 3, rows: 3 },
    "4x4": { cols: 4, rows: 4 },
    "5x5": { cols: 5, rows: 5 },
    "6x6": { cols: 6, rows: 6 },
    "20x12": { cols: 20, rows: 12 },
    "24x15": { cols: 24, rows: 15 },
    "25x20": { cols: 25, rows: 20 },
    "40x25": { cols: 40, rows: 25 }
  };

  const state = {
    mode: "jigsaw",
    gridKey: "4x4",
    cols: 4,
    rows: 4,
    art: "aurora",
    image: null,
    custom: false,
    running: false,
    won: false,
    showHint: false,
    showPreview: false,
    startedAt: 0,
    elapsed: 0,
    moves: 0,
    pieces: [],
    index: [],
    slide: [],
    empty: 0,
    drag: null,
    pan: null,
    pointers: new Map(),
    pinch: null,
    camX: 0,
    camY: 0,
    scale: 1,
    boardW: 1600,
    boardH: 1066,
    cw: 100,
    ch: 100,
    tab: 22,
    dirty: true,
    nextGid: 1
  };

  function pieceCount() {
    return state.cols * state.rows;
  }

  function isLarge() {
    return pieceCount() >= 240;
  }

  function seeded(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }

  function paintArt(c, w, h, id) {
    const g = c.getContext("2d");
    g.clearRect(0, 0, w, h);
    if (id === "aurora") {
      const sky = g.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#120826");
      sky.addColorStop(0.45, "#2a1458");
      sky.addColorStop(1, "#f0b27a");
      g.fillStyle = sky;
      g.fillRect(0, 0, w, h);
      const aurora = g.createLinearGradient(0, 0, w, h);
      aurora.addColorStop(0, "rgba(46, 204, 168, 0.0)");
      aurora.addColorStop(0.4, "rgba(46, 204, 168, 0.55)");
      aurora.addColorStop(0.7, "rgba(88, 86, 214, 0.35)");
      aurora.addColorStop(1, "rgba(255, 120, 80, 0)");
      g.fillStyle = aurora;
      g.beginPath();
      g.moveTo(0, h * 0.55);
      g.quadraticCurveTo(w * 0.3, h * 0.1, w * 0.55, h * 0.4);
      g.quadraticCurveTo(w * 0.8, h * 0.7, w, h * 0.25);
      g.lineTo(w, 0);
      g.lineTo(0, 0);
      g.fill();
      g.fillStyle = "#fff6d6";
      for (let i = 0; i < 60; i++) {
        g.globalAlpha = 0.3 + (i % 5) * 0.12;
        g.beginPath();
        g.arc((i * 97) % w, (i * 53) % (h * 0.45), 1.2, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
      g.fillStyle = "#1a120c";
      g.beginPath();
      g.moveTo(0, h);
      g.lineTo(0, h * 0.72);
      g.quadraticCurveTo(w * 0.22, h * 0.5, w * 0.42, h * 0.7);
      g.quadraticCurveTo(w * 0.7, h * 0.92, w, h * 0.62);
      g.lineTo(w, h);
      g.fill();
      g.fillStyle = "#2b1c14";
      g.beginPath();
      g.moveTo(0, h);
      g.lineTo(0, h * 0.84);
      g.quadraticCurveTo(w * 0.4, h * 0.7, w, h * 0.88);
      g.lineTo(w, h);
      g.fill();
    } else if (id === "porto") {
      const sky = g.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#f7d9a8");
      sky.addColorStop(1, "#f08a5a");
      g.fillStyle = sky;
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#fbe7c6";
      g.beginPath();
      g.arc(w * 0.78, h * 0.22, Math.min(w, h) * 0.1, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#1d3557";
      g.fillRect(0, h * 0.7, w, h * 0.3);
      const cols = ["#0b132b", "#1c2541", "#3a506b", "#c44536", "#f4a261"];
      for (let i = 0; i < 14; i++) {
        const bw = w / 12;
        const x = i * bw - 20;
        const bh = 80 + ((i * 37) % 160);
        g.fillStyle = cols[i % cols.length];
        g.fillRect(x, h * 0.7 - bh, bw - 6, bh);
        g.fillStyle = "rgba(255, 220, 140, 0.55)";
        for (let y = h * 0.7 - bh + 12; y < h * 0.7 - 10; y += 16) {
          g.fillRect(x + 8, y, bw - 22, 7);
        }
      }
    } else if (id === "oceano") {
      const sea = g.createLinearGradient(0, 0, 0, h);
      sea.addColorStop(0, "#bde0fe");
      sea.addColorStop(0.35, "#48cae4");
      sea.addColorStop(1, "#023e8a");
      g.fillStyle = sea;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgba(255,255,255,0.35)";
      g.lineWidth = 6;
      for (let i = 0; i < 8; i++) {
        g.beginPath();
        const y = h * 0.25 + i * 42;
        g.moveTo(-20, y);
        for (let x = 0; x <= w + 40; x += 40) {
          g.quadraticCurveTo(x + 20, y + ((i % 2) ? 18 : -18), x + 40, y);
        }
        g.stroke();
      }
      g.fillStyle = "#ffd166";
      g.beginPath();
      g.arc(w * 0.18, h * 0.18, 36, 0, Math.PI * 2);
      g.fill();
    } else if (id === "floresta") {
      const sky = g.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#d8f3dc");
      sky.addColorStop(1, "#40916c");
      g.fillStyle = sky;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 18; i++) {
        const x = (i * 73) % w;
        const trunkH = 90 + (i % 5) * 28;
        g.fillStyle = "#6d4c41";
        g.fillRect(x, h - trunkH, 14, trunkH);
        g.fillStyle = i % 2 ? "#1b4332" : "#2d6a4f";
        g.beginPath();
        g.moveTo(x - 36, h - trunkH + 20);
        g.lineTo(x + 7, h - trunkH - 70);
        g.lineTo(x + 50, h - trunkH + 20);
        g.fill();
      }
    } else if (id === "cosmos") {
      g.fillStyle = "#070b16";
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 120; i++) {
        g.fillStyle = `hsla(${200 + (i % 40)}, 80%, 80%, ${0.3 + (i % 7) * 0.1})`;
        g.beginPath();
        g.arc((i * 47) % w, (i * 89) % h, (i % 4) + 0.6, 0, Math.PI * 2);
        g.fill();
      }
      const neb = g.createRadialGradient(w * 0.6, h * 0.45, 10, w * 0.6, h * 0.45, w * 0.4);
      neb.addColorStop(0, "rgba(255, 80, 140, 0.55)");
      neb.addColorStop(0.45, "rgba(80, 90, 255, 0.28)");
      neb.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = neb;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgba(255,255,255,0.25)";
      g.beginPath();
      g.ellipse(w * 0.32, h * 0.62, 70, 22, -0.4, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = "#f4d35e";
      g.beginPath();
      g.arc(w * 0.32, h * 0.62, 18, 0, Math.PI * 2);
      g.fill();
    } else {
      const pal = ["#9b2226", "#ee9b00", "#0a9396", "#005f73", "#ca6702", "#94d2bd"];
      const n = 8;
      const cw = w / n;
      const ch = h / n;
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          g.fillStyle = pal[(x + y * 3) % pal.length];
          g.beginPath();
          g.moveTo(x * cw, y * ch);
          g.lineTo((x + 1) * cw, y * ch);
          g.lineTo(x * cw + ((x + y) % 2 ? cw : 0), (y + 1) * ch);
          g.closePath();
          g.fill();
          g.fillStyle = pal[(x + y + 2) % pal.length];
          g.beginPath();
          g.moveTo((x + 1) * cw, y * ch);
          g.lineTo((x + 1) * cw, (y + 1) * ch);
          g.lineTo(x * cw + ((x + y) % 2 ? 0 : cw), (y + 1) * ch);
          g.closePath();
          g.fill();
        }
      }
    }
  }

  function makeImage(id) {
    const off = document.createElement("canvas");
    const size = isLarge() ? 1920 : 960;
    off.width = size;
    off.height = Math.round(size * 2 / 3);
    paintArt(off, off.width, off.height, id);
    return off;
  }

  function applyGrid(key) {
    const g = GRIDS[key] || GRIDS["4x4"];
    state.gridKey = key;
    state.cols = g.cols;
    state.rows = g.rows;
    const large = isLarge();
    slideNote.hidden = !large;
    slideLabel.classList.toggle("disabled", large);
    if (large && state.mode === "slide") {
      state.mode = "jigsaw";
      document.querySelector("input[name=mode][value=jigsaw]").checked = true;
    }
    const slideInput = document.querySelector("input[name=mode][value=slide]");
    slideInput.disabled = large;
  }

  function bestKey() {
    return `encaixe:${state.mode}:${state.gridKey}:${state.custom ? "custom" : state.art}`;
  }

  function loadBest() {
    bestEl.textContent = localStorage.getItem(bestKey()) || "—";
  }

  function saveBest() {
    const t = formatTime(state.elapsed);
    const prev = localStorage.getItem(bestKey());
    if (!prev || t < prev) localStorage.setItem(bestKey(), t);
    loadBest();
  }

  function formatTime(ms) {
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    return `${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  function renderThumbs() {
    thumbsEl.innerHTML = "";
    ARTS.forEach((art) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.title = art.name;
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", art.id === state.art && !state.custom ? "true" : "false");
      const mini = document.createElement("canvas");
      mini.width = 120;
      mini.height = 80;
      paintArt(mini, 120, 80, art.id);
      btn.appendChild(mini);
      btn.addEventListener("click", () => {
        state.art = art.id;
        state.custom = false;
        state.image = makeImage(art.id);
        renderThumbs();
        if (!state.running) previewIdle();
        loadBest();
      });
      thumbsEl.appendChild(btn);
    });
  }

  function layout() {
    const wrap = canvas.parentElement;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(640, Math.floor(wrap.clientWidth * dpr));
    canvas.height = Math.floor(canvas.width * 0.66);
    canvas.style.width = "100%";
    state.dirty = true;
  }

  function toLocal(ev) {
    const box = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - box.left) * (canvas.width / box.width),
      y: (ev.clientY - box.top) * (canvas.height / box.height)
    };
  }

  function worldFromScreen(pt) {
    return {
      x: pt.x / state.scale + state.camX,
      y: pt.y / state.scale + state.camY
    };
  }

  function setScaleAround(screen, next) {
    const w = worldFromScreen(screen);
    state.scale = Math.min(8, Math.max(0.12, next));
    state.camX = w.x - screen.x / state.scale;
    state.camY = w.y - screen.y / state.scale;
    state.dirty = true;
  }

  function fitCamera(padding = 1.35) {
    const worldW = state.boardW * padding;
    const worldH = state.boardH * padding;
    state.scale = Math.min(canvas.width / worldW, canvas.height / worldH);
    state.camX = (state.boardW - canvas.width / state.scale) / 2;
    state.camY = (state.boardH - canvas.height / state.scale) / 2;
    state.dirty = true;
  }

  function slideRect() {
    const pad = canvas.width * 0.04;
    const side = Math.min(canvas.width, canvas.height) - pad * 2;
    return { x: (canvas.width - side) / 2, y: (canvas.height - side) / 2, w: side, h: side };
  }

  function edge(p, x1, y1, x2, y2, tab, k) {
    if (tab === 0) {
      p.lineTo(x2, y2);
      return;
    }
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const ux = dx / len;
    const uy = dy / len;
    const vx = -uy * tab;
    const vy = ux * tab;
    const a = 0.32;
    const b = 0.5;
    p.lineTo(x1 + ux * len * a, y1 + uy * len * a);
    p.bezierCurveTo(
      x1 + ux * len * 0.38 + vx * k * 0.15,
      y1 + uy * len * 0.38 + vy * k * 0.15,
      x1 + ux * len * 0.38 + vx * k,
      y1 + uy * len * 0.38 + vy * k,
      x1 + ux * len * b + vx * k,
      y1 + uy * len * b + vy * k
    );
    p.bezierCurveTo(
      x1 + ux * len * 0.62 + vx * k,
      y1 + uy * len * 0.62 + vy * k,
      x1 + ux * len * 0.62 + vx * k * 0.15,
      y1 + uy * len * 0.62 + vy * k * 0.15,
      x1 + ux * len * (1 - a),
      y1 + uy * len * (1 - a)
    );
    p.lineTo(x2, y2);
  }

  function piecePath(cw, ch, tabs, tab) {
    const p = new Path2D();
    p.moveTo(0, 0);
    edge(p, 0, 0, cw, 0, tabs.top, tab);
    edge(p, cw, 0, cw, ch, tabs.right, tab);
    edge(p, cw, ch, 0, ch, tabs.bottom, tab);
    edge(p, 0, ch, 0, 0, tabs.left, tab);
    p.closePath();
    return p;
  }

  function buildTabs(cols, rows) {
    const rand = seeded((Date.now() % 99991) + cols * 17 + rows);
    const tabs = [];
    for (let r = 0; r < rows; r++) {
      tabs[r] = [];
      for (let c = 0; c < cols; c++) {
        tabs[r][c] = {
          top: r === 0 ? 0 : -tabs[r - 1][c].bottom,
          left: c === 0 ? 0 : -tabs[r][c - 1].right,
          right: c === cols - 1 ? 0 : rand() > 0.5 ? 1 : -1,
          bottom: r === rows - 1 ? 0 : rand() > 0.5 ? 1 : -1
        };
      }
    }
    return tabs;
  }

  function startJigsaw() {
    const cols = state.cols;
    const rows = state.rows;
    state.boardW = 1600;
    state.boardH = 1600 * (state.image.height / state.image.width);
    state.cw = state.boardW / cols;
    state.ch = state.boardH / rows;
    state.tab = Math.min(state.cw, state.ch) * 0.22;
    const tabs = buildTabs(cols, rows);
    const pieces = [];
    const index = new Array(cols * rows);
    let gid = 1;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const p = {
          i, r, c,
          gid: gid++,
          x: c * state.cw,
          y: r * state.ch,
          homeX: c * state.cw,
          homeY: r * state.ch,
          tabs: tabs[r][c],
          path: piecePath(state.cw, state.ch, tabs[r][c], state.tab),
          z: i
        };
        pieces.push(p);
        index[i] = p;
      }
    }
    scatter(pieces);
    state.pieces = pieces;
    state.index = index;
    state.nextGid = gid;
    fitCamera(isLarge() ? 2.1 : 1.55);
  }

  function scatter(pieces) {
    const marginX = state.boardW * (isLarge() ? 0.55 : 0.4);
    const marginY = state.boardH * (isLarge() ? 0.55 : 0.35);
    pieces.forEach((p) => {
      const side = Math.random();
      if (side < 0.5) {
        p.x = (Math.random() < 0.5 ? -marginX : state.boardW + 8) + Math.random() * (marginX - 8);
        p.y = -marginY * 0.2 + Math.random() * (state.boardH + marginY * 0.4);
      } else {
        p.x = -marginX * 0.2 + Math.random() * (state.boardW + marginX * 0.4);
        p.y = (Math.random() < 0.5 ? -marginY : state.boardH + 8) + Math.random() * (marginY - 8);
      }
    });
  }

  function solvableSlide(arr) {
    let inv = 0;
    const n = state.cols;
    for (let i = 0; i < arr.length; i++) {
      for (let j = i + 1; j < arr.length; j++) {
        if (arr[i] !== n * n - 1 && arr[j] !== n * n - 1 && arr[i] > arr[j]) inv++;
      }
    }
    const emptyRowFromBottom = n - Math.floor(arr.indexOf(n * n - 1) / n);
    if (n % 2 === 1) return inv % 2 === 0;
    return (emptyRowFromBottom % 2 === 0) === (inv % 2 === 1);
  }

  function startSlide() {
    const n = state.cols;
    const total = n * n;
    let tiles;
    do {
      tiles = [...Array(total).keys()];
      for (let i = tiles.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
      }
    } while (!solvableSlide(tiles) || tiles.every((v, i) => v === i));
    state.slide = tiles;
    state.empty = tiles.indexOf(total - 1);
  }

  function startGame() {
    layout();
    if (!state.image) state.image = makeImage(state.art);
    else if (!state.custom) state.image = makeImage(state.art);
    state.running = true;
    state.won = false;
    state.moves = 0;
    state.startedAt = performance.now();
    state.elapsed = 0;
    state.showPreview = false;
    state.drag = null;
    winEl.hidden = true;
    if (state.mode === "jigsaw") {
      hintLine.textContent = isLarge()
        ? "Arraste peças vizinhas para uni-las. Roda: zoom. Arraste o fundo: mover."
        : "Arraste cada peça até o contorno ou una peças vizinhas.";
      startJigsaw();
    } else {
      hintLine.textContent = "Clique ou toque numa peça vizinha do espaço vazio.";
      startSlide();
    }
    updateHud();
    state.dirty = true;
  }

  function uniqueGroups() {
    const set = new Set();
    state.pieces.forEach((p) => set.add(p.gid));
    return set.size;
  }

  function largestGroup() {
    const map = new Map();
    state.pieces.forEach((p) => map.set(p.gid, (map.get(p.gid) || 0) + 1));
    let max = 0;
    map.forEach((v) => { if (v > max) max = v; });
    return max;
  }

  function updateHud() {
    timerEl.textContent = formatTime(state.elapsed);
    movesEl.textContent = String(state.moves);
    if (state.mode === "jigsaw") {
      const total = pieceCount();
      progressEl.textContent = `${largestGroup()}/${total}`;
    } else {
      const n = state.cols * state.cols;
      const done = state.slide.filter((v, i) => v === i).length;
      progressEl.textContent = `${Math.min(done, n - 1)}/${n - 1}`;
    }
  }

  function win() {
    if (state.won) return;
    state.won = true;
    state.running = false;
    saveBest();
    winCopy.textContent = `Você montou ${pieceCount()} peças em ${formatTime(state.elapsed)} com ${state.moves} movimentos.`;
    winEl.hidden = false;
    document.getElementById("btn-again").focus();
    state.dirty = true;
  }

  function groupMembers(gid) {
    const out = [];
    const pieces = state.pieces;
    for (let i = 0; i < pieces.length; i++) {
      if (pieces[i].gid === gid) out.push(pieces[i]);
    }
    return out;
  }

  function raiseGroup(gid) {
    let z = 0;
    state.pieces.forEach((p) => { if (p.z > z) z = p.z; });
    groupMembers(gid).forEach((p, i) => { p.z = z + 1 + i; });
  }

  function tryMerge(gid) {
    const thresh = Math.min(state.cw, state.ch) * 0.28;
    let changed = true;
    while (changed) {
      changed = false;
      const members = groupMembers(gid);
      for (let m = 0; m < members.length; m++) {
        const p = members[m];
        const neigh = [
          p.c + 1 < state.cols ? state.index[p.r * state.cols + p.c + 1] : null,
          p.c - 1 >= 0 ? state.index[p.r * state.cols + p.c - 1] : null,
          p.r + 1 < state.rows ? state.index[(p.r + 1) * state.cols + p.c] : null,
          p.r - 1 >= 0 ? state.index[(p.r - 1) * state.cols + p.c] : null
        ];
        for (let n = 0; n < 4; n++) {
          const q = neigh[n];
          if (!q || q.gid === gid) continue;
          const ex = p.x + (q.c - p.c) * state.cw;
          const ey = p.y + (q.r - p.r) * state.ch;
          if (Math.hypot(q.x - ex, q.y - ey) > thresh) continue;
          const dx = ex - q.x;
          const dy = ey - q.y;
          const from = q.gid;
          const others = groupMembers(from);
          for (let i = 0; i < others.length; i++) {
            others[i].x += dx;
            others[i].y += dy;
            others[i].gid = gid;
          }
          changed = true;
        }
      }
    }
    const any = groupMembers(gid)[0];
    if (!any) return;
    const dx = any.homeX - any.x;
    const dy = any.homeY - any.y;
    if (Math.hypot(dx, dy) < thresh) {
      groupMembers(gid).forEach((p) => {
        p.x = p.homeX;
        p.y = p.homeY;
      });
    }
    if (uniqueGroups() === 1) {
      state.pieces.forEach((p) => {
        p.x = p.homeX;
        p.y = p.homeY;
      });
      win();
    }
  }

  function drawBoardGhost() {
    ctx.save();
    ctx.translate(-state.camX * state.scale, -state.camY * state.scale);
    ctx.scale(state.scale, state.scale);
    ctx.fillStyle = "rgba(243, 236, 225, 0.04)";
    ctx.fillRect(0, 0, state.boardW, state.boardH);
    ctx.globalAlpha = state.showHint || state.showPreview ? 0.35 : 0.12;
    ctx.drawImage(state.image, 0, 0, state.boardW, state.boardH);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(243, 236, 225, 0.28)";
    ctx.lineWidth = 2 / state.scale;
    ctx.strokeRect(0, 0, state.boardW, state.boardH);
    if (state.showHint) {
      ctx.strokeStyle = "rgba(201, 162, 39, 0.28)";
      ctx.lineWidth = 1 / state.scale;
      ctx.beginPath();
      for (let c = 1; c < state.cols; c++) {
        ctx.moveTo(c * state.cw, 0);
        ctx.lineTo(c * state.cw, state.boardH);
      }
      for (let r = 1; r < state.rows; r++) {
        ctx.moveTo(0, r * state.ch);
        ctx.lineTo(state.boardW, r * state.ch);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function visibleWorld() {
    return {
      x: state.camX - state.tab,
      y: state.camY - state.tab,
      w: canvas.width / state.scale + state.tab * 2,
      h: canvas.height / state.scale + state.tab * 2
    };
  }

  function drawJigsaw() {
    ctx.fillStyle = "#110e0c";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawBoardGhost();
    if (state.showPreview) {
      ctx.save();
      ctx.translate(-state.camX * state.scale, -state.camY * state.scale);
      ctx.scale(state.scale, state.scale);
      ctx.drawImage(state.image, 0, 0, state.boardW, state.boardH);
      ctx.restore();
      return;
    }
    const view = visibleWorld();
    const detailed = state.scale * state.cw > 14;
    const ordered = state.pieces.slice().sort((a, b) => a.z - b.z);
    const srcW = state.image.width / state.cols;
    const srcH = state.image.height / state.rows;
    ctx.save();
    ctx.translate(-state.camX * state.scale, -state.camY * state.scale);
    ctx.scale(state.scale, state.scale);
    for (let i = 0; i < ordered.length; i++) {
      const p = ordered[i];
      if (p.x + state.cw + state.tab < view.x || p.y + state.ch + state.tab < view.y) continue;
      if (p.x - state.tab > view.x + view.w || p.y - state.tab > view.y + view.h) continue;
      ctx.save();
      ctx.translate(p.x, p.y);
      if (!detailed) {
        ctx.drawImage(
          state.image,
          p.c * srcW, p.r * srcH, srcW, srcH,
          0, 0, state.cw, state.ch
        );
        ctx.strokeStyle = "rgba(0,0,0,0.35)";
        ctx.lineWidth = 1 / state.scale;
        ctx.strokeRect(0, 0, state.cw, state.ch);
      } else {
        ctx.clip(p.path);
        ctx.drawImage(state.image, -p.c * state.cw, -p.r * state.ch, state.boardW, state.boardH);
        ctx.restore();
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.strokeStyle = "rgba(20,12,8,0.55)";
        ctx.lineWidth = 1.4 / state.scale;
        ctx.stroke(p.path);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function drawSlide() {
    const rect = slideRect();
    ctx.fillStyle = "#110e0c";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(state.image, rect.x, rect.y, rect.w, rect.h);
    if (state.showPreview) return;
    const n = state.cols;
    const cw = rect.w / n;
    const ch = rect.h / n;
    const srcW = state.image.width / n;
    const srcH = state.image.height / n;
    ctx.fillStyle = "#110e0c";
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    state.slide.forEach((val, i) => {
      if (val === n * n - 1) return;
      const c = i % n;
      const r = Math.floor(i / n);
      const sc = val % n;
      const sr = Math.floor(val / n);
      const x = rect.x + c * cw;
      const y = rect.y + r * ch;
      ctx.drawImage(state.image, sc * srcW, sr * srcH, srcW, srcH, x + 2, y + 2, cw - 4, ch - 4);
      ctx.strokeStyle = "rgba(255,255,255,0.2)";
      ctx.strokeRect(x + 2, y + 2, cw - 4, ch - 4);
    });
  }

  function previewIdle() {
    layout();
    if (!state.image) state.image = makeImage(state.art);
    ctx.fillStyle = "#110e0c";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const pad = canvas.width * 0.08;
    const w = canvas.width - pad * 2;
    const h = w * (state.image.height / state.image.width);
    const y = (canvas.height - h) / 2;
    ctx.drawImage(state.image, pad, y, w, h);
  }

  function draw() {
    if (state.running && !state.won) {
      state.elapsed = performance.now() - state.startedAt;
      updateHud();
    }
    if (state.dirty || state.drag || state.pan) {
      if (state.running && state.mode === "jigsaw") drawJigsaw();
      else if (state.running && state.mode === "slide") drawSlide();
      else previewIdle();
      state.dirty = false;
    }
    requestAnimationFrame(draw);
  }

  function hitJigsaw(wx, wy) {
    const pad = state.tab;
    const list = state.pieces.slice().sort((a, b) => b.z - a.z);
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      if (wx < p.x - pad || wy < p.y - pad || wx > p.x + state.cw + pad || wy > p.y + state.ch + pad) continue;
      return p;
    }
    return null;
  }

  function neighborSlide(index) {
    const n = state.cols;
    const er = Math.floor(state.empty / n);
    const ec = state.empty % n;
    const r = Math.floor(index / n);
    const c = index % n;
    return (r === er && Math.abs(c - ec) === 1) || (c === ec && Math.abs(r - er) === 1);
  }

  function moveSlide(index) {
    if (!neighborSlide(index)) return;
    const tiles = state.slide.slice();
    [tiles[index], tiles[state.empty]] = [tiles[state.empty], tiles[index]];
    state.slide = tiles;
    state.empty = index;
    state.moves += 1;
    if (tiles.every((v, i) => v === i)) win();
    state.dirty = true;
  }

  canvas.addEventListener("pointerdown", (ev) => {
    if (!state.running || state.won) return;
    canvas.setPointerCapture(ev.pointerId);
    const pt = toLocal(ev);
    state.pointers.set(ev.pointerId, pt);
    if (state.pointers.size === 2) {
      const pts = [...state.pointers.values()];
      state.pinch = {
        dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
        scale: state.scale
      };
      state.drag = null;
      state.pan = null;
      return;
    }
    if (state.mode === "slide") {
      const rect = slideRect();
      const n = state.cols;
      const c = Math.floor((pt.x - rect.x) / (rect.w / n));
      const r = Math.floor((pt.y - rect.y) / (rect.h / n));
      if (c < 0 || r < 0 || c >= n || r >= n) return;
      moveSlide(r * n + c);
      return;
    }
    if (state.showPreview) return;
    const w = worldFromScreen(pt);
    const piece = hitJigsaw(w.x, w.y);
    if (piece && ev.button !== 1 && !ev.altKey) {
      raiseGroup(piece.gid);
      state.drag = {
        gid: piece.gid,
        dx: w.x,
        dy: w.y,
        origins: groupMembers(piece.gid).map((p) => ({ p, x: p.x, y: p.y }))
      };
      canvas.classList.add("dragging");
    } else {
      state.pan = { x: pt.x, y: pt.y, camX: state.camX, camY: state.camY };
    }
  });

  canvas.addEventListener("pointermove", (ev) => {
    if (!state.running) return;
    const pt = toLocal(ev);
    if (state.pointers.has(ev.pointerId)) state.pointers.set(ev.pointerId, pt);
    if (state.pinch && state.pointers.size === 2) {
      const pts = [...state.pointers.values()];
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      setScaleAround(mid, state.pinch.scale * (dist / Math.max(1, state.pinch.dist)));
      return;
    }
    if (state.drag) {
      const w = worldFromScreen(pt);
      const dx = w.x - state.drag.dx;
      const dy = w.y - state.drag.dy;
      state.drag.origins.forEach((o) => {
        o.p.x = o.x + dx;
        o.p.y = o.y + dy;
      });
      state.dirty = true;
    } else if (state.pan) {
      state.camX = state.pan.camX - (pt.x - state.pan.x) / state.scale;
      state.camY = state.pan.camY - (pt.y - state.pan.y) / state.scale;
      state.dirty = true;
    }
  });

  function endPointer(ev) {
    state.pointers.delete(ev.pointerId);
    if (state.pointers.size < 2) state.pinch = null;
    if (state.drag) {
      tryMerge(state.drag.gid);
      state.moves += 1;
      updateHud();
      state.drag = null;
      canvas.classList.remove("dragging");
      state.dirty = true;
    }
    state.pan = null;
  }

  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", endPointer);

  canvas.addEventListener("wheel", (ev) => {
    if (!state.running || state.mode !== "jigsaw") return;
    ev.preventDefault();
    const pt = toLocal(ev);
    const factor = ev.deltaY < 0 ? 1.12 : 1 / 1.12;
    setScaleAround(pt, state.scale * factor);
  }, { passive: false });

  document.querySelectorAll("input[name=mode]").forEach((el) => {
    el.addEventListener("change", () => {
      if (el.value === "slide" && isLarge()) {
        el.checked = false;
        document.querySelector("input[name=mode][value=jigsaw]").checked = true;
        state.mode = "jigsaw";
        return;
      }
      state.mode = el.value;
      state.running = false;
      loadBest();
      previewIdle();
      hintLine.textContent = "Embaralhe para começar neste modo.";
    });
  });

  document.querySelectorAll("input[name=grid]").forEach((el) => {
    el.addEventListener("change", () => {
      applyGrid(el.value);
      loadBest();
      if (!state.custom) state.image = makeImage(state.art);
      if (!state.running) previewIdle();
    });
  });

  document.getElementById("btn-start").addEventListener("click", startGame);
  document.getElementById("btn-hint").addEventListener("click", () => {
    state.showHint = !state.showHint;
    state.dirty = true;
  });
  document.getElementById("btn-preview").addEventListener("click", () => {
    state.showPreview = !state.showPreview;
    state.dirty = true;
  });
  document.getElementById("btn-again").addEventListener("click", () => {
    winEl.hidden = true;
    startGame();
  });
  document.getElementById("btn-zoom-in").addEventListener("click", () => {
    setScaleAround({ x: canvas.width / 2, y: canvas.height / 2 }, state.scale * 1.2);
  });
  document.getElementById("btn-zoom-out").addEventListener("click", () => {
    setScaleAround({ x: canvas.width / 2, y: canvas.height / 2 }, state.scale / 1.2);
  });
  document.getElementById("btn-fit").addEventListener("click", () => fitCamera(isLarge() ? 2.1 : 1.55));

  document.getElementById("file").addEventListener("change", (ev) => {
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      const off = document.createElement("canvas");
      off.width = isLarge() ? 1920 : 960;
      off.height = Math.round(off.width * 2 / 3);
      const g = off.getContext("2d");
      const scale = Math.max(off.width / img.width, off.height / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      g.drawImage(img, (off.width - dw) / 2, (off.height - dh) / 2, dw, dh);
      state.image = off;
      state.custom = true;
      renderThumbs();
      loadBest();
      if (!state.running) previewIdle();
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(file);
  });

  window.addEventListener("resize", () => {
    layout();
    if (!state.running) previewIdle();
  });

  applyGrid("4x4");
  renderThumbs();
  state.image = makeImage(state.art);
  layout();
  previewIdle();
  loadBest();
  requestAnimationFrame(draw);
})();
