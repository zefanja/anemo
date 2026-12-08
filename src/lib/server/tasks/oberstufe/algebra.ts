/**
 * Generators for algebra atoms of Kl. 9/10: Potenz-, Exponential-, Logarithmus-, Wurzel-, Sinus- und
 * ganzrationale Funktionen, Umkehr- und Verkettungsfunktionen, Wachstum, Zahlenfolgen.
 */
import { reg, rand, pick, stageVariant, frac, round, dec, type GeneratedTask } from '../core.js';
import { tex, m, texFrac, mc, ptex, peval, pmul, svgGraph, type Poly } from './util.js';

function def(atomId: string, fn: (stage: number, atomId: string) => GeneratedTask | null): void {
	const gen = (stage = 0): GeneratedTask => fn(stage, atomId) ?? gen(stage);
	reg(atomId, gen);
}
const nz = (lo: number, hi: number) => { let v = 0; while (v === 0) v = rand(lo, hi); return v; };
const fx = (body: string, name = 'f') => m(`${name}(x) = ${body}`);
const par = (n: number) => (n < 0 ? `(${n})` : String(n));
const SUP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
const sup = (n: number) => (n < 0 ? '⁻' : '') + String(Math.abs(n)).split('').map((d) => SUP[+d]).join('');

// ── Potenz- und Wurzelfunktionen ─────────────────────────────────────────────

def('algebra__potenzfunktionen_natuerliche_exponenten', (stage, atomId) => {
	// Funktionswert → Symmetrie aus dem Exponenten → Punktprobe.
	const v = stageVariant(stage, 3);
	const n = rand(2, 6), x0 = nz(-3, 3);
	if (v === 0) return { atomId, prompt: `Berechne f(${x0}) für ${fx(`x^{${n}}`)}.`, answerType: 'integer', correctAnswer: String(x0 ** n), hint: 'Bei negativer Basis: gerader Exponent → positiv, ungerader → negativ.', why: `${n} gleiche Faktoren ${par(x0)} multiplizieren: ${par(x0)}${sup(n)} = ${x0 ** n}.`, difficulty: 0.3 };
	if (v === 1) {
		const ans = n % 2 === 0 ? 'achsensymmetrisch zur y-Achse' : 'punktsymmetrisch zum Ursprung';
		return { atomId, prompt: `Welche Symmetrie hat der Graph von ${fx(`x^{${n}}`)}?`, answerType: 'text', correctAnswer: ans, choices: ['achsensymmetrisch zur y-Achse', 'punktsymmetrisch zum Ursprung', 'keine Symmetrie'], hint: 'Vergleiche f(−x) mit f(x).', why: n % 2 === 0 ? `Gerader Exponent: (−x)${sup(n)} = x${sup(n)}, also f(−x) = f(x).` : `Ungerader Exponent: (−x)${sup(n)} = −x${sup(n)}, also f(−x) = −f(x).`, difficulty: 0.35 };
	}
	const on = rand(0, 1) === 0;
	const y = on ? x0 ** n : -(x0 ** n) || 1;
	return { atomId, prompt: `Liegt der Punkt P(${x0} | ${y}) auf dem Graphen von ${fx(`x^{${n}}`)}?`, answerType: 'boolean', correctAnswer: y === x0 ** n ? 'ja' : 'nein', hint: 'x-Koordinate einsetzen und mit der y-Koordinate vergleichen.', why: `f(${x0}) = ${par(x0)}${sup(n)} = ${x0 ** n}${y === x0 ** n ? ' – stimmt mit y überein.' : ` ≠ ${y}.`}`, difficulty: 0.35 };
});

def('algebra__potenzfunktionen_negative_exponenten', (stage, atomId) => {
	// Funktionswert als Bruch → Definitionslücke/Asymptoten → Symmetrie.
	const v = stageVariant(stage, 3);
	const n = rand(1, 3), x0 = pick([2, 3, 4, 5]);
	if (v === 0) return { atomId, prompt: `Berechne f(${x0}) für ${fx(`x^{-${n}}`)} als Bruch.`, answerType: 'fraction', correctAnswer: frac(1, x0 ** n), hint: 'x⁻ⁿ = 1/xⁿ', why: `${m(`${x0}^{-${n}} = \\frac{1}{${x0}^{${n}}} = \\frac{1}{${x0 ** n}}`)}.`, difficulty: 0.3 };
	if (v === 1) {
		const items: [string, string, string[], string][] = [
			['Für welches x ist f nicht definiert?', 'x = 0', ['x = 1', 'x = −1', 'für kein x'], 'Durch 0 darf man nicht teilen: x⁻ⁿ = 1/xⁿ.'],
			['Welche Gerade ist waagerechte Asymptote des Graphen?', 'y = 0 (x-Achse)', ['y = 1', 'x = 0 (y-Achse)', 'y = x'], 'Für große |x| wird 1/xⁿ beliebig klein, nähert sich also 0.'],
			['Welche Gerade ist senkrechte Asymptote des Graphen?', 'x = 0 (y-Achse)', ['y = 0 (x-Achse)', 'x = 1', 'y = x'], 'Nahe x = 0 wird |1/xⁿ| beliebig groß.']
		];
		const [q, c, w, e] = pick(items);
		return { atomId, prompt: `Gegeben ist ${fx(`x^{-${n}}`)}. ${q}`, answerType: 'text', correctAnswer: c, choices: mc(c, w), hint: 'Schreibe f(x) = 1/xⁿ.', why: e, difficulty: 0.35 };
	}
	const ans = n % 2 === 0 ? 'achsensymmetrisch zur y-Achse' : 'punktsymmetrisch zum Ursprung';
	return { atomId, prompt: `Welche Symmetrie hat der Graph von ${fx(`x^{-${n}}`)}?`, answerType: 'text', correctAnswer: ans, choices: ['achsensymmetrisch zur y-Achse', 'punktsymmetrisch zum Ursprung', 'keine Symmetrie'], hint: 'Gerader Exponent → achsensymmetrisch, ungerader → punktsymmetrisch.', why: n % 2 === 0 ? `1/(−x)${sup(n)} = 1/x${sup(n)}, also f(−x) = f(x).` : `1/(−x)${sup(n)} = −1/x${sup(n)}, also f(−x) = −f(x).`, difficulty: 0.35 };
});

