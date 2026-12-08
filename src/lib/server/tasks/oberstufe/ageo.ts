/**
 * Generators for analytische Geometrie (Kl. 11/12) and linear systems (Gauß). All vectors have integer
 * components; configurations (Schnittpunkte, Lotfußpunkte, Abstände) are constructed backwards from a
 * chosen result so that answers stay integers where possible, otherwise rounded with tolerance.
 */
import { reg, rand, pick, shuffled, stageVariant, round, dec, type GeneratedTask } from '../core.js';
import { m, vec, mc } from './util.js';

function def(atomId: string, fn: (stage: number, atomId: string) => GeneratedTask | null): void {
	const gen = (stage = 0): GeneratedTask => fn(stage, atomId) ?? gen(stage);
	reg(atomId, gen);
}

type V = [number, number, number];
const rv = (lo = -5, hi = 5): V => [rand(lo, hi), rand(lo, hi), rand(lo, hi)];
const rvNZ = (lo = -4, hi = 4): V => { let v = rv(lo, hi); while (v.every((x) => x === 0)) v = rv(lo, hi); return v; };
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (k: number, a: V): V => [k * a[0], k * a[1], k * a[2]];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a: V) => Math.sqrt(dot(a, a));
const isZero = (a: V) => a.every((x) => x === 0);
const collinear = (a: V, b: V) => isZero(cross(a, b));
const pt = (name: string, p: V) => `${name}(${p.join(' | ')})`;
const V3 = (a: V) => m(vec(a));
const line = (name: string, p: V, u: V, par = 't') => m(`${name}: \\vec{x} = ${vec(p)} + ${par} \\cdot ${vec(u)}`);
const coordForm = (n: V, d: number, name = 'E') => {
	const terms = n.map((c, i) => [c, `x_${i + 1}`] as [number, string]).filter(([c]) => c !== 0);
	let s = '';
	for (const [c, v] of terms) {
		const abs = Math.abs(c), body = abs === 1 ? v : `${abs}${v}`;
		s += s === '' ? (c < 0 ? `-${body}` : body) : c < 0 ? ` - ${body}` : ` + ${body}`;
	}
	return m(`${name}: ${s} = ${d}`);
};
/** Integer vector with integer length: permutations/signs of Pythagorean quadruples. */
const QUADS: [V, number][] = [[[1, 2, 2], 3], [[2, 3, 6], 7], [[1, 4, 8], 9], [[4, 4, 7], 9], [[2, 6, 9], 11], [[2, 10, 11], 15], [[0, 3, 4], 5], [[0, 6, 8], 10]];
function niceVec(): [V, number] {
	const [q, l] = pick(QUADS);
	const v = shuffled([...q]).map((x) => (rand(0, 1) ? -x : x)) as V;
	return [v, l];
}
/** Choices for "which vector is a normal/direction vector": drop distractors that are also correct (collinear). */
const dirMC = (correct: V, ds: V[]) => mc(V3(correct), ds.filter((d) => !isZero(d) && !collinear(d, correct)).map(V3));
const sameLine = (p: V, u: V, q: V, w: V) => collinear(u, w) && collinear(sub(q, p), u);
const samePlane = (p: V, a: V, b: V, q: V, c: V, d: V) => {
	const n = cross(a, b), n2 = cross(c, d);
	return !isZero(n2) && collinear(n, n2) && dot(n, sub(q, p)) === 0;
};
const par = (n: number) => (n < 0 ? `(${n})` : String(n));
const ax = ['x₁', 'x₂', 'x₃'];

// ── Vektoren ─────────────────────────────────────────────────────────────────

def('ageo__koordinatensystem_raum', (stage, atomId) => {
	// Punkt auf Achse → Punkt in Koordinatenebene → Ecke eines Quaders.
	const v = stageVariant(stage, 3);
	if (v <= 1) {
		const p: V = [0, 0, 0];
		const k = rand(0, 2);
		if (v === 0) {
			p[k] = rand(1, 6) * (rand(0, 1) ? 1 : -1);
			const ans = `${ax[k]}-Achse`;
			return { atomId, prompt: `Wo liegt der Punkt ${pt('P', p)}?`, answerType: 'text', correctAnswer: ans, choices: ['x₁-Achse', 'x₂-Achse', 'x₃-Achse'], hint: 'Auf einer Koordinatenachse sind die beiden anderen Koordinaten 0.', why: `Nur die ${k + 1}. Koordinate ist von 0 verschieden – der Punkt liegt auf der ${ans}.`, difficulty: 0.25 };
		}
		for (let i = 0; i < 3; i++) if (i !== k) p[i] = rand(1, 6) * (rand(0, 1) ? 1 : -1);
		const names = ['x₂x₃-Ebene', 'x₁x₃-Ebene', 'x₁x₂-Ebene'];
		return { atomId, prompt: `In welcher Koordinatenebene liegt der Punkt ${pt('P', p)}?`, answerType: 'text', correctAnswer: names[k], choices: ['x₁x₂-Ebene', 'x₁x₃-Ebene', 'x₂x₃-Ebene'], hint: 'In einer Koordinatenebene ist eine Koordinate 0.', why: `Die ${ax[k]}-Koordinate ist 0, also liegt P in der ${names[k]}.`, difficulty: 0.3 };
	}
	const a = rand(2, 6), b = rand(2, 6), c = rand(2, 6);
	const corners: [string, V][] = [['B', [a, 0, 0]], ['C', [a, b, 0]], ['D', [0, b, 0]], ['E', [0, 0, c]], ['F', [a, 0, c]], ['G', [a, b, c]], ['H', [0, b, c]]];
	const [name, p] = pick(corners);
	const correct = pt(name, p);
	const wrong = corners.filter(([n]) => n !== name).map(([, q]) => pt(name, q));
	return { atomId, prompt: `Ein Quader ABCDEFGH hat die Ecke A(0 | 0 | 0), die Kanten liegen auf den Achsen: AB = ${a} (x₁-Richtung), AD = ${b} (x₂-Richtung), AE = ${c} (x₃-Richtung); EFGH liegt über ABCD. Welche Koordinaten hat ${name}?`, answerType: 'text', correctAnswer: correct, choices: mc(correct, shuffled(wrong)), hint: 'Gehe von A aus entlang der Kanten.', why: `Von A aus: ${p[0]} in x₁-, ${p[1]} in x₂- und ${p[2]} in x₃-Richtung → ${correct}.`, difficulty: 0.4 };
});

