import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOutreach } from '../context/OutreachContext';
import { buzz, prefersReducedMotion } from '../utils/geometry';

const START = 1950;
const END = 2027;

const ANCHORS = [
  { year: 1953, tag: 'DISCOVERED', text: 'DNA double helix', shape: 'cookie9', color: '#14b8a6' },
  { year: 1961, tag: 'LAUNCHED', text: 'First human in space', shape: 'sunny', color: '#f5b921' },
  { year: 1969, tag: 'LANDED', text: 'Moon landing', shape: 'burst', color: '#ff6d4f' },
  { year: 1973, tag: 'FIRST CALL', text: 'Mobile phone', shape: 'puffy', color: '#c084fc' },
  { year: 1983, tag: 'SWITCHED ON', text: 'Internet', shape: 'gem', color: '#4b39e8' },
  { year: 1989, tag: 'INVENTED', text: 'World Wide Web', shape: 'flower', color: '#6d28d9' },
  { year: 1998, tag: 'FOUNDED', text: 'Google', shape: 'clover4', color: '#2b7fff' },
  { year: 2004, tag: 'LAUNCHED', text: 'Facebook', shape: 'bun', color: '#4b39e8' },
  { year: 2007, tag: 'LAUNCHED', text: 'iPhone', shape: 'diamond', color: '#64748b' },
  { year: 2010, tag: 'LAUNCHED', text: 'Instagram', shape: 'flower', color: '#a855f7' },
  { year: 2016, tag: 'LAUNCHED', text: 'TikTok', shape: 'softburst', color: '#17152b' },
  { year: 2022, tag: 'LAUNCHED', text: 'ChatGPT', shape: 'puffydiamond', color: '#7c3aed' },
];

const STOPS = [
  { year: START, shape: 'arch', color: '#7c6bff' },
  ...ANCHORS,
  { year: END, shape: 'cookie12', color: '#4b39e8' },
].map((s) => ({
  ...s,
  rgb: [
    parseInt(s.color.slice(1, 3), 16),
    parseInt(s.color.slice(3, 5), 16),
    parseInt(s.color.slice(5, 7), 16),
  ] as [number, number, number],
}));

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const smoothstep = (t: number) => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};
const mixRgb = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => {
  const c = clamp(t, 0, 1);
  return [
    Math.round(a[0] + (b[0] - a[0]) * c),
    Math.round(a[1] + (b[1] - a[1]) * c),
    Math.round(a[2] + (b[2] - a[2]) * c),
  ];
};
const rgbCss = (rgb: [number, number, number], alpha?: number) =>
  alpha === undefined ? `rgb(${rgb[0]},${rgb[1]},${rgb[2]})` : `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`;

function shapePoint(name: string, theta: number): [number, number] {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  let r = 1;
  switch (name) {
    case 'arch': {
      const ax = Math.sign(c) * Math.pow(Math.abs(c), 0.55) * 1.04;
      let ay = Math.sign(s) * Math.pow(Math.abs(s), 0.55) * 0.98;
      if (ay > 0.68) ay = 0.68 + (ay - 0.68) * 0.25;
      return [ax, ay];
    }
    case 'bun': {
      const bx = c * 1.05;
      let by = s * 0.95;
      if (by > 0.28) by = 0.28 + (by - 0.28) * 0.22;
      return [bx, by];
    }
    case 'cookie9': r = 0.94 + 0.07 * Math.cos(9 * theta); break;
    case 'cookie12': r = 0.94 + 0.06 * Math.cos(12 * theta); break;
    case 'sunny': r = 0.86 + 0.22 * Math.pow(Math.abs(Math.cos(4 * theta)), 0.55); break;
    case 'burst': r = 0.8 + 0.3 * Math.pow(Math.abs(Math.cos(6 * theta)), 0.45); break;
    case 'softburst': r = 0.88 + 0.16 * Math.pow(Math.abs(Math.cos(5 * theta)), 0.7); break;
    case 'puffy': r = 0.93 + 0.1 * Math.cos(5 * theta); break;
    case 'flower': r = 0.9 + 0.15 * Math.sin(6 * theta); break;
    case 'clover4': r = 0.84 + 0.2 * Math.cos(4 * theta); break;
    case 'gem': {
      const sector = Math.PI / 4;
      const a = (((theta + sector / 2) % sector) + sector) % sector - sector / 2;
      r = Math.cos(sector / 2) / Math.cos(a);
      break;
    }
    case 'diamond': r = 1.02 / (Math.abs(c) + Math.abs(s)); break;
    case 'puffydiamond': r = 0.96 / Math.pow(Math.abs(c) + Math.abs(s), 0.72); break;
    default: r = 1;
  }
  return [c * r, s * r];
}