def('algebra__wurzelfunktionen', (stage, atomId) => {
	// Funktionswert → Definitionsbereich → Umkehrfunktion von x² (x ≥ 0).
	const v = stageVariant(stage, 3);
	const a = rand(-5, 5);
	const inner = a === 0 ? 'x' : `x ${a > 0 ? '-' : '+'} ${Math.abs(a)}`;
	if (v === 0) {
		const r = rand(0, 9);
		return { atomId, prompt: `Berechne f(${r * r + a}) für ${fx(`\\sqrt{${inner}}`)}.`, answerType: 'integer', correctAnswer: String(r), hint: 'Erst den Radikanden berechnen, dann die Wurzel ziehen.', why: `Radikand: ${r * r + a}${a === 0 ? '' : ` ${a > 0 ? '−' : '+'} ${Math.abs(a)}`} = ${r * r}, und ${m(`\\sqrt{${r * r}} = ${r}`)}.`, difficulty: 0.3 };
	}
	if (v === 1) {
		const correct = `x ≥ ${a}`;
		return { atomId, prompt: `Welchen Definitionsbereich hat ${fx(`\\sqrt{${inner}}`)}?`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [`x ≥ ${-a}`, `x > ${a}`, `x ≤ ${a}`, 'alle reellen Zahlen']), hint: 'Der Radikand darf nicht negativ sein.', why: `Unter der Wurzel darf nichts Negatives stehen: ${inner} ≥ 0 ⇔ x ≥ ${a}.`, difficulty: 0.4 };
	}
	const k = rand(2, 3);
	const correct = m(`\\sqrt${k === 2 ? '' : `[${k}]`}{x}`);
	return { atomId, prompt: `Welche Funktion ist für x ≥ 0 die Umkehrfunktion von ${fx(`x^{${k}}`)}?`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [m(`x^{-${k}}`), m(`\\frac{x}{${k}}`), m(`\\sqrt${k === 2 ? '[3]' : ''}{x}`)]), hint: 'Die Umkehrfunktion macht das Potenzieren rückgängig.', why: `${m(`\\left(\\sqrt${k === 2 ? '' : `[${k}]`}{x}\\right)^{${k}} = x`)} für x ≥ 0 – Wurzelziehen kehrt das Potenzieren um.`, difficulty: 0.4 };
});

// ── Ganzrationale Funktionen ─────────────────────────────────────────────────

def('algebra__ganzrationale_grad_verlauf', (stage, atomId) => {
	// Grad → Symmetrie am Term → Verlauf (von … nach …).
	const v = stageVariant(stage, 3);
	const n = rand(2, 5);
	const c: Poly = Array.from({ length: n + 1 }, () => rand(-4, 4));
	c[n] = nz(-3, 3);
	if (v === 0) return { atomId, prompt: `Welchen Grad hat ${fx(ptex(c))}?`, answerType: 'integer', correctAnswer: String(n), hint: 'Der Grad ist der höchste vorkommende Exponent.', why: `Die höchste Potenz ist x${sup(n)}, also Grad ${n}.`, difficulty: 0.25 };
	if (v === 1) {
		const kind = rand(0, 2);
		const s: Poly = Array.from({ length: n + 1 }, (_, k) => (kind === 2 || k % 2 === kind ? rand(-4, 4) : 0));
		const top = kind === 2 ? n : n % 2 === kind ? n : n + 1;
		while (s.length <= top) s.push(0);
		s[top] = nz(-3, 3);
		if (kind === 2) { s[1] = nz(-3, 3); s[2] = nz(-3, 3); }
		const ans = kind === 0 ? 'achsensymmetrisch zur y-Achse' : kind === 1 ? 'punktsymmetrisch zum Ursprung' : 'keine einfache Symmetrie';
		return { atomId, prompt: `Welche Symmetrie hat der Graph von ${fx(ptex(s))}?`, answerType: 'text', correctAnswer: ans, choices: ['achsensymmetrisch zur y-Achse', 'punktsymmetrisch zum Ursprung', 'keine einfache Symmetrie'], hint: 'Nur gerade Exponenten (auch x⁰): achsensymmetrisch; nur ungerade: punktsymmetrisch.', why: kind === 0 ? 'Nur gerade Exponenten (inklusive Konstante) → achsensymmetrisch zur y-Achse.' : kind === 1 ? 'Nur ungerade Exponenten (keine Konstante) → punktsymmetrisch zum Ursprung.' : 'Gerade und ungerade Exponenten gemischt → keine Symmetrie zur y-Achse oder zum Ursprung.', difficulty: 0.4 };
	}
	const a = c[n];
	const left = n % 2 === 0 ? Math.sign(a) : -Math.sign(a), right = Math.sign(a);
	const word = (s: number) => (s > 0 ? 'oben' : 'unten');
	const correct = `von links ${word(left)} nach rechts ${word(right)}`;
	return { atomId, prompt: `Wie verläuft der Graph von ${fx(ptex(c))} für sehr große |x|?`, answerType: 'text', correctAnswer: correct, choices: ['von links oben nach rechts oben', 'von links unten nach rechts unten', 'von links unten nach rechts oben', 'von links oben nach rechts unten'], hint: 'Nur der Summand mit der höchsten Potenz zählt: Grad (gerade/ungerade) und Vorzeichen.', why: `${m(`${a === 1 ? '' : a === -1 ? '-' : a}x^{${n}}`)}: ${n % 2 === 0 ? 'gerader' : 'ungerader'} Grad, Leitkoeffizient ${a > 0 ? 'positiv' : 'negativ'} → ${correct}.`, difficulty: 0.45 };
});