def('ageo__vektorbegriff_ortsvektor', (stage, atomId) => {
	// eine Koordinate von AB → ganzer Verbindungsvektor → Endpunkt aus Anfangspunkt und Vektor.
	const v = stageVariant(stage, 3);
	const A = rv(), B = rv();
	const ab = sub(B, A);
	if (v === 0) {
		const k = rand(0, 2);
		return { atomId, prompt: `Gegeben sind ${pt('A', A)} und ${pt('B', B)}. Gib die ${k + 1}. Koordinate des Vektors ${m('\\overrightarrow{AB}')} an.`, answerType: 'integer', correctAnswer: String(ab[k]), hint: 'AB = B − A („Spitze minus Fuß“)', why: `${B[k]} − ${par(A[k])} = ${ab[k]}.`.replace(/^/, `${k + 1}. Koordinate: `), difficulty: 0.25 };
	}
	if (v === 1) {
		const correct = V3(ab);
		return { atomId, prompt: `Bestimme ${m('\\overrightarrow{AB}')} für ${pt('A', A)} und ${pt('B', B)}.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [V3(sub(A, B)), V3(add(A, B)), V3([ab[0], ab[1], -ab[2] || 1])]), hint: 'Spitze minus Fuß: B − A', why: `${m(`\\overrightarrow{AB} = ${vec(B)} - ${vec(A)} = ${vec(ab)}`)}.`, difficulty: 0.3 };
	}
	const k = rand(0, 2);
	return { atomId, prompt: `Es gilt ${pt('A', A)} und ${m(`\\overrightarrow{AB} = ${vec(ab)}`)}. Gib die ${k + 1}. Koordinate von B an.`, answerType: 'integer', correctAnswer: String(B[k]), hint: 'Ortsvektor von B = Ortsvektor von A + AB', why: `${A[k]} + ${par(ab[k])} = ${B[k]}.`.replace(/^/, `${k + 1}. Koordinate: `), difficulty: 0.35 };
});

def('ageo__vektor_addition_skalarmultiplikation', (stage, atomId) => {
	// a + b (Koordinate) → r·a + s·b (Vektor) → Mittelpunkt einer Strecke.
	const v = stageVariant(stage, 3);
	const a = rv(-6, 6), b = rv(-6, 6);
	if (v === 0) {
		const k = rand(0, 2), s = rand(0, 1) ? 1 : -1;
		const r = add(a, mul(s, b));
		return { atomId, prompt: `Berechne die ${k + 1}. Koordinate von ${m(`${vec(a)} ${s > 0 ? '+' : '-'} ${vec(b)}`)}.`, answerType: 'integer', correctAnswer: String(r[k]), hint: 'Koordinatenweise rechnen.', why: `${k + 1}. Koordinate: ${a[k]} ${s > 0 ? '+' : '−'} ${par(b[k])} = ${r[k]}.`, difficulty: 0.25 };
	}
	if (v === 1) {
		const r = rand(-3, 3) || 2, s = rand(-3, 3) || -1;
		const res = add(mul(r, a), mul(s, b));
		const correct = V3(res);
		return { atomId, prompt: `Berechne ${m(`${r} \\cdot ${vec(a)} ${s < 0 ? '-' : '+'} ${Math.abs(s)} \\cdot ${vec(b)}`)}.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [V3(add(mul(r, a), mul(-s, b))), V3(add(a, b)), V3(add(mul(r, a), b)), V3(add(mul(s, a), mul(r, b)))]), hint: 'Erst jeden Vektor vervielfachen, dann koordinatenweise addieren.', why: `${m(`${vec(mul(r, a))} + ${vec(mul(s, b))} = ${vec(res)}`)}.`, difficulty: 0.4 };
	}
	const k = rand(0, 2);
	const M = (a[k] + b[k]) / 2;
	return { atomId, prompt: `Bestimme die ${k + 1}. Koordinate des Mittelpunkts der Strecke von ${pt('A', a)} nach ${pt('B', b)}.`, answerType: 'number', correctAnswer: dec(M), hint: 'Mittelpunkt: ½ · (A + B)', why: `(${a[k]} + ${par(b[k])}) : 2 = ${dec(M)}.`.replace(/^/, `${k + 1}. Koordinate: `), difficulty: 0.35 };
});

def('ageo__betrag_abstand', (stage, atomId) => {
	// Betrag (ganzzahlig) → Abstand zweier Punkte → Betrag gerundet.
	const v = stageVariant(stage, 3);
	if (v === 0) {
		const [w, l] = niceVec();
		return { atomId, prompt: `Berechne den Betrag von ${V3(w)}.`, answerType: 'integer', correctAnswer: String(l), hint: '|v| = √(v₁² + v₂² + v₃²)', why: `√(${w.map((x) => `${par(x)}²`).join(' + ')}) = √${l * l} = ${l}.`, difficulty: 0.3 };
	}
	if (v === 1) {
		const [w, l] = niceVec();
		const A = rv(), B = add(A, w);
		return { atomId, prompt: `Berechne den Abstand der Punkte ${pt('A', A)} und ${pt('B', B)}.`, answerType: 'integer', correctAnswer: String(l), hint: 'Abstand = |AB|', why: `${m(`\\overrightarrow{AB} = ${vec(w)}`)}, |AB| = √${l * l} = ${l}.`, difficulty: 0.4 };
	}
	const w = rvNZ(-6, 6);
	return { atomId, prompt: `Berechne den Betrag von ${V3(w)}. Runde auf zwei Nachkommastellen.`, answerType: 'number', correctAnswer: dec(round(len(w), 2)), tolerance: 0.01, hint: '|v| = √(v₁² + v₂² + v₃²)', why: `√(${w.map((x) => `${par(x)}²`).join(' + ')}) = √${dot(w, w)} ≈ ${dec(round(len(w), 2))}.`, difficulty: 0.35 };
});

def('ageo__kollinearitaet', (stage, atomId) => {
	// kollinear ja/nein → Faktor bestimmen → Parameter für Kollinearität.
	const v = stageVariant(stage, 3);
	const a = rvNZ(-4, 4);
	const k = pick([-3, -2, 2, 3, 4]);
	if (v === 0) {
		const yes = rand(0, 1) === 0;
		const b = mul(k, a);
		if (!yes) { const i = rand(0, 2); b[i] += pick([-1, 1]); }
		const ok = collinear(a, b);
		return { atomId, prompt: `Sind die Vektoren ${V3(a)} und ${V3(b)} kollinear (parallel)?`, answerType: 'boolean', correctAnswer: ok ? 'ja' : 'nein', hint: 'Kollinear, wenn ein Vektor ein Vielfaches des anderen ist.', why: ok ? `${m(`${vec(b)} = ${k} \\cdot ${vec(a)}`)} – kollinear.` : 'Es gibt keinen gemeinsamen Faktor für alle drei Koordinaten – nicht kollinear.', difficulty: 0.3 };
	}
	if (v === 1) return { atomId, prompt: `Für welche Zahl t gilt ${m(`${vec(mul(k, a))} = t \\cdot ${vec(a)}`)}?`, answerType: 'integer', correctAnswer: String(k), hint: 'Vergleiche eine Koordinate, die nicht 0 ist.', why: `Jede Koordinate ist das ${k}-Fache: t = ${k}.`, difficulty: 0.3 };
	const i = a.findIndex((x) => x !== 0);
	const j = (i + 1 + rand(0, 1)) % 3;
	const b = mul(k, a);
	const shown = b.map((x, idx) => (idx === j ? 'c' : String(x)));
	return { atomId, prompt: `Für welches c sind ${V3(a)} und ${m(`\\begin{pmatrix} ${shown.join(' \\\\ ')} \\end{pmatrix}`)} kollinear?`, answerType: 'integer', correctAnswer: String(b[j]), hint: 'Faktor aus einer vollständigen Koordinate bestimmen.', why: `Faktor ${b[i]} : ${par(a[i])} = ${k}, also c = ${k} · ${par(a[j])} = ${b[j]}.`, difficulty: 0.4 };
});

