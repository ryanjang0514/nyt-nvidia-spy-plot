// 읽기 진행 바
{
  const bar = document.getElementById('progress');
  const update = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
}

// 스크롤 스크럽 영상 — 페이지의 모든 .scrub 섹션에 적용
// 섹션을 지나가는 비율(0→1)을 영상 시간(0→끝)에 연결
{
  const EASE = 0.15; // 0~1, 작을수록 더 부드럽게(느리게) 따라감

  // ---- 손그림 주석 : 문구에 밑줄 두 번(data-annot="underline") 또는 동그라미(data-annot="circle") → 화살표가 일러스트로 ----
  function makeAnnot(fig) {
    const target = fig && fig.dataset.for && document.getElementById(fig.dataset.for);
    if (!target) return null;
    const mode = fig.dataset.annot || 'underline';
    const color = fig.classList.contains('left') ? 'green' : fig.classList.contains('blue') ? 'blue' : '';
    const body = target.closest('.article-body');
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'annot');
    const marks = mode === 'circle' ? [document.createElementNS(NS, 'path')] : [document.createElementNS(NS, 'path'), document.createElementNS(NS, 'path')];
    const line = document.createElementNS(NS, 'path'), head = document.createElementNS(NS, 'path');
    const paths = [...marks, line, head];
    if (color) paths.forEach(p => p.classList.add(color));
    svg.append(...paths); body.append(svg);
    // 각 선이 그려지는 구간 (t 0→1)
    const spans = mode === 'circle' ? [[0, 0.6], [0.62, 0.92], [0.92, 1]] : [[0, 0.28], [0.28, 0.52], [0.55, 0.9], [0.9, 1]];
    let L = paths.map(() => 1), last = -1;

    const wavy = (xa, ya, xb, yb, amp, ph) => {
      let d = '';
      for (let i = 0; i <= 40; i++) {
        const k = i / 40, x = xa + (xb - xa) * k, y = ya + (yb - ya) * k + amp * Math.sin(k * 7 + ph) + amp * 0.5 * Math.sin(k * 17 + ph * 2);
        d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      }
      return d;
    };

    const build = () => {
      const b = body.getBoundingClientRect();
      const rs = [...target.getClientRects()];
      const x0 = Math.min(...rs.map(r => r.left)) - b.left, x1 = Math.max(...rs.map(r => r.right)) - b.left;
      const y0 = Math.min(...rs.map(r => r.top)) - b.top, y1 = Math.max(...rs.map(r => r.bottom)) - b.top;
      let S;

      if (mode === 'circle') {
        const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, ry = (y1 - y0) / 2 + 9;
        const rx = Math.min((x1 - x0) / 2 + 16, cx + b.left - 8);
        const turns = 2.6, N = 220, a0 = -2.5, rot = -0.04;
        let d = '';
        for (let i = 0; i <= N; i++) {
          const k = i / N, a = a0 + k * turns * Math.PI * 2;
          const wob = 1 + 0.05 * Math.sin(a * 1.7 + 1.3) + 0.03 * Math.sin(a * 3.1 + 4.2);
          const x = rx * (1 + 0.07 * k) * wob * Math.cos(a), y = ry * (1 - 0.06 * k) * wob * Math.sin(a);
          const xr = x * Math.cos(rot) - y * Math.sin(rot), yr = x * Math.sin(rot) + y * Math.cos(rot);
          d += (i ? 'L' : 'M') + (cx + xr + 4 * Math.sin(k * 5)).toFixed(1) + ' ' + (cy + yr + 2 * Math.cos(k * 4)).toFixed(1);
        }
        marks[0].setAttribute('d', d);
        S = [cx + rx * 0.3, cy + ry * 1.05];
      } else {
        marks[0].setAttribute('d', wavy(x0 - 3, y1 + 1, x1 + 6, y1 - 1, 0.9, 0.4));
        marks[1].setAttribute('d', wavy(x0 + 2, y1 + 5, x1 + 2, y1 + 4, 1.1, 2.1));
        S = [x1 + 8, y1 + 4];
      }

      // 화살표 : 일러스트가 옆이면 옆으로, 아래면 아래로. 끝점은 얼굴과 안 겹치는 왼쪽 위 머리 옆
      const f = fig.getBoundingClientRect();
      const fx0 = f.left - b.left, fy0 = f.top - b.top, fw = f.width, fh = f.height;
      const below = fy0 > y1 && fx0 < x1;
      const leftSide = !below && fx0 + fw < x0;   // 일러스트가 왼쪽 여백
      let C1, C2, E;
      if (leftSide) {
        if (mode === 'circle') S = [x0 - 10, (y0 + y1) / 2 + 6];
        E = [fx0 + fw * 0.74, fy0 + fh * 0.3];
        C1 = [S[0] - 70, S[1] + 10];
        C2 = [E[0] + 70, E[1] - 40];
      } else if (!below) {
        E = color === 'blue' ? [fx0 + fw * 0.22, fy0 + fh * 0.4] : [fx0 + fw * 0.17, fy0 + fh * 0.3];
        C1 = color === 'blue' ? [S[0] + 30, S[1] + 60] : [S[0] + 70, S[1] + 6];   // 파랑은 문장 아래로 빠졌다가 오른쪽으로
        C2 = color === 'blue' ? [E[0] - 90, E[1] + 40] : [E[0] - 70, E[1] - 40];
      } else {
        E = mode === 'circle' ? [fx0 + fw * 0.12, fy0 + fh * 0.12] : color === 'blue' ? [fx0 + fw * 0.17, fy0 + fh * 0.12] : [fx0 + fw * 0.23, fy0 + fh * 0.17];
        C1 = [S[0] + 20, S[1] + 70];
        C2 = [E[0] - 50, E[1] - 60];
      }
      line.setAttribute('d', `M${S} C${C1} ${C2} ${E}`);
      const ang = Math.atan2(E[1] - C2[1], E[0] - C2[0]), hl = 13, spread = 0.5;
      const h1 = [E[0] - hl * Math.cos(ang - spread), E[1] - hl * Math.sin(ang - spread)];
      const h2 = [E[0] - hl * Math.cos(ang + spread), E[1] - hl * Math.sin(ang + spread)];
      head.setAttribute('d', `M${h1} L${E} L${h2}`);

      // 선 두께 = 일러스트 영상의 선 두께 (원본 720px 기준 2px → 화면에 그려지는 크기만큼)
      const sw = Math.max(0.8, (fw / 720) * 2);
      for (const p of paths) p.style.strokeWidth = sw;
      L = paths.map(p => p.getTotalLength());
      paths.forEach((p, i) => { p.style.strokeDasharray = L[i] + ' ' + L[i]; });
      last = -1;
    };

    const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
    const draw = t => {
      t = Math.min(1, Math.max(0, t));
      if (Math.abs(t - last) < 0.0005) return; last = t;
      paths.forEach((p, i) => { p.style.strokeDashoffset = L[i] * (1 - seg(t, ...spans[i])); });
    };
    build();
    return { build, draw };
  }

  // 섹션마다 단계(step) : 일러스트(영상) 하나당 한 단계. 고정 블록에 일러스트가 여럿이면 차례대로 (주석 → 영상) 진행
  const scrubs = [...document.querySelectorAll('.scrub')].map(section => {
    const hint = section.querySelector('.scrub-hint');
    const logo = section.querySelector('.masthead');
    const vStart = parseFloat(section.dataset.videoStart || 0); // 각 단계에서 이 지점부터 영상 재생 (그 전엔 주석 애니메이션)
    const figs = [...section.querySelectorAll('figure[data-for]')];
    const steps = (figs.length ? figs : [section]).map(el => {
      const video = el.querySelector('video');
      const st = { el, video, annot: el.tagName === 'FIGURE' ? makeAnnot(el) : null, target: 0, current: 0 };
      // iOS 사파리는 한 번 재생해야 프레임 이동이 됨
      video.addEventListener('loadedmetadata', () => {
        video.play().then(() => video.pause()).catch(() => {});
        onScroll();
      });
      return st;
    });
    steps.forEach(st => { st.g = parseInt(st.el.dataset && st.el.dataset.group || 0) || 0; });
    const groups = figs.length ? Math.max(...steps.map(st => st.g)) + 1 : 1;
    return { section, hint, logo, vStart, steps, groups, p: 0, ps: 0 };
  });
  const clamp01 = x => Math.min(1, Math.max(0, x));
  // 단계 i 안에서의 진행도 0→1
  const local = (s, p, i) => clamp01(p * s.groups - s.steps[i].g);  // 같은 data-group 일러스트는 동시에 진행

  // 섹션 안에서 얼마나 스크롤했는지 0~1 (고정되는 순간 0, 풀리는 순간 1)
  const progress = section => {
    const stage = section.querySelector('.scrub-stage');
    // 고정되지 않는 경우(좁은 화면) : 영상이 화면을 지나가는 동안 0→1
    if (getComputedStyle(stage).position !== 'sticky') {
      const v = section.querySelector('video').getBoundingClientRect();
      return Math.min(1, Math.max(0, (innerHeight - v.top) / (innerHeight + v.height)));
    }
    const stickyTop = parseFloat(getComputedStyle(stage).top) || 0;
    const r = section.getBoundingClientRect();
    const total = r.height - stage.offsetHeight;
    return total > 0 ? Math.min(1, Math.max(0, (stickyTop - r.top) / total)) : 0;
  };

  function onScroll() {
    for (const s of scrubs) {
      const p = progress(s.section);
      s.p = p;
      s.steps.forEach((st, i) => {
        const q = local(s, p, i);
        const vp = s.vStart && st.annot ? clamp01((q - s.vStart) / (1 - s.vStart)) : q;
        if (st.video.duration) st.target = vp * st.video.duration;
      });
      if (s.hint) s.hint.classList.toggle('gone', p > 0.02);
      if (s.logo) s.logo.classList.toggle('gone', p >= 0.97); // 영상 끝나기 직전 로고 사라짐
    }
  }

  const tick = () => {
    for (const s of scrubs) {
      s.ps += (s.p - s.ps) * EASE;
      s.steps.forEach((st, i) => {
        const q = local(s, s.ps, i);
        if (st.annot) st.annot.draw(q / (s.vStart || 1));
        if (!st.video.duration) return;
        st.current += (st.target - st.current) * EASE;
        if (Math.abs(st.video.currentTime - st.current) > 0.01) st.video.currentTime = st.current;
      });
    }
    requestAnimationFrame(tick);
  };

  // 좁은 화면 : 고정 블록(.pin)이 화면보다 길면, 옆 영상이 화면 세로 가운데에 오는 지점에서 고정되도록 top 계산
  const narrow = matchMedia('(max-width: 1239px)');
  const placePins = () => {
    for (const section of document.querySelectorAll('.scrub.pin')) {
      const stage = section.querySelector('.scrub-stage');
      const fig = section.querySelector('figure');
      // 여백에 떠 있는 일러스트가 블록 밖으로 넘쳐 잘리지 않도록, 블록 높이를 일러스트 끝까지 늘림
      const pb = stage.querySelector('.article-body');
      const allFigs = [...section.querySelectorAll('figure')];
      // 모바일 : 일러스트가 여럿이면 문단 밑 같은 줄에 나란히 (왼쪽 첫 번째, 오른쪽 두 번째)
      allFigs.forEach(f => { f.style.position = f.style.top = f.style.left = f.style.width = f.style.margin = f.style.maxWidth = ''; });
      // 데스크톱 : 같은 쪽 여백의 일러스트끼리 겹치면 아래로 밀기
      if (!narrow.matches) {
        const sides = { l: [], r: [] };
        allFigs.forEach(f => { if (getComputedStyle(f).position === 'absolute') sides[f.classList.contains('left') ? 'l' : 'r'].push(f); });
        for (const list of Object.values(sides)) {
          let bottom = -Infinity;
          for (const f of list) { if (f.offsetTop < bottom + 20) f.style.top = (bottom + 20) + 'px'; bottom = f.offsetTop + f.offsetHeight; }
        }
      }
      if (narrow.matches && allFigs.length > 1) {
        const n = allFigs.length, gap = 4, w = (100 - gap * (n - 1)) / n;
        const f0 = allFigs[0];
        Object.assign(f0.style, { width: w + '%', maxWidth: 'none', margin: '12px 0 32px' });
        allFigs.slice(1).forEach((f, i) => Object.assign(f.style, { position: 'absolute', top: f0.offsetTop + 'px', left: (w + gap) * (i + 1) + '%', width: w + '%', maxWidth: 'none', margin: '0' }));
      }
      if (pb) {
        pb.style.minHeight = '';
        const abs = allFigs.filter(f => getComputedStyle(f).position === 'absolute');
        if (abs.length) pb.style.minHeight = Math.max(...abs.map(f => f.offsetTop + f.offsetHeight + 24)) + 'px';
      }
      if (!narrow.matches || !fig) { stage.style.removeProperty('--pin-top'); continue; }
      // 주석 대상 문구가 있으면 문구~일러스트 전체가 화면 가운데 오도록, 없으면 일러스트만 가운데
      const st = stage.getBoundingClientRect().top, fr = fig.getBoundingClientRect();
      const mk = fig.dataset.for ? document.getElementById(fig.dataset.for) : null;
      let top = mk ? Math.min(mk.getBoundingClientRect().top, fr.top) : fr.top;
      // 블록 전체가 화면에 들어가면 블록 맨 위부터 보이게
      const first = stage.querySelector('.article-body > *').getBoundingClientRect().top;
      if (fr.bottom - first + 80 <= innerHeight) top = first;
      const h = fr.bottom - top;
      stage.style.setProperty('--pin-top', Math.round(Math.max(64, (innerHeight - h) / 2) - (top - st)) + 'px');
    }
    for (const s of scrubs) for (const st of s.steps) if (st.annot) st.annot.build();
    onScroll();
  };

  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', placePins);
  addEventListener('load', placePins);
  if (document.fonts) document.fonts.ready.then(placePins);
  placePins();
  requestAnimationFrame(tick);
}

