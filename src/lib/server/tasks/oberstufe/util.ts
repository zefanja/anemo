/**
 * Small helpers shared by the Oberstufe generators (LaTeX formatting, multiple choice, combinatorics).
 */
import { dec, fmtPoly, gcd, round, shuffled } from '../core.js';

/** Number for use inside LaTeX: German decimal comma without extra spacing ("0{,}25"). */
export function tex(n: number): string {
	return dec(n).replace(',', '{,}');
}

/** Wraps LaTeX source as inline math. */
export function m(s: string): string {
	return `\\(${s}\\)`;
}

/** Column vector in LaTeX (without math delimiters). */
export function vec(v: number[]): string {
	return `\\begin{pmatrix} ${v.join(' \\\\ ')} \\end{pmatrix}`;
}

/** Reduced fraction as LaTeX source (no delimiters); integers stay plain, the sign goes in front. */
export function texFrac(n: number, d: number): string {
	if (d < 0) { n = -n; d = -d; }
	const g = gcd(Math.abs(n), d) || 1;
	const rn = n / g, rd = d / g;
	if (rd === 1) return String(rn);
	return `${rn < 0 ? '-' : ''}\\frac{${Math.abs(rn)}}{${rd}}`;
}

/**
 * Answer choices: the correct one plus up to n−1 distinct distractors (compared the way checkAnswer
 * does: case-insensitive, order of "… oder …" parts ignored), shuffled.
 */
export function mc(correct: string, distractors: string[], n = 4): string[] {
	// same normalisation as checkAnswer: case-insensitive, "a oder b" == "b oder a"
	const key = (t: string) => {
		const k = t.trim().toLowerCase();
		for (const sep of [' oder ', ' und ']) if (k.includes(sep)) return k.split(sep).map((x) => x.trim()).sort().join(sep);
		return k;
	};
	const seen = new Set([key(correct)]);
	const out = [correct];
	for (const d of distractors) {
		const k = key(d);
		if (seen.has(k)) continue;
		seen.add(k);
		out.push(d);
		if (out.length >= n) break;
	}
	return shuffled(out);
}

export function fact(n: number): number {
	let r = 1;
	for (let i = 2; i <= n; i++) r *= i;
	return r;
}

export function binom(n: number, k: number): number {
	if (k < 0 || k > n) return 0;
	k = Math.min(k, n - k);
	let r = 1;
	for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
	return Math.round(r);
}

/** P(X = k) for X ~ B(n, p). */
export function binomPdf(n: number, p: number, k: number): number {
	return binom(n, k) * p ** k * (1 - p) ** (n - k);
}

/** P(X ≤ k) for X ~ B(n, p). */
export function binomCdf(n: number, p: number, k: number): number {
	let s = 0;
	for (let i = 0; i <= k; i++) s += binomPdf(n, p, i);
	return s;
}

/** Decimal with German comma, rounded to `places`. */
export function dr(n: number, places = 3): string {
	return dec(round(n, places));
}

/** Signed term for sums: "+ 3", "− 3" (with a real minus sign for display). */
export function sgn(n: number): string {
	return n < 0 ? `- ${Math.abs(n)}` : `+ ${n}`;
}

// ── Polynomials: coefficient arrays, index = power (c[0] + c[1]·x + c[2]·x² …) ──

export type Poly = number[];

/** LaTeX source of a polynomial, highest power first (no delimiters). */
export function ptex(c: Poly, v = 'x'): string {
	const terms: [number, string][] = [];
	for (let k = c.length - 1; k >= 0; k--) terms.push([c[k], k === 0 ? '' : k === 1 ? v : `${v}^{${k}}`]);
	return fmtPoly(terms);
}

export function pder(c: Poly): Poly {
	return c.slice(1).map((a, k) => a * (k + 1));
}

export function peval(c: Poly, x: number): number {
	return c.reduce((s, a, k) => s + a * x ** k, 0);
}

/** Antiderivative with constant 0 (coefficients may become fractional). */
export function pint(c: Poly): Poly {
	return [0, ...c.map((a, k) => a / (k + 1))];
}

/** Product of two polynomials. */
export function pmul(a: Poly, b: Poly): Poly {
	const r = Array(a.length + b.length - 1).fill(0);
	a.forEach((x, i) => b.forEach((y, j) => { r[i + j] += x * y; }));
	return r;
}

/** True when n/d has a finite decimal expansion (denominator only 2s and 5s). */
export function terminating(n: number, d: number): boolean {
	let q = Math.abs(d) / (gcd(Math.abs(n), Math.abs(d)) || 1);
	while (q % 2 === 0) q /= 2;
	while (q % 5 === 0) q /= 5;
	return q === 1;
}

// ── Function graph SVG ───────────────────────────────────────────────────────

export interface GraphCurve { f: (x: number) => number; color?: string; label?: string; dash?: boolean }

/**
 * Coordinate system with one or more function graphs. Optional shading between curve `shade.f`
 * and `shade.g` (default: x-axis) on [a, b]. Points get a dot and a label.
 */