def('ageo__skalarprodukt_winkel', (stage, atomId) => {
	// Skalarprodukt → Orthogonalität → Winkel.
	const v = stageVariant(stage, 3);
	const a = rvNZ(-5, 5), b = rvNZ(-5, 5);
	if (v === 0) return { atomId, prompt: `Berechne das Skalarprodukt ${m(`${vec(a)} \\cdot ${vec(b)}`)}.`, answerType: 'integer', correctAnswer: String(dot(a, b)), hint: 'a₁b₁ + a₂b₂ + a₃b₃', why: `${a.map((x, i) => `${par(x)} · ${par(b[i])}`).join(' + ')} = ${dot(a, b)}.`, difficulty: 0.3 };
	if (v === 1) {
		const ortho = rand(0, 1) === 0;
		let c = b;
		if (ortho) { c = cross(a, rvNZ(-2, 2)); if (isZero(c)) return null; }
		const ok = dot(a, c) === 0;
		return { atomId, prompt: `Sind ${V3(a)} und ${V3(c)} orthogonal?`, answerType: 'boolean', correctAnswer: ok ? 'ja' : 'nein', hint: 'Orthogonal genau dann, wenn das Skalarprodukt 0 ist.', why: `Skalarprodukt: ${dot(a, c)}${ok ? ' = 0 → orthogonal.' : ' ≠ 0 → nicht orthogonal.'}`, difficulty: 0.35 };
	}
	if (collinear(a, b)) return null;
	const ang = (Math.acos(dot(a, b) / (len(a) * len(b))) * 180) / Math.PI;
	return { atomId, prompt: `Berechne den Winkel zwischen ${V3(a)} und ${V3(b)} in Grad (eine Nachkommastelle).`, answerType: 'number', correctAnswer: dec(round(ang, 1)), tolerance: 0.1, hint: 'cos α = (a · b) : (|a| · |b|)', why: `${m(`\\cos\\alpha = \\frac{${dot(a, b)}}{\\sqrt{${dot(a, a)}} \\cdot \\sqrt{${dot(b, b)}}}`)} ⇒ α ≈ ${dec(round(ang, 1))}°.`, difficulty: 0.5 };
});