// 텍스트 hover : 마우스 주위 글자는 엔비디아 그린으로 빛나고, 커서 주변에서 작은 핑크 하트들이 피어오름
{
  const SEL = '.article-body p, .article-header p, .headline, .mobile-dek p, figcaption, .dateline, .topbar-in > *, .end p';
  const RX = 70, RY = 28;      // 빛나는 범위(가로, 세로 px)
  const wrapped = new WeakMap();

  // 글자 하나하나를 <span class="ch">로 감싸기 (처음 마우스가 올라갈 때 한 번)
  const wrap = el => {
    if (wrapped.has(el)) return wrapped.get(el);
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    const chars = [];
    for (const n of nodes) {
      const f = document.createDocumentFragment();
      for (const c of n.textContent) {
        if (/\s/.test(c)) { f.append(c); continue; }
        const s = document.createElement('span'); s.className = 'ch'; s.textContent = c;
        s._on = 0; f.append(s); chars.push(s);
      }
      n.replaceWith(f);
    }
    wrapped.set(el, chars);
    return chars;
  };

  // 핑크 하트 : 텍스트 위에서 마우스를 움직이면 커서 주변에 작은 하트들이 생겨 위로 떠오르며 사라짐
  const HEART_GAP = 45;        // 하트가 생기는 간격(ms) — 작을수록 많이
  let lastHeart = 0;
  const hearts = (x, y) => {
    const now = performance.now();
    if (now - lastHeart < HEART_GAP) return;
    lastHeart = now;
    const n = 1 + (Math.random() < 0.4 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const h = document.createElement('span');
      h.className = 'heart';
      h.textContent = '\u2665';
      const size = 8 + Math.random() * 8;
      h.style.left = (x + (Math.random() - 0.5) * 36) + 'px';
      h.style.top = (y + (Math.random() - 0.5) * 18) + 'px';
      h.style.fontSize = size + 'px';
      h.style.setProperty('--dx', ((Math.random() - 0.5) * 50).toFixed(1) + 'px');
      h.style.setProperty('--dy', (-40 - Math.random() * 50).toFixed(1) + 'px');
      h.style.setProperty('--rot', ((Math.random() - 0.5) * 50).toFixed(1) + 'deg');
      h.style.animationDuration = (0.9 + Math.random() * 0.6).toFixed(2) + 's';
      h.addEventListener('animationend', () => h.remove());
      document.body.append(h);
    }
  };

  const lit = new Set();
  let mx = -1e4, my = -1e4, raf = 0, active = null;

  const update = () => {
    raf = 0;
    const now = performance.now();
    const near = new Set();
    if (active) {
      for (const s of wrapped.get(active) || []) {
        const r = s.getBoundingClientRect();
        const dx = (r.left + r.width / 2 - mx) / RX, dy = (r.top + r.height / 2 - my) / RY;
        if (dx * dx + dy * dy <= 1) near.add(s);
      }
    }
    for (const s of near) {
      if (!s._on) { s._on = now; s.classList.add('g'); lit.add(s); }
    }
    for (const s of lit) if (!near.has(s)) { s._on = 0; s.classList.remove('g', 'm', 'r'); lit.delete(s); }
    raf = 0;
  };

  if (matchMedia('(hover: hover)').matches) {
    addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      const t = e.target.closest && e.target.closest(SEL);
      if (t) { wrap(t); active = t; hearts(e.clientX, e.clientY); } else active = null;
      if (!raf) raf = requestAnimationFrame(update);
    }, { passive: true });
    document.addEventListener('mouseleave', () => { active = null; if (!raf) raf = requestAnimationFrame(update); });
  }
}

