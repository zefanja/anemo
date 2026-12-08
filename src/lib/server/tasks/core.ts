/**
 * Shared building blocks for the procedural task generators: task types, random/format helpers,
 * basic SVG primitives and the generator registry. Domain modules register their generators via reg().
 */

// ── Types ─────────────────────────────────────────────────────────────────────

export type AnswerType = 'integer' | 'number' | 'fraction' | 'text' | 'boolean' | 'comparison';

export interface GeneratedTask {
	atomId: string;
	prompt: string;
	answerType: AnswerType;
	correctAnswer: string; // integer: "7", number: "3.5", fraction: "3/4", text: "nein"
	choices?: string[]; // if set, render as buttons instead of text input
	svg?: string;         // optional inline SVG for visual tasks
	inputData?: Record<string, unknown>; // extra data for interactive components
	hint?: string;
	// Short rationale for this concrete task ("Warum?" button after answering): why the correct
	// answer is correct, with the task's own numbers. Tasks with inputData.steps may omit it.
	why?: string;
	difficulty?: number; // 0–1
	// Accepted absolute deviation for integer/number answers. Set it where the result is rounded
	// or depends on intermediate rounding (π ≈ 3,14 vs. calculator π, sin/cos values, roots);
	// leave it out for exact results.
	tolerance?: number;
}

// stage: current difficulty stage within this atom's expanding sequence (0 = easiest).
// Generators that haven't been migrated to explicit stages yet simply ignore it.
export type Gen = (stage?: number) => GeneratedTask;

// ── Math helpers ──────────────────────────────────────────────────────────────