def('ageo__vektorprodukt', (stage, atomId) => {
	// eine Koordinate von a × b → ganzer Vektor → Flächeninhalt.
	const v = stageVariant(stage, 3);
	const a = rvNZ(-4, 4), b = rvNZ(-4, 4);
	const c = cross(a, b);
	if (isZero(c)) return null;
	if (v === 0) {
		const k = rand(0, 2);
		const f = [[1, 2], [2, 0], [0, 1]][k];
		return { atomId, prompt: `Berechne die ${k + 1}. Koordinate des Vektorprodukts ${m(`${vec(a)} \\times ${vec(b)}`)}.`, answerType: 'integer', correctAnswer: String(c[k]), hint: 'a × b = (a₂b₃ − a₃b₂, a₃b₁ − a₁b₃, a₁b₂ − a₂b₁)', why: `${par(a[f[0]])} · ${par(b[f[1]])} − ${par(a[f[1]])} · ${par(b[f[0]])} = ${c[k]}.`, difficulty: 0.4 };
	}
	if (v === 1) {
		const correct = V3(c);
		return { atomId, prompt: `Berechne ${m(`${vec(a)} \\times ${vec(b)}`)}.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [V3(mul(-1, c)), V3([a[0] * b[0], a[1] * b[1], a[2] * b[2]]), V3([c[0], -c[1], c[2]])]), hint: 'Achtung auf die Reihenfolge: b × a = −(a × b).', why: `${m(`${vec(a)} \\times ${vec(b)} = ${vec(c)}`)}; Probe: das Ergebnis ist orthogonal zu beiden Vektoren.`, difficulty: 0.45 };
	}
	const tri = rand(0, 1) === 0;
	const A = len(c) / (tri ? 2 : 1);
	return { atomId, prompt: `Berechne den Flächeninhalt ${tri ? 'des Dreiecks' : 'des Parallelogramms'}, das von ${V3(a)} und ${V3(b)} aufgespannt wird (zwei Nachkommastellen).`, answerType: 'number', correctAnswer: dec(round(A, 2)), tolerance: 0.01, hint: `${tri ? 'A = ½ · |a × b|' : 'A = |a × b|'}`, why: `${m(`a \\times b = ${vec(c)}`)}, |a × b| = √${dot(c, c)} ≈ ${dec(round(len(c), 2))}${tri ? `, halbiert ≈ ${dec(round(A, 2))}` : ''}.`, difficulty: 0.5 };
});

// ── Geraden ──────────────────────────────────────────────────────────────────

def('ageo__geradengleichung_aufstellen', (stage, atomId) => {
	// Richtungsvektor aus zwei Punkten → Geradengleichung wählen → Punkt zu Parameter.
	const v = stageVariant(stage, 3);
	const A = rv(), B = rv();
	const u = sub(B, A);
	if (isZero(u)) return null;
	if (v === 0) {
		const correct = V3(u);
		return { atomId, prompt: `Eine Gerade geht durch ${pt('A', A)} und ${pt('B', B)}. Welcher Vektor ist ein Richtungsvektor?`, answerType: 'text', correctAnswer: correct, choices: dirMC(u, [add(A, B), B, [u[0], u[1], -u[2] || 2]]), hint: 'Richtungsvektor = AB = B − A', why: `${m(`\\overrightarrow{AB} = ${vec(B)} - ${vec(A)} = ${vec(u)}`)}.`, difficulty: 0.3 };
	}
	if (v === 1) {
		const correct = line('g', A, u);
		return { atomId, prompt: `Welche Gleichung beschreibt die Gerade durch ${pt('A', A)} und ${pt('B', B)}?`, answerType: 'text', correctAnswer: correct, choices: mc(correct, ([[A, B], [u, A], [A, add(A, B)], [add(A, [1, 0, 0]), u], [add(A, [0, 1, 0]), u], [add(A, [0, 0, 1]), u]] as [V, V][]).filter(([p, w]) => !isZero(w) && !sameLine(A, u, p, w)).map(([p, w]) => line('g', p, w))), hint: 'Stützvektor: Ortsvektor von A; Richtungsvektor: AB', why: `Stützvektor ${V3(A)}, Richtungsvektor ${m(`\\overrightarrow{AB} = ${vec(u)}`)}.`, difficulty: 0.4 };
	}
	const t = rand(-3, 3), k = rand(0, 2);
	const P = add(A, mul(t, u));
	return { atomId, prompt: `Gegeben ist ${line('g', A, u)}. Gib die ${k + 1}. Koordinate des Punktes für t = ${t} an.`, answerType: 'integer', correctAnswer: String(P[k]), hint: 't einsetzen und koordinatenweise rechnen.', why: `${A[k]} + ${par(t)} · ${par(u[k])} = ${P[k]}.`.replace(/^/, `${k + 1}. Koordinate: `), difficulty: 0.3 };
});

def('ageo__punktprobe_gerade', (stage, atomId) => {
	// Punkt zu Parameter → liegt P auf g? → Parameter zu einem Punkt.
	const v = stageVariant(stage, 3);
	const A = rv(), u = rvNZ(-3, 3), t = nonzero(-3, 3);
	const P = add(A, mul(t, u));
	if (v === 0) {
		const correct = pt('P', P);
		return { atomId, prompt: `Welcher Punkt von ${line('g', A, u)} gehört zum Parameter t = ${t}?`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [pt('P', add(A, mul(-t, u))), pt('P', add(u, mul(t, A))), pt('P', add(A, u))]), hint: 't einsetzen.', why: `${m(`${vec(A)} + ${t} \\cdot ${vec(u)} = ${vec(P)}`)}.`, difficulty: 0.3 };
	}
	if (v === 1) {
		const on = rand(0, 1) === 0;
		const Q: V = [...P];
		if (!on) Q[rand(0, 2)] += pick([-1, 1]);
		const r = sub(Q, A);
		const ok = collinear(r, u);
		return { atomId, prompt: `Liegt ${pt('P', Q)} auf ${line('g', A, u)}?`, answerType: 'boolean', correctAnswer: ok ? 'ja' : 'nein', hint: 'P = A + t·u koordinatenweise nach t auflösen: dasselbe t in allen Zeilen?', why: ok ? `Mit t = ${t} stimmen alle drei Koordinaten.` : 'Die drei Koordinatengleichungen liefern verschiedene Werte für t – P liegt nicht auf g.', difficulty: 0.4 };
	}
	return { atomId, prompt: `Der Punkt ${pt('P', P)} liegt auf ${line('g', A, u)}. Für welchen Parameter t?`, answerType: 'integer', correctAnswer: String(t), hint: 'Eine Koordinatengleichung mit u-Koordinate ≠ 0 nach t auflösen.', why: `Z. B. ${ax[u.findIndex((x) => x !== 0)]}: ${P[u.findIndex((x) => x !== 0)]} = ${A[u.findIndex((x) => x !== 0)]} + t · ${par(u[u.findIndex((x) => x !== 0)])} ⇒ t = ${t}.`, difficulty: 0.4 };
});

function nonzero(lo: number, hi: number): number {
	let x = 0;
	while (x === 0) x = rand(lo, hi);
	return x;
}

def('ageo__lage_gerade_gerade', (stage, atomId) => {
	// Lagebeziehung bestimmen → Schnittpunkt berechnen.
	const v = stageVariant(stage, 2);
	const kinds = ['identisch', 'parallel', 'schneidend', 'windschief'];
	const kind = v === 1 ? 2 : rand(0, 3);
	const A = rv(-4, 4), u = rvNZ(-3, 3);
	let B: V, w: V;
	if (kind <= 1) {
		w = mul(pick([-2, -1, 2]), u);
		B = kind === 0 ? add(A, mul(rand(-2, 2), u)) : add(A, cross(u, rvNZ(-2, 2)));
		if (kind === 1 && collinear(sub(B, A), u)) return null;
	} else {
		w = rvNZ(-3, 3);
		if (collinear(u, w)) return null;
		if (kind === 2) {
			const S = add(A, mul(nonzero(-2, 2), u));
			B = add(S, mul(nonzero(-2, 2), w));
		} else {
			B = add(A, cross(u, w));
		}
		if (kind === 3 && dot(sub(B, A), cross(u, w)) === 0) return null;
	}
	const desc = `${line('g', A, u, 'r')} und ${line('h', B, w, 's')}`;
	if (v === 0) {
		const why = [
			'Die Richtungsvektoren sind kollinear und der Stützpunkt von h liegt auf g → identisch.',
			'Die Richtungsvektoren sind kollinear, aber der Stützpunkt von h liegt nicht auf g → parallel.',
			'Die Richtungsvektoren sind nicht kollinear und das Gleichungssystem g = h hat eine Lösung → Schnittpunkt.',
			'Die Richtungsvektoren sind nicht kollinear und das Gleichungssystem g = h hat keine Lösung → windschief.'
		][kind];
		return { atomId, prompt: `Welche Lage haben die Geraden ${desc} zueinander?`, answerType: 'text', correctAnswer: kinds[kind], choices: kinds, hint: 'Erst Richtungsvektoren auf Kollinearität prüfen, dann Punktprobe bzw. Gleichungssystem.', why, difficulty: 0.55 };
	}
	// Schnittpunkt: löse A + r u = B + s w (konstruiert)
	let S: V | null = null;
	for (let r = -6; r <= 6 && !S; r++) {
		const P = add(A, mul(r, u));
		if (collinear(sub(P, B), w)) S = P;
	}
	if (!S) return null;
	const k = rand(0, 2);
	return { atomId, prompt: `Die Geraden ${desc} schneiden sich. Gib die ${k + 1}. Koordinate des Schnittpunkts an.`, answerType: 'integer', correctAnswer: String(S[k]), hint: 'Gleichsetzen, zwei Zeilen nach r und s lösen, mit der dritten prüfen.', why: `Das Gleichungssystem liefert den Schnittpunkt ${pt('S', S)}.`, difficulty: 0.6 };
});

// ── Ebenen ───────────────────────────────────────────────────────────────────

def('ageo__ebene_parameterform', (stage, atomId) => {
	// Spannvektoren aus drei Punkten → Ebenengleichung wählen → Punkt zu (r, s).
	const v = stageVariant(stage, 3);
	const A = rv(-4, 4), u = rvNZ(-3, 3), w = rvNZ(-3, 3);
	if (collinear(u, w)) return null;
	const B = add(A, u), C = add(A, w);
	const eq = (p: V, a: V, b: V) => m(`E: \\vec{x} = ${vec(p)} + r \\cdot ${vec(a)} + s \\cdot ${vec(b)}`);
	if (v <= 1) {
		const correct = eq(A, u, w);
		return { atomId, prompt: `Welche Gleichung beschreibt die Ebene durch ${pt('A', A)}, ${pt('B', B)} und ${pt('C', C)}?`, answerType: 'text', correctAnswer: correct, choices: mc(correct, ([[A, B, C], [A, u, add(B, C)], [u, A, w], [add(A, cross(u, w)), u, w], [A, u, add(w, cross(u, w))]] as [V, V, V][]).filter(([p, a, b]) => !isZero(cross(a, b)) && !samePlane(A, u, w, p, a, b)).map(([p, a, b]) => eq(p, a, b))), hint: 'Stützvektor A, Spannvektoren AB und AC', why: `${m(`\\overrightarrow{AB} = ${vec(u)}`)}, ${m(`\\overrightarrow{AC} = ${vec(w)}`)}, Stützvektor ${V3(A)}.`, difficulty: 0.45 };
	}
	const r = rand(-2, 2), s = rand(-2, 2), k = rand(0, 2);
	const P = add(A, add(mul(r, u), mul(s, w)));
	return { atomId, prompt: `Gegeben ist ${eq(A, u, w)}. Gib die ${k + 1}. Koordinate des Punktes für r = ${r}, s = ${s} an.`, answerType: 'integer', correctAnswer: String(P[k]), hint: 'Parameter einsetzen, koordinatenweise rechnen.', why: `${k + 1}. Koordinate: ${A[k]} + ${par(r)} · ${par(u[k])} + ${par(s)} · ${par(w[k])} = ${P[k]}.`, difficulty: 0.35 };
});

def('ageo__ebene_normalen_koordinatenform', (stage, atomId) => {
	// Normalenvektor ablesen → Koordinatenform aufstellen (d) → Punktprobe.
	const v = stageVariant(stage, 3);
	const n = rvNZ(-4, 4), P = rv(-4, 4);
	const d = dot(n, P);
	if (v === 0) {
		const correct = V3(n);
		return { atomId, prompt: `Welcher Vektor ist ein Normalenvektor der Ebene ${coordForm(n, d)}?`, answerType: 'text', correctAnswer: correct, choices: dirMC(n, [[n[0], n[1], d], P, [n[1], n[0], n[2]], [d, n[1], n[2]]]), hint: 'Die Koeffizienten vor x₁, x₂, x₃ bilden einen Normalenvektor.', why: `Die Koeffizienten vor x₁, x₂, x₃ sind ${n.join(', ')}.`, difficulty: 0.3 };
	}
	if (v === 1) return { atomId, prompt: `Die Ebene E hat den Normalenvektor ${V3(n)} und enthält ${pt('P', P)}. Bestimme d in der Koordinatenform ${m(`${n[0]}x_1 + ${n[1]}x_2 + ${n[2]}x_3 = d`).replace(/\+ -/g, '- ')}.`, answerType: 'integer', correctAnswer: String(d), hint: 'P einsetzen: d = n · p', why: `d = ${n.map((x, i) => `${par(x)} · ${par(P[i])}`).join(' + ')} = ${d}.`, difficulty: 0.4 };
	const on = rand(0, 1) === 0;
	const Q = on ? add(P, cross(n, rvNZ(-1, 1))) : add(P, [0, 0, 0].map((_, i) => (i === rand(0, 2) ? 1 : 0)) as V);
	const val = dot(n, Q);
	return { atomId, prompt: `Liegt ${pt('Q', Q)} in der Ebene ${coordForm(n, d)}?`, answerType: 'boolean', correctAnswer: val === d ? 'ja' : 'nein', hint: 'Koordinaten einsetzen und mit der rechten Seite vergleichen.', why: `Einsetzen ergibt ${val}${val === d ? ` = ${d} → Q liegt in E.` : ` ≠ ${d} → Q liegt nicht in E.`}`, difficulty: 0.35 };
});

def('ageo__normalenvektor', (stage, atomId) => {
	// Orthogonalität prüfen → fehlende Koordinate → Normalenvektor wählen.
	const v = stageVariant(stage, 3);
	const u = rvNZ(-3, 3), w = rvNZ(-3, 3);
	if (collinear(u, w)) return null;
	const n = cross(u, w);
	const g = Math.abs(n.reduce((a, b) => gcd3(a, b), 0)) || 1;
	const nn = mul(1 / g, n) as V;
	if (v === 0) {
		const ok = rand(0, 1) === 0;
		const cand: V = ok ? nn : [nn[0] + 1, nn[1], nn[2]];
		const both = dot(cand, u) === 0 && dot(cand, w) === 0;
		return { atomId, prompt: `Ist ${V3(cand)} ein Normalenvektor der Ebene mit den Spannvektoren ${V3(u)} und ${V3(w)}?`, answerType: 'boolean', correctAnswer: both ? 'ja' : 'nein', hint: 'Ein Normalenvektor ist zu beiden Spannvektoren orthogonal (Skalarprodukt 0).', why: `Skalarprodukte: ${dot(cand, u)} und ${dot(cand, w)}${both ? ' – beide 0.' : ' – nicht beide 0.'}`, difficulty: 0.4 };
	}
	if (v === 1) {
		const i = nn.findIndex((x, idx) => u[idx] !== 0 && x !== undefined);
		if (i < 0) return null;
		const shown = nn.map((x, idx) => (idx === i ? 'a' : String(x)));
		return { atomId, prompt: `Bestimme a so, dass ${m(`\\begin{pmatrix} ${shown.join(' \\\\ ')} \\end{pmatrix}`)} orthogonal zu ${V3(u)} ist.`, answerType: 'integer', correctAnswer: String(nn[i]), hint: 'Skalarprodukt = 0 setzen und nach a auflösen.', why: `${shown.map((x, idx) => `${x === 'a' ? 'a' : par(Number(x))} · ${par(u[idx])}`).join(' + ')} = 0 ⇒ a = ${nn[i]}.`, difficulty: 0.45 };
	}
	const correct = V3(nn);
	return { atomId, prompt: `Welcher Vektor ist ein Normalenvektor der Ebene mit den Spannvektoren ${V3(u)} und ${V3(w)}?`, answerType: 'text', correctAnswer: correct, choices: dirMC(nn, [add(u, w), sub(u, w), [nn[0], -nn[1] || 1, nn[2]], [nn[1], nn[0], nn[2]]]), hint: 'Vektorprodukt u × w oder LGS aus n · u = 0, n · w = 0', why: `${m(`u \\times w = ${vec(n)}`)}${g > 1 ? `, gekürzt ${vec(nn)}` : ''} – orthogonal zu beiden Spannvektoren.`, difficulty: 0.5 };
});

function gcd3(a: number, b: number): number {
	a = Math.abs(a); b = Math.abs(b);
	while (b) [a, b] = [b, a % b];
	return a;
}

def('ageo__ebenenformen_umwandeln', (stage, atomId) => {
	// Koordinatenform → Punkt in E finden → Parameterform → Koordinatenform (d) → ganze Koordinatenform.
	const v = stageVariant(stage, 3);
	const A = rv(-3, 3), u = rvNZ(-3, 3), w = rvNZ(-3, 3);
	if (collinear(u, w)) return null;
	let n = cross(u, w);
	const g = Math.abs(n.reduce((a, b) => gcd3(a, b), 0)) || 1;
	n = mul(1 / g, n) as V;
	const d = dot(n, A);
	const pform = m(`E: \\vec{x} = ${vec(A)} + r \\cdot ${vec(u)} + s \\cdot ${vec(w)}`);
	if (v === 0) {
		const correct = pt('P', add(A, u));
		const wrongs = [pt('P', add(A, [1, 0, 0])), pt('P', add(A, [0, 1, 1])), pt('P', add(A, [0, 0, 1]))].filter((x) => x !== correct);
		const ok = (s: string) => { const nums = s.slice(2, -1).split(' | ').map(Number) as V; return dot(n, nums) === d; };
		const ws = wrongs.filter((x) => !ok(x));
		return { atomId, prompt: `Welcher Punkt liegt in der Ebene ${coordForm(n, d)}?`, answerType: 'text', correctAnswer: correct, choices: mc(correct, ws), hint: 'Koordinaten einsetzen.', why: `Einsetzen von ${correct} ergibt ${d} – die Gleichung ist erfüllt.`, difficulty: 0.35 };
	}
	if (v === 1) return { atomId, prompt: `Die Ebene ${pform} hat den Normalenvektor ${V3(n)}. Bestimme d in der Koordinatenform ${m('n_1x_1 + n_2x_2 + n_3x_3 = d')}.`, answerType: 'integer', correctAnswer: String(d), hint: 'd = n · (Stützvektor)', why: `d = ${n.map((x, i) => `${par(x)} · ${par(A[i])}`).join(' + ')} = ${d}.`, difficulty: 0.45 };
	const correct = coordForm(n, d);
	return { atomId, prompt: `Wandle ${pform} in Koordinatenform um.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [coordForm(n, -d), coordForm(add(u, w), dot(add(u, w), A)), coordForm(n, d + 1)].filter((c) => c !== correct)), hint: 'Normalenvektor per Vektorprodukt, d durch Einsetzen des Stützpunkts.', why: `${m(`\\vec{n} = ${vec(n)}`)}, d = n · A = ${d}.`, difficulty: 0.55 };
});