// 칩 이동 경로 : Nvidia → Inspur → Megaspeed → Alibaba (+ 중국 밀수 의심 경로, 젠슨–앨리스 관계선)
// 글자는 index.html의 <script id="route-data"> JSON에서 읽음 (편집 모드에서 클릭해서 수정 가능)
{
  const sec = document.querySelector('.route');
  const dataEl = document.getElementById('route-data');
  if (sec && dataEl) {
    const D = JSON.parse(dataEl.textContent);
    const stage = sec.querySelector('.route-stage');
    const svg = sec.querySelector('.route-svg');
    const stepEl = sec.querySelector('.route-step');
    const NS = 'http://www.w3.org/2000/svg';
    const GREEN = '#9be22d', RED = '#f01a23', EASE = 0.15;
    const COL = { green: GREEN, red: RED, white: '#fff' };
    const mk = (tag, attrs = {}, parent = svg) => {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs) e.setAttribute(k, attrs[k]);
      if (parent) parent.append(e);
      return e;
    };
    // 편집 가능한 SVG 글자 : data-k = JSON 안의 경로 (예: nodes.2.sub.0)
    const txt = (attrs, parent, key, value) => { const t = mk('text', attrs, parent); t.textContent = value; t.dataset.k = key; return t; };
    const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));

    // 타임라인 (섹션 진행도 기준)
    const T = { a: [.05, .2], b: [.25, .4], cnt: [.42, .56], c: [.58, .7], d: [.73, .84], arc: [.87, .97] };
    const SHOW = [0, .19, .39, .68, .83];   // 각 노드 라벨이 나타나는 시점

    let R = null, p = 0, ps = -1, stepIdx = -1;

    // 화면 크기에 맞춰 SVG 전체를 다시 만듦 (가로 화면 = 가로 배치, 세로 화면 = 세로 배치)
    const build = () => {
      const w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      svg.replaceChildren();
      const port = h > w;
      const u = port ? Math.min(w / 390, h / 760) : Math.min(w / 1440, h / 820);
      const px = v => Math.max(v * 0.75, Math.min(v * 1.25, v * u));
      const nmS = px(port ? 22 : 30), sbS = px(port ? 12 : 14), ctS = px(port ? 30 : 46);
      svg.style.setProperty('--nm', nmS + 'px');
      svg.style.setProperty('--sb', sbS + 'px');
      svg.style.setProperty('--ct', ctS + 'px');

      // 배경 : 회로 기판 점 격자
      const defs = mk('defs');
      const pat = mk('pattern', { id: 'rt-grid', width: 24, height: 24, patternUnits: 'userSpaceOnUse' }, defs);
      mk('circle', { cx: 12, cy: 12, r: 1, fill: 'rgba(255,255,255,.09)' }, pat);
      mk('rect', { width: w, height: h, fill: 'url(#rt-grid)' });
      const grad = mk('linearGradient', { id: 'rt-rel', gradientUnits: 'userSpaceOnUse' }, defs);
      mk('stop', { offset: 0, 'stop-color': GREEN }, grad);
      mk('stop', { offset: 1, 'stop-color': RED }, grad);

      // 노드 위치와 트레이스 경로
      let P, dPts, arcA, arcB, arcC1, arcC2;
      if (!port) {
        const y = h * .56, xs = [.13, .38, .63, .87].map(k => k * w);
        P = xs.map(x => [x, y]);
        const split = [xs[2] + w * .1, y], Y4 = h * .8;
        P.push([split[0] + (Y4 - y), Y4]);
        dPts = [P[2], split, P[4]];
        arcA = [xs[0], y - nmS - 44]; arcB = [xs[2], y - nmS - 44];
        const top = y - h * .3;
        arcC1 = [arcA[0] + w * .06, top]; arcC2 = [arcB[0] - w * .06, top];
      } else {
        const x0 = w * .2, ys = [.2, .33, .46, .61].map(k => k * h);
        P = ys.map(yy => [x0, yy]);
        P.push([x0, h * .73]);
        const L = x0 - 16;
        dPts = [P[2], [L, P[2][1] + 16], [L, P[4][1] - 16], P[4]];
        arcA = [w - 46, ys[0] - 4]; arcB = [w - 46, ys[2] - 4];
        arcC1 = [w - 6, arcA[1] + 30]; arcC2 = [w - 6, arcB[1] - 30];
      }
      grad.setAttribute('x1', arcA[0]); grad.setAttribute('y1', arcA[1]);
      grad.setAttribute('x2', arcB[0]); grad.setAttribute('y2', arcB[1]);
      const poly = pts => 'M' + pts.map(q => q.map(v => v.toFixed(1)).join(' ')).join(' L');

      // 트레이스 : a, b = 칩(실선) / c = 연산력(흐르는 펄스) / d = 밀수 의심(점선)
      const sw = port ? 2 : 2.5;

      // 힌트 : 앞으로 그려질 선과 점을 미리 흐릿한 회색으로 (글자는 스크롤해야 나옴)
      const GHOST = 'rgba(255,255,255,.16)';
      const ghost = (d, dash) => { const g = mk('path', { d, fill: 'none', stroke: GHOST, 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); if (dash) g.setAttribute('stroke-dasharray', dash); return g; };
      ghost(poly([P[0], P[1]])); ghost(poly([P[1], P[2]])); ghost(poly([P[2], P[3]])); ghost(poly(dPts), '6 7');
      const trace = (d, color, opa = 1) => mk('path', { d, fill: 'none', stroke: color, 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: opa });
      const a = trace(poly([P[0], P[1]]), '#fff');
      const b = trace(poly([P[1], P[2]]), '#fff');
      const c = trace(poly([P[2], P[3]]), RED, .35);
      const cp = trace(poly([P[2], P[3]]), RED);
      cp.setAttribute('stroke-width', sw + 1.5); cp.setAttribute('stroke-dasharray', '2 14');
      const cmask = mk('mask', { id: 'rt-cmask', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: w, height: h }, defs);
      const cm = mk('path', { d: poly([P[2], P[3]]), fill: 'none', stroke: '#fff', 'stroke-width': sw + 8, 'stroke-linecap': 'round' }, cmask);
      cp.setAttribute('mask', 'url(#rt-cmask)');
      const mask = mk('mask', { id: 'rt-dmask', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: w, height: h }, defs);
      const dm = mk('path', { d: poly(dPts), fill: 'none', stroke: '#fff', 'stroke-width': sw + 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, mask);
      const d = trace(poly(dPts), RED);
      d.setAttribute('stroke-dasharray', '6 7'); d.setAttribute('mask', 'url(#rt-dmask)');

      // 젠슨–앨리스 관계선 : 주석과 같은 손그림 느낌 (살짝 흔들리는 곡선)
      let ad = '';
      for (let i = 0; i <= 60; i++) {
        const k = i / 60, m = 1 - k;
        const x = m*m*m*arcA[0] + 3*m*m*k*arcC1[0] + 3*m*k*k*arcC2[0] + k*k*k*arcB[0];
        const yv = m*m*m*arcA[1] + 3*m*m*k*arcC1[1] + 3*m*k*k*arcC2[1] + k*k*k*arcB[1];
        const wob = 1.4 * Math.sin(k * 9 + .7) + .8 * Math.sin(k * 23);
        ad += (i ? 'L' : 'M') + (x + (port ? wob : 0)).toFixed(1) + ' ' + (yv + (port ? 0 : wob)).toFixed(1);
      }
      ghost(ad);
      [arcA, arcB].forEach(q => mk('circle', { cx: q[0], cy: q[1], r: 3, fill: GHOST }));
      const arc = mk('path', { d: ad, fill: 'none', stroke: 'url(#rt-rel)', 'stroke-width': sw, 'stroke-linecap': 'round' });
      const arcDots = [arcA, arcB].map((q, i) => mk('circle', { cx: q[0], cy: q[1], r: 3, fill: i ? RED : GREEN, opacity: 0 }));

      const draws = [a, b, c, dm, arc, cm].map(el => { const L = el.getTotalLength(); el.style.strokeDasharray = L + ' ' + L; el.style.strokeDashoffset = L; return { el, L }; });

      // 노드 + 라벨
      const nodes = D.nodes.map((n, i) => {
        const [x, y] = P[i];
        const color = COL[n.color] || '#fff';
        const gr = mk('circle', { cx: x, cy: y, r: port ? 7 : 9, fill: '#000', stroke: GHOST, 'stroke-width': sw });  // 힌트 점
        if (n.dashed) gr.setAttribute('stroke-dasharray', '3 3');
        const ring = mk('circle', { cx: x, cy: y, r: port ? 7 : 9, fill: '#000', stroke: color, 'stroke-width': sw, opacity: i ? 0 : 1 });
        if (n.dashed) ring.setAttribute('stroke-dasharray', '3 3');
        const g = mk('g', { class: 'lbl' });
        let tx, ty, anchor;
        if (port) { tx = x + 20; ty = y + nmS * .35; anchor = 'start'; }
        else if (i === 4) { tx = x; ty = y + nmS + 20; anchor = 'middle'; }
        else { tx = x; ty = y - 26; anchor = 'middle'; }
        const nm = txt({ x: tx, y: ty, class: 'nm', 'text-anchor': anchor }, g, `nodes.${i}.name`, n.name);
        if (color !== '#fff') nm.style.fill = color;
        const sy = port || i === 4 ? ty + sbS * 1.6 : y + 26 + sbS;
        n.sub.forEach((s, j) => txt({ x: tx, y: sy + j * sbS * 1.35, class: 'sb', 'text-anchor': anchor }, g, `nodes.${i}.sub.${j}`, s));
        if (n.tag) txt({ x: tx, y: sy + n.sub.length * sbS * 1.35 + sbS * .5, class: 'tg', 'text-anchor': anchor }, g, `nodes.${i}.tag`, n.tag);
        let q = null;
        if (n.dashed) { q = mk('text', { x, y: y + sbS * .38, class: 'sb', 'text-anchor': 'middle' }); q.textContent = '?'; q.style.fill = RED; q.style.opacity = 0; }
        return { ring, g, q };
      });

      // 카운터 (Megaspeed 아래)
      const cg = mk('g', { class: 'lbl' });
      const [mx, my] = P[2];
      const cx = port ? mx + 20 : mx, cyy = port ? my + sbS * 4.6 + ctS * .8 : my + 26 + sbS * 3.2 + ctS * .8, ca = port ? 'start' : 'middle';
      const ct = txt({ x: cx, y: cyy, class: 'ct', 'text-anchor': ca }, cg, 'amount', '$0.0B');
      txt({ x: cx, y: cyy + sbS * 1.5, class: 'sb', 'text-anchor': ca }, cg, 'counterSub', D.counterSub);

      // 관계선 이름표
      const rg = mk('g', { class: 'lbl' });
      const people = [[arcA, 'jensen', GREEN], [arcB, 'alice', RED]];
      if (!port) {
        people.forEach(([q, k, col]) => { txt({ x: q[0], y: q[1] + sbS + 6, class: 'who', 'text-anchor': 'middle' }, rg, k, D[k]).style.fill = col; });
        txt({ x: (arcA[0] + arcB[0]) / 2, y: arcA[1] * .25 + arcC1[1] * .75 - 12, class: 'rel', 'text-anchor': 'middle' }, rg, 'rel', D.rel);
      } else {
        people.forEach(([q, k, col]) => { txt({ x: q[0] - 8, y: q[1] - 8, class: 'who', 'text-anchor': 'end' }, rg, k, D[k]).style.fill = col; });
        const my2 = (arcA[1] + arcB[1]) / 2;
        txt({ x: w - 34, y: my2, class: 'rel', 'text-anchor': 'middle', 'dominant-baseline': 'central', transform: `rotate(90 ${w - 34} ${my2})` }, rg, 'rel', D.rel);
      }

      // 칩 (엔비디아 그린, 다리 달린 사각형)
      const s = port ? 9 : 11;
      const chip = mk('g', { class: 'chip' });
      for (let k = -1; k <= 1; k++) for (const [dx, dy, ex, ey] of [[-s, k * s * .55, -s - 5, k * s * .55], [s, k * s * .55, s + 5, k * s * .55], [k * s * .55, -s, k * s * .55, -s - 5], [k * s * .55, s, k * s * .55, s + 5]])
        mk('line', { x1: dx, y1: dy, x2: ex, y2: ey, stroke: GREEN, 'stroke-width': 1.5 }, chip);
      mk('rect', { x: -s, y: -s, width: 2 * s, height: 2 * s, rx: 2, fill: GREEN }, chip);
      mk('rect', { x: -s * .45, y: -s * .45, width: s * .9, height: s * .9, fill: 'none', stroke: '#000', 'stroke-width': 1.2 }, chip);

      R = { draws, nodes, chip, a, b, cp, ct, cg, rg, arcDots };
      if (ps >= 0) render(ps, true);
    };

    const render = (t, force) => {
      if (!R) return;
      const { draws, nodes, chip, a, b, ct, cg, rg, arcDots } = R;
      const f = [seg(t, ...T.a), seg(t, ...T.b), seg(t, ...T.c), seg(t, ...T.d), seg(t, ...T.arc)];
      f.push(f[2]);
      draws.forEach((o, i) => { o.el.style.strokeDashoffset = o.L * (1 - f[i]); });
      nodes.forEach((o, i) => {
        const on = t >= SHOW[i];
        o.g.classList.toggle('on', on);
        o.ring.setAttribute('opacity', on ? 1 : 0);
        if (o.q) o.q.style.opacity = on ? 1 : 0;
      });
      // 칩 위치 : a 경로 → b 경로 → Megaspeed에 머묾
      const path = f[1] > 0 ? b : a, L = path.getTotalLength();
      const pt = path.getPointAtLength(L * (f[1] > 0 ? f[1] : f[0]));
      chip.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
      // 카운터
      const k = seg(t, ...T.cnt), ek = 1 - Math.pow(1 - k, 3);
      cg.classList.toggle('on', t >= T.cnt[0] - .01);
      ct.textContent = '$' + (Number(D.amount) * ek).toFixed(1) + 'B';
      rg.classList.toggle('on', f[4] > .6);
      arcDots.forEach((dot, i) => dot.setAttribute('opacity', (i ? f[4] > .98 : f[4] > 0) ? 1 : 0));
      // 아래 설명 문장 (편집 중인 문장은 건드리지 않음)
      let si = 0; D.steps.forEach(([at], i) => { if (t >= at) si = i; });
      if ((si !== stepIdx || force) && document.activeElement !== stepEl) {
        const changed = si !== stepIdx;
        stepIdx = si;
        clearTimeout(stepEl._t);
        if (!changed) { stepEl.textContent = D.steps[si][1]; return; }
        stepEl.classList.add('out');
        stepEl._t = setTimeout(() => { stepEl.textContent = D.steps[si][1]; stepEl.classList.remove('out'); }, 250);
      }
    };

    const progress = () => {
      const r = sec.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(stage).top) || 0;
      const total = r.height - stage.offsetHeight;
      return total > 0 ? Math.min(1, Math.max(0, (top - r.top) / total)) : 0;
    };

    let dash = 0, lastNow = 0;
    const tick = now => {
      p = progress();
      if (ps < 0) ps = p;
      ps += (p - ps) * EASE;
      render(ps);
      // 연산력 펄스는 시간에 따라 계속 흐름
      if (R && now - lastNow < 100) { dash -= (now - lastNow) * 0.03; R.cp.style.strokeDashoffset = dash; }
      lastNow = now;
      requestAnimationFrame(tick);
    };

    let rz = 0;
    addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(build); });
    if (document.fonts) document.fonts.ready.then(build);
    build();
    stepEl.textContent = D.steps[0][1]; stepIdx = 0;
    requestAnimationFrame(tick);
  }
}