export function rand(min: number, max: number): number {
	return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Random multiple of `step` in [min, max] (falls back to min when no multiple fits).
export function randStep(min: number, max: number, step: number): number {
	const lo = Math.ceil(min / step), hi = Math.floor(max / step);
	return hi < lo ? min : rand(lo, hi) * step;
}

// Number granularity for stage-dependent arithmetic load: round numbers first, so a new
// concept is practised without arithmetic getting in the way, arbitrary ones later.
// Default: stage 0 → multiples of 10, stage 1 → multiples of 5, stage 2+ → any integer.
export function stageStep(stage: number, steps: number[] = [10, 5, 1]): number {
	return steps[Math.min(Math.max(stage, 0), steps.length - 1)];
}

// Expanding sequence with retention: at stage s the newest variant (index min(s, n−1)) is
// practised most, earlier variants stay in the mix (DI: new material + review of old).
// Beyond the last variant all variants are mixed evenly.
export function stageVariant(stage: number, count: number): number {
	if (stage >= count) return rand(0, count - 1);
	if (stage <= 0) return 0;
	return Math.random() < 0.6 ? stage : rand(0, stage - 1);
}

export function pick<T>(arr: T[]): T {
	return arr[Math.floor(Math.random() * arr.length)];
}

export function pickWeighted<T>(weighted: [T, number][]): T {
	const total = weighted.reduce((s, [, w]) => s + w, 0);
	let r = Math.random() * total;
	for (const [item, w] of weighted) {
		r -= w;
		if (r <= 0) return item;
	}
	return weighted[weighted.length - 1][0];
}

export function gcd(a: number, b: number): number {
	a = Math.abs(a); b = Math.abs(b);
	while (b) { [a, b] = [b, a % b]; }
	return a;
}

export function lcm(a: number, b: number): number {
	return Math.abs(a * b) / gcd(a, b);
}

// Returns fraction string in lowest terms, always positive denominator
// Used for correctAnswer values — keep as "n/d" for checkAnswer parsing.
export function frac(num: number, den: number): string {
	if (den < 0) { num = -num; den = -den; }
	const g = gcd(Math.abs(num), den);
	return `${num / g}/${den / g}`;
}

// LaTeX inline fraction for display in task prompts (rendered by MathJax).
export function fmtFrac(n: number, d: number): string {
	return `\\(\\frac{${n}}{${d}}\\)`;
}

// LaTeX inline power notation: e.g. 13^2
export function pow(base: number | string, exp: number | string): string {
	return `\\(${base}^{${exp}}\\)`;
}

// Mixed number with visual fraction: e.g. 2 3/4
export function fmtMixed(whole: number, n: number, d: number): string {
	return `${whole}\\(\\frac{${n}}{${d}}\\)`;
}

// Round to N decimal places
export function round(n: number, places = 2): number {
	return Math.round(n * 10 ** places) / 10 ** places;
}

// Format decimal with trailing zeros removed, German comma separator
export function dec(n: number): string {
	const s = String(round(n, 4));
	const trimmed = s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s;
	return (trimmed || '0').replace('.', ',');
}

// Polynomial formatting for LaTeX prompts: drops zero terms, coefficient 1 and "+ -".
// terms: [coefficient, variable part] — use '' as variable part for the constant term.
export function fmtPoly(terms: [number, string][]): string {
	let out = '';
	for (const [c, v] of terms) {
		if (c === 0) continue;
		const abs = Math.abs(c);
		const body = v === '' ? String(abs) : abs === 1 ? v : `${abs}${v}`;
		out += out === '' ? (c < 0 ? `-${body}` : body) : (c < 0 ? ` - ${body}` : ` + ${body}`);
	}
	return out || '0';
}

export function fmtLin(m: number, n: number, v = 'x'): string {
	return fmtPoly([[m, v], [n, '']]);
}

export function fmtQuad(a: number, b: number, c: number): string {
	return fmtPoly([[a, 'x^2'], [b, 'x'], [c, '']]);
}

// Linear factor with root r for factorised quadratics: (x − r), (x + |r|) or plain x.
export function fmtFactor(r: number): string {
	return r === 0 ? 'x' : `(x ${r > 0 ? '-' : '+'} ${Math.abs(r)})`;
}

// Negative numbers get parentheses when they follow an operator.
export function paren(n: number): string {
	return n < 0 ? `(${n})` : String(n);
}

export function shuffled<T>(arr: T[]): T[] {
	return [...arr].sort(() => Math.random() - 0.5);
}

// Tolerance for results computed with π ≈ 3,14: also accepts the calculator's π (differs by
// 0,05 %) and a rounding step in the last decimal.
export function piTol(value: number): number {
	return round(Math.abs(value) * 0.0006 + 0.01, 2);
}

// ── "Warum?" helpers: short rationales for the concrete task (GeneratedTask.why) ──

// Reduced fraction as LaTeX (or a plain integer when the denominator cancels).
export function fr(n: number, d: number): string {
	const g = gcd(n, d) || 1;
	const rn = n / g, rd = d / g;
	if (rd === 1) return String(rn);
	return rn < 0 ? `−${fmtFrac(-rn, rd)}` : fmtFrac(rn, rd);
}

// Coordinate system SVG with two lines for LGS visualisation.
// lines: up to 2 entries with slope m and y-intercept b.
export function svgCoordSystem(
	lines: { m: number; b: number; color: string; label: string }[],
	range = 4
): string {
	const W = 260, H = 260, pad = 28;
	const plotW = W - 2 * pad, plotH = H - 2 * pad;
	const sx = plotW / (range * 2), sy = plotH / (range * 2);
	const ox = pad + plotW / 2, oy = pad + plotH / 2;
	const tx = (x: number) => +(ox + x * sx).toFixed(1);
	const ty = (y: number) => +(oy - y * sy).toFixed(1);
	const gc = '#e5e7eb', ac = '#6b7280';
	let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" `
		+ `style="max-width:100%;display:block;margin:0 auto;border-radius:8px;background:#f9fafb">`;
	for (let i = -range; i <= range; i++) {
		s += `<line x1="${tx(i)}" y1="${pad}" x2="${tx(i)}" y2="${H - pad}" stroke="${gc}" stroke-width="1"/>`;
		s += `<line x1="${pad}" y1="${ty(i)}" x2="${W - pad}" y2="${ty(i)}" stroke="${gc}" stroke-width="1"/>`;
	}
	s += `<line x1="${pad}" y1="${oy}" x2="${W - pad}" y2="${oy}" stroke="${ac}" stroke-width="2"/>`;
	s += `<line x1="${ox}" y1="${pad}" x2="${ox}" y2="${H - pad}" stroke="${ac}" stroke-width="2"/>`;
	s += `<polygon points="${W - pad},${oy - 4} ${W - pad + 8},${oy} ${W - pad},${oy + 4}" fill="${ac}"/>`;
	s += `<polygon points="${ox - 4},${pad} ${ox},${pad - 8} ${ox + 4},${pad}" fill="${ac}"/>`;
	for (let i = -range; i <= range; i++) {
		if (i === 0) continue;
		if (i % 2 === 0) {
			s += `<text x="${tx(i)}" y="${oy + 16}" text-anchor="middle" font-size="9" fill="${ac}" font-family="system-ui,sans-serif">${i}</text>`;
			s += `<text x="${ox - 14}" y="${ty(i) + 4}" text-anchor="middle" font-size="9" fill="${ac}" font-family="system-ui,sans-serif">${i}</text>`;
		}
	}
	s += `<text x="${W - pad + 4}" y="${oy + 4}" font-size="11" fill="${ac}" font-family="system-ui,sans-serif">x</text>`;
	s += `<text x="${ox + 4}" y="${pad - 4}" font-size="11" fill="${ac}" font-family="system-ui,sans-serif">y</text>`;
	const colors = ['#4f46e5', '#dc2626'];
	for (let li = 0; li < lines.length; li++) {
		const { m, b, color, label } = lines[li];
		const c = color || colors[li];
		s += `<line x1="${tx(-range)}" y1="${ty(m * -range + b)}" x2="${tx(range)}" y2="${ty(m * range + b)}" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/>`;
		const lx = tx(range - 0.8), ly = ty(m * (range - 0.8) + b) - 8;
		if (ly > pad && ly < H - pad)
			s += `<text x="${lx}" y="${ly}" font-size="11" font-weight="bold" fill="${c}" font-family="system-ui,sans-serif">${label}</text>`;
	}
	s += '</svg>';
	return s;
}

// ── SVG helpers: Geometrie ──────────────────────────────────────────────────────
// Shared conventions: viewBox ~300×230, main stroke #374151, fill #eef2ff/#4f46e5 accent,
// dashed gray (#9ca3af) for construction lines (heights, radii, diagonals).
// All shape-builder functions below place their own coordinates so that any right angle
// that needs a marker is trivial to detect from the supplied reference points — the marker
// itself is computed generically via unit vectors, so it works regardless of orientation.

export type Pt = [number, number];

export function vSub(a: Pt, b: Pt): Pt { return [a[0] - b[0], a[1] - b[1]]; }
export function vAdd(a: Pt, b: Pt): Pt { return [a[0] + b[0], a[1] + b[1]]; }
export function vScale(a: Pt, k: number): Pt { return [a[0] * k, a[1] * k]; }
export function vUnit(a: Pt): Pt { const len = Math.hypot(a[0], a[1]) || 1; return [a[0] / len, a[1] / len]; }

export function svgOpen(w: number, h: number): string {
	return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" `
		+ `style="max-width:100%;display:block;margin:0 auto">`;
}

export function svgLineSeg(a: Pt, b: Pt, opts: { color?: string; width?: number; dash?: boolean } = {}): string {
	const { color = '#374151', width = 2, dash = false } = opts;
	return `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" `
		+ `stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash ? ' stroke-dasharray="4,3"' : ''}/>`;
}

/** Rough width of a bold label in px (system-ui), good enough to keep labels clear of lines. */
export function textWidth(str: string, size = 13): number {
	return [...str].reduce((w, c) => w + (c === ' ' ? 0.3 : /[0-9]/.test(c) ? 0.6 : /[mw]/.test(c) ? 0.9 : 0.58), 0) * size;
}

export function svgLabel(p: Pt, str: string, opts: { size?: number; color?: string; bold?: boolean; anchor?: 'start' | 'middle' | 'end' } = {}): string {
	const { size = 13, color = '#374151', bold = true, anchor = 'middle' } = opts;
	return `<text x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" text-anchor="${anchor}" font-size="${size}" `
		+ `${bold ? 'font-weight="bold"' : ''} fill="${color}" font-family="system-ui,-apple-system,sans-serif" `
		// white halo behind the glyphs: a line crossing the label never makes it unreadable
		+ `stroke="#fff" stroke-width="3" stroke-linejoin="round" paint-order="stroke">${str}</text>`;
}

export function svgPoly(points: Pt[], opts: { fill?: string; stroke?: string; width?: number; dash?: boolean } = {}): string {
	const { fill = '#eef2ff', stroke = '#4f46e5', width = 2, dash = false } = opts;
	const pts = points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
	return `<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" `
		+ `stroke-linejoin="round"${dash ? ' stroke-dasharray="4,3"' : ''}/>`;
}


// ── Generator registry ────────────────────────────────────────────────────────

export const registry = new Map<string, Gen>();

export function reg(atomId: string, gen: Gen): void {
	registry.set(atomId, gen);
}