def('ageo__lage_gerade_ebene', (stage, atomId) => {
	// Lage bestimmen → Parameter des Durchstoßpunkts → Koordinate des Durchstoßpunkts.
	const v = stageVariant(stage, 3);
	const n = rvNZ(-3, 3), P0 = rv(-3, 3), d = dot(n, P0);
	const kind = v === 0 ? rand(0, 2) : 0; // 0 schneidend, 1 parallel, 2 in E
	let u: V, A: V;
	const t0 = nonzero(-3, 3);
	if (kind === 0) {
		u = rvNZ(-3, 3);
		if (dot(n, u) === 0) return null;
		A = sub(P0, mul(t0, u));
	} else {
		u = cross(n, rvNZ(-2, 2));
		if (isZero(u)) return null;
		A = kind === 2 ? P0 : add(P0, n);
	}
	const desc = `${line('g', A, u)} und ${coordForm(n, d)}`;
	if (v === 0) {
		const ans = ['schneidend (Durchstoßpunkt)', 'parallel', 'g liegt in E'][kind];
		return { atomId, prompt: `Welche Lage haben ${desc}?`, answerType: 'text', correctAnswer: ans, choices: ['schneidend (Durchstoßpunkt)', 'parallel', 'g liegt in E'], hint: 'Ist n · u = 0? Dann parallel oder in E (Punktprobe mit dem Stützpunkt).', why: kind === 0 ? `n · u = ${dot(n, u)} ≠ 0 → g schneidet E.` : `n · u = 0 → parallel oder in E. Stützpunkt eingesetzt: ${dot(n, A)}${kind === 2 ? ` = ${d} → g liegt in E.` : ` ≠ ${d} → parallel.`}`, difficulty: 0.5 };
	}
	if (v === 1) return { atomId, prompt: `Die Gerade ${line('g', A, u)} schneidet die Ebene ${coordForm(n, d)}. Für welchen Parameter t?`, answerType: 'integer', correctAnswer: String(t0), hint: 'Koordinaten der Geraden in die Ebenengleichung einsetzen und nach t auflösen.', why: `Einsetzen: ${dot(n, A)} + ${par(dot(n, u))}t = ${d} ⇒ t = ${t0}.`, difficulty: 0.55 };
	const k = rand(0, 2);
	return { atomId, prompt: `Bestimme die ${k + 1}. Koordinate des Durchstoßpunkts von ${line('g', A, u)} durch ${coordForm(n, d)}.`, answerType: 'integer', correctAnswer: String(P0[k]), hint: 'Erst t bestimmen, dann in g einsetzen.', why: `t = ${t0}, Durchstoßpunkt ${pt('S', P0)}.`, difficulty: 0.6 };
});