// CHEAT 네온 배경 : 문단이 화면 가운데쯤 오면 영상 fade in + 처음부터 반복 재생.
// 화면 밖으로 완전히 나가면 리셋 → 다시 스크롤해서 오면 다시 재생
{
  for (const band of document.querySelectorAll('.neon-band')) {
    const v = band.querySelector('video');
    let played = false;
    const reset = () => { v.pause(); v.currentTime = 0; v.classList.remove('on'); played = false; };
    // 스크롤 방향 기록 : 위에서 아래로 내려오며 만날 때만 fade in, 아래에서 올라오며 만나면 바로 보임
    let lastY = scrollY, dir = 1;
    addEventListener('scroll', () => { const y = scrollY; if (y !== lastY) dir = y > lastY ? 1 : -1; lastY = y; }, { passive: true });
    const start = () => {
      if (played) return; played = true;
      v.currentTime = 0;
      if (dir < 0) { v.style.transition = 'none'; v.classList.add('on'); v.offsetWidth; v.style.transition = ''; }
      else v.classList.add('on');
      v.play().catch(() => {});
    };
    v.loop = true;  // 화면에 있는 동안 계속 반복 재생
    new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) start(); }, { threshold: 0.5 }).observe(band);
    // 영상 영역과 겹치는 다른 문단·캡션에 그림자 클래스
    const mark = () => {
      // 영상 범위 : 네온 문단 조금 위에서 시작해 data-neon-end 문단 끝까지 (위 사진과 덜 겹치게)
      const end = document.querySelector('[data-neon-end]');
      if (end) {
        const br = band.getBoundingClientRect(), er = end.getBoundingClientRect();
        const top = -Math.min(innerHeight * 0.18, 160);
        const bottom = er.bottom - br.top + innerHeight * 0.12;
        Object.assign(v.style, { top: top + 'px', height: (bottom - top) + 'px', translate: '0 0' });
      }
      const vr = v.getBoundingClientRect();
      for (const el of document.querySelectorAll('.article-body p, figcaption, .article-body h2')) {
        const r = el.getBoundingClientRect();
        el.classList.toggle('over-neon', r.bottom > vr.top && r.top < vr.bottom);
      }
    };
    addEventListener('resize', mark); addEventListener('load', mark);
    if (document.fonts) document.fonts.ready.then(mark);
    mark();
    new IntersectionObserver(es => { for (const e of es) if (!e.isIntersecting) reset(); }, { threshold: 0 }).observe(band);
  }
}