class Spring {
  value: number;
  target: number;
  velocity = 0;
  stiffness: number;
  damping: number;
  constructor(value: number, stiffness: number, damping: number) {
    this.value = value;
    this.target = value;
    this.stiffness = stiffness;
    this.damping = damping;
  }
  set(t: number) { this.target = t; }
  update(dt: number) {
    const steps = Math.max(1, Math.ceil(dt / 0.008));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      const force = -this.stiffness * (this.value - this.target) - this.damping * this.velocity;
      this.velocity += force * h;
      this.value += this.velocity * h;
    }
    if (Math.abs(this.value - this.target) < 0.001 && Math.abs(this.velocity) < 0.001) {
      this.value = this.target;
      this.velocity = 0;
    }
  }
}

export function OnboardingGoalPage() {
  const navigate = useNavigate();
  const { goal, setGoal } = useOutreach();

  const screenRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLElement | null>(null);
  const shapeSvgRef = useRef<SVGSVGElement | null>(null);
  const shapePathRef = useRef<SVGPathElement | null>(null);
  const clockDotsRef = useRef<SVGGElement | null>(null);
  const hourHandRef = useRef<SVGLineElement | null>(null);
  const minuteHandRef = useRef<SVGLineElement | null>(null);
  const handTrailRef = useRef<SVGPathElement | null>(null);
  const dropletsRef = useRef<HTMLDivElement | null>(null);
  const anchorSlotRef = useRef<HTMLDivElement | null>(null);
  const finalQuestionRef = useRef<HTMLDivElement | null>(null);
  const questionRef = useRef<HTMLParagraphElement | null>(null);
  const rulerRef = useRef<HTMLElement | null>(null);
  const ticksRef = useRef<HTMLCanvasElement | null>(null);
  const yearsRef = useRef<HTMLDivElement | null>(null);
  const markerRef = useRef<HTMLDivElement | null>(null);
  const answerWrapRef = useRef<HTMLDivElement | null>(null);
  const answerShellRef = useRef<HTMLDivElement | null>(null);
  const answerFillRef = useRef<HTMLSpanElement | null>(null);
  const answerRef = useRef<HTMLTextAreaElement | null>(null);
  const submitRef = useRef<HTMLButtonElement | null>(null);
  const answerDropletsRef = useRef<HTMLSpanElement | null>(null);
  const statusRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    const screen = screenRef.current;
    const stage = stageRef.current;
    const shapeSvg = shapeSvgRef.current;
    const shapePath = shapePathRef.current;
    const clockDotsBox = clockDotsRef.current;
    const hourHand = hourHandRef.current;
    const minuteHand = minuteHandRef.current;
    const handTrail = handTrailRef.current;
    const droplets = dropletsRef.current;
    const anchorSlot = anchorSlotRef.current;
    const finalQuestion = finalQuestionRef.current;
    const question = questionRef.current;
    const ruler = rulerRef.current;
    const ticksCanvas = ticksRef.current;
    const yearsBox = yearsRef.current;
    const marker = markerRef.current;
    const answerWrap = answerWrapRef.current;
    const answerShell = answerShellRef.current;
    const answerFill = answerFillRef.current;
    const answer = answerRef.current;
    const answerSubmit = submitRef.current;
    const answerDroplets = answerDropletsRef.current;
    const status = statusRef.current;
    if (
      !screen || !stage || !shapeSvg || !shapePath || !clockDotsBox ||
      !hourHand || !minuteHand || !handTrail || !droplets || !anchorSlot ||
      !finalQuestion || !question || !ruler || !ticksCanvas || !yearsBox ||
      !marker || !answerWrap || !answerShell || !answerFill || !answer ||
      !answerSubmit || !answerDroplets || !status
    ) return;

    const ticksCtx = ticksCanvas.getContext('2d');
    if (!ticksCtx) return;

    const reduced = prefersReducedMotion();
    const isDark = () => document.documentElement.classList.contains('gl-dark');
    const words = Array.from(question.querySelectorAll<HTMLElement>('.tl-word'));

    // Build dynamic anchor labels
    const anchorEls = ANCHORS.map((a) => {
      const el = document.createElement('div');
      el.className = 'tl-anchor-label';
      el.innerHTML =
        `<span class="tl-small">${a.year} · ${a.tag}</span>` +
        `<span class="tl-main"><span class="tl-dot" style="background:${a.color}"></span>${a.text}</span>`;
      anchorSlot.insertBefore(el, finalQuestion);
      return { ...a, el };
    });

    // Build year elements
    const yearEls: Array<{ year: number; el: HTMLDivElement; pop: number; visible: boolean }> = [];
    for (let y = 1948; y <= 2029; y++) {
      const yEl = document.createElement('div');
      yEl.className = 'tl-year';
      yEl.textContent = String(y);
      yearsBox.appendChild(yEl);
      yearEls.push({ year: y, el: yEl, pop: 0, visible: false });
    }

    // Build clock dots
    const clockDots: SVGCircleElement[] = [];
    for (let d = 0; d < 12; d++) {
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('r', d % 3 === 0 ? '4.4' : '3');
      clockDotsBox.appendChild(dot);
      clockDots.push(dot);
    }

    function spawnDroplets(container: HTMLElement | null, colors: string[], count: number, distance: number) {
      if (reduced || !container) return;
      for (let i = 0; i < count; i++) {
        const node = document.createElement('span');
        node.className = 'tl-droplet';
        const size = 4 + Math.random() * 3.5;
        node.style.width = size + 'px';
        node.style.height = size + 'px';
        node.style.background = colors[i % colors.length];
        container.appendChild(node);
        const angle = ((-165 + (330 / Math.max(1, count - 1)) * i + (Math.random() * 26 - 13)) * Math.PI) / 180;
        const dist = distance * (0.78 + Math.random() * 0.45);
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist;
        const anim = node.animate(
          [
            { transform: 'translate(-50%,-50%) scale(.35) rotate(0deg)', opacity: 0, offset: 0 },
            { opacity: 1, offset: 0.18 },
            { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 11}px)) scale(.12) rotate(70deg)`, opacity: 0, offset: 1 },
          ],
          { duration: 580 + Math.random() * 180, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' }
        );
        anim.onfinish = () => node.remove();
      }
    }

    function currentSegment(pos: number) {
      for (let i = 0; i < STOPS.length - 1; i++) {
        if (pos <= STOPS[i + 1].year) {
          const a = STOPS[i];
          const b = STOPS[i + 1];
          const p = smoothstep((pos - (b.year - 2.4)) / 2.4);
          return { a, b, p };
        }
      }
      const last = STOPS[STOPS.length - 1];
      return { a: last, b: last, p: 0 };
    }

    function morphedPoint(seg: ReturnType<typeof currentSegment>, theta: number): [number, number] {
      const pa = shapePoint(seg.a.shape, theta);
      const pb = shapePoint(seg.b.shape, theta);
      return [pa[0] + (pb[0] - pa[0]) * seg.p, pa[1] + (pb[1] - pa[1]) * seg.p];
    }

    const MAX_VEL = 56;
    const ACCEL = 115;
    const DECEL = 95;
    const BRAKE = 16.5;

    let pos = reduced || goal.trim().length > 0 ? END : START;
    let vel = 0;
    let target = END;
    let mode: 'hold' | 'auto' | 'drag' | 'snap' | 'landed' | 'idle' =
      reduced || goal.trim().length > 0 ? 'landed' : 'hold';
    const holdUntil = performance.now() + 420;
    let landed = false;
    let lastFloor = Math.floor(pos);
    let lastNearest = Math.round(pos);
    let captionTimers: number[] = [];
    let hourLen = 46;
    let minuteLen = 64;
    let answerFocused = false;
    let keyboardSeenOpen = false;
    let rafId = 0;
    let alive = true;

    const intro = new Spring(reduced ? 1 : 0, 260, 32);
    const shapePop = new Spring(0, 190, 25);
    const markerDip = new Spring(0, 320, 31);
    const inputIntro = new Spring(reduced ? 1 : 0, 260, 32);
    const inputFill = new Spring(reduced ? 1 : 0, 220, 30);

    const spacing = () => clamp(ruler.clientWidth * 0.22, 72, 92);

    const fitAnswerHeight = () => {
      if (!answerFocused) {
        answerShell.style.height = '64px';
        answer.scrollTop = 0;
        return;
      }
      const needed = clamp(Math.max(128, answer.scrollHeight), 128, 176);
      answerShell.style.height = needed + 'px';
      answer.style.overflowY = answer.scrollHeight > 176 ? 'auto' : 'hidden';
    };

    const expandAnswer = () => {
      answerFocused = true;
      answerShell.classList.add('is-expanded');
      fitAnswerHeight();
    };
    const shrinkAnswer = () => {
      answerFocused = false;
      answerShell.classList.remove('is-expanded');
      fitAnswerHeight();
    };
    const activateAnswer = () => {
      answerShell.classList.add('is-active');
      answer.disabled = false;
      answerSubmit.disabled = false;
      inputIntro.set(1);
      inputFill.set(1);
    };
    const deactivateAnswer = () => {
      answerShell.classList.remove('is-active');
      if (document.activeElement === answer) answer.blur();
      shrinkAnswer();
      answer.disabled = true;
      answerSubmit.disabled = true;
      inputIntro.set(0);
      inputFill.set(0);
    };

    const clearCaption = () => {
      captionTimers.forEach((id) => window.clearTimeout(id));
      captionTimers = [];
    };
    const resetQuestion = () => {
      clearCaption();
      finalQuestion.classList.remove('is-visible');
      finalQuestion.setAttribute('aria-hidden', 'true');
      question.classList.remove('is-settled');
      words.forEach((w) => w.classList.remove('is-active', 'is-done'));
    };
    const startCaption = () => {
      resetQuestion();
      finalQuestion.classList.add('is-visible');
      finalQuestion.setAttribute('aria-hidden', 'false');
      status.textContent = 'What does success mean for you in 2027?';
      if (reduced || goal.trim().length > 0) {
        words.forEach((w) => w.classList.add('is-done'));
        question.classList.add('is-settled');
        activateAnswer();
        return;
      }
      const delays = [60, 250, 440, 760, 950, 1140, 1330];
      const holds = [230, 230, 360, 230, 230, 230, 280];
      words.forEach((w, i) => {
        captionTimers.push(window.setTimeout(() => w.classList.add('is-active'), delays[i]));
        captionTimers.push(window.setTimeout(() => {
          w.classList.remove('is-active');
          w.classList.add('is-done');
        }, delays[i] + holds[i]));
      });
      captionTimers.push(window.setTimeout(() => {
        question.classList.add('is-settled');
        shapePop.velocity = 6;
        spawnDroplets(droplets, ['#4b39e8', '#7c3aed', '#a855f7', '#ff6d4f'], 9, 76);
      }, 1660));
      captionTimers.push(window.setTimeout(activateAnswer, 1900));
    };

    const setLanded = (value: boolean) => {
      if (value === landed) return;
      landed = value;
      if (value) {
        shapePop.velocity = 5;
        markerDip.velocity = -3;
        startCaption();
      } else {
        resetQuestion();
        deactivateAnswer();
      }
    };

    let dragging = false;
    let dragLastX = 0;
    let dragLastT = 0;
    let dragVel = 0;

    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement)?.closest('button, textarea, .tl-answer-wrap, a')) return;
      dragging = true;
      mode = 'drag';
      dragLastX = e.clientX;
      dragLastT = performance.now();
      dragVel = 0;
      if (landed) setLanded(false);
      try { screen.setPointerCapture(e.pointerId); } catch {}
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const now = performance.now();
      const dx = e.clientX - dragLastX;
      const dt = Math.max(1, now - dragLastT) / 1000;
      const dYear = -dx / spacing();
      pos += dYear;
      if (pos < START - 0.3) pos = START - 0.3 + (pos - (START - 0.3)) * 0.3;
      if (pos > END + 0.2) pos = END + 0.2 + (pos - (END + 0.2)) * 0.3;
      dragVel = dragVel * 0.65 + (dYear / dt) * 0.35;
      vel = clamp(dragVel, -16, 16);
      dragLastX = e.clientX;
      dragLastT = now;
    };
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      target = clamp(Math.round(pos + vel * 0.1), START, END);
      mode = 'snap';
    };
    const onKeyDown = (e: KeyboardEvent) => {
      let next: number | null = null;
      if (e.key === 'ArrowRight') next = clamp(Math.round(pos) + 1, START, END);
      if (e.key === 'ArrowLeft') next = clamp(Math.round(pos) - 1, START, END);
      if (e.key === 'Home') next = START;
      if (e.key === 'End') next = END;
      if (next !== null) {
        e.preventDefault();
        target = next;
        mode = 'snap';
        if (landed && next !== END) setLanded(false);
      }
    };
    const onAnswerInput = () => {
      setGoal(answer.value);
      fitAnswerHeight();
    };
    const onAnswerBlur = () => {
      keyboardSeenOpen = false;
      shrinkAnswer();
    };
    const onSubmitDown = (e: PointerEvent) => e.preventDefault();
    const onSubmitClick = () => {
      const cleaned = answer.value.trim();
      if (!cleaned) {
        answer.focus();
        buzz('detent');
        return;
      }
      setGoal(cleaned);
      answerSubmit.classList.add('is-submitted');
      shapePop.velocity = 6;
      buzz('swooshUp');
      spawnDroplets(answerDroplets, ['#4b39e8', '#7c3aed', '#a855f7', '#ff6d4f'], 8, 54);
      answer.blur();
      window.setTimeout(() => {
        navigate('/onboarding/niche');
      }, reduced ? 80 : 420);
    };

    const onVisualViewport = () => {
      const vv = window.visualViewport;
      if (!vv) return;
      const keyboardHeight = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      if (keyboardHeight > 120) {
        keyboardSeenOpen = true;
        answerWrap.style.transform = `translateY(${-keyboardHeight}px)`;
      } else {
        answerWrap.style.transform = '';
        if (keyboardSeenOpen && document.activeElement === answer) {
          keyboardSeenOpen = false;
          answer.blur();
        }
      }
    };

    screen.addEventListener('pointerdown', onPointerDown);
    screen.addEventListener('pointermove', onPointerMove);
    screen.addEventListener('pointerup', endDrag);
    screen.addEventListener('pointercancel', endDrag);
    ruler.addEventListener('keydown', onKeyDown);
    answer.addEventListener('focus', expandAnswer);
    answer.addEventListener('blur', onAnswerBlur);
    answer.addEventListener('input', onAnswerInput);
    answerSubmit.addEventListener('pointerdown', onSubmitDown);
    answerSubmit.addEventListener('click', onSubmitClick);
    window.visualViewport?.addEventListener('resize', onVisualViewport);
    window.visualViewport?.addEventListener('scroll', onVisualViewport);

    const sizeTicksCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = ruler.clientWidth;
      const h = 64;
      ticksCanvas.width = Math.round(w * dpr);
      ticksCanvas.height = Math.round(h * dpr);
      ticksCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    window.addEventListener('resize', sizeTicksCanvas);
    sizeTicksCanvas();

    const drawTicks = (sp: number) => {
      const w = ruler.clientWidth;
      const h = 64;
      const cx = w / 2;
      const lineY = 14;
      const dark = isDark();
      const baseInk = dark ? '244,243,255' : '23,21,43';
      ticksCtx.clearRect(0, 0, w, h);

      const baseGrad = ticksCtx.createLinearGradient(0, 0, w, 0);
      baseGrad.addColorStop(0, `rgba(${baseInk},0)`);
      baseGrad.addColorStop(0.18, `rgba(${baseInk},.22)`);
      baseGrad.addColorStop(0.82, `rgba(${baseInk},.22)`);
      baseGrad.addColorStop(1, `rgba(${baseInk},0)`);
      ticksCtx.fillStyle = baseGrad;
      ticksCtx.fillRect(0, lineY, w, 1);

      const centerGrad = ticksCtx.createLinearGradient(cx - 95, 0, cx + 95, 0);
      centerGrad.addColorStop(0, dark ? 'rgba(132,117,255,0)' : 'rgba(75,57,232,0)');
      centerGrad.addColorStop(0.3, dark ? 'rgba(132,117,255,.95)' : 'rgba(75,57,232,.95)');
      centerGrad.addColorStop(0.7, dark ? 'rgba(132,117,255,.95)' : 'rgba(75,57,232,.95)');
      centerGrad.addColorStop(1, dark ? 'rgba(132,117,255,0)' : 'rgba(75,57,232,0)');
      ticksCtx.fillStyle = centerGrad;
      ticksCtx.fillRect(cx - 95, lineY - 1, 190, 3);

      const halfYears = (cx + 30) / sp;
      const first = Math.ceil((pos - halfYears) * 12) / 12;
      const last = pos + halfYears;
      for (let at = first; at <= last; at += 1 / 12) {
        const months = Math.round(at * 12);
        const isYear = months % 12 === 0;
        const isQuarter = months % 3 === 0;
        const year = Math.round(at);
        const isDecade = isYear && year % 10 === 0;
        const x = cx + (at - pos) * sp;
        const edge = Math.pow(clamp(1 - Math.abs(x - cx) / cx, 0, 1), 0.65);
        if (edge <= 0.01) continue;
        const tickH = isDecade ? 22 : isYear ? 16 : isQuarter ? 11 : 7;
        const tickW = isDecade ? 3 : isYear ? 2.4 : 1.5;
        const alpha = edge * (isDecade ? 0.62 : isYear ? 0.5 : isQuarter ? 0.36 : 0.24);
        ticksCtx.fillStyle = `rgba(${baseInk},${alpha.toFixed(3)})`;
        ticksCtx.fillRect(x - tickW / 2, lineY + 1, tickW, tickH);
      }
    };

    const startTime = performance.now();
    let lastTime = startTime;

    const frame = (now: number) => {
      if (!alive) return;
      const dt = clamp((now - lastTime) / 1000, 0.001, 0.033);
      lastTime = now;
      const elapsed = now - startTime;
      const dark = isDark();

      if (elapsed > 120) intro.set(1);
      intro.update(dt);
      shapePop.update(dt);
      markerDip.update(dt);
      inputIntro.update(dt);
      inputFill.update(dt);

      if (mode === 'hold' && now >= holdUntil) mode = 'auto';

      if (mode === 'auto') {
        const remaining = END - pos;
        let desired = Math.min(MAX_VEL, Math.sqrt(2 * BRAKE * Math.max(remaining, 0)));
        let nearestAnchor = Infinity;
        ANCHORS.forEach((a) => { nearestAnchor = Math.min(nearestAnchor, Math.abs(a.year - pos)); });
        const anchorCap = 14 + 34 * smoothstep(nearestAnchor / 2.6);
        desired = Math.min(desired, anchorCap);
        if (vel < desired) vel = Math.min(desired, vel + ACCEL * dt);
        else vel = Math.max(desired, vel - DECEL * dt);
        pos += vel * dt;
        if (pos >= END || (remaining < 0.02 && vel < 0.9)) {
          pos = END;
          vel = 0;
          mode = 'landed';
          setLanded(true);
        }
      } else if (mode === 'snap') {
        const steps = Math.max(1, Math.ceil(dt / 0.008));
        const h = dt / steps;
        for (let i = 0; i < steps; i++) {
          const force = 70 * (target - pos) - 17 * vel;
          vel += force * h;
          pos += vel * h;
        }
        if (Math.abs(pos - target) < 0.01 && Math.abs(vel) < 0.06) {
          pos = target;
          vel = 0;
          mode = target === END ? 'landed' : 'idle';
          if (target === END) setLanded(true);
        }
      }

      const floor = Math.floor(pos);
      if (floor !== lastFloor) {
        if (!reduced && Math.abs(vel) < 10) {
          markerDip.velocity = -2.2;
          const crossed = vel > 0 ? floor : floor + 1;
          yearEls.forEach((item) => { if (item.year === crossed) item.pop = 1; });
        }
        lastFloor = floor;
      }
      const nearest = clamp(Math.round(pos), START, END);
      if (nearest !== lastNearest) {
        lastNearest = nearest;
        ruler.setAttribute('aria-valuenow', String(nearest));
      }

      const sp = spacing();
      const speed = Math.abs(vel);
      const halfW = ruler.clientWidth / 2 + 90;
      const bgX = -((pos * 16) % 90);
      screen.style.backgroundPosition = `${bgX}px 0, ${bgX}px 0, ${bgX * 0.6}px 0, ${bgX * 0.6}px 0`;

      const iv = intro.value;
      stage.style.opacity = String(clamp(iv * 1.5, 0, 1));
      stage.style.transform = `translateY(${22 * (1 - iv)}px)`;
      ruler.style.opacity = String(clamp(iv * 1.5, 0, 1));
      anchorSlot.style.opacity = String(clamp(iv * 1.5, 0, 1));

      // Morph shape
      const seg = currentSegment(pos);
      const R = 78;
      let d = '';
      const POINTS = 160;
      for (let p = 0; p <= POINTS; p++) {
        const theta = (p / POINTS) * Math.PI * 2;
        const pt = morphedPoint(seg, theta);
        const px = 100 + pt[0] * R;
        const py = 100 + pt[1] * R;
        d += (p === 0 ? 'M' : 'L') + px.toFixed(1) + ' ' + py.toFixed(1);
      }
      shapePath.setAttribute('d', d + 'Z');
      const shapeRgb = mixRgb(seg.a.rgb, seg.b.rgb, seg.p);
      shapePath.setAttribute('fill', rgbCss(mixRgb(shapeRgb, dark ? [18, 18, 28] : [255, 255, 255], 0.78)));
      shapePath.setAttribute('stroke', rgbCss(shapeRgb));

      const pop = shapePop.value;
      shapeSvg.style.transform = `scale(${1 + 0.06 * pop},${1 + 0.06 * pop})`;

      for (let di = 0; di < 12; di++) {
        const dTheta = ((di * 30 - 90) * Math.PI) / 180;
        const dPt = morphedPoint(seg, dTheta);
        const dMag = Math.hypot(dPt[0], dPt[1]) * R;
        const dRad = Math.max(34, dMag - 14);
        clockDots[di].setAttribute('cx', (100 + Math.cos(dTheta) * dRad).toFixed(1));
        clockDots[di].setAttribute('cy', (100 + Math.sin(dTheta) * dRad).toFixed(1));
        clockDots[di].setAttribute('fill', rgbCss(shapeRgb, di % 3 === 0 ? 0.95 : 0.55));
      }

      const yearsIn = pos - START;
      const minuteAngle = yearsIn * 120 - 180;
      const hourAngle = yearsIn * 10 - 180;
      const radiusAt = (angleDeg: number) => {
        const th = ((angleDeg - 90) * Math.PI) / 180;
        const pt2 = morphedPoint(seg, th);
        return Math.hypot(pt2[0], pt2[1]) * R;
      };
      const targetMinuteLen = clamp(radiusAt(minuteAngle) - 16, 38, 66);
      const targetHourLen = clamp(radiusAt(hourAngle) - 24, 30, 48);
      minuteLen += (targetMinuteLen - minuteLen) * Math.min(1, dt * 14);
      hourLen += (targetHourLen - hourLen) * Math.min(1, dt * 14);

      minuteHand.setAttribute('y2', (100 - minuteLen).toFixed(1));
      hourHand.setAttribute('y2', (100 - hourLen).toFixed(1));
      minuteHand.setAttribute('transform', `rotate(${minuteAngle.toFixed(2)} 100 100)`);
      hourHand.setAttribute('transform', `rotate(${hourAngle.toFixed(2)} 100 100)`);

      const trailDeg = clamp(speed * 3.4, 0, 130);
      if (trailDeg > 4 && !reduced) {
        const tr = minuteLen - 3;
        const a0 = ((minuteAngle - trailDeg) * Math.PI) / 180;
        const a1 = (minuteAngle * Math.PI) / 180;
        const x0 = 100 + Math.sin(a0) * tr, y0 = 100 - Math.cos(a0) * tr;
        const x1 = 100 + Math.sin(a1) * tr, y1 = 100 - Math.cos(a1) * tr;
        handTrail.setAttribute(
          'd',
          `M${x0.toFixed(1)} ${y0.toFixed(1)} A${tr.toFixed(1)} ${tr.toFixed(1)} 0 ${trailDeg > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`
        );
        handTrail.setAttribute('stroke', rgbCss(shapeRgb));
        handTrail.setAttribute('opacity', clamp(speed * 0.012, 0, 0.4).toFixed(3));
      } else {
        handTrail.setAttribute('opacity', '0');
      }

      anchorEls.forEach((a) => {
        const dist = a.year - pos;
        const ad = Math.abs(dist);
        let opacity = clamp(1.18 - ad * 0.78, 0, 1);
        if (landed) opacity = 0;
        a.el.style.opacity = String(opacity);
        a.el.style.transform = `translateX(${dist * sp * 0.92}px) translateY(${ad * 5}px) scale(${1 - Math.min(ad, 1) * 0.06})`;
        a.el.style.filter = ad > 0.05 ? `blur(${Math.min(ad * 1.6, 2.6).toFixed(2)}px)` : 'none';
      });

      drawTicks(sp);

      const yearDark: [number, number, number] = dark ? [244, 243, 255] : [23, 21, 43];
      const yearLight: [number, number, number] = dark ? [108, 108, 128] : [182, 180, 196];
      yearEls.forEach((item) => {
        const dist = item.year - pos;
        const x = dist * sp;
        if (Math.abs(x) > halfW) {
          if (item.visible) { item.el.style.opacity = '0'; item.visible = false; }
          return;
        }
        item.visible = true;
        const ad = Math.abs(dist);
        item.pop = Math.max(0, item.pop - dt * 3.4);
        const readFactor = item.year % 10 === 0 ? 1 : item.year % 5 === 0 ? 0.8 : clamp(1.18 - speed * 0.028, 0.18, 1);
        const scale = 1.1 - Math.min(ad, 2) * 0.09 + item.pop * 0.07;
        item.el.style.opacity = String(clamp(1.06 - ad * 0.42, 0.07, 1) * readFactor);
        item.el.style.color = rgbCss(mixRgb(yearDark, yearLight, clamp(ad * 0.85, 0, 1)));
        item.el.style.fontWeight = ad < 0.5 ? '800' : '620';
        item.el.style.transform = `translateX(calc(-50% + ${x}px)) scale(${scale},${scale})`;
      });

      marker.style.transform = `translateX(-50%) translateY(${markerDip.value * 4}px)`;

      const cv = clamp(inputIntro.value, 0, 1);
      answerShell.style.opacity = (0.42 + 0.58 * cv).toFixed(3);
      answerShell.style.transform = `translateY(${18 * (1 - cv)}px) scale(${0.97 + 0.03 * cv},${0.94 + 0.06 * cv})`;
      answerFill.style.transform = `scaleX(${clamp(inputFill.value, 0, 1)})`;

      rafId = requestAnimationFrame(frame);
    };

    if (reduced || goal.trim().length > 0) {
      mode = 'landed';
      setLanded(true);
    }
    rafId = requestAnimationFrame(frame);

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      clearCaption();
      screen.removeEventListener('pointerdown', onPointerDown);
      screen.removeEventListener('pointermove', onPointerMove);
      screen.removeEventListener('pointerup', endDrag);
      screen.removeEventListener('pointercancel', endDrag);
      ruler.removeEventListener('keydown', onKeyDown);
      answer.removeEventListener('focus', expandAnswer);
      answer.removeEventListener('blur', onAnswerBlur);
      answer.removeEventListener('input', onAnswerInput);
      answerSubmit.removeEventListener('pointerdown', onSubmitDown);
      answerSubmit.removeEventListener('click', onSubmitClick);
      window.removeEventListener('resize', sizeTicksCanvas);
      window.visualViewport?.removeEventListener('resize', onVisualViewport);
      window.visualViewport?.removeEventListener('scroll', onVisualViewport);
      anchorEls.forEach((a) => a.el.remove());
      yearEls.forEach((y) => y.el.remove());
      clockDots.forEach((c) => c.remove());
    };
  }, []);

  return (
    <main className="tl-screen" ref={screenRef}>
      <section className="tl-stage" ref={stageRef} aria-hidden="true">
        <div className="tl-shape-wrap">
          <svg className="tl-shape-svg" ref={shapeSvgRef} viewBox="0 0 200 200">
            <path ref={shapePathRef} d="" fill="#ede9fe" stroke="#4b39e8" strokeWidth="3" strokeLinejoin="round" />
            <g ref={clockDotsRef} />
            <path ref={handTrailRef} d="" fill="none" stroke="#4b39e8" strokeWidth="9" strokeLinecap="round" opacity="0" />
            <line ref={hourHandRef} x1="100" y1="112" x2="100" y2="58" stroke="#4b39e8" strokeWidth="13" strokeLinecap="round" />
            <line ref={minuteHandRef} className="tl-minute-hand" x1="100" y1="114" x2="100" y2="38" stroke="#17152b" strokeWidth="9" strokeLinecap="round" />
            <circle cx="100" cy="100" r="10" fill="#a855f7" stroke="#17152b" strokeWidth="3" />
          </svg>
          <div className="tl-droplets" ref={dropletsRef} />
        </div>
      </section>

      <div className="tl-anchor-slot" ref={anchorSlotRef}>
        <div className="tl-final-question" ref={finalQuestionRef} aria-hidden="true">
          <p className="tl-question" ref={questionRef}>
            <span className="tl-word">What</span>{' '}
            <span className="tl-word">does</span>{' '}
            <span className="tl-word success">success</span>{' '}
            <span className="tl-word">mean</span>{' '}
            <span className="tl-word">for</span>{' '}
            <span className="tl-word">you</span>{' '}
            <span className="tl-word">in</span>
          </p>
        </div>
      </div>

      <section
        className="tl-ruler-wrap"
        ref={rulerRef}
        tabIndex={0}
        role="slider"
        aria-label="Year"
        aria-valuemin={1950}
        aria-valuemax={2027}
        aria-valuenow={1950}
      >
        <canvas className="tl-ticks" ref={ticksRef} />
        <div ref={yearsRef} />
        <div className="tl-marker" ref={markerRef} />
      </section>

      <div className="tl-answer-wrap" ref={answerWrapRef}>
        <div className="tl-answer-shell" ref={answerShellRef}>
          <span className="tl-answer-fill" ref={answerFillRef} aria-hidden="true" />
          <textarea
            ref={answerRef}
            className="tl-answer"
            rows={1}
            defaultValue={goal}
            placeholder="Type here"
            aria-label="What does success mean for you in 2027?"
            disabled
          />
          <button
            ref={submitRef}
            className="tl-clover-submit"
            type="button"
            aria-label="Continue"
            disabled
          >
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <g fill="#4b39e8">
                <ellipse cx="24" cy="13" rx="11" ry="13" />
                <ellipse cx="35" cy="24" rx="13" ry="11" />
                <ellipse cx="24" cy="35" rx="11" ry="13" />
                <ellipse cx="13" cy="24" rx="13" ry="11" />
                <circle cx="24" cy="24" r="11" />
              </g>
              <path
                className="tl-icon-arrow"
                d="M24 31V17M17.5 23.5L24 17l6.5 6.5"
                fill="none"
                stroke="#ffffff"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                className="tl-icon-check"
                d="M17 24.5l4.5 4.5L31 19.5"
                fill="none"
                stroke="#ffffff"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <span className="tl-answer-droplets" ref={answerDropletsRef} aria-hidden="true" />
        </div>
      </div>

      <p className="sr-only" ref={statusRef} aria-live="polite" />
    </main>
  );
}
