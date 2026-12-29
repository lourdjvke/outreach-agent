export const MORPH_SHAPES: Array<[number, number]> = [
  [4, 0.16],
  [9, 0.08],
  [6, 0.13],
  [12, 0.07],
  [3, 0.1],
];

export function polyClip(k: number, a: number): string {
  const pts = Array.from({ length: 72 }, (_, i) => {
    const t = (i / 72) * 6.2832;
    const r = (50 * (1 + a * Math.cos(k * t))) / (1 + a);
    return `${(50 + r * Math.cos(t)).toFixed(2)}% ${(50 + r * Math.sin(t)).toFixed(2)}%`;
  });
  return `polygon(${pts.join(',')})`;
}

export function morphTipPath(x: number, t: number): string {
  const i = Math.floor(t) % MORPH_SHAPES.length;
  const f = t % 1;
  const m = f * f * (3 - 2 * f);
  const A = MORPH_SHAPES[i];
  const B = MORPH_SHAPES[(i + 1) % MORPH_SHAPES.length];

  const rad = ([k, a]: [number, number], q: number) =>
    (1 + a * Math.cos(k * q)) / (1 + a);

  const segs = Array.from({ length: 60 }, (_, j) => {
    const q = (j / 60) * 6.2832;
    const r = 11 * (rad(A, q) * (1 - m) + rad(B, q) * m);
    const u = q + t;
    return `${(x + r * Math.cos(u)).toFixed(2)} ${(14 + r * Math.sin(u)).toFixed(2)}`;
  });

  return `M${segs.join('L')}Z`;
}

export function buzz(name: string): void {
  try {
    window.TactileHaptics?.play?.(name);
    const w = window as Window & {
      Mach?: {
        isMachApk?: () => boolean;
        env?: { isMachApk?: () => boolean };
        haptics?: {
          impact?: (style: 'light' | 'medium' | 'heavy') => void;
          notify?: (type: 'success' | 'warning' | 'error') => void;
        };
      };
    };
    if (w.Mach?.isMachApk?.() || w.Mach?.env?.isMachApk?.()) {
      if (name === 'successCascade' || name === 'toggleOn') {
        w.Mach.haptics?.notify?.('success');
      } else if (name === 'swooshUp' || name === 'swooshDown') {
        w.Mach.haptics?.impact?.('medium');
      } else {
        w.Mach.haptics?.impact?.('light');
      }
    }
  } catch {
    // Ignore when haptics are unavailable
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function createPdfUrl(lines: string[]): string {
  const esc = (s: string) =>
    s.replace(/[^\x20-\x7e]/g, '').replace(/[\\()]/g, '\\$&');
  const content =
    'BT /F1 14 Tf 60 780 Td 22 TL ' +
    lines.map((l) => `(${esc(l).slice(0, 70)}) Tj T*`).join(' ') +
    ' ET';

  const objects = [
    '<</Type/Catalog/Pages 2 0 R>>',
    '<</Type/Pages/Kids[3 0 R]/Count 1>>',
    '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F1 5 0 R>>>>/Contents 4 0 R>>',
    `<</Length ${content.length}>>stream\n${content}\nendstream`,
    '<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = objects.map((body, idx) => {
    const at = pdf.length;
    pdf += `${idx + 1} 0 obj${body}endobj\n`;
    return at;
  });
  const xrefAt = pdf.length;
  pdf +=
    `xref\n0 6\n0000000000 65535 f \n` +
    offsets.map((n) => `${String(n).padStart(10, '0')} 00000 n \n`).join('') +
    `trailer<</Size 6/Root 1 0 R>>\nstartxref\n${xrefAt}\n%%EOF`;

  return URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' }));
}