def('algebra__ganzrationale_nullstellen_ausklammern', (stage, atomId) => {
	// x² + bx ausklammern → x³ + bx² + cx mit ganzzahligen Nullstellen → alle Nullstellen.
	const v = stageVariant(stage, 3);
	if (v === 0) {
		const a = nz(-3, 3), b = nz(-8, 8);
		return { atomId, prompt: `${fx(ptex([0, a * b, a]))} hat die Nullstelle 0. Bestimme die zweite Nullstelle.`, answerType: 'integer', correctAnswer: String(-b), hint: 'x ausklammern, dann Satz vom Nullprodukt.', why: `${m(`${ptex([0, a * b, a])} = ${a === 1 ? '' : a === -1 ? '-' : a}x(${ptex([b, 1])})`)} = 0 ⇒ x = 0 oder x = ${-b}.`, difficulty: 0.35 };
	}
	let p = nz(-5, 5), q = nz(-5, 5);
	if (p === q) q = p === 5 ? -5 : p + 1;
	const c = pmul([0, 1], pmul([-p, 1], [-q, 1]));
	if (v === 1) {
		const big = Math.max(p, q);
		return { atomId, prompt: `Bestimme die größte Nullstelle von ${fx(ptex(c))}.`, answerType: 'integer', correctAnswer: String(Math.max(0, big)), hint: 'x ausklammern, die quadratische Gleichung lösen.', why: `${m(`x(${ptex(c.slice(1))}) = 0`)} ⇒ x = 0 oder ${m(ptex(c.slice(1)) + ' = 0')} ⇒ x = ${Math.min(p, q)} oder x = ${big}. Größte: ${Math.max(0, big)}.`, difficulty: 0.5 };
	}
	const correct = `x = 0 oder x = ${p} oder x = ${q}`;
	return { atomId, prompt: `Bestimme alle Nullstellen von ${fx(ptex(c))}.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [`x = 0 oder x = ${-p} oder x = ${-q}`, `x = ${p} oder x = ${q}`, `x = 0 oder x = ${p + q} oder x = ${p * q}`, `x = 0 oder x = ${p} oder x = ${-q}`]), hint: 'Ausklammern: x · (x² + px + q) = 0', why: `${m(`x(${ptex(c.slice(1))}) = 0`)}: x = 0, und die Klammer hat die Lösungen ${p} und ${q}.`, difficulty: 0.55 };
});

def('algebra__ganzrationale_nullstellen_substitution', (stage, atomId) => {
	// Substituierte Gleichung lösen (z-Werte) → größte Nullstelle → Anzahl reeller Nullstellen.
	const v = stageVariant(stage, 3);
	const a = rand(1, 4);
	let b = rand(1, 5);
	if (b === a) b = a + 1;
	const neg = v === 2 && rand(0, 1) === 0; // z₂ < 0 → keine weiteren Nullstellen
	const z1 = a * a, z2 = neg ? -b * b : b * b;
	const c: Poly = [z1 * z2, 0, -(z1 + z2), 0, 1];
	if (v === 0) {
		const correct = `z = ${z1} oder z = ${z2}`;
		return { atomId, prompt: `Löse ${m(`${ptex(c)} = 0`)} mit der Substitution ${m('z = x^2')}. Welche Werte erhält man für z?`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [`z = ${-z1} oder z = ${-z2}`, `z = ${a} oder z = ${b}`, `z = ${z1 + z2} oder z = ${z1 * z2}`]), hint: `Substituiert: z² − ${z1 + z2}z + ${z1 * z2} = 0`, why: `${m(`z^2 - ${z1 + z2}z + ${z1 * z2} = (z - ${z1})(z - ${z2}) = 0`)} ⇒ z = ${z1} oder z = ${z2}.`, difficulty: 0.45 };
	}
	if (v === 1) return { atomId, prompt: `Bestimme die größte Nullstelle von ${fx(ptex(c))}.`, answerType: 'integer', correctAnswer: String(Math.max(a, b)), hint: 'Substitution z = x², dann rücksubstituieren: x = ±√z.', why: `z = ${z1} oder z = ${z2} ⇒ x = ±${a} oder x = ±${b}. Größte Nullstelle: ${Math.max(a, b)}.`, difficulty: 0.5 };
	const count = neg ? 2 : 4;
	return { atomId, prompt: `Wie viele reelle Nullstellen hat ${fx(ptex(c))}?`, answerType: 'integer', correctAnswer: String(count), hint: 'Nach der Rücksubstitution liefert nur z ≥ 0 reelle x-Werte.', why: neg ? `z = ${z1} liefert x = ±${a}; z = ${z2} < 0 liefert keine reelle Lösung. Also 2 Nullstellen.` : `z = ${z1} und z = ${z2} sind positiv: x = ±${a}, x = ±${b} – vier Nullstellen.`, difficulty: 0.55 };
});

// ── Exponential- und Logarithmusfunktionen ───────────────────────────────────

def('algebra__exponentialfunktion_graph', (stage, atomId) => {
	// Funktionswert → Wachstum/Zerfall und Anfangswert → Gleichung aus Graph/Punkten.
	const v = stageVariant(stage, 3);
	const a = pick([1, 2, 3, 4, 5, 10]);
	const b = pick([2, 3]);
	if (v === 0) {
		const x0 = rand(0, 4);
		return { atomId, prompt: `Berechne f(${x0}) für ${fx(`${a === 1 ? '' : `${a} \\cdot `}${b}^{x}`)}.`, answerType: 'integer', correctAnswer: String(a * b ** x0), hint: 'Erst die Potenz, dann mit dem Anfangswert multiplizieren.', why: `${m(`${a} \\cdot ${b}^{${x0}} = ${a} \\cdot ${b ** x0} = ${a * b ** x0}`)}.`, difficulty: 0.3 };
	}
	if (v === 1) {
		const grow = rand(0, 1) === 0;
		const base = grow ? pick(['2', '3', '1{,}5', '1{,}2']) : pick(['0{,}5', '\\frac{1}{3}', '0{,}8', '0{,}25']);
		const ans = grow ? 'Wachstum (steigend)' : 'Zerfall (fallend)';
		return { atomId, prompt: `Beschreibt ${fx(`${a === 1 ? '' : `${a} \\cdot `}${base}^{x}`)} ein Wachstum oder einen Zerfall? (Anfangswert ${a})`, answerType: 'text', correctAnswer: ans, choices: ['Wachstum (steigend)', 'Zerfall (fallend)', 'weder noch (konstant)'], hint: 'Basis b > 1: Wachstum, 0 < b < 1: Zerfall', why: grow ? `Die Basis ${m(base)} ist größer als 1, mit jedem Schritt wird der Wert größer.` : `Die Basis ${m(base)} liegt zwischen 0 und 1, mit jedem Schritt wird der Wert kleiner.`, difficulty: 0.3 };
	}
	const x1 = rand(1, 2);
	const f = (x: number) => a * b ** x;
	if (f(x1) > 40) return null;
	const ask = rand(0, 1) === 0;
	return { atomId, prompt: `Der Graph einer Funktion ${fx('a \\cdot b^{x}')} geht durch (0 | ${a}) und (${x1} | ${f(x1)}). Bestimme ${ask ? 'a' : 'b'}.`, answerType: 'integer', correctAnswer: String(ask ? a : b), hint: 'f(0) = a; danach den zweiten Punkt einsetzen.', why: `f(0) = a = ${a}. ${f(x1)} = ${a} · b${sup(x1)} ⇒ b${sup(x1)} = ${b ** x1} ⇒ b = ${b}.`, difficulty: 0.45 };
});

def('algebra__logarithmus_begriff', (stage, atomId) => {
	// log mit positivem Ergebnis → negative Ergebnisse / log 1 → lg.
	const v = stageVariant(stage, 3);
	const b = pick([2, 3, 4, 5, 10]);
	const maxK = { 2: 6, 3: 4, 4: 3, 5: 3, 10: 4 }[b]!;
	if (v === 0) {
		const k = rand(1, maxK);
		return { atomId, prompt: `Berechne ${m(`\\log_{${b}}(${b ** k})`)}.`, answerType: 'integer', correctAnswer: String(k), hint: `Mit welchem Exponenten muss man ${b} potenzieren, um ${b ** k} zu erhalten?`, why: `${m(`${b}^{${k}} = ${b ** k}`)}, also ${m(`\\log_{${b}}(${b ** k}) = ${k}`)}.`, difficulty: 0.3 };
	}
	if (v === 1) {
		const k = rand(0, Math.min(3, maxK));
		const arg = k === 0 ? '1' : `\\frac{1}{${b ** k}}`;
		return { atomId, prompt: `Berechne ${m(`\\log_{${b}}\\left(${arg}\\right)`)}.`, answerType: 'integer', correctAnswer: String(-k), hint: 'b⁻ᵏ = 1/bᵏ und b⁰ = 1', why: k === 0 ? `${m(`${b}^{0} = 1`)}, also ist der Logarithmus 0.` : `${m(`${b}^{-${k}} = \\frac{1}{${b ** k}}`)}, also ${m(`\\log_{${b}}\\left(${arg}\\right) = -${k}`)}.`, difficulty: 0.4 };
	}
	const k = rand(-3, 4);
	const arg = k >= 0 ? String(10 ** k) : `0{,}${'0'.repeat(-k - 1)}1`;
	return { atomId, prompt: `Berechne ${m(`\\lg(${arg})`)}.`, answerType: 'integer', correctAnswer: String(k), hint: 'lg ist der Logarithmus zur Basis 10.', why: `${m(`10^{${k}} = ${arg}`)}, also ${m(`\\lg(${arg}) = ${k}`)}.`, difficulty: 0.4 };
});

def('algebra__logarithmengesetze', (stage, atomId) => {
	// Produktregel → Quotienten- und Potenzregel → Term zusammenfassen (Auswahl).
	const v = stageVariant(stage, 3);
	const b = pick([2, 3]);
	if (v === 0) {
		const i = rand(1, 3), j = rand(1, 3);
		return { atomId, prompt: `Berechne ${m(`\\log_{${b}}(${b ** i}) + \\log_{${b}}(${b ** j})`)}.`, answerType: 'integer', correctAnswer: String(i + j), hint: 'log(u) + log(v) = log(u · v), oder jeden Logarithmus einzeln berechnen.', why: `${m(`\\log_{${b}}(${b ** i} \\cdot ${b ** j}) = \\log_{${b}}(${b ** (i + j)}) = ${i + j}`)}.`, difficulty: 0.35 };
	}
	if (v === 1) {
		if (rand(0, 1) === 0) {
			const i = rand(3, 6), j = rand(1, i - 1);
			return { atomId, prompt: `Berechne ${m(`\\log_{2}(${2 ** i}) - \\log_{2}(${2 ** j})`)}.`, answerType: 'integer', correctAnswer: String(i - j), hint: 'log(u) − log(v) = log(u : v)', why: `${m(`\\log_{2}\\left(\\frac{${2 ** i}}{${2 ** j}}\\right) = \\log_{2}(${2 ** (i - j)}) = ${i - j}`)}.`, difficulty: 0.4 };
		}
		const k = rand(2, 5), j = rand(1, 3);
		return { atomId, prompt: `Berechne ${m(`\\log_{${b}}\\left(${b ** j}^{${k}}\\right)`)}.`, answerType: 'integer', correctAnswer: String(j * k), hint: 'log(uᵏ) = k · log(u)', why: `${m(`${k} \\cdot \\log_{${b}}(${b ** j}) = ${k} \\cdot ${j} = ${j * k}`)}.`, difficulty: 0.4 };
	}
	const p = rand(2, 4);
	const items: [string, string, string[]][] = [
		['\\log(a) + \\log(b)', '\\log(a \\cdot b)', ['\\log(a + b)', '\\log(a) \\cdot \\log(b)', '\\log(a - b)']],
		['\\log(a) - \\log(b)', '\\log\\left(\\frac{a}{b}\\right)', ['\\log(a - b)', '\\frac{\\log(a)}{\\log(b)}', '\\log(a \\cdot b)']],
		[`${p} \\cdot \\log(a)`, `\\log\\left(a^{${p}}\\right)`, [`\\log(${p}a)`, `\\left(\\log(a)\\right)^{${p}}`, `\\log(a + ${p})`]],
		[`\\log(a^{${p}}) - \\log(a)`, `${p - 1} \\cdot \\log(a)`, [`${p} \\cdot \\log(a)`, `\\log(${p})`, `\\log(a^{${p}} - a)`]]
	];
	const [t, c, w] = pick(items);
	return { atomId, prompt: `Welcher Term ist gleichwertig zu ${m(t)} (a, b > 0)?`, answerType: 'text', correctAnswer: m(c), choices: mc(m(c), w.map(m)), hint: 'Produkt → Summe, Quotient → Differenz, Potenz → Faktor', why: `Nach den Logarithmengesetzen gilt ${m(`${t} = ${c}`)}.`, difficulty: 0.45 };
});

def('algebra__exponentialgleichungen', (stage, atomId) => {
	// bˣ = bᵏ → b^(x+c) = … → logarithmieren (gerundet).
	const v = stageVariant(stage, 3);
	const b = pick([2, 3, 5]);
	const maxK = { 2: 6, 3: 4, 5: 3 }[b]!;
	if (v === 0) {
		const k = rand(1, maxK);
		return { atomId, prompt: `Löse ${m(`${b}^{x} = ${b ** k}`)}.`, answerType: 'integer', correctAnswer: String(k), hint: `Schreibe ${b ** k} als Potenz von ${b}.`, why: `${b ** k} = ${b}${sup(k)}, Exponentenvergleich: x = ${k}.`, difficulty: 0.3 };
	}
	if (v === 1) {
		const k = rand(1, maxK), c = nz(-3, 3);
		return { atomId, prompt: `Löse ${m(`${b}^{x ${c > 0 ? '+' : '-'} ${Math.abs(c)}} = ${b ** k}`)}.`, answerType: 'integer', correctAnswer: String(k - c), hint: 'Exponentenvergleich, dann nach x auflösen.', why: `${b ** k} = ${b}${sup(k)}: x ${c > 0 ? '+' : '−'} ${Math.abs(c)} = ${k} ⇒ x = ${k - c}.`, difficulty: 0.4 };
	}
	const q = pick([1.02, 1.05, 1.1, 1.2, 0.9, 0.8]);
	const target = q > 1 ? pick([2, 3]) : pick([0.5, 0.25]);
	const x = Math.log(target) / Math.log(q);
	return { atomId, prompt: `Löse ${m(`${tex(q)}^{x} = ${tex(target)}`)} durch Logarithmieren. Runde auf zwei Nachkommastellen.`, answerType: 'number', correctAnswer: dec(round(x, 2)), tolerance: 0.01, hint: 'x = log(rechte Seite) : log(Basis)', why: `${m(`x = \\frac{\\lg(${tex(target)})}{\\lg(${tex(q)})} \\approx ${tex(round(x, 2))}`)}.`, difficulty: 0.55 };
});

def('algebra__wachstumsfaktor', (stage, atomId) => {
	// Zunahme in % → Faktor → Abnahme → Kapital nach n Jahren.
	const v = stageVariant(stage, 3);
	const p = pick([2, 3, 4, 5, 8, 10, 12, 15, 20, 25]);
	if (v === 0) return { atomId, prompt: `Ein Bestand wächst jährlich um ${p} %. Wie groß ist der Wachstumsfaktor?`, answerType: 'number', correctAnswer: dec(1 + p / 100), hint: 'Faktor = 1 + p/100', why: `100 % + ${p} % = ${100 + p} % = ${dec(1 + p / 100)}.`, difficulty: 0.25 };
	if (v === 1) return { atomId, prompt: `Ein Bestand nimmt jährlich um ${p} % ab. Mit welchem Faktor wird jedes Jahr multipliziert?`, answerType: 'number', correctAnswer: dec(1 - p / 100), hint: 'Faktor = 1 − p/100', why: `100 % − ${p} % = ${100 - p} % = ${dec(1 - p / 100)}.`, difficulty: 0.3 };
	const K = pick([500, 1000, 2000, 5000]), n = rand(2, 10), pp = pick([1, 2, 3, 4, 5]);
	const r = K * (1 + pp / 100) ** n;
	return { atomId, prompt: `${K} € werden ${n} Jahre lang mit ${pp} % pro Jahr verzinst (Zinseszins). Wie hoch ist das Kapital am Ende? Runde auf Cent.`, answerType: 'number', correctAnswer: dec(round(r, 2)), tolerance: 0.01, hint: `K_n = K₀ · q^n mit q = ${dec(1 + pp / 100)}`, why: `${m(`${K} \\cdot ${tex(1 + pp / 100)}^{${n}} \\approx ${tex(round(r, 2))}`)} €.`, difficulty: 0.45 };
});

def('algebra__exponentielles_wachstum_modellieren', (stage, atomId) => {
	// linear oder exponentiell (Tabelle) → Verdopplung → Halbwertszeit.
	const v = stageVariant(stage, 3);
	if (v === 0) {
		const lin = rand(0, 1) === 0;
		const s = rand(2, 10), d = rand(2, 8), q = pick([2, 3]);
		const ys = [0, 1, 2, 3].map((t) => (lin ? s + d * t : s * q ** t));
		const ans = lin ? 'linear' : 'exponentiell';
		return { atomId, prompt: `Welches Wachstum zeigt die Tabelle? ${m(`\\begin{array}{c|c|c|c|c} t & 0 & 1 & 2 & 3 \\\\ \\hline y & ${ys.join(' & ')} \\end{array}`)}`, answerType: 'text', correctAnswer: ans, choices: ['linear', 'exponentiell'], hint: 'Linear: gleiche Differenzen. Exponentiell: gleiche Quotienten.', why: lin ? `Die Werte nehmen jeweils um ${d} zu (gleiche Differenz) → linear.` : `Die Werte werden jeweils mit ${q} multipliziert (gleicher Quotient) → exponentiell.`, difficulty: 0.3 };
	}
	if (v === 1) {
		const N0 = pick([50, 100, 200, 500]), T = pick([2, 3, 4, 5, 20]), k = rand(1, 4);
		return { atomId, prompt: `Eine Bakterienkultur hat ${N0} Bakterien und verdoppelt sich alle ${T} Stunden. Wie viele Bakterien sind es nach ${k * T} Stunden?`, answerType: 'integer', correctAnswer: String(N0 * 2 ** k), hint: 'Wie oft verdoppelt sich der Bestand in dieser Zeit?', why: `${k * T} h sind ${k} Verdopplungen: ${N0} · 2${sup(k)} = ${N0 * 2 ** k}.`, difficulty: 0.4 };
	}
	const N0 = pick([80, 160, 320, 640, 800]), T = pick([5, 8, 12, 30]), k = rand(1, 4);
	return { atomId, prompt: `Ein radioaktiver Stoff hat eine Halbwertszeit von ${T} Tagen. Anfangs sind ${N0} mg vorhanden. Wie viel mg sind nach ${k * T} Tagen noch übrig?`, answerType: 'number', correctAnswer: dec(N0 / 2 ** k), hint: 'Nach jeder Halbwertszeit halbiert sich die Menge.', why: `${k * T} Tage sind ${k} Halbwertszeiten: ${N0} : 2${sup(k)} = ${dec(N0 / 2 ** k)} mg.`, difficulty: 0.45 };
});

// ── Trigonometrische Funktionen ──────────────────────────────────────────────

const ANGLES: [number, string][] = [[30, '\\frac{\\pi}{6}'], [45, '\\frac{\\pi}{4}'], [60, '\\frac{\\pi}{3}'], [90, '\\frac{\\pi}{2}'], [120, '\\frac{2\\pi}{3}'], [135, '\\frac{3\\pi}{4}'], [150, '\\frac{5\\pi}{6}'], [180, '\\pi'], [270, '\\frac{3\\pi}{2}'], [360, '2\\pi']];

def('algebra__bogenmass', (stage, atomId) => {
	// Grad → Bogenmaß (π-Form) → Bogenmaß → Grad → Dezimalwert umrechnen.
	const v = stageVariant(stage, 3);
	const [deg, rad] = pick(ANGLES);
	if (v === 0) {
		const others = ANGLES.filter(([d]) => d !== deg).map(([, r]) => m(r));
		return { atomId, prompt: `Gib ${deg}° im Bogenmaß an.`, answerType: 'text', correctAnswer: m(rad), choices: mc(m(rad), pickN(others, 3)), hint: '180° ≙ π', why: `${deg}° = ${m(`\\frac{${deg}}{180} \\cdot \\pi = ${rad}`)}.`, difficulty: 0.3 };
	}
	if (v === 1) return { atomId, prompt: `Gib ${m(rad)} im Gradmaß an.`, answerType: 'integer', correctAnswer: String(deg), hint: 'π ≙ 180°', why: `Ersetze π durch 180°: ${m(rad.replace(/\\pi/g, '180°').replace('{180°}', '{180}'))} = ${deg}°.`, difficulty: 0.3 };
	const x = pick([0.5, 1, 1.5, 2, 2.5, 3]);
	const d = (x * 180) / Math.PI;
	return { atomId, prompt: `Rechne ${dec(x)} (Bogenmaß) in Grad um. Runde auf eine Nachkommastelle.`, answerType: 'number', correctAnswer: dec(round(d, 1)), tolerance: 0.1, hint: 'Gradmaß = Bogenmaß · 180° : π', why: `${dec(x)} · 180° : π ≈ ${dec(round(d, 1))}°.`, difficulty: 0.4 };
});

function pickN<T>(arr: T[], n: number): T[] {
	return [...arr].sort(() => Math.random() - 0.5).slice(0, n);
}

const SIN: Record<number, string> = { 0: '0', 30: '0{,}5', 90: '1', 150: '0{,}5', 180: '0', 210: '-0{,}5', 270: '-1', 330: '-0{,}5', 360: '0' };
const COS: Record<number, string> = { 0: '1', 60: '0{,}5', 90: '0', 120: '-0{,}5', 180: '-1', 240: '-0{,}5', 270: '0', 300: '0{,}5', 360: '1' };

def('algebra__einheitskreis', (stage, atomId) => {
	// Vorzeichen im Quadranten → exakte Werte → Quadrant aus Winkel.
	const v = stageVariant(stage, 3);
	if (v === 0) {
		const a = pick([20, 50, 70, 110, 140, 160, 200, 230, 250, 290, 320, 340]);
		const isSin = rand(0, 1) === 0;
		const val = isSin ? Math.sin((a * Math.PI) / 180) : Math.cos((a * Math.PI) / 180);
		const ans = val > 0 ? 'positiv' : 'negativ';
		return { atomId, prompt: `Ist ${m(`\\${isSin ? 'sin' : 'cos'}(${a}°)`)} positiv oder negativ?`, answerType: 'text', correctAnswer: ans, choices: ['positiv', 'negativ'], hint: 'sin = y-Koordinate, cos = x-Koordinate des Punktes auf dem Einheitskreis', why: `${a}° liegt im ${quadrant(a)}. Quadranten; dort ist die ${isSin ? 'y' : 'x'}-Koordinate ${ans}.`, difficulty: 0.3 };
	}
	if (v === 1) {
		const isSin = rand(0, 1) === 0;
		const table = isSin ? SIN : COS;
		const a = pick(Object.keys(table).map(Number));
		return { atomId, prompt: `Gib den exakten Wert von ${m(`\\${isSin ? 'sin' : 'cos'}(${a}°)`)} an.`, answerType: 'number', correctAnswer: table[a].replace('{,}', ','), hint: 'Nutze Symmetrien am Einheitskreis und die Werte für 30°, 60°, 90°.', why: `Am Einheitskreis ist die ${isSin ? 'y' : 'x'}-Koordinate des Punktes zu ${a}° gleich ${m(table[a])}.`, difficulty: 0.45 };
	}
	const a = rand(1, 35) * 10 + 5;
	return { atomId, prompt: `In welchem Quadranten liegt der Punkt auf dem Einheitskreis zum Winkel ${a}°?`, answerType: 'text', correctAnswer: `${quadrant(a)}. Quadrant`, choices: ['1. Quadrant', '2. Quadrant', '3. Quadrant', '4. Quadrant'], hint: 'Jeder Quadrant umfasst 90°.', why: `${a}° liegt zwischen ${(quadrant(a) - 1) * 90}° und ${quadrant(a) * 90}°.`, difficulty: 0.25 };
});

function quadrant(a: number): number {
	return Math.floor((((a % 360) + 360) % 360) / 90) + 1;
}

def('algebra__sinusfunktion_graph', (stage, atomId) => {
	// Funktionswerte an markanten Stellen → Periode/Wertebereich → Nullstellen.
	const v = stageVariant(stage, 3);
	if (v === 0) {
		const isSin = rand(0, 1) === 0;
		const [xt, s, c] = pick([['0', 0, 1], ['\\frac{\\pi}{2}', 1, 0], ['\\pi', 0, -1], ['\\frac{3\\pi}{2}', -1, 0], ['2\\pi', 0, 1]] as [string, number, number][]);
		return { atomId, prompt: `Berechne ${m(`\\${isSin ? 'sin' : 'cos'}\\left(${xt}\\right)`)}.`, answerType: 'integer', correctAnswer: String(isSin ? s : c), svg: svgGraph([{ f: isSin ? Math.sin : Math.cos, label: isSin ? 'sin' : 'cos' }], { xmin: -1, xmax: 7, ymin: -1.5, ymax: 1.5 }, { xStep: 1, yStep: 0.5 }), hint: 'Lies am Graphen oder am Einheitskreis ab.', why: `Am Einheitskreis gehört zu ${m(xt)} der Punkt (${c} | ${s}); ${isSin ? 'sin ist die y-' : 'cos ist die x-'}Koordinate.`, difficulty: 0.3 };
	}
	if (v === 1) {
		const items: [string, string, string[], string][] = [
			['Welche Periode hat y = sin x?', m('2\\pi'), [m('\\pi'), m('\\frac{\\pi}{2}'), m('4\\pi')], 'Nach 2π (360°) wiederholen sich alle Werte.'],
			['Welchen Wertebereich hat y = cos x?', m('[-1; 1]'), [m('[0; 1]'), m('\\mathbb{R}'), m('[-\\pi; \\pi]')], 'Die x-Koordinate eines Punktes auf dem Einheitskreis liegt zwischen −1 und 1.'],
			['Welche Symmetrie hat der Graph von y = sin x?', 'punktsymmetrisch zum Ursprung', ['achsensymmetrisch zur y-Achse', 'keine Symmetrie', 'achsensymmetrisch zur x-Achse'], 'sin(−x) = −sin(x).'],
			['Welche Symmetrie hat der Graph von y = cos x?', 'achsensymmetrisch zur y-Achse', ['punktsymmetrisch zum Ursprung', 'keine Symmetrie', 'achsensymmetrisch zur x-Achse'], 'cos(−x) = cos(x).']
		];
		const [q, c, w, e] = pick(items);
		return { atomId, prompt: q, answerType: 'text', correctAnswer: c, choices: mc(c, w), hint: 'Denke an den Einheitskreis.', why: e, difficulty: 0.3 };
	}
	const isSin = rand(0, 1) === 0;
	const correct = isSin ? m('x = k \\cdot \\pi') : m('x = \\frac{\\pi}{2} + k \\cdot \\pi');
	return { atomId, prompt: `Welche Nullstellen hat ${fx(`\\${isSin ? 'sin' : 'cos'}(x)`)} (k ganzzahlig)?`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [isSin ? m('x = \\frac{\\pi}{2} + k \\cdot \\pi') : m('x = k \\cdot \\pi'), m('x = 2k \\cdot \\pi'), m('x = \\frac{k \\cdot \\pi}{2}')]), hint: 'Wo schneidet der Graph die x-Achse?', why: isSin ? 'sin x = 0 bei 0, π, 2π, … also bei allen Vielfachen von π.' : 'cos x = 0 bei π/2, 3π/2, … also bei π/2 + kπ.', difficulty: 0.4 };
});

def('algebra__sinusfunktion_parameter', (stage, atomId) => {
	// Amplitude → Periode → Maximum mit Verschiebung d.
	const v = stageVariant(stage, 3);
	const a = nz(-4, 5), b = pick([1, 2, 3, 4]), d = rand(-3, 3);
	const term = `${a === 1 ? '' : a === -1 ? '-' : a}\\sin(${b === 1 ? '' : b}x)${d === 0 ? '' : d > 0 ? ` + ${d}` : ` - ${-d}`}`;
	if (v === 0) return { atomId, prompt: `Welche Amplitude hat ${fx(term)}?`, answerType: 'integer', correctAnswer: String(Math.abs(a)), hint: 'Amplitude = |a|', why: `Der Faktor vor dem Sinus ist ${a}, die Amplitude also |${a}| = ${Math.abs(a)}.`, difficulty: 0.3 };
	if (v === 1) {
		const correct = m(b === 1 ? '2\\pi' : b === 2 ? '\\pi' : `\\frac{2\\pi}{${b}}`.replace('\\frac{2\\pi}{4}', '\\frac{\\pi}{2}'));
		return { atomId, prompt: `Welche Periode hat ${fx(term)}?`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [m('2\\pi'), m('\\pi'), m(`${b}\\pi`), m(`\\frac{\\pi}{${b}}`), m('\\frac{2\\pi}{3}')]), hint: 'Periode p = 2π : b', why: `${m(`p = \\frac{2\\pi}{${b}}`)}${b === 1 ? '' : ` = ${correct}`}.`, difficulty: 0.4 };
	}
	const ask = rand(0, 1) === 0;
	return { atomId, prompt: `Welchen ${ask ? 'größten' : 'kleinsten'} Funktionswert hat ${fx(term)}?`, answerType: 'integer', correctAnswer: String(ask ? Math.abs(a) + d : d - Math.abs(a)), hint: 'Der Sinus schwankt zwischen −1 und 1; dann strecken und verschieben.', why: `Die Werte schwanken um d = ${d} mit Amplitude ${Math.abs(a)}: ${ask ? `${d} + ${Math.abs(a)} = ${Math.abs(a) + d}` : `${d} − ${Math.abs(a)} = ${d - Math.abs(a)}`}.`, difficulty: 0.45 };
});

// ── Umkehrfunktion, Verkettung, Folgen ───────────────────────────────────────

def('algebra__umkehrfunktion', (stage, atomId) => {
	// Wert der Umkehrfunktion → Term der Umkehrfunktion → Umkehrbarkeit.
	const v = stageVariant(stage, 3);
	const mm = nz(-4, 4), n = rand(-6, 6);
	const fTerm = ptex([n, mm]);
	if (v === 0) {
		const x = rand(-5, 5);
		return { atomId, prompt: `Für ${fx(fTerm)} gilt f(x) = ${mm * x + n}. Bestimme ${m(`f^{-1}(${mm * x + n})`)}.`, answerType: 'integer', correctAnswer: String(x), hint: 'f⁻¹(y) ist das x mit f(x) = y.', why: `${mm * x + n} = ${fTerm.replace('x', ' x')} ⇒ x = ${x}. Also ${m(`f^{-1}(${mm * x + n}) = ${x}`)}.`, difficulty: 0.35 };
	}
	if (v === 1) {
		// (x − n) : m, written without a "1" denominator and with the sign in front
		const inv = (shift: number) => {
			const num = shift === 0 ? 'x' : `x ${shift > 0 ? '-' : '+'} ${Math.abs(shift)}`;
			if (mm === 1) return num;
			if (mm === -1) return shift === 0 ? '-x' : `-(${num})`;
			return `${mm < 0 ? '-' : ''}\\frac{${num}}{${Math.abs(mm)}}`;
		};
		const correct = m(`f^{-1}(x) = ${inv(n)}`);
		const wrong = [m(`f^{-1}(x) = ${inv(-n)}`), m(`f^{-1}(x) = \\frac{1}{${fTerm}}`), m(`f^{-1}(x) = ${ptex([-n, mm])}`)];
		return { atomId, prompt: `Bestimme die Umkehrfunktion von ${fx(fTerm)}.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, wrong), hint: 'y = f(x) nach x auflösen, dann x und y tauschen.', why: `y = ${fTerm} nach x auflösen: x = (y ${n >= 0 ? '−' : '+'} ${Math.abs(n)}) : ${par(mm)}. Dann x und y tauschen: ${correct}.`, difficulty: 0.45 };
	}
	const items: [string, boolean, string][] = [
		['f(x) = x² auf ganz ℝ', false, 'f(2) = f(−2) = 4: zu einem y-Wert gibt es zwei x-Werte.'],
		['f(x) = x² für x ≥ 0', true, 'Auf x ≥ 0 ist x² streng monoton steigend.'],
		['f(x) = 2x + 1', true, 'Lineare Funktionen mit Steigung ≠ 0 sind streng monoton.'],
		['f(x) = x³', true, 'x³ ist streng monoton steigend.'],
		['f(x) = sin(x) auf ganz ℝ', false, 'Jeder Wert zwischen −1 und 1 wird unendlich oft angenommen.'],
		['f(x) = 5 (konstant)', false, 'Alle x haben denselben Funktionswert.'],
		['f(x) = |x| auf ganz ℝ', false, 'f(3) = f(−3): nicht eindeutig umkehrbar.']
	];
	const [t, ok, e] = pick(items);
	return { atomId, prompt: `Ist die Funktion umkehrbar? ${t}`, answerType: 'boolean', correctAnswer: ok ? 'ja' : 'nein', hint: 'Umkehrbar, wenn jeder Funktionswert nur einmal angenommen wird (z. B. streng monoton).', why: e, difficulty: 0.4 };
});