def('ageo__lage_ebene_ebene', (stage, atomId) => {
	// Lagebeziehung zweier Ebenen in Koordinatenform.
	const v = stageVariant(stage, 2);
	const n = rvNZ(-3, 3), d = rand(-8, 8);
	const kind = rand(0, 2); // 0 identisch, 1 parallel, 2 schneidend
	const k = pick([-2, 2, 3]);
	let n2: V, d2: number;
	if (kind === 0) { n2 = mul(k, n); d2 = k * d; }
	else if (kind === 1) { n2 = mul(k, n); d2 = k * d + pick([-3, 3, 5]); }
	else { n2 = rvNZ(-3, 3); if (collinear(n, n2)) return null; d2 = rand(-8, 8); }
	const ans = ['identisch', 'parallel', 'schneiden sich in einer Geraden'][kind];
	const why = kind === 2 ? 'Die Normalenvektoren sind nicht kollinear → die Ebenen schneiden sich in einer Geraden.' : `${m(`\\vec{n}_2 = ${k} \\cdot \\vec{n}_1`)}; ${kind === 0 ? `auch d₂ = ${k} · d₁ → identisch.` : `aber d₂ ≠ ${k} · d₁ → parallel.`}`;
	return { atomId, prompt: `Welche Lage haben ${coordForm(n, d, 'E_1')} und ${coordForm(n2, d2, 'E_2')}?`, answerType: 'text', correctAnswer: ans, choices: ['identisch', 'parallel', 'schneiden sich in einer Geraden'], hint: 'Normalenvektoren kollinear? Dann die rechten Seiten im selben Verhältnis vergleichen.', why, difficulty: 0.45 + 0.05 * v };
});

// ── Abstände und Winkel ──────────────────────────────────────────────────────

def('ageo__abstand_punkt_ebene', (stage, atomId) => {
	// Abstand zu Koordinatenebene → HNF mit ganzzahligem |n| → gerundeter Abstand.
	const v = stageVariant(stage, 3);
	const P = rv(-6, 6);
	if (v === 0) {
		const k = rand(0, 2), c = rand(-4, 4);
		const n: V = [0, 0, 0];
		n[k] = 1;
		return { atomId, prompt: `Wie groß ist der Abstand des Punktes ${pt('P', P)} von der Ebene ${coordForm(n, c)}?`, answerType: 'integer', correctAnswer: String(Math.abs(P[k] - c)), hint: `Die Ebene ist parallel zu einer Koordinatenebene; vergleiche nur die ${ax[k]}-Koordinate.`, why: `|${P[k]} − ${par(c)}| = ${Math.abs(P[k] - c)}.`.replace(/^/, `Abstand in ${ax[k]}-Richtung: `), difficulty: 0.3 };
	}
	if (v === 1) {
		const [n, l] = niceVec();
		const dist = rand(1, 5);
		const d = dot(n, P) - dist * l * (rand(0, 1) ? 1 : -1);
		return { atomId, prompt: `Berechne den Abstand des Punktes ${pt('P', P)} von der Ebene ${coordForm(n, d)}.`, answerType: 'integer', correctAnswer: String(dist), hint: 'd(P, E) = |n · p − d| : |n|', why: `|${dot(n, P)} − ${par(d)}| : √${l * l} = ${Math.abs(dot(n, P) - d)} : ${l} = ${dist}.`, difficulty: 0.5 };
	}
	const n = rvNZ(-4, 4), d = rand(-10, 10);
	const dist = Math.abs(dot(n, P) - d) / len(n);
	return { atomId, prompt: `Berechne den Abstand des Punktes ${pt('P', P)} von der Ebene ${coordForm(n, d)} (zwei Nachkommastellen).`, answerType: 'number', correctAnswer: dec(round(dist, 2)), tolerance: 0.01, hint: 'Hessesche Normalenform: |n · p − d| : |n|', why: `|${dot(n, P)} − ${par(d)}| : √${dot(n, n)} ≈ ${dec(round(dist, 2))}.`, difficulty: 0.55 };
});

def('ageo__abstand_punkt_gerade', (stage, atomId) => {
	// Abstand zum gegebenen Lotfußpunkt → Parameter des Lotfußpunkts → Abstand gerundet.
	const v = stageVariant(stage, 3);
	const A = rv(-4, 4), u = rvNZ(-3, 3), t0 = rand(-2, 2);
	const F = add(A, mul(t0, u));
	if (v === 0) {
		const [w, l] = niceVec();
		const P = add(F, w);
		return { atomId, prompt: `Der Lotfußpunkt von ${pt('P', P)} auf eine Gerade g ist ${pt('F', F)}. Wie groß ist der Abstand von P zu g?`, answerType: 'integer', correctAnswer: String(l), hint: 'Abstand = |PF|', why: `${m(`\\overrightarrow{FP} = ${vec(w)}`)}, Länge √${l * l} = ${l}.`, difficulty: 0.35 };
	}
	const w = cross(u, rvNZ(-2, 2));
	if (isZero(w)) return null;
	const P = add(F, w);
	if (v === 1) return { atomId, prompt: `Bestimme den Parameter t des Lotfußpunkts von ${pt('P', P)} auf ${line('g', A, u)}.`, answerType: 'integer', correctAnswer: String(t0), hint: 'Bedingung: (A + t·u − P) · u = 0', why: `(A − P) · u + t · (u · u) = 0 ⇒ ${dot(sub(A, P), u)} + ${dot(u, u)}t = 0 ⇒ t = ${t0}.`, difficulty: 0.55 };
	return { atomId, prompt: `Berechne den Abstand des Punktes ${pt('P', P)} von der Geraden ${line('g', A, u)} (zwei Nachkommastellen).`, answerType: 'number', correctAnswer: dec(round(len(w), 2)), tolerance: 0.01, hint: 'Lotfußpunkt F bestimmen, dann |PF|.', why: `Lotfußpunkt ${pt('F', F)} (t = ${t0}); |PF| = √${dot(w, w)} ≈ ${dec(round(len(w), 2))}.`, difficulty: 0.6 };
});