export function svgGraph(
	curves: GraphCurve[],
	win: { xmin: number; xmax: number; ymin: number; ymax: number },
	opts: { shade?: { f: (x: number) => number; g?: (x: number) => number; a: number; b: number }; points?: { x: number; y: number; label?: string }[]; xStep?: number; yStep?: number } = {}
): string {
	const W = 340, H = 260, pad = 26;
	const { xmin, xmax, ymin, ymax } = win;
	const X = (x: number) => pad + ((x - xmin) / (xmax - xmin)) * (W - 2 * pad);
	const Y = (y: number) => H - pad - ((y - ymin) / (ymax - ymin)) * (H - 2 * pad);
	const xs = opts.xStep ?? 1, ys = opts.yStep ?? 1;
	let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="max-width:100%;display:block;margin:0 auto">`;
	for (let x = Math.ceil(xmin / xs) * xs; x <= xmax + 1e-9; x += xs) s += `<line x1="${X(x).toFixed(1)}" y1="${pad}" x2="${X(x).toFixed(1)}" y2="${H - pad}" stroke="#e5e7eb" stroke-width="1"/>`;
	for (let y = Math.ceil(ymin / ys) * ys; y <= ymax + 1e-9; y += ys) s += `<line x1="${pad}" y1="${Y(y).toFixed(1)}" x2="${W - pad}" y2="${Y(y).toFixed(1)}" stroke="#e5e7eb" stroke-width="1"/>`;
	if (opts.shade) {
		const { f, g = () => 0, a, b } = opts.shade;
		const n = 60, top: string[] = [], bot: string[] = [];
		for (let i = 0; i <= n; i++) {
			const x = a + ((b - a) * i) / n;
			top.push(`${X(x).toFixed(1)},${Y(Math.max(ymin, Math.min(ymax, f(x)))).toFixed(1)}`);
			bot.unshift(`${X(x).toFixed(1)},${Y(Math.max(ymin, Math.min(ymax, g(x)))).toFixed(1)}`);
		}
		s += `<polygon points="${[...top, ...bot].join(' ')}" fill="#c7d2fe" fill-opacity="0.7" stroke="none"/>`;
	}
	const ax = '#6b7280';
	if (ymin <= 0 && ymax >= 0) s += `<line x1="${pad}" y1="${Y(0).toFixed(1)}" x2="${W - pad + 6}" y2="${Y(0).toFixed(1)}" stroke="${ax}" stroke-width="1.6"/>`;
	if (xmin <= 0 && xmax >= 0) s += `<line x1="${X(0).toFixed(1)}" y1="${H - pad}" x2="${X(0).toFixed(1)}" y2="${pad - 6}" stroke="${ax}" stroke-width="1.6"/>`;
	const y0 = ymin <= 0 && ymax >= 0 ? Y(0) : H - pad, x0 = xmin <= 0 && xmax >= 0 ? X(0) : pad;
	const font = 'font-family="system-ui,sans-serif"';
	for (let x = Math.ceil(xmin / xs) * xs; x <= xmax + 1e-9; x += xs) {
		if (Math.abs(x) < 1e-9) continue;
		s += `<text x="${X(x).toFixed(1)}" y="${(y0 + 13).toFixed(1)}" text-anchor="middle" font-size="10" fill="${ax}" ${font}>${dec(x)}</text>`;
	}
	for (let y = Math.ceil(ymin / ys) * ys; y <= ymax + 1e-9; y += ys) {
		if (Math.abs(y) < 1e-9) continue;
		s += `<text x="${(x0 - 5).toFixed(1)}" y="${(Y(y) + 3.5).toFixed(1)}" text-anchor="end" font-size="10" fill="${ax}" ${font}>${dec(y)}</text>`;
	}
	s += `<text x="${W - pad + 8}" y="${(y0 + 4).toFixed(1)}" font-size="11" fill="${ax}" ${font}>x</text>`;
	s += `<text x="${(x0 + 5).toFixed(1)}" y="${pad - 6}" font-size="11" fill="${ax}" ${font}>y</text>`;
	const palette = ['#4f46e5', '#dc2626', '#059669'];
	curves.forEach((c, ci) => {
		const color = c.color ?? palette[ci % palette.length];
		const n = 160;
		let d = '', pen = false;
		for (let i = 0; i <= n; i++) {
			const x = xmin + ((xmax - xmin) * i) / n;
			const y = c.f(x);
			if (!Number.isFinite(y) || y < ymin - (ymax - ymin) || y > ymax + (ymax - ymin)) { pen = false; continue; }
			d += `${pen ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)} `;
			pen = true;
		}
		s += `<clipPath id="clip${ci}"><rect x="${pad}" y="${pad}" width="${W - 2 * pad}" height="${H - 2 * pad}"/></clipPath>`;
		s += `<path d="${d.trim()}" fill="none" stroke="${color}" stroke-width="2.5" clip-path="url(#clip${ci})"${c.dash ? ' stroke-dasharray="6,4"' : ''}/>`;
		if (c.label) {
			const lx = xmax - (xmax - xmin) * 0.12;
			const ly = c.f(lx);
			if (Number.isFinite(ly) && ly > ymin && ly < ymax) s += `<text x="${X(lx).toFixed(1)}" y="${(Y(ly) - 8).toFixed(1)}" font-size="12" font-weight="bold" fill="${color}" ${font}>${c.label}</text>`;
		}
	});
	for (const p of opts.points ?? []) {
		s += `<circle cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="3.5" fill="#111827"/>`;
		if (p.label) s += `<text x="${(X(p.x) + 6).toFixed(1)}" y="${(Y(p.y) - 6).toFixed(1)}" font-size="11" font-weight="bold" fill="#111827" ${font}>${p.label}</text>`;
	}
	return s + '</svg>';
}