def('algebra__verkettung_verknuepfung', (stage, atomId) => {
	// f(g(x₀)) → Term von f∘g → Verknüpfung (tan = sin/cos, Summe/Produkt).
	const v = stageVariant(stage, 3);
	const a = nz(-3, 3), b = rand(-4, 4), k = rand(-3, 3);
	const g: Poly = [b, a], f: Poly = [k, 0, 1];
	if (v === 0) {
		const x0 = rand(-3, 3);
		const order = rand(0, 1) === 0;
		const r = order ? peval(f, peval(g, x0)) : peval(g, peval(f, x0));
		return { atomId, prompt: `Gegeben sind ${fx(ptex(f))} und ${fx(ptex(g), 'g')}. Berechne ${order ? m(`f(g(${x0}))`) : m(`g(f(${x0}))`)}.`, answerType: 'integer', correctAnswer: String(r), hint: 'Von innen nach außen rechnen.', why: order ? `g(${x0}) = ${peval(g, x0)}, dann f(${peval(g, x0)}) = ${r}.` : `f(${x0}) = ${peval(f, x0)}, dann g(${peval(f, x0)}) = ${r}.`, difficulty: 0.35 };
	}
	if (v === 1) {
		const inner = ptex(g);
		const correct = m(`f(g(x)) = (${inner})^2${k === 0 ? '' : k > 0 ? ` + ${k}` : ` - ${-k}`}`);
		return { atomId, prompt: `Gegeben sind ${fx(ptex(f))} und ${fx(inner, 'g')}. Bestimme ${m('f(g(x))')}.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [m(`f(g(x)) = ${ptex([b + a * k, 0, a])}`), m(`f(g(x)) = (${ptex(f)}) \\cdot (${inner})`), m(`f(g(x)) = ${ptex(f)} + ${inner}`)]), hint: 'Setze g(x) überall dort ein, wo in f das x steht.', why: `In ${m(ptex(f))} wird x durch ${m(`(${inner})`)} ersetzt.`, difficulty: 0.45 };
	}
	const items: [string, string, string[], string][] = [
		['Welche Funktion ergibt sich als Quotient sin(x) : cos(x)?', m('\\tan(x)'), [m('\\cot(x)'), m('1'), m('\\sin(2x)')], 'Per Definition ist tan x = sin x : cos x (für cos x ≠ 0).'],
		[`Bestimme (f + g)(x) für ${fx('x^2')} und ${fx(ptex(g), 'g')}.`, m(ptex([b, a, 1])), [m(`(${ptex(g)})^2`), m(ptex([b, a])), m(ptex([0, b, a]))], 'Summe: die Funktionsterme addieren.'],
		[`Bestimme (f · g)(x) für ${fx('x')} und ${fx(ptex(g), 'g')}.`, m(ptex([0, b, a])), [m(ptex([b, a + 1])), m(ptex([b, a])), m(ptex([0, 0, a]))], 'Produkt: die Funktionsterme multiplizieren.']
	];
	const [q, c, w, e] = pick(items);
	return { atomId, prompt: q, answerType: 'text', correctAnswer: c, choices: mc(c, w), hint: 'Verknüpfung: Funktionswerte an derselben Stelle verrechnen.', why: e, difficulty: 0.4 };
});

def('algebra__folgen_grenzwert', (stage, atomId) => {
	// Folgenglied berechnen → Monotonie → Grenzwert.
	const v = stageVariant(stage, 3);
	const p = nz(-4, 5), q = nz(-6, 6);
	const term = `\\frac{${p === 1 ? '' : p === -1 ? '-' : p}n ${q > 0 ? '+' : '-'} ${Math.abs(q)}}{n}`;
	if (v === 0) {
		const n = pick([1, 2, 4, 5, 10]);
		return { atomId, prompt: `Berechne das Folgenglied ${m(`a_{${n}}`)} der Folge ${m(`a_n = ${term}`)}.`, answerType: 'number', correctAnswer: dec((p * n + q) / n), hint: 'n einsetzen.', why: `${m(`a_{${n}} = \\frac{${p * n} ${q > 0 ? '+' : '-'} ${Math.abs(q)}}{${n}} = ${tex((p * n + q) / n)}`)}.`, difficulty: 0.3 };
	}
	if (v === 1) {
		const ans = q > 0 ? 'streng monoton fallend' : 'streng monoton steigend';
		return { atomId, prompt: `Ist die Folge ${m(`a_n = ${term}`)} streng monoton steigend oder fallend?`, answerType: 'text', correctAnswer: ans, choices: ['streng monoton steigend', 'streng monoton fallend', 'nicht monoton'], hint: `Schreibe a_n = ${p} ${q > 0 ? '+' : '−'} ${Math.abs(q)}/n.`, why: `${m(`a_n = ${p} ${q > 0 ? '+' : '-'} \\frac{${Math.abs(q)}}{n}`)}; ${m(`\\frac{${Math.abs(q)}}{n}`)} wird kleiner, also ${q > 0 ? 'fällt' : 'steigt'} die Folge.`, difficulty: 0.45 };
	}
	return { atomId, prompt: `Bestimme den Grenzwert der Folge ${m(`a_n = ${term}`)} für ${m('n \\to \\infty')}.`, answerType: 'integer', correctAnswer: String(p), hint: 'Zerlege den Bruch: der Teil mit 1/n geht gegen 0.', why: `${m(`a_n = ${p} ${q > 0 ? '+' : '-'} \\frac{${Math.abs(q)}}{n}`)}, und ${m(`\\frac{${Math.abs(q)}}{n} \\to 0`)}. Grenzwert: ${p}.`, difficulty: 0.45 };
});

void texFrac;