def('ageo__abstand_windschiefe_geraden', (stage, atomId) => {
	// gemeinsamer Normalenvektor → Abstand (ganzzahlig konstruiert) → Abstand gerundet.
	const v = stageVariant(stage, 3);
	const u = rvNZ(-3, 3), w = rvNZ(-3, 3);
	if (collinear(u, w)) return null;
	let n = cross(u, w);
	const g = Math.abs(n.reduce((a, b) => gcd3(a, b), 0)) || 1;
	n = mul(1 / g, n) as V;
	const A = rv(-3, 3);
	if (v === 0) {
		const correct = V3(n);
		return { atomId, prompt: `Welcher Vektor steht senkrecht auf den Richtungsvektoren ${V3(u)} und ${V3(w)} zweier windschiefer Geraden?`, answerType: 'text', correctAnswer: correct, choices: dirMC(n, [add(u, w), sub(u, w), [n[0], n[1], -n[2] || 1], [n[1], n[0], n[2]]]), hint: 'Vektorprodukt der Richtungsvektoren', why: `${m(`u \\times w = ${vec(cross(u, w))}`)}${g > 1 ? `, gekürzt ${vec(n)}` : ''}.`, difficulty: 0.45 };
	}
	const k = rand(1, 3);
	const B = add(add(A, mul(k, n)), mul(rand(-2, 2), u));
	const dist = Math.abs(dot(sub(B, A), n)) / len(n);
	return { atomId, prompt: `Berechne den Abstand der windschiefen Geraden ${line('g', A, u, 'r')} und ${line('h', B, w, 's')} (zwei Nachkommastellen).`, answerType: 'number', correctAnswer: dec(round(dist, 2)), tolerance: 0.01, hint: 'd = |(B − A) · n| : |n| mit n = u × w', why: `${m(`\\vec{n} = ${vec(n)}`)}, |(B − A) · n| : |n| = ${Math.abs(dot(sub(B, A), n))} : √${dot(n, n)} ≈ ${dec(round(dist, 2))}.`, difficulty: 0.65 };
});

def('ageo__winkel_zwischen_objekten', (stage, atomId) => {
	// Gerade–Gerade → Gerade–Ebene → Ebene–Ebene (jeweils gerundet).
	const v = stageVariant(stage, 3);
	const a = rvNZ(-4, 4), b = rvNZ(-4, 4);
	if (collinear(a, b)) return null;
	const cosv = Math.abs(dot(a, b)) / (len(a) * len(b));
	if (v === 1) {
		const ang = (Math.asin(cosv) * 180) / Math.PI;
		return { atomId, prompt: `Berechne den Schnittwinkel zwischen einer Geraden mit Richtungsvektor ${V3(a)} und einer Ebene mit Normalenvektor ${V3(b)} (Grad, eine Nachkommastelle).`, answerType: 'number', correctAnswer: dec(round(ang, 1)), tolerance: 0.1, hint: 'Gerade–Ebene: sin α = |u · n| : (|u| · |n|)', why: `${m(`\\sin\\alpha = \\frac{${Math.abs(dot(a, b))}}{\\sqrt{${dot(a, a)}} \\cdot \\sqrt{${dot(b, b)}}}`)} ⇒ α ≈ ${dec(round(ang, 1))}°.`, difficulty: 0.6 };
	}
	const ang = (Math.acos(cosv) * 180) / Math.PI;
	const what = v === 0 ? ['zwei Geraden mit den Richtungsvektoren', 'Gerade–Gerade'] : ['zwei Ebenen mit den Normalenvektoren', 'Ebene–Ebene'];
	return { atomId, prompt: `Berechne den Schnittwinkel zwischen ${what[0]} ${V3(a)} und ${V3(b)} (Grad, eine Nachkommastelle).`, answerType: 'number', correctAnswer: dec(round(ang, 1)), tolerance: 0.1, hint: `${what[1]}: cos α = |a · b| : (|a| · |b|) – der Betrag liefert den Winkel ≤ 90°.`, why: `${m(`\\cos\\alpha = \\frac{${Math.abs(dot(a, b))}}{\\sqrt{${dot(a, a)}} \\cdot \\sqrt{${dot(b, b)}}}`)} ⇒ α ≈ ${dec(round(ang, 1))}°.`, difficulty: 0.55 };
});

def('ageo__vernetzung_geometrie_analysis', (stage, atomId) => {
	// Spiegelung an achsenparalleler Ebene → Spiegelung an schräger Ebene → Funktionsschar.
	const v = stageVariant(stage, 3);
	if (v === 0) {
		const P = rv(-5, 5), k = rand(0, 2), c = rand(-4, 4);
		if (c === P[k]) return null;
		const n: V = [0, 0, 0];
		n[k] = 1;
		const img = 2 * c - P[k];
		return { atomId, prompt: `Der Punkt ${pt('P', P)} wird an der Ebene ${coordForm(n, c)} gespiegelt. Gib die ${k + 1}. Koordinate des Bildpunkts an.`, answerType: 'integer', correctAnswer: String(img), hint: 'Die Ebene liegt genau in der Mitte zwischen P und seinem Bild.', why: `${ax[k]}: von ${P[k]} bis ${c} sind es ${Math.abs(c - P[k])} Einheiten; noch einmal so weit ergibt ${img}.`, difficulty: 0.4 };
	}
	if (v === 1) {
		const [n] = niceVec();
		const F = rv(-3, 3), d = dot(n, F), t = nonzero(-2, 2);
		const P = add(F, mul(t, n)), Pimg = sub(F, mul(t, n));
		const k = rand(0, 2);
		return { atomId, prompt: `${pt('P', P)} wird an ${coordForm(n, d)} gespiegelt. Gib die ${k + 1}. Koordinate des Bildpunkts P′ an.`, answerType: 'integer', correctAnswer: String(Pimg[k]), hint: 'Lotgerade durch P mit Richtung n, Lotfußpunkt F bestimmen, dann P′ = P + 2 · PF.', why: `Lotfußpunkt ${pt('F', F)}; ${m("\\vec{p}' = \\vec{p} + 2 \\cdot \\overrightarrow{PF}")} = ${pt("P'", Pimg)}.`, difficulty: 0.6 };
	}
	const k = nonzero(-4, 4);
	return { atomId, prompt: `Gegeben ist die Funktionsschar ${m('f_a(x) = x^2 - a x')}. Für welchen Wert von a liegt der Scheitelpunkt bei x = ${k}?`, answerType: 'integer', correctAnswer: String(2 * k), hint: "f_a'(x) = 2x − a = 0", why: `${m("f_a'(x) = 2x - a = 0")} ⇒ x = a : 2 = ${k} ⇒ a = ${2 * k}.`, difficulty: 0.45 };
});

// ── Lineare Gleichungssysteme ────────────────────────────────────────────────

function lgs(): { M: number[][]; sol: V } {
	for (;;) {
		const sol = rv(-4, 4);
		const M = [0, 1, 2].map(() => rv(-3, 3));
		const det = dot(M[0], cross(M[1], M[2]));
		if (det !== 0 && M.every((r) => !isZero(r))) return { M: M.map((r) => [...r, dot(r, sol)]), sol };
	}
}
const eqLine = (r: number[]) => {
	const vars = ['x', 'y', 'z'];
	let s = '';
	r.slice(0, 3).forEach((c, i) => {
		if (c === 0) return;
		const body = Math.abs(c) === 1 ? vars[i] : `${Math.abs(c)}${vars[i]}`;
		s += s === '' ? (c < 0 ? `-${body}` : body) : c < 0 ? ` - ${body}` : ` + ${body}`;
	});
	return `${s} &= ${r[3]}`;
};
const system = (M: number[][]) => m(`\\begin{aligned} ${M.map(eqLine).join(' \\\\ ')} \\end{aligned}`);
const matrix = (M: number[][]) => m(`\\left(\\begin{array}{ccc|c} ${M.map((r) => r.join(' & ')).join(' \\\\ ')} \\end{array}\\right)`);

def('linalg__erweiterte_koeffizientenmatrix', (stage, atomId) => {
	// Matrix zum LGS → zulässige Zeilenumformungen → Eintrag ablesen.
	const v = stageVariant(stage, 3);
	const { M } = lgs();
	if (v === 0) {
		const correct = matrix(M);
		const swapped = M.map((r) => [r[1], r[0], r[2], r[3]]);
		const noRhs = M.map((r) => [r[0], r[1], r[3], r[2]]);
		const neg = M.map((r) => [r[0], r[1], r[2], -r[3]]);
		return { atomId, prompt: `Welche erweiterte Koeffizientenmatrix gehört zum Gleichungssystem ${system(M)}?`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [matrix(swapped), matrix(noRhs), matrix(neg)]), hint: 'Jede Zeile: Koeffizienten von x, y, z, dann die rechte Seite.', why: 'Jede Gleichung wird zu einer Zeile: Koeffizienten von x, y, z (fehlende Variable → 0), nach dem Strich die rechte Seite.', difficulty: 0.35 };
	}
	if (v === 1) {
		const items: [string, boolean, string][] = [
			['Zwei Zeilen vertauschen', true, 'Die Reihenfolge der Gleichungen ändert die Lösungsmenge nicht.'],
			['Eine Zeile mit einer Zahl ≠ 0 multiplizieren', true, 'Beide Seiten einer Gleichung mit derselben Zahl ≠ 0 multiplizieren ist eine Äquivalenzumformung.'],
			['Ein Vielfaches einer Zeile zu einer anderen addieren', true, 'Das ist die zentrale Umformung des Gauß-Verfahrens.'],
			['Eine Zeile mit 0 multiplizieren', false, 'Dabei geht eine Gleichung verloren – die Lösungsmenge kann sich ändern.'],
			['Zwei Spalten der linken Seite vertauschen, ohne die Variablen mitzutauschen', false, 'Dann gehören die Koeffizienten zu falschen Variablen.'],
			['Nur die linke Seite einer Zeile mit 2 multiplizieren', false, 'Eine Gleichung muss auf beiden Seiten gleich umgeformt werden.']
		];
		const [t, ok, e] = pick(items);
		return { atomId, prompt: `Ist diese Umformung beim Lösen eines LGS mit der Matrix zulässig? ${t}`, answerType: 'boolean', correctAnswer: ok ? 'ja' : 'nein', hint: 'Zulässig sind Umformungen, die die Lösungsmenge nicht ändern.', why: e, difficulty: 0.35 };
	}
	const i = rand(0, 2), j = rand(0, 3);
	return { atomId, prompt: `Welche Zahl steht in der erweiterten Koeffizientenmatrix von ${system(M)} in Zeile ${i + 1}, Spalte ${j + 1}${j === 3 ? ' (rechte Seite)' : ''}?`, answerType: 'integer', correctAnswer: String(M[i][j]), hint: 'Spalten: x, y, z, rechte Seite', why: `Gleichung ${i + 1}, ${j === 3 ? 'rechte Seite' : `Koeffizient von ${'xyz'[j]}`}: ${M[i][j]}.`, difficulty: 0.25 };
});

def('linalg__gauss_verfahren', (stage, atomId) => {
	// Rückwärtseinsetzen (Stufenform) → komplettes LGS → Lösbarkeit aus der Stufenform.
	const v = stageVariant(stage, 3);
	if (v === 0) {
		const sol = rv(-4, 4);
		const a = nonzero(-3, 3), b = rand(-3, 3), c = rand(-3, 3), d = nonzero(-3, 3), e = rand(-3, 3), f = nonzero(-3, 3);
		const M = [[a, b, c, a * sol[0] + b * sol[1] + c * sol[2]], [0, d, e, d * sol[1] + e * sol[2]], [0, 0, f, f * sol[2]]];
		const k = rand(0, 2);
		return { atomId, prompt: `Das LGS ist bereits in Stufenform: ${matrix(M)}. Bestimme ${'xyz'[k]}.`, answerType: 'integer', correctAnswer: String(sol[k]), hint: 'Von unten nach oben einsetzen: erst z, dann y, dann x.', why: `z = ${M[2][3]} : ${par(f)} = ${sol[2]}; y = ${sol[1]}; x = ${sol[0]}.`, difficulty: 0.4 };
	}
	if (v === 1) {
		const { M, sol } = lgs();
		const k = rand(0, 2);
		return { atomId, prompt: `Löse das Gleichungssystem ${system(M)} und gib ${'xyz'[k]} an.`, answerType: 'integer', correctAnswer: String(sol[k]), hint: 'Gauß: Variablen schrittweise eliminieren, bis Stufenform entsteht.', why: `Die Lösung ist x = ${sol[0]}, y = ${sol[1]}, z = ${sol[2]} (Probe: alle drei Gleichungen erfüllt).`, difficulty: 0.6 };
	}
	const kind = rand(0, 2); // 0 eindeutig, 1 keine, 2 unendlich viele
	const r3 = kind === 0 ? [0, 0, nonzero(-3, 3), rand(-6, 6)] : kind === 1 ? [0, 0, 0, nonzero(-5, 5)] : [0, 0, 0, 0];
	const M = [[nonzero(-3, 3), rand(-3, 3), rand(-3, 3), rand(-6, 6)], [0, nonzero(-3, 3), rand(-3, 3), rand(-6, 6)], r3];
	const ans = ['genau eine Lösung', 'keine Lösung', 'unendlich viele Lösungen'][kind];
	return { atomId, prompt: `Nach dem Gauß-Verfahren hat ein LGS die Stufenform ${matrix(M)}. Wie viele Lösungen hat es?`, answerType: 'text', correctAnswer: ans, choices: ['genau eine Lösung', 'keine Lösung', 'unendlich viele Lösungen'], hint: 'Schau auf die letzte Zeile.', why: kind === 0 ? 'Die letzte Zeile liefert z eindeutig, danach y und x → genau eine Lösung.' : kind === 1 ? `Letzte Zeile: 0 = ${r3[3]} – Widerspruch → keine Lösung.` : 'Letzte Zeile: 0 = 0 – eine Variable ist frei wählbar → unendlich viele Lösungen.', difficulty: 0.5 };
});

