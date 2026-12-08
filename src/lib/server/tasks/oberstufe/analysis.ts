/**
 * Generators for analysis atoms (Kl. 11/12): Änderungsraten, Ableitungsregeln, Kurvendiskussion,
 * Extremwertprobleme, Stammfunktionen und Integrale. Parameters are chosen so that results are
 * integers or finite decimals; symbolic results are asked as multiple choice with typical errors.
 */
import { reg, registry, rand, pick, stageVariant, frac, round, dec, type GeneratedTask } from '../core.js';
import { tex, m, texFrac, mc, ptex, pder, peval, pmul, terminating, svgGraph, type Poly } from './util.js';

function def(atomId: string, fn: (stage: number, atomId: string) => GeneratedTask | null): void {
	const gen = (stage = 0): GeneratedTask => fn(stage, atomId) ?? gen(stage);
	reg(atomId, gen);
}
void registry;

const nz = (lo: number, hi: number) => { let v = 0; while (v === 0) v = rand(lo, hi); return v; };
/** "f(x) = …" as inline math */
const fx = (body: string, name = 'f') => m(`${name}(x) = ${body}`);
/** coefficient in front of a symbol: 1 → "", −1 → "-", else the number */
const cf = (a: number) => (a === 1 ? '' : a === -1 ? '-' : String(a));
/** signed coefficient for a following term: " + 3", " - 3", " + " (for 1), " - " (for −1) */
const scf = (a: number) => (a < 0 ? ` - ${a === -1 ? '' : -a}` : ` + ${a === 1 ? '' : a}`);

// ── Änderungsraten ───────────────────────────────────────────────────────────

def('analysis__mittlere_aenderungsrate', (stage, atomId) => {
	// Sachkontext mit Messwerten → quadratische Funktion → kubische Funktion.
	const v = stageVariant(stage, 3);
	if (v === 0) {
		const t1 = rand(0, 5), dt = pick([2, 4, 5]), rate = nz(-6, 12);
		const h1 = rand(10, 60), h2 = h1 + rate * dt;
		const ctx = pick([['Die Temperatur einer Flüssigkeit', 'min', '°C', 'Grad pro Minute'], ['Der Wasserstand eines Beckens', 'h', 'cm', 'cm pro Stunde']]);
		return { atomId, prompt: `${ctx[0]} beträgt nach ${t1} ${ctx[1]} ${h1} ${ctx[2]} und nach ${t1 + dt} ${ctx[1]} ${h2} ${ctx[2]}. Berechne die mittlere Änderungsrate (in ${ctx[3]}).`, answerType: 'integer', correctAnswer: String(rate), hint: 'mittlere Änderungsrate = Änderung des Werts : Änderung der Zeit', why: `(${h2} − ${h1}) : (${t1 + dt} − ${t1}) = ${h2 - h1} : ${dt} = ${rate}.`, difficulty: 0.35 };
	}
	const c: Poly = v === 1 ? [rand(-5, 5), rand(-5, 5), nz(-3, 3)] : [rand(-5, 5), rand(-4, 4), rand(-3, 3), nz(-2, 2)];
	const a = rand(-3, 2), b = a + rand(1, 3);
	const fa = peval(c, a), fb = peval(c, b), r = (fb - fa) / (b - a);
	return { atomId, prompt: `Berechne die mittlere Änderungsrate von ${fx(ptex(c))} im Intervall [${a}; ${b}].`, answerType: 'integer', correctAnswer: String(r), hint: 'Differenzenquotient: (f(b) − f(a)) : (b − a)', why: `f(${b}) = ${fb}, f(${a}) = ${fa}. (${fb} − ${fa < 0 ? `(${fa})` : fa}) : (${b} − ${a < 0 ? `(${a})` : a}) = ${fb - fa} : ${b - a} = ${r}.`, difficulty: 0.4 + 0.1 * v };
});

def('analysis__lokale_aenderungsrate', (stage, atomId) => {
	// Grenzwert des Differenzenquotienten (x²) → f'(x₀) für ax² + bx → Momentangeschwindigkeit.
	const v = stageVariant(stage, 3);
	const x0 = nz(-4, 5);
	if (v === 0) {
		return { atomId, prompt: `Für ${fx('x^2')} ergibt der Differenzenquotient an der Stelle ${m(`x_0 = ${x0}`)} den Term ${m(`\\frac{f(${x0} + h) - f(${x0})}{h} = ${2 * x0} + h`)}. Welchen Wert hat die lokale Änderungsrate ${m(`f'(${x0})`)}?`, answerType: 'integer', correctAnswer: String(2 * x0), hint: 'Lass h gegen 0 gehen.', why: `Für h → 0 geht ${2 * x0} + h gegen ${2 * x0}. Die Sekantensteigung wird zur Tangentensteigung: f'(${x0}) = ${2 * x0}.`, difficulty: 0.4 };
	}
	if (v === 1) {
		const a = nz(-3, 3), b = rand(-5, 5);
		const r = 2 * a * x0 + b;
		return { atomId, prompt: `Bestimme die lokale Änderungsrate von ${fx(ptex([0, b, a]))} an der Stelle ${m(`x_0 = ${x0}`)}.`, answerType: 'integer', correctAnswer: String(r), hint: `f'(x) = ${2 * a}x${b === 0 ? '' : b > 0 ? ` + ${b}` : ` − ${-b}`} – dann x₀ einsetzen.`, why: `${m(`f'(x) = ${ptex([b, 2 * a])}`)}, also ${m(`f'(${x0}) = ${r}`)}.`, difficulty: 0.45 };
	}
	const a = pick([2, 3, 4, 5]), t0 = rand(1, 6);
	return { atomId, prompt: `Ein Körper legt in t Sekunden die Strecke ${m(`s(t) = ${a}t^2`)} (in m) zurück. Wie groß ist seine Momentangeschwindigkeit nach ${t0} s (in m/s)?`, answerType: 'integer', correctAnswer: String(2 * a * t0), hint: "Momentangeschwindigkeit = s'(t)", why: `${m(`s'(t) = ${2 * a}t`)}, also ${m(`s'(${t0}) = ${2 * a * t0}`)} m/s.`, difficulty: 0.45 };
});

def('analysis__ableitungsfunktion_graphisch', (stage, atomId) => {
	// Vorzeichen von f′ an einer Stelle → Nullstelle von f′ (Extremstelle) → Graph von f′ zuordnen.
	const v = stageVariant(stage, 3);
	const p = rand(-2, 2), q = rand(-1, 2), a = pick([1, -1]) * pick([0.5, 1]);
	const f = (x: number) => a * (x - p) ** 2 + q;
	const win = { xmin: -5, xmax: 5, ymin: -5, ymax: 5 };
	const svg = svgGraph([{ f, label: 'f' }], win);
	if (v === 0) {
		const cands = [-4, -3, -2, 2, 3, 4].filter((x) => Math.abs(x - p) >= 1 && Math.abs(f(x)) < 4.5);
		if (cands.length === 0) return null;
		const x0 = pick(cands);
		const slope = 2 * a * (x0 - p);
		const ans = slope > 0 ? 'positiv' : 'negativ';
		return { atomId, prompt: `Der Graph zeigt f. Ist ${m(`f'(${x0})`)} positiv, negativ oder null?`, answerType: 'text', correctAnswer: ans, choices: ['positiv', 'negativ', 'null'], svg, hint: "f'(x₀) ist die Steigung der Tangente: steigt der Graph dort oder fällt er?", why: `Bei x = ${x0} ${slope > 0 ? 'steigt' : 'fällt'} der Graph, die Tangentensteigung ist ${ans}.`, difficulty: 0.35 };
	}
	if (v === 1) {
		return { atomId, prompt: `Der Graph zeigt f. An welcher Stelle hat die Ableitungsfunktion ${m("f'")} eine Nullstelle?`, answerType: 'integer', correctAnswer: String(p), svg, hint: 'Wo hat der Graph eine waagerechte Tangente?', why: `Am ${a > 0 ? 'Tiefpunkt' : 'Hochpunkt'} bei x = ${p} ist die Tangente waagerecht, also ${m(`f'(${p}) = 0`)}.`, difficulty: 0.35 };
	}
	const correct = a > 0 ? `steigende Gerade durch (${p}|0)` : `fallende Gerade durch (${p}|0)`;
	const opts = [a > 0 ? `fallende Gerade durch (${p}|0)` : `steigende Gerade durch (${p}|0)`, `Parabel mit Scheitel (${p}|0)`, `waagerechte Gerade y = ${q}`];
	return { atomId, prompt: 'Der Graph zeigt die Parabel f. Wie sieht der Graph von f′ aus?', answerType: 'text', correctAnswer: correct, choices: mc(correct, opts), svg, hint: "Die Ableitung einer quadratischen Funktion ist linear; f' wechselt am Scheitel das Vorzeichen.", why: `f ${a > 0 ? 'fällt' : 'steigt'} links vom Scheitel und ${a > 0 ? 'steigt' : 'fällt'} rechts davon. Also ist f' eine ${a > 0 ? 'steigende' : 'fallende'} Gerade mit Nullstelle ${p}.`, difficulty: 0.5 };
});

// ── Ableitungsregeln ─────────────────────────────────────────────────────────

def('analysis__potenz_summen_faktorregel', (stage, atomId) => {
	// a·xⁿ ableiten → Polynom ableiten → f′(x₀) berechnen.
	const v = stageVariant(stage, 3);
	if (v === 0) {
		const a = nz(-6, 6), n = rand(2, 6);
		const correct = m(ptex([...Array(n - 1).fill(0), a * n]));
		const opts = [m(ptex([...Array(n - 1).fill(0), a])), m(ptex([...Array(n).fill(0), a * n])), m(ptex([...Array(n - 1).fill(0), a * (n - 1)])), m(ptex([...Array(n + 1).fill(0), a]).replace(`x^{${n}}`, `x^{${n - 1}}`))];
		return { atomId, prompt: `Bilde die Ableitung von ${fx(ptex([...Array(n).fill(0), a]))}.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, opts), hint: 'Potenzregel: (xⁿ)′ = n · xⁿ⁻¹; der Faktor bleibt erhalten.', why: `${m(`f'(x) = ${a} \\cdot ${n} \\cdot x^{${n - 1}} = ${ptex([...Array(n - 1).fill(0), a * n])}`)}.`, difficulty: 0.3 };
	}
	const c: Poly = [rand(-9, 9), rand(-6, 6), rand(-5, 5), nz(-3, 3)];
	if (v === 1) {
		const d = pder(c);
		const correct = m(ptex(d));
		const opts = [m(ptex([d[0], d[1], d[2] + 1].map((x, i) => (i === 2 ? c[3] * 3 + (c[3] > 0 ? -1 : 1) : x)))), m(ptex([c[1], c[2], c[3]])), m(ptex([c[0] + d[0], d[1], d[2]])), m(ptex([d[0], d[1] / 2, d[2]]))];
		return { atomId, prompt: `Bilde die Ableitung von ${fx(ptex(c))}.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, opts), hint: 'Summen gliedweise ableiten; konstante Summanden fallen weg.', why: `Gliedweise: ${m(`f'(x) = ${ptex(d)}`)} – die Konstante ${c[0]} fällt weg.`, difficulty: 0.4 };
	}
	const x0 = rand(-3, 3);
	const r = peval(pder(c), x0);
	return { atomId, prompt: `Berechne ${m(`f'(${x0})`)} für ${fx(ptex(c))}.`, answerType: 'integer', correctAnswer: String(r), hint: 'Erst ableiten, dann einsetzen.', why: `${m(`f'(x) = ${ptex(pder(c))}`)}, also ${m(`f'(${x0}) = ${r}`)}.`, difficulty: 0.45 };
});

def('analysis__potenzregel_negative_rationale_exponenten', (stage, atomId) => {
	// als Potenz schreiben → a/xⁿ ableiten → √x / x^(p/q) ableiten → Ableitungswert.
	const v = stageVariant(stage, 4);
	const a = nz(-5, 6), n = rand(1, 4);
	if (v === 0) {
		const items: [string, string, string[]][] = [
			[`\\frac{1}{x^{${n}}}`, `x^{-${n}}`, [`x^{${n}}`, `-x^{${n}}`, `x^{\\frac{1}{${n}}}`]],
			['\\sqrt{x}', 'x^{\\frac{1}{2}}', ['x^{2}', 'x^{-\\frac{1}{2}}', 'x^{-2}']],
			['\\sqrt[3]{x}', 'x^{\\frac{1}{3}}', ['x^{3}', 'x^{-3}', 'x^{-\\frac{1}{3}}']],
			['\\frac{1}{\\sqrt{x}}', 'x^{-\\frac{1}{2}}', ['x^{\\frac{1}{2}}', 'x^{-2}', 'x^{2}']]
		];
		const [t, c, w] = pick(items);
		return { atomId, prompt: `Schreibe ${m(t)} als Potenz von x.`, answerType: 'text', correctAnswer: m(c), choices: mc(m(c), w.map(m)), hint: '1/xⁿ = x⁻ⁿ und ⁿ√x = x^(1/n)', why: `${m(`${t} = ${c}`)}. So lässt sich die Potenzregel anwenden.`, difficulty: 0.3 };
	}
	if (v === 1) {
		const correct = m(`f'(x) = ${a * -n < 0 ? '-' : ''}\\frac{${Math.abs(a * n)}}{x^{${n + 1}}}`);
		const opts = [m(`f'(x) = ${a < 0 ? '-' : ''}\\frac{${Math.abs(a * n)}}{x^{${n - 1 === 0 ? '0' : n - 1}}}`).replace('{x^{0}}', '{1}'), m(`f'(x) = ${a * n < 0 ? '-' : ''}\\frac{${Math.abs(a * n)}}{x^{${n + 1}}}`), m(`f'(x) = ${a * -n < 0 ? '-' : ''}\\frac{${Math.abs(a)}}{x^{${n + 1}}}`)];
		return { atomId, prompt: `Bilde die Ableitung von ${fx(`${a < 0 ? '-' : ''}\\frac{${Math.abs(a)}}{x${n === 1 ? '' : `^{${n}}`}}`)}.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, opts), hint: `Schreibe f(x) = ${a} · x^(−${n}) und wende die Potenzregel an.`, why: `${m(`f(x) = ${a}x^{-${n}}`)} ⇒ ${m(`f'(x) = ${a} \\cdot (-${n}) \\cdot x^{-${n + 1}} = ${a * -n < 0 ? '-' : ''}\\frac{${Math.abs(a * n)}}{x^{${n + 1}}}`)}.`, difficulty: 0.45 };
	}
	if (v === 2) {
		const k = pick([2, 4, 6]);
		const correct = m(`f'(x) = \\frac{${k / 2}}{\\sqrt{x}}`.replace('\\frac{1}{\\sqrt{x}}', '\\frac{1}{\\sqrt{x}}'));
		const opts = [m(`f'(x) = ${k / 2}\\sqrt{x}`), m(`f'(x) = \\frac{${k}}{\\sqrt{x}}`), m(`f'(x) = \\frac{${k}}{2x}`)];
		return { atomId, prompt: `Bilde die Ableitung von ${fx(`${k}\\sqrt{x}`)}.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, opts), hint: '√x = x^(1/2), also (√x)′ = ½ · x^(−1/2) = 1/(2√x)', why: `${m(`f(x) = ${k}x^{\\frac{1}{2}}`)} ⇒ ${m(`f'(x) = ${k} \\cdot \\frac{1}{2} x^{-\\frac{1}{2}} = \\frac{${k / 2}}{\\sqrt{x}}`)}.`, difficulty: 0.5 };
	}
	const x0 = pick([1, 2, 5]);
	const num = -a * n, den = x0 ** (n + 1);
	if (!terminating(num, den)) return null;
	return { atomId, prompt: `Berechne ${m(`f'(${x0})`)} für ${fx(`${a < 0 ? '-' : ''}\\frac{${Math.abs(a)}}{x${n === 1 ? '' : `^{${n}}`}}`)}.`, answerType: 'number', correctAnswer: dec(num / den), hint: `f'(x) = ${-a * n} · x^(−${n + 1})`, why: `${m(`f'(x) = ${-a * n}x^{-${n + 1}}`)}, also ${m(`f'(${x0}) = \\frac{${-a * n}}{${den}} = ${tex(num / den)}`)}.`, difficulty: 0.5 };
});

def('analysis__produktregel', (stage, atomId) => {
	// Bausteine u, v′ erkennen → Ableitung wählen → Ableitungswert berechnen.
	const v = stageVariant(stage, 3);
	const k = rand(2, 4), a = nz(-4, 4);
	if (v <= 1) {
		const items: [string, string, string[]][] = [
			[`x^{${k}} \\cdot e^{x}`, `${k}x^{${k - 1}}e^{x} + x^{${k}}e^{x}`, [`${k}x^{${k - 1}}e^{x}`, `${k}x^{${k - 1}} + e^{x}`, `x^{${k}}e^{x}`]],
			[`x^{${k}} \\cdot \\sin(x)`, `${k}x^{${k - 1}}\\sin(x) + x^{${k}}\\cos(x)`, [`${k}x^{${k - 1}}\\cos(x)`, `${k}x^{${k - 1}}\\sin(x) - x^{${k}}\\cos(x)`, `${k}x^{${k - 1}} + \\cos(x)`]],
			[`x \\cdot \\cos(x)`, `\\cos(x) - x\\sin(x)`, ['-\\sin(x)', '\\cos(x) + x\\sin(x)', '-x\\sin(x)']],
			[`(${ptex([a, 1])}) \\cdot e^{x}`, `(${ptex([a + 1, 1])}) \\cdot e^{x}`, [`e^{x}`, `(${ptex([a, 1])}) \\cdot e^{x}`, `(${ptex([a - 1, 1])}) \\cdot e^{x}`]]
		];
		const [t, c, w] = pick(items);
		const correct = m(`f'(x) = ${c}`);
		return { atomId, prompt: `Bilde die Ableitung von ${fx(t)} mit der Produktregel.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, w.map((x) => m(`f'(x) = ${x}`))), hint: "(u · v)′ = u′ · v + u · v′", why: `u′ · v + u · v′ ergibt ${m(c)}. Faktorweise ableiten allein (u′ · v′) ist falsch.`, difficulty: 0.5 };
	}
	const u: Poly = [rand(-4, 4), nz(-3, 3)], w: Poly = [rand(-4, 4), rand(-3, 3), nz(-2, 2)];
	const x0 = rand(-2, 2);
	const r = peval(pder(u), x0) * peval(w, x0) + peval(u, x0) * peval(pder(w), x0);
	return { atomId, prompt: `Berechne ${m(`f'(${x0})`)} für ${fx(`(${ptex(u)}) \\cdot (${ptex(w)})`)}.`, answerType: 'integer', correctAnswer: String(r), hint: "Produktregel: f′ = u′ · v + u · v′", why: `u(${x0}) = ${peval(u, x0)}, u′ = ${u[1]}, v(${x0}) = ${peval(w, x0)}, v′(${x0}) = ${peval(pder(w), x0)}: ${u[1]} · ${peval(w, x0)} + ${peval(u, x0)} · ${peval(pder(w), x0)} = ${r}.`, difficulty: 0.55 };
});

def('analysis__kettenregel', (stage, atomId) => {
	// innere Funktion erkennen → Ableitung wählen → Ableitungswert.
	const v = stageVariant(stage, 3);
	const a = nz(-4, 5), b = rand(-5, 5), n = rand(2, 5);
	const inner = ptex([b, a]);
	if (v === 0) {
		const items: [string, string, string[]][] = [
			[`(${inner})^{${n}}`, inner, [`(${inner})^{${n}}`, `x^{${n}}`, `${a}x`]],
			[`e^{${inner}}`, inner, ['e^{x}', `${a}x`, `e^{${inner}}`]],
			[`\\sin(${inner})`, inner, ['\\sin(x)', `${a}`, `\\cos(${inner})`]],
			[`\\sqrt{${inner}}`, inner, ['\\sqrt{x}', `${a}`, `x^{\\frac{1}{2}}`]]
		];
		const [t, c, w] = pick(items);
		return { atomId, prompt: `Welche Funktion ist bei ${fx(t)} die innere Funktion?`, answerType: 'text', correctAnswer: m(c), choices: mc(m(c), w.map(m)), hint: 'Die innere Funktion wird zuerst berechnet und dann in die äußere eingesetzt.', why: `Erst wird ${m(c)} berechnet, darauf wird die äußere Funktion angewendet.`, difficulty: 0.3 };
	}
	if (v === 1) {
		const items: [string, string, string[]][] = [
			[`(${inner})^{${n}}`, `${n * a}(${inner})^{${n - 1}}`, [`${n}(${inner})^{${n - 1}}`, `${n * a}(${inner})^{${n}}`, `${a}(${inner})^{${n - 1}}`]],
			[`e^{${inner}}`, `${cf(a)}e^{${inner}}`, [`e^{${inner}}`, `${cf(a)}e^{${a === 1 ? '' : a}x}`, `(${inner})e^{${inner}}`]],
			[`\\sin(${inner})`, `${cf(a)}\\cos(${inner})`, [`\\cos(${inner})`, `${cf(-a)}\\cos(${inner})`, `${cf(a)}\\sin(${inner})`]],
			[`\\cos(${inner})`, `${cf(-a)}\\sin(${inner})`, [`-\\sin(${inner})`, `${cf(a)}\\sin(${inner})`, `${cf(-a)}\\cos(${inner})`]]
		];
		const [t, c, w] = pick(items);
		const correct = m(`f'(x) = ${c}`);
		return { atomId, prompt: `Bilde die Ableitung von ${fx(t)}.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, w.map((x) => m(`f'(x) = ${x}`))), hint: 'Kettenregel: äußere Ableitung · innere Ableitung', why: `Äußere Ableitung an der Stelle ${m(inner)}, mal innere Ableitung ${a}: ${m(c)}.`, difficulty: 0.5 };
	}
	const nn = rand(2, 3), x0 = rand(-1, 2);
	const r = nn * a * (a * x0 + b) ** (nn - 1);
	return { atomId, prompt: `Berechne ${m(`f'(${x0})`)} für ${fx(`(${inner})^{${nn}}`)}.`, answerType: 'integer', correctAnswer: String(r), hint: "f'(x) = n · (ax + b)ⁿ⁻¹ · a", why: `${m(`f'(x) = ${nn} \\cdot (${inner})^{${nn - 1}} \\cdot ${a < 0 ? `(${a})` : a}`)}; bei x = ${x0} ist ${a}·${x0 < 0 ? `(${x0})` : x0} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${a * x0 + b}, also ${r}.`, difficulty: 0.55 };
});

def('analysis__ableitung_e_funktion', (stage, atomId) => {
	// (eˣ)′ = eˣ → a·eˣ + Polynom → f′(0).
	const v = stageVariant(stage, 3);
	const a = nz(-5, 6), b = nz(-6, 6), n = rand(2, 4);
	if (v === 0) {
		const correct = m(`f'(x) = ${cf(a)}e^{x}`);
		return { atomId, prompt: `Bilde die Ableitung von ${fx(`${cf(a)}e^{x}`)}.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [m(`f'(x) = ${cf(a)}xe^{x-1}`), m(`f'(x) = e^{x}`), m(`f'(x) = ${cf(a)}e^{x-1}`)]), hint: '(eˣ)′ = eˣ, ein konstanter Faktor bleibt erhalten.', why: `Die e-Funktion ist ihre eigene Ableitung, der Faktor ${a} bleibt: ${m(`f'(x) = ${cf(a)}e^{x}`)}.`, difficulty: 0.25 };
	}
	if (v === 1) {
		const correct = m(`f'(x) = ${cf(a)}e^{x}${scf(b * n)}x${n - 1 === 1 ? '' : `^{${n - 1}}`}`);
		return { atomId, prompt: `Bilde die Ableitung von ${fx(`${cf(a)}e^{x}${scf(b)}x^{${n}}`)}.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [m(`f'(x) = ${cf(a)}e^{x}${scf(b)}x^{${n - 1}}`), m(`f'(x) = ${cf(a)}xe^{x-1}${scf(b * n)}x${n - 1 === 1 ? '' : `^{${n - 1}}`}`), m(`f'(x) = e^{x}${scf(b * n)}x${n - 1 === 1 ? '' : `^{${n - 1}}`}`)]), hint: 'Summenregel: beide Summanden einzeln ableiten.', why: `${m(`(${cf(a)}e^{x})' = ${cf(a)}e^{x}`)} und ${m(`(${cf(b)}x^{${n}})' = ${b * n}x^{${n - 1}}`)}.`, difficulty: 0.35 };
	}
	const c = rand(-5, 5);
	const cTerm = c === 0 ? '' : `${scf(c)}x`;
	const cNum = c === 0 ? '' : c < 0 ? ` - ${-c}` : ` + ${c}`;
	return { atomId, prompt: `Berechne ${m("f'(0)")} für ${fx(`${cf(a)}e^{x}${scf(b)}x^{2}${cTerm}`)}.`, answerType: 'integer', correctAnswer: String(a + c), hint: 'Erst ableiten, dann x = 0 einsetzen; e⁰ = 1.', why: `${m(`f'(x) = ${cf(a)}e^{x}${scf(2 * b)}x${cNum}`)}; bei x = 0: ${m(`${a} \\cdot e^{0}${cNum} = ${a + c}`)}.`, difficulty: 0.4 };
});

def('analysis__ableitung_ln', (stage, atomId) => {
	// (ln x)′ = 1/x → a·ln x + bx → f′(x₀).
	const v = stageVariant(stage, 3);
	const a = nz(-6, 8), b = nz(-5, 5);
	if (v === 0) {
		const correct = m(`f'(x) = \\frac{${a}}{x}`.replace('\\frac{-', '-\\frac{'));
		return { atomId, prompt: `Bilde die Ableitung von ${fx(`${cf(a)}\\ln(x)`)}.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [m(`f'(x) = ${cf(a)}\\ln(x)`), m(`f'(x) = \\frac{1}{${a}x}`.replace('{-', '{-')), m(`f'(x) = ${a}x`)]), hint: '(ln x)′ = 1/x', why: `${m("(\\ln x)' = \\frac{1}{x}")}, der Faktor bleibt: ${m(`f'(x) = ${a} \\cdot \\frac{1}{x}`)}.`, difficulty: 0.3 };
	}
	const x0 = pick([1, 2, 3, 4, 5, 10].filter((d) => terminating(a, d)));
	const r = a / x0 + b;
	const lnD = (k: number) => `${k < 0 ? '-' : ''}\\frac{${Math.abs(k)}}{x}`;
	const bNum = b < 0 ? ` - ${-b}` : ` + ${b}`;
	if (v === 1) {
		const correct = m(`f'(x) = ${lnD(a)}${bNum}`);
		return { atomId, prompt: `Bilde die Ableitung von ${fx(`${cf(a)}\\ln(x)${scf(b)}x`)}.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [m(`f'(x) = ${lnD(1)}${bNum}`), m(`f'(x) = ${cf(a)}\\ln(x)${bNum}`), m(`f'(x) = ${lnD(a)}`)]), hint: 'Summenregel; (ln x)′ = 1/x, (bx)′ = b.', why: `${m(`(${cf(a)}\\ln x)' = ${lnD(a)}`)} und ${m(`(${cf(b)}x)' = ${b}`)}.`, difficulty: 0.4 };
	}
	return { atomId, prompt: `Berechne ${m(`f'(${x0})`)} für ${fx(`${cf(a)}\\ln(x)${scf(b)}x`)}.`, answerType: 'number', correctAnswer: dec(r), hint: "f'(x) = a/x + b", why: `${m(`f'(${x0}) = \\frac{${a}}{${x0}} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${tex(r)}`)}.`, difficulty: 0.45 };
});

def('analysis__ableitung_sin_cos', (stage, atomId) => {
	// sin′ und cos′ → a·sin x + b·cos x → f′ an markanten Stellen.
	const v = stageVariant(stage, 3);
	const a = nz(-5, 5), b = nz(-5, 5);
	if (v === 0) {
		const isSin = rand(0, 1) === 0;
		const correct = m(`f'(x) = ${isSin ? `${cf(a)}\\cos(x)` : `${cf(-a)}\\sin(x)`}`);
		return { atomId, prompt: `Bilde die Ableitung von ${fx(`${cf(a)}${isSin ? '\\sin' : '\\cos'}(x)`)}.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [m(`f'(x) = ${isSin ? `${cf(-a)}\\cos(x)` : `${cf(a)}\\sin(x)`}`), m(`f'(x) = ${cf(a)}${isSin ? '\\sin' : '\\cos'}(x)`), m(`f'(x) = ${isSin ? `${cf(-a)}\\sin(x)` : `${cf(-a)}\\cos(x)`}`)]), hint: "(sin x)′ = cos x, (cos x)′ = −sin x", why: isSin ? `${m("(\\sin x)' = \\cos x")}, also ${m(`f'(x) = ${cf(a)}\\cos(x)`)}.` : `${m("(\\cos x)' = -\\sin x")}, also ${m(`f'(x) = ${cf(-a)}\\sin(x)`)}.`, difficulty: 0.3 };
	}
	if (v === 1) {
		const correct = m(`f'(x) = ${cf(a)}\\cos(x)${scf(-b)}\\sin(x)`);
		return { atomId, prompt: `Bilde die Ableitung von ${fx(`${cf(a)}\\sin(x)${scf(b)}\\cos(x)`)}.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [m(`f'(x) = ${cf(a)}\\cos(x)${scf(b)}\\sin(x)`), m(`f'(x) = ${cf(-a)}\\cos(x)${scf(b)}\\sin(x)`), m(`f'(x) = ${cf(a)}\\sin(x)${scf(-b)}\\cos(x)`)]), hint: 'Gliedweise ableiten, Vorzeichen bei cos′ beachten.', why: `${m(`(${cf(a)}\\sin x)' = ${cf(a)}\\cos x`)} und ${m(`(${cf(b)}\\cos x)' = ${cf(-b)}\\sin x`)}.`, difficulty: 0.4 };
	}
	const [xt, sinv, cosv] = pick([['0', 0, 1], ['\\pi', 0, -1], ['\\frac{\\pi}{2}', 1, 0], ['\\frac{3\\pi}{2}', -1, 0]] as [string, number, number][]);
	const r = a * cosv - b * sinv;
	return { atomId, prompt: `Berechne ${m(`f'\\left(${xt}\\right)`)} für ${fx(`${cf(a)}\\sin(x)${scf(b)}\\cos(x)`)}.`, answerType: 'integer', correctAnswer: String(r), hint: "f'(x) = a·cos x − b·sin x", why: `${m(`f'(x) = ${cf(a)}\\cos(x)${scf(-b)}\\sin(x)`)}. An der Stelle ${m(xt)}: cos = ${cosv}, sin = ${sinv}, also ${a} · ${cosv < 0 ? `(${cosv})` : cosv} − ${b < 0 ? `(${b})` : b} · ${sinv < 0 ? `(${sinv})` : sinv} = ${r}.`, difficulty: 0.45 };
});

def('analysis__e_funktion_ln', (stage, atomId) => {
	// ln(eᵏ), e^(ln a) → eˣ = c lösen → e^(ax) = e^b, ln x = k.
	const v = stageVariant(stage, 3);
	const k = nz(-4, 6);
	if (v === 0) {
		if (rand(0, 1) === 0) return { atomId, prompt: `Berechne ${m(`\\ln\\left(e^{${k}}\\right)`)}.`, answerType: 'integer', correctAnswer: String(k), hint: 'ln ist die Umkehrfunktion von eˣ.', why: `ln fragt nach dem Exponenten zur Basis e: ${m(`\\ln(e^{${k}}) = ${k}`)}.`, difficulty: 0.25 };
		const a = rand(2, 20);
		return { atomId, prompt: `Berechne ${m(`e^{\\ln(${a})}`)}.`, answerType: 'integer', correctAnswer: String(a), hint: 'eˣ und ln x heben sich gegenseitig auf.', why: `${m(`e^{\\ln a} = a`)}, also ${a}.`, difficulty: 0.25 };
	}
	if (v === 1) {
		const c = rand(2, 9);
		const correct = m(`x = \\ln(${c})`);
		return { atomId, prompt: `Löse die Gleichung ${m(`e^{x} = ${c}`)}.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [m(`x = e^{${c}}`), m(`x = \\frac{${c}}{e}`), m(`x = \\ln(${c}) - 1`)]), hint: 'Beide Seiten logarithmieren (ln).', why: `ln auf beide Seiten: ${m(`x = \\ln(${c}) \\approx ${tex(round(Math.log(c), 3))}`)}.`, difficulty: 0.35 };
	}
	if (rand(0, 1) === 0) {
		const a = pick([2, 3, 4, 5]), x = nz(-3, 4);
		return { atomId, prompt: `Löse die Gleichung ${m(`e^{${a}x} = e^{${a * x}}`)}.`, answerType: 'integer', correctAnswer: String(x), hint: 'Gleiche Basis ⇒ Exponenten vergleichen.', why: `Exponentenvergleich: ${a}x = ${a * x}, also x = ${x}.`, difficulty: 0.35 };
	}
	const correct = m(`x = e^{${k}}`);
	return { atomId, prompt: `Löse die Gleichung ${m(`\\ln(x) = ${k}`)}.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [m(`x = \\ln(${k})`), m(`x = ${k}e`), m(`x = e^{-${k}}`.replace('--', ''))]), hint: 'Beide Seiten als Exponent von e schreiben.', why: `${m(`e^{\\ln x} = x`)}, also ${m(`x = e^{${k}}`)}.`, difficulty: 0.4 };
});

def('analysis__tangentengleichung', (stage, atomId) => {
	// Steigung m = f′(x₀) → Achsenabschnitt n → komplette Gleichung wählen.
	const v = stageVariant(stage, 3);
	const c: Poly = [rand(-5, 5), rand(-4, 4), nz(-2, 2)];
	const x0 = rand(-3, 3);
	const mm = peval(pder(c), x0), y0 = peval(c, x0), n = y0 - mm * x0;
	const tTex = ptex([n, mm]);
	if (v === 0) return { atomId, prompt: `Welche Steigung hat die Tangente an den Graphen von ${fx(ptex(c))} im Punkt mit ${m(`x_0 = ${x0}`)}?`, answerType: 'integer', correctAnswer: String(mm), hint: "Tangentensteigung m = f'(x₀)", why: `${m(`f'(x) = ${ptex(pder(c))}`)}, also ${m(`m = f'(${x0}) = ${mm}`)}.`, difficulty: 0.35 };
	if (v === 1) return { atomId, prompt: `Die Tangente an den Graphen von ${fx(ptex(c))} bei ${m(`x_0 = ${x0}`)} hat die Steigung ${mm}. Bestimme ihren y-Achsenabschnitt n.`, answerType: 'integer', correctAnswer: String(n), hint: 'Berührpunkt (x₀ | f(x₀)) in y = m·x + n einsetzen.', why: `f(${x0}) = ${y0}. ${y0} = ${mm} · ${x0 < 0 ? `(${x0})` : x0} + n ⇒ n = ${n}.`, difficulty: 0.45 };
	const correct = m(`y = ${tTex}`);
	return { atomId, prompt: `Bestimme die Gleichung der Tangente an den Graphen von ${fx(ptex(c))} im Punkt mit ${m(`x_0 = ${x0}`)}.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [m(`y = ${ptex([y0, mm])}`), m(`y = ${ptex([n, y0])}`), m(`y = ${ptex([-n, mm])}`), m(`y = ${ptex([n + 1, mm])}`)]), hint: "y = f'(x₀) · (x − x₀) + f(x₀)", why: `m = f'(${x0}) = ${mm}, f(${x0}) = ${y0}; n = ${y0} − ${mm} · ${x0 < 0 ? `(${x0})` : x0} = ${n}. Also ${m(`y = ${tTex}`)}.`, difficulty: 0.55 };
});

// ── Kurvendiskussion ─────────────────────────────────────────────────────────

/** Cubic with integer critical points p < q: f(x) = s·(x³ − 3(p+q)/2·x² + 3pq·x) + d, scaled to integers. */
function cubicWithExtrema(): { c: Poly; p: number; q: number; s: number } {
	let p = rand(-3, 2), q = rand(p + 1, 4);
	if ((p + q) % 2 !== 0) q += q < 4 ? 1 : -1;
	if (q <= p) { p = -1; q = 1; }
	const s = pick([1, -1]);
	// f′(x) = 3s(x − p)(x − q) = 3s x² − 3s(p+q) x + 3s pq  ⇒  f = s x³ − 3s(p+q)/2 x² + 3s pq x + d
	const c: Poly = [rand(-5, 5), 3 * s * p * q, (-3 * s * (p + q)) / 2, s];
	return { c, p, q, s };
}

def('analysis__monotonie_ableitung', (stage, atomId) => {
	// Vorzeichen von f′(x₀) → Monotonie bei linearer Ableitung → Intervall bei quadratischer Ableitung.
	const v = stageVariant(stage, 3);
	if (v === 0) {
		const c: Poly = [rand(-5, 5), rand(-4, 4), nz(-2, 2)];
		let x0 = rand(-3, 3);
		if (peval(pder(c), x0) === 0) x0 += 1;
		const d = peval(pder(c), x0);
		return { atomId, prompt: `Für ${fx(ptex(c))} gilt ${m(`f'(${x0}) = ${d}`)}. Ist f an der Stelle ${x0} steigend?`, answerType: 'boolean', correctAnswer: d > 0 ? 'ja' : 'nein', hint: "f'(x₀) > 0: steigend, f'(x₀) < 0: fallend", why: d > 0 ? `${m(`f'(${x0}) = ${d} > 0`)}: Der Graph steigt dort.` : `${m(`f'(${x0}) = ${d} < 0`)}: Der Graph fällt dort.`, difficulty: 0.3 };
	}
	if (v === 1) {
		const a = nz(-2, 2), x0 = rand(-4, 4);
		const c: Poly = [rand(-5, 5), -2 * a * x0, a];
		const correct = a > 0 ? `für x > ${x0}` : `für x < ${x0}`;
		return { atomId, prompt: `Wo ist ${fx(ptex(c))} streng monoton steigend?`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [a > 0 ? `für x < ${x0}` : `für x > ${x0}`, `für x > ${-x0}`, `für x < ${-x0}`, 'überall']), hint: "Bestimme, wo f'(x) > 0 ist.", why: `${m(`f'(x) = ${ptex(pder(c))}`)} ist ${a > 0 ? 'positiv für x > ' : 'positiv für x < '}${x0}.`, difficulty: 0.45 };
	}
	const { c, p, q, s } = cubicWithExtrema();
	const correct = s > 0 ? `für ${p} < x < ${q}` : `für x < ${p} und für x > ${q}`;
	const other = s > 0 ? `für x < ${p} und für x > ${q}` : `für ${p} < x < ${q}`;
	return { atomId, prompt: `Für ${fx(ptex(c))} gilt ${m(`f'(x) = ${ptex(pder(c))}`)} mit den Nullstellen ${p} und ${q}. Wo ist f streng monoton fallend?`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [other, `für x > ${p}`, `für x < ${q}`]), hint: "Untersuche das Vorzeichen von f' zwischen und außerhalb der Nullstellen.", why: `f' ist eine ${s > 0 ? 'nach oben' : 'nach unten'} geöffnete Parabel: negativ ${s > 0 ? `zwischen ${p} und ${q}` : `außerhalb von [${p}; ${q}]`}. Dort fällt f.`, difficulty: 0.55 };
});

def('analysis__extremstellen_notwendige_bedingung', (stage, atomId) => {
	// quadratisch: x_E → kubisch: beide Kandidaten → Bedingung benennen.
	const v = stageVariant(stage, 3);
	if (v === 0) {
		const a = nz(-3, 3), xe = rand(-5, 5);
		const c: Poly = [rand(-6, 6), -2 * a * xe, a];
		return { atomId, prompt: `Bestimme die Stelle, an der ${fx(ptex(c))} eine waagerechte Tangente hat.`, answerType: 'integer', correctAnswer: String(xe), hint: "Notwendige Bedingung: f'(x) = 0", why: `${m(`f'(x) = ${ptex(pder(c))} = 0`)} ⇒ x = ${xe}.`, difficulty: 0.35 };
	}
	if (v === 1) {
		const { c, p, q } = cubicWithExtrema();
		const correct = `x = ${p} oder x = ${q}`;
		return { atomId, prompt: `Welche Stellen kommen bei ${fx(ptex(c))} als Extremstellen infrage?`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [`x = ${-p} oder x = ${-q}`, `x = ${p + q} oder x = ${p * q}`, `x = ${p} oder x = ${q + 1}`, `nur x = ${(p + q) / 2}`]), hint: "Löse f'(x) = 0.", why: `${m(`f'(x) = ${ptex(pder(c))}`)} hat die Nullstellen ${p} und ${q}.`, difficulty: 0.5 };
	}
	const items: [string, boolean, string][] = [
		["Ist f'(x₀) = 0, dann hat f bei x₀ immer eine Extremstelle.", false, "Gegenbeispiel: f(x) = x³ hat f'(0) = 0, aber einen Sattelpunkt."],
		["Hat eine differenzierbare Funktion bei x₀ ein Extremum, dann gilt f'(x₀) = 0.", true, 'An einem Hoch- oder Tiefpunkt ist die Tangente waagerecht.'],
		["Die Bedingung f'(x₀) = 0 liefert nur Kandidaten für Extremstellen.", true, 'Sie ist notwendig, aber nicht hinreichend.'],
		["Wenn f'(x₀) ≠ 0 ist, kann x₀ trotzdem eine Extremstelle einer differenzierbaren Funktion sein.", false, "Bei einer Extremstelle muss f'(x₀) = 0 gelten."]
	];
	const [t, ok, e] = pick(items);
	return { atomId, prompt: `Stimmt die Aussage? ${t}`, answerType: 'boolean', correctAnswer: ok ? 'ja' : 'nein', hint: 'notwendig ≠ hinreichend', why: e, difficulty: 0.4 };
});

def('analysis__extremstellen_hinreichende_bedingung', (stage, atomId) => {
	// Art aus f″(x₀) → Art bei kubischer Funktion → y-Koordinate des Extrempunkts.
	const v = stageVariant(stage, 3);
	if (v === 0) {
		const x0 = rand(-4, 4), d2 = rand(-6, 6);
		const ans = d2 < 0 ? 'Hochpunkt' : d2 > 0 ? 'Tiefpunkt' : 'keine Entscheidung möglich';
		return { atomId, prompt: `Für eine Funktion f gilt ${m(`f'(${x0}) = 0`)} und ${m(`f''(${x0}) = ${d2}`)}. Was lässt sich über die Stelle ${x0} sagen?`, answerType: 'text', correctAnswer: ans, choices: ['Hochpunkt', 'Tiefpunkt', 'keine Entscheidung möglich'], hint: "f'' < 0: Hochpunkt, f'' > 0: Tiefpunkt, f'' = 0: mit f''-Kriterium keine Aussage", why: d2 === 0 ? "Bei f''(x₀) = 0 versagt das Kriterium – man prüft den Vorzeichenwechsel von f'." : `${m(`f''(${x0}) = ${d2}`)} ${d2 < 0 ? '< 0 → Rechtskrümmung → Hochpunkt' : '> 0 → Linkskrümmung → Tiefpunkt'}.`, difficulty: 0.35 };
	}
	const { c, p, q, s } = cubicWithExtrema();
	const x0 = pick([p, q]);
	const d2 = peval(pder(pder(c)), x0);
	if (v === 1) {
		const ans = d2 < 0 ? 'Hochpunkt' : 'Tiefpunkt';
		return { atomId, prompt: `${fx(ptex(c))} hat bei x = ${x0} eine waagerechte Tangente. Liegt dort ein Hoch- oder ein Tiefpunkt?`, answerType: 'text', correctAnswer: ans, choices: ['Hochpunkt', 'Tiefpunkt', 'Sattelpunkt'], hint: "Setze x₀ in f'' ein.", why: `${m(`f''(x) = ${ptex(pder(pder(c)))}`)}, ${m(`f''(${x0}) = ${d2}`)} ${d2 < 0 ? '< 0 → Hochpunkt' : '> 0 → Tiefpunkt'}.`, difficulty: 0.5 };
	}
	void s;
	const y = peval(c, x0);
	return { atomId, prompt: `${fx(ptex(c))} hat bei x = ${x0} ein Extremum. Bestimme die y-Koordinate des Extrempunkts.`, answerType: 'integer', correctAnswer: String(y), hint: 'Setze die Extremstelle in f (nicht in f′) ein.', why: `f(${x0}) = ${y}, also E(${x0} | ${y}).`, difficulty: 0.4 };
});

def('analysis__kruemmung_wendepunkte', (stage, atomId) => {
	// Krümmung aus f″(x₀) → Wendestelle einer kubischen Funktion → Wendepunkt (y).
	const v = stageVariant(stage, 3);
	const a = nz(-2, 2), w = rand(-3, 3);
	// f(x) = a x³ − 3a w x² + c x + d  ⇒  f″(x) = 6a(x − w)
	const c: Poly = [rand(-5, 5), rand(-6, 6), -3 * a * w, a];
	if (v === 0) {
		let x0 = rand(-4, 4);
		if (x0 === w) x0 += 1;
		const d2 = peval(pder(pder(c)), x0);
		const ans = d2 > 0 ? 'linksgekrümmt' : 'rechtsgekrümmt';
		return { atomId, prompt: `Ist der Graph von ${fx(ptex(c))} an der Stelle x = ${x0} links- oder rechtsgekrümmt?`, answerType: 'text', correctAnswer: ans, choices: ['linksgekrümmt', 'rechtsgekrümmt'], hint: "f''(x₀) > 0: linksgekrümmt, f''(x₀) < 0: rechtsgekrümmt", why: `${m(`f''(x) = ${ptex(pder(pder(c)))}`)}, ${m(`f''(${x0}) = ${d2}`)} ${d2 > 0 ? '> 0' : '< 0'} → ${ans}.`, difficulty: 0.4 };
	}
	if (v === 1) return { atomId, prompt: `Bestimme die Wendestelle von ${fx(ptex(c))}.`, answerType: 'integer', correctAnswer: String(w), hint: "Notwendig: f''(x) = 0; bei kubischen Funktionen wechselt f'' dort das Vorzeichen.", why: `${m(`f''(x) = ${ptex(pder(pder(c)))} = 0`)} ⇒ x = ${w}; f''' = ${6 * a} ≠ 0.`, difficulty: 0.45 };
	return { atomId, prompt: `Bestimme die y-Koordinate des Wendepunkts von ${fx(ptex(c))}.`, answerType: 'integer', correctAnswer: String(peval(c, w)), hint: "Wendestelle aus f''(x) = 0, dann in f einsetzen.", why: `${m(`f''(x) = ${ptex(pder(pder(c)))}`)} = 0 bei x = ${w}; f(${w}) = ${peval(c, w)}.`, difficulty: 0.5 };
});

def('analysis__verhalten_im_unendlichen', (stage, atomId) => {
	// x → +∞ → x → −∞ → am Leitkoeffizienten begründen.
	const v = stageVariant(stage, 2);
	const n = rand(2, 5), a = nz(-4, 4);
	const c: Poly = [rand(-9, 9), rand(-5, 5), ...Array(n - 2).fill(0).map(() => rand(-3, 3)), a];
	const toPlus = v === 0 ? true : rand(0, 1) === 0;
	const sign = toPlus ? Math.sign(a) : Math.sign(a) * (n % 2 === 0 ? 1 : -1);
	const correct = sign > 0 ? m('f(x) \\to +\\infty') : m('f(x) \\to -\\infty');
	return { atomId, prompt: `Wie verhält sich ${fx(ptex(c))} für ${m(`x \\to ${toPlus ? '+' : '-'}\\infty`)}?`, answerType: 'text', correctAnswer: correct, choices: [m('f(x) \\to +\\infty'), m('f(x) \\to -\\infty'), m('f(x) \\to 0')], hint: 'Entscheidend ist nur der Summand mit der höchsten Potenz.', why: `Der Summand ${m(`${cf(a)}x^{${n}}`)} bestimmt den Verlauf: ${n % 2 === 0 ? 'gerader' : 'ungerader'} Grad, Leitkoeffizient ${a > 0 ? 'positiv' : 'negativ'} → ${correct}.`, difficulty: 0.35 + 0.1 * v };
});

def('analysis__grenzwert_stelle_stetigkeit', (stage, atomId) => {
	// Grenzwert durch Kürzen → Parameter für Stetigkeit → stetig ja/nein.
	const v = stageVariant(stage, 3);
	const a = nz(-5, 5);
	if (v === 0) {
		const b = rand(-4, 4);
		return { atomId, prompt: `Bestimme ${m(`\\lim_{x \\to ${a}} \\frac{x^2 ${b - a === 0 ? '' : b - a > 0 ? `+ ${b - a}x` : `- ${a - b}x`} ${-a * b === 0 ? '' : -a * b > 0 ? `+ ${-a * b}` : `- ${a * b}`}}{x ${a > 0 ? `- ${a}` : `+ ${-a}`}}`.replace(/ +/g, ' '))}.`, answerType: 'integer', correctAnswer: String(a + b), hint: `Faktorisiere den Zähler: (x − ${a})(x + ${b}).`.replace('+ -', '− ').replace('− -', '+ '), why: `${m(`\\frac{(x ${a > 0 ? `- ${a}` : `+ ${-a}`})(x ${b >= 0 ? `+ ${b}` : `- ${-b}`})}{x ${a > 0 ? `- ${a}` : `+ ${-a}`}} = x ${b >= 0 ? `+ ${b}` : `- ${-b}`}`)} für x ≠ ${a}; Grenzwert ${a} ${b >= 0 ? '+' : '−'} ${Math.abs(b)} = ${a + b}.`, difficulty: 0.5 };
	}
	const k = rand(-3, 3);
	const f1 = (x: number) => x * x, c = a * a - (k * a);
	if (v === 1) return { atomId, prompt: `Für welchen Wert von c ist die Funktion ${m(`f(x) = \\begin{cases} x^2 & x \\le ${a} \\\\ ${k === 0 ? '' : `${cf(k)}x + `}c & x > ${a} \\end{cases}`)} an der Stelle ${a} stetig?`.replace('0x + ', ''), answerType: 'integer', correctAnswer: String(c), hint: 'Links- und rechtsseitiger Grenzwert müssen übereinstimmen.', why: `Links: ${a < 0 ? `(${a})` : a}² = ${f1(a)}. Rechts: ${k} · ${a < 0 ? `(${a})` : a} + c = ${k * a} + c. Gleichsetzen: c = ${c}.`, difficulty: 0.5 };
	const jump = rand(0, 1) === 0;
	const cc = c + (jump ? nz(-3, 3) : 0);
	return { atomId, prompt: `Ist die Funktion ${m(`f(x) = \\begin{cases} x^2 & x \\le ${a} \\\\ ${k === 0 ? '' : `${cf(k)}x`} ${cc === 0 && k !== 0 ? '' : k === 0 ? cc : cc > 0 ? `+ ${cc}` : `- ${-cc}`} & x > ${a} \\end{cases}`)} an der Stelle ${a} stetig?`, answerType: 'boolean', correctAnswer: jump ? 'nein' : 'ja', hint: 'Vergleiche den Funktionswert links mit dem Grenzwert von rechts.', why: `Links: ${f1(a)}, rechts: ${k * a + cc}. ${jump ? 'Die Werte unterscheiden sich → Sprung, nicht stetig.' : 'Gleiche Werte → stetig.'}`, difficulty: 0.45 };
});

def('analysis__funktionsbestimmung', (stage, atomId) => {
	// f(x) = ax² + c durch zwei Punkte → Scheitelbedingung → kubisch mit Symmetrie (LGS).
	const v = stageVariant(stage, 3);
	if (v === 0) {
		const a = nz(-3, 3), c = rand(-5, 5), x1 = nz(-3, 3);
		return { atomId, prompt: `Der Graph von ${fx('ax^2 + c')} geht durch P(0 | ${c}) und Q(${x1} | ${a * x1 * x1 + c}). Bestimme a.`, answerType: 'integer', correctAnswer: String(a), hint: 'Aus P folgt c, dann Q einsetzen.', why: `f(0) = c = ${c}. Q: ${a * x1 * x1 + c} = a · ${x1 * x1} + ${c} ⇒ a = ${a}.`, difficulty: 0.4 };
	}
	if (v === 1) {
		const a = nz(-3, 3), xs = rand(-3, 3), ys = rand(-5, 5);
		const b = -2 * a * xs, c = a * xs * xs + ys;
		const ask = pick(['b', 'c'] as const);
		return { atomId, prompt: `Eine Parabel ${fx('ax^2 + bx + c')} mit a = ${a} hat ihren Scheitelpunkt in S(${xs} | ${ys}). Bestimme ${ask}.`, answerType: 'integer', correctAnswer: String(ask === 'b' ? b : c), hint: "Bedingungen: f'(x_S) = 0 und f(x_S) = y_S", why: `f'(${xs}) = 2 · ${a} · ${xs < 0 ? `(${xs})` : xs} + b = 0 ⇒ b = ${b}. f(${xs}) = ${ys} ⇒ c = ${c}.`, difficulty: 0.5 };
	}
	// punktsymmetrisch zum Ursprung: f(x) = ax³ + bx
	const a = nz(-2, 2), b = rand(-6, 6), x1 = rand(1, 2), x2 = 3 - x1 === x1 ? 3 : 3 - x1;
	const y1 = a * x1 ** 3 + b * x1, y2 = a * x2 ** 3 + b * x2;
	const ask = pick(['a', 'b'] as const);
	return { atomId, prompt: `Der Graph einer ganzrationalen Funktion 3. Grades ist punktsymmetrisch zum Ursprung, also ${fx('ax^3 + bx')}, und geht durch P(${x1} | ${y1}) und Q(${x2} | ${y2}). Bestimme ${ask}.`, answerType: 'integer', correctAnswer: String(ask === 'a' ? a : b), hint: 'Zwei Punkte einsetzen → LGS mit zwei Unbekannten.', why: `I: ${x1 ** 3}a + ${x1}b = ${y1}, II: ${x2 ** 3}a + ${x2}b = ${y2}. Lösung: a = ${a}, b = ${b}.`, difficulty: 0.6 };
});

// ── Extremwertprobleme ───────────────────────────────────────────────────────

def('analysis__extremwert_zielfunktion', (stage, atomId) => {
	// Rechteck mit Umfang → Gehege an einer Mauer → Rechteck unter Parabel.
	const v = stageVariant(stage, 3);
	if (v === 0) {
		const U = pick([20, 24, 40, 60, 100]);
		const correct = m(`A(x) = x \\cdot (${U / 2} - x)`);
		return { atomId, prompt: `Ein Rechteck hat den Umfang ${U} cm, eine Seite ist x cm lang. Welche Zielfunktion beschreibt den Flächeninhalt?`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [m(`A(x) = x \\cdot (${U} - x)`), m(`A(x) = x \\cdot (${U} - 2x)`), m(`A(x) = 2x + 2(${U / 2} - x)`)]), hint: 'Nebenbedingung: 2x + 2y = U, nach y auflösen und in A = x · y einsetzen.', why: `2x + 2y = ${U} ⇒ y = ${U / 2} − x. Also ${m(`A(x) = x \\cdot (${U / 2} - x)`)}.`, difficulty: 0.45 };
	}
	if (v === 1) {
		const L = pick([20, 40, 60, 80, 100]);
		const correct = m(`A(x) = x \\cdot (${L} - 2x)`);
		return { atomId, prompt: `Mit ${L} m Zaun soll an einer langen Mauer ein rechteckiges Gehege abgegrenzt werden (die Mauer bildet eine Seite). x ist die Länge der beiden Seiten senkrecht zur Mauer. Welche Zielfunktion beschreibt die Fläche?`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [m(`A(x) = x \\cdot (${L / 2} - x)`), m(`A(x) = x \\cdot (${L} - x)`), m(`A(x) = 2x \\cdot (${L} - x)`)]), hint: 'Nebenbedingung: Zaun = 2x + y', why: `2x + y = ${L} ⇒ y = ${L} − 2x, also ${m(`A(x) = x \\cdot (${L} - 2x)`)}.`, difficulty: 0.5 };
	}
	const k = pick([4, 9, 16]);
	const correct = m(`A(u) = 2u \\cdot (${k} - u^2)`);
	return { atomId, prompt: `Einem Parabelbogen ${fx(`${k} - x^2`)} (oberhalb der x-Achse) wird ein Rechteck einbeschrieben, das symmetrisch zur y-Achse auf der x-Achse steht. Eine obere Ecke liegt bei (u | f(u)). Welche Zielfunktion beschreibt den Flächeninhalt?`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [m(`A(u) = u \\cdot (${k} - u^2)`), m(`A(u) = 2u + 2(${k} - u^2)`), m(`A(u) = 2u \\cdot ${k}`)]), hint: 'Breite 2u, Höhe f(u)', why: `Das Rechteck reicht von −u bis u (Breite 2u) und ist f(u) = ${k} − u² hoch.`, difficulty: 0.55 };
});

def('analysis__extremwert_loesen', (stage, atomId) => {
	// optimales x beim Rechteck → maximale Fläche → Gehege an der Mauer.
	const v = stageVariant(stage, 3);
	if (v <= 1) {
		const U = pick([20, 24, 40, 60, 100]);
		const x = U / 4;
		if (v === 0) return { atomId, prompt: `Für ein Rechteck mit Umfang ${U} cm gilt ${m(`A(x) = x \\cdot (${U / 2} - x)`)}. Für welches x (in cm) wird der Flächeninhalt maximal?`, answerType: 'number', correctAnswer: dec(x), hint: "A'(x) = 0 lösen.", why: `${m(`A(x) = ${U / 2}x - x^2`)}, ${m(`A'(x) = ${U / 2} - 2x = 0`)} ⇒ x = ${dec(x)}; ${m("A''(x) = -2 < 0")} → Maximum (Quadrat).`, difficulty: 0.45 };
		return { atomId, prompt: `Ein Rechteck hat den Umfang ${U} cm. Wie groß ist der größtmögliche Flächeninhalt (in cm²)?`, answerType: 'number', correctAnswer: dec(x * x), hint: 'Zielfunktion A(x) = x · (U/2 − x), dann Maximum bestimmen.', why: `Maximum bei x = ${dec(x)} cm (Quadrat): A = ${dec(x)} · ${dec(x)} = ${dec(x * x)} cm².`, difficulty: 0.5 };
	}
	const L = pick([20, 40, 60, 80, 100]);
	const ask = rand(0, 1) === 0;
	return { atomId, prompt: `Für ein Gehege an einer Mauer mit ${L} m Zaun gilt ${m(`A(x) = x \\cdot (${L} - 2x)`)} für ${m(`0 < x < ${L / 2}`)}. ${ask ? 'Für welches x (in m) ist die Fläche maximal?' : 'Wie groß ist die maximale Fläche (in m²)?'}`, answerType: 'number', correctAnswer: dec(ask ? L / 4 : (L * L) / 8), hint: "A'(x) = L − 4x = 0; Randwerte liefern A = 0.", why: `${m(`A'(x) = ${L} - 4x = 0`)} ⇒ x = ${dec(L / 4)}. ${ask ? '' : `A = ${dec(L / 4)} · ${dec(L / 2)} = ${dec((L * L) / 8)} m². `}An den Rändern ist A = 0, also liegt das Maximum innen.`, difficulty: 0.55 };
});

// ── Integralrechnung ─────────────────────────────────────────────────────────

/** Polynomial whose antiderivative has integer coefficients: c_k = k′ · (k+1). */
function niceIntegrand(deg: number): { c: Poly; F: Poly } {
	const F: Poly = [0];
	for (let k = 1; k <= deg + 1; k++) F.push(k === deg + 1 ? nz(-2, 2) : rand(-3, 3));
	return { c: pder(F), F };
}

def('analysis__stammfunktion_potenzregel', (stage, atomId) => {
	// a·xⁿ → Polynom → Stammfunktion mit Bedingung F(0) = c.
	const v = stageVariant(stage, 3);
	if (v === 0) {
		const n = rand(1, 4), k = nz(-3, 3), a = k * (n + 1);
		const F = ptex([...Array(n + 1).fill(0), k]);
		const correct = m(`F(x) = ${F}`);
		return { atomId, prompt: `Welche Funktion ist eine Stammfunktion von ${fx(ptex([...Array(n).fill(0), a]))}?`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [m(`F(x) = ${ptex([...Array(n - 1).fill(0), a * n])}`.replace('F(x) = 0', `F(x) = ${a * n}`)), m(`F(x) = ${ptex([...Array(n + 1).fill(0), a])}`), m(`F(x) = ${ptex([...Array(n + 2).fill(0), k])}`)]), hint: 'xⁿ hat die Stammfunktion xⁿ⁺¹/(n+1).', why: `${m(`${a} \\cdot \\frac{x^{${n + 1}}}{${n + 1}} = ${F}`)}. Probe: Ableiten ergibt wieder f.`, difficulty: 0.35 };
	}
	const { c, F } = niceIntegrand(rand(2, 3));
	if (v === 1) {
		const correct = m(`F(x) = ${ptex(F)}`);
		const wrong = [m(`F(x) = ${ptex(pder(c))}`), m(`F(x) = ${ptex([0, ...c])}`), m(`F(x) = ${ptex(F.map((x, i) => (i === F.length - 1 ? x * 2 : x)))}`)];
		return { atomId, prompt: `Welche Funktion ist eine Stammfunktion von ${fx(ptex(c))}?`, answerType: 'text', correctAnswer: correct, choices: mc(correct, wrong), hint: 'Gliedweise: Exponent um 1 erhöhen, durch den neuen Exponenten teilen.', why: `Gliedweise integrieren ergibt ${m(ptex(F))}; Ableiten liefert wieder ${m(ptex(c))}.`, difficulty: 0.45 };
	}
	const c0 = rand(-6, 6), x0 = rand(1, 2);
	return { atomId, prompt: `F ist die Stammfunktion von ${fx(ptex(c))} mit F(0) = ${c0}. Berechne F(${x0}).`, answerType: 'integer', correctAnswer: String(peval(F, x0) + c0), hint: 'F(x) = (Stammfunktion) + C, C aus F(0) bestimmen.', why: `${m(`F(x) = ${ptex([c0, ...F.slice(1)])}`)} (C = ${c0}), also F(${x0}) = ${peval(F, x0) + c0}.`, difficulty: 0.55 };
});

def('analysis__stammfunktion_weitere', (stage, atomId) => {
	// Grundfunktionen → mit Faktor → Summe.
	const v = stageVariant(stage, 3);
	const a = v === 0 ? 1 : nz(-5, 6);
	const items: [string, string, string[]][] = [
		['e^{x}', 'e^{x}', ['xe^{x-1}', 'e^{x+1}', '\\frac{e^{x+1}}{x+1}']],
		['\\sin(x)', '-\\cos(x)', ['\\cos(x)', '-\\sin(x)', '\\sin(x)']],
		['\\cos(x)', '\\sin(x)', ['-\\sin(x)', '-\\cos(x)', '\\cos(x)']],
		['\\frac{1}{x}', '\\ln|x|', ['-\\frac{1}{x^2}', '\\frac{x^0}{0}', 'x^{-2}']],
		['\\sqrt{x}', '\\frac{2}{3}x^{\\frac{3}{2}}', ['\\frac{1}{2\\sqrt{x}}', '\\frac{3}{2}x^{\\frac{3}{2}}', 'x^{\\frac{3}{2}}']]
	];
	const pickIdx = rand(0, items.length - 1);
	const [f, F, w] = items[pickIdx];
	const scale = (t: string) => (a === 1 ? t : a === -1 ? (t.startsWith('-') ? t.slice(1) : `-${t}`) : t.startsWith('-') ? `${-a}${t.slice(1)}` : `${a}${t}`).replace(/^(-?\d+)\\frac\{2\}\{3\}/, (_, k) => `${texFrac(2 * Number(k), 3)}`);
	if (v <= 1) {
		const correct = m(`F(x) = ${scale(F)}`);
		return { atomId, prompt: `Gib eine Stammfunktion von ${fx(scale(f))} an.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, w.map((x) => m(`F(x) = ${scale(x)}`))), hint: 'Prüfe deine Wahl durch Ableiten.', why: `Ableiten von ${m(scale(F))} ergibt ${m(scale(f))}.`, difficulty: 0.35 + 0.1 * v };
	}
	const b = nz(-4, 4);
	const correct = m(`F(x) = ${cf(a)}e^{x}${scf(-b)}\\cos(x)`);
	return { atomId, prompt: `Gib eine Stammfunktion von ${fx(`${cf(a)}e^{x}${scf(b)}\\sin(x)`)} an.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [m(`F(x) = ${cf(a)}e^{x}${scf(b)}\\cos(x)`), m(`F(x) = ${cf(a)}xe^{x-1}${scf(-b)}\\cos(x)`), m(`F(x) = ${cf(a)}e^{x}${scf(-b)}\\sin(x)`)]), hint: 'Summanden einzeln integrieren; Stammfunktion von sin ist −cos.', why: `${m(`${cf(a)}e^{x}`)} → ${m(`${cf(a)}e^{x}`)}, ${m(`${cf(b)}\\sin(x)`)} → ${m(`${cf(-b)}\\cos(x)`)}.`, difficulty: 0.5 };
});

def('analysis__stammfunktion_lineare_substitution', (stage, atomId) => {
	// (ax + b)ⁿ → e^(ax + b) → sin/cos(ax).
	const v = stageVariant(stage, 3);
	const a = pick([2, 3, 4, 5, -2, -3]), b = rand(-5, 5);
	const inner = ptex([b, a]);
	if (v === 0) {
		const n = rand(2, 4);
		const correct = m(`F(x) = \\frac{1}{${a * (n + 1)}}(${inner})^{${n + 1}}`.replace(`\\frac{1}{-`, `-\\frac{1}{`));
		return { atomId, prompt: `Gib eine Stammfunktion von ${fx(`(${inner})^{${n}}`)} an.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [m(`F(x) = \\frac{1}{${n + 1}}(${inner})^{${n + 1}}`), m(`F(x) = \\frac{${a}}{${n + 1}}(${inner})^{${n + 1}}`), m(`F(x) = ${n * a}(${inner})^{${n - 1}}`)]), hint: 'Bei linearer innerer Funktion zusätzlich durch die innere Ableitung a teilen.', why: `Wie bei xⁿ, aber zusätzlich durch a = ${a} teilen: ${m(`\\frac{1}{${a} \\cdot ${n + 1}}(${inner})^{${n + 1}}`)}.`, difficulty: 0.5 };
	}
	if (v === 1) {
		const correct = m(`F(x) = ${texFrac(1, a)}e^{${inner}}`);
		return { atomId, prompt: `Gib eine Stammfunktion von ${fx(`e^{${inner}}`)} an.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [m(`F(x) = ${a}e^{${inner}}`), m(`F(x) = e^{${inner}}`), m(`F(x) = \\frac{e^{${ptex([b + 1, a])}}}{${ptex([b + 1, a])}}`)]), hint: 'Probe durch Ableiten (Kettenregel).', why: `Ableiten von ${m(`${texFrac(1, a)}e^{${inner}}`)} liefert ${m(`${texFrac(1, a)} \\cdot ${a} \\cdot e^{${inner}} = e^{${inner}}`)}.`, difficulty: 0.5 };
	}
	const isSin = rand(0, 1) === 0;
	const k = Math.abs(a);
	const correct = m(`F(x) = ${isSin ? '-' : ''}\\frac{1}{${k}}\\${isSin ? 'cos' : 'sin'}(${k}x)`);
	return { atomId, prompt: `Gib eine Stammfunktion von ${fx(`\\${isSin ? 'sin' : 'cos'}(${k}x)`)} an.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [m(`F(x) = ${isSin ? '-' : ''}${k}\\${isSin ? 'cos' : 'sin'}(${k}x)`), m(`F(x) = ${isSin ? '' : '-'}\\frac{1}{${k}}\\${isSin ? 'cos' : 'sin'}(${k}x)`), m(`F(x) = ${isSin ? '-' : ''}\\${isSin ? 'cos' : 'sin'}(${k}x)`)]), hint: 'Grundstammfunktion, dann durch die innere Ableitung teilen.', why: `${isSin ? '−cos' : 'sin'} ist Stammfunktion von ${isSin ? 'sin' : 'cos'}; wegen der inneren Ableitung ${k} kommt der Faktor ${m(`\\frac{1}{${k}}`)} hinzu.`, difficulty: 0.55 };
});

def('analysis__hauptsatz', (stage, atomId) => {
	// ∫ a·xⁿ → Polynom → mit negativer unterer Grenze.
	const v = stageVariant(stage, 3);
	const { c, F } = niceIntegrand(v === 0 ? 1 : rand(1, 3));
	const lo = v === 2 ? rand(-2, 0) : 0, hi = lo + rand(1, 3);
	const r = peval(F, hi) - peval(F, lo);
	return { atomId, prompt: `Berechne ${m(`\\int_{${lo}}^{${hi}} \\left(${ptex(c)}\\right)\\,dx`)}.`, answerType: 'integer', correctAnswer: String(r), hint: 'Stammfunktion F bilden, dann F(b) − F(a).', why: `${m(`F(x) = ${ptex(F)}`)}; F(${hi}) − F(${lo}) = ${peval(F, hi)} − ${peval(F, lo) < 0 ? `(${peval(F, lo)})` : peval(F, lo)} = ${r}.`, difficulty: 0.45 + 0.05 * v };
});

def('analysis__integral_orientierte_flaeche', (stage, atomId) => {
	// Integral einer linearen Funktion aus der Skizze → Vorzeichen → Integral vs. Fläche.
	const v = stageVariant(stage, 3);
	if (v === 0) {
		const mm = pick([-1, 1, 2, -2, 0.5]), n = rand(-2, 3);
		const f = (x: number) => mm * x + n;
		const a = rand(-2, 0), b = a + pick([2, 4]);
		const r = (mm / 2) * (b * b - a * a) + n * (b - a);
		if (f(a) * f(b) < 0) return null;
		return { atomId, prompt: `Berechne ${m(`\\int_{${a}}^{${b}} f(x)\\,dx`)} für die abgebildete Gerade mithilfe der Fläche.`, answerType: 'number', correctAnswer: dec(r), svg: svgGraph([{ f, label: 'f' }], { xmin: -4, xmax: 5, ymin: -5, ymax: 6 }, { shade: { f, a, b } }), hint: 'Die Fläche ist ein Trapez (oder Dreieck); unterhalb der x-Achse zählt sie negativ.', why: `Trapez mit Seiten ${dec(f(a))} und ${dec(f(b))}, Breite ${b - a}: (${dec(f(a))} + ${dec(f(b))}) : 2 · ${b - a} = ${dec(r)}.`, difficulty: 0.45 };
	}
	if (v === 1) {
		const items: [string, string, string][] = [
			['\\int_{-2}^{2} x^3\\,dx', 'null', 'x³ ist punktsymmetrisch: Die Flächen links (negativ) und rechts (positiv) heben sich auf.'],
			['\\int_{0}^{\\pi} \\sin(x)\\,dx', 'positiv', 'Zwischen 0 und π liegt sin x oberhalb der x-Achse.'],
			['\\int_{\\pi}^{2\\pi} \\sin(x)\\,dx', 'negativ', 'Zwischen π und 2π liegt sin x unterhalb der x-Achse.'],
			['\\int_{0}^{2\\pi} \\sin(x)\\,dx', 'null', 'Positive und negative Fläche sind gleich groß.'],
			['\\int_{1}^{3} (x - 4)\\,dx', 'negativ', 'Auf [1; 3] ist x − 4 < 0, der Graph liegt unter der x-Achse.'],
			['\\int_{-1}^{1} x^2\\,dx', 'positiv', 'x² ≥ 0, die Fläche liegt oberhalb der x-Achse.']
		];
		const [t, c, e] = pick(items);
		return { atomId, prompt: `Ist der Wert des Integrals ${m(t)} positiv, negativ oder null?`, answerType: 'text', correctAnswer: c, choices: ['positiv', 'negativ', 'null'], hint: 'Flächen oberhalb der x-Achse zählen positiv, unterhalb negativ.', why: e, difficulty: 0.4 };
	}
	const a = rand(1, 4);
	const askArea = rand(0, 1) === 0;
	const val = askArea ? a * a : 0;
	return { atomId, prompt: `Bestimme ${askArea ? `den Inhalt der Fläche, die der Graph von ${fx('x')} im Intervall [${-a}; ${a}] mit der x-Achse einschließt` : `${m(`\\int_{${-a}}^{${a}} x\\,dx`)}`}.`, answerType: 'integer', correctAnswer: String(val), svg: svgGraph([{ f: (x) => x, label: 'f' }], { xmin: -5, xmax: 5, ymin: -5, ymax: 5 }, { shade: { f: (x) => x, a: -a, b: a } }), hint: 'Das Integral ist eine Flächenbilanz, der Flächeninhalt ist immer positiv.', why: askArea ? `Zwei Dreiecke mit Inhalt ${m(`\\frac{${a} \\cdot ${a}}{2}`)} – zusammen ${a * a}.` : `Die Dreiecksflächen links (negativ) und rechts (positiv) heben sich auf: 0.`, difficulty: 0.5 };
});

def('analysis__flaeche_graph_achse', (stage, atomId) => {
	// Parabelbogen über der x-Achse → Fläche ab 0 → mit Vorzeichenwechsel abschnittsweise.
	const v = stageVariant(stage, 3);
	if (v <= 1) {
		const k = pick([1, 3, 6]), p = rand(-2, 1), d = pick([3, 6]);
		const q = p + d;
		// f(x) = −k(x − p)(x − q), area = k·d³/6
		const c = pmul([-p, 1], [-q, 1]).map((x) => -k * x);
		const area = (k * d ** 3) / 6;
		if (v === 0 && Math.abs(peval(c, (p + q) / 2)) > 30) return null;
		return { atomId, prompt: `Berechne den Inhalt der Fläche, die der Graph von ${fx(ptex(c))} mit der x-Achse einschließt.`, answerType: 'number', correctAnswer: dec(area), hint: `Nullstellen bestimmen (${p} und ${q}), dann von ${p} bis ${q} integrieren.`, why: `Nullstellen ${p} und ${q}; f ≥ 0 dazwischen. ${m(`\\int_{${p}}^{${q}} f(x)\\,dx = ${tex(area)}`)}.`, difficulty: 0.55 };
	}
	const a = rand(1, 3), b = rand(1, 3);
	const area = (a * a + b * b) / 2;
	return { atomId, prompt: `Berechne den Inhalt der Fläche zwischen dem Graphen von ${fx('x')} und der x-Achse im Intervall [${-a}; ${b}].`, answerType: 'number', correctAnswer: dec(area), hint: 'Die Nullstelle 0 liegt im Intervall: getrennt integrieren und Beträge addieren.', why: `${m(`\\left|\\int_{${-a}}^{0} x\\,dx\\right| + \\int_{0}^{${b}} x\\,dx = ${tex((a * a) / 2)} + ${tex((b * b) / 2)} = ${tex(area)}`)}.`, difficulty: 0.55 };
});

def('analysis__flaeche_zwischen_graphen', (stage, atomId) => {
	// Schnittstellen → Fläche Parabel/Gerade → Fläche zwischen zwei Parabeln.
	const v = stageVariant(stage, 3);
	const k = pick([3, 6, -3, -6]);
	if (v === 0) {
		const correct = `x = 0 oder x = ${k}`;
		return { atomId, prompt: `Bestimme die Schnittstellen von ${fx('x^2')} und ${fx(`${k}x`, 'g')}.`, answerType: 'text', correctAnswer: correct, choices: mc(correct, [`x = 0 oder x = ${-k}`, `x = ${k} oder x = ${-k}`, `nur x = ${k}`]), hint: 'f(x) = g(x) setzen und ausklammern.', why: `x² = ${k}x ⇔ x(x ${k > 0 ? '−' : '+'} ${Math.abs(k)}) = 0 ⇒ x = 0 oder x = ${k}.`, difficulty: 0.35 };
	}
	if (v === 1) {
		const area = Math.abs(k) ** 3 / 6;
		return { atomId, prompt: `Berechne den Inhalt der Fläche zwischen den Graphen von ${fx('x^2')} und ${fx(`${k}x`, 'g')}.`, answerType: 'number', correctAnswer: dec(area), hint: 'Schnittstellen als Grenzen, Differenzfunktion integrieren, Betrag nehmen.', why: `Schnittstellen 0 und ${k}. ${m(`\\left|\\int_{${Math.min(0, k)}}^{${Math.max(0, k)}} (x^2 - ${k}x)\\,dx\\right| = ${tex(area)}`)}.`, difficulty: 0.55 };
	}
	const a = pick([1, 2, 3]);
	// f(x) = x² , g(x) = 2a² − x²: Schnitt bei ±a, Fläche = 8a³/3 → nur bei a = 3 endlich: 72
	const area = (8 * a ** 3) / 3;
	if (!terminating(8 * a ** 3, 3)) {
		const s = pick([3, 6]);
		// f = x², g = s·x … fallback to v1 form with different numbers
		return { atomId, prompt: `Berechne den Inhalt der Fläche zwischen den Graphen von ${fx(`${s}x`)} und ${fx('x^2', 'g')}.`, answerType: 'number', correctAnswer: dec(s ** 3 / 6), hint: 'Schnittstellen bestimmen, Differenz integrieren.', why: `Schnittstellen 0 und ${s}: ${m(`\\int_{0}^{${s}} (${s}x - x^2)\\,dx = ${tex(s ** 3 / 6)}`)}.`, difficulty: 0.55 };
	}
	return { atomId, prompt: `Berechne den Inhalt der Fläche zwischen den Graphen von ${fx('x^2')} und ${fx(`${2 * a * a} - x^2`, 'g')}.`, answerType: 'number', correctAnswer: dec(area), hint: 'Schnittstellen aus x² = 2a² − x²; Differenzfunktion g − f integrieren.', why: `Schnittstellen ±${a}. ${m(`\\int_{-${a}}^{${a}} (${2 * a * a} - 2x^2)\\,dx = ${tex(area)}`)}.`, difficulty: 0.6 };
});

def('analysis__integral_rekonstruierter_bestand', (stage, atomId) => {
	// konstante Rate → lineare Rate (Gesamtänderung) → Bestand mit Anfangswert.
	const v = stageVariant(stage, 3);
	const T = pick([2, 4, 6, 10]);
	if (v === 0) {
		const r = rand(2, 15);
		return { atomId, prompt: `In ein Becken fließen konstant ${r} Liter pro Minute. Wie viele Liter fließen in ${T} Minuten zu?`, answerType: 'integer', correctAnswer: String(r * T), hint: 'Gesamtänderung = Integral der Änderungsrate (hier: Rechteck).', why: `${m(`\\int_{0}^{${T}} ${r}\\,dt = ${r} \\cdot ${T} = ${r * T}`)} Liter.`, difficulty: 0.3 };
	}
	const a = pick([1, 2, 3, -1]), b = rand(5, 20);
	const change = (a * T * T) / 2 + b * T;
	if (v === 1) return { atomId, prompt: `Die Zuflussrate in einen Tank beträgt ${m(`r(t) = ${ptex([b, a], 't')}`)} (Liter pro Minute). Wie viele Liter fließen in den ersten ${T} Minuten zu?`, answerType: 'number', correctAnswer: dec(change), hint: 'Integral der Rate von 0 bis T', why: `${m(`\\int_{0}^{${T}} (${ptex([b, a], 't')})\\,dt = \\left[${texFrac(a, 2)}t^2 + ${b}t\\right]_0^{${T}} = ${tex(change)}`)}.`, difficulty: 0.45 };
	const B0 = rand(20, 200);
	return { atomId, prompt: `Ein Tank enthält zu Beginn ${B0} Liter. Die Zuflussrate beträgt ${m(`r(t) = ${ptex([b, a], 't')}`)} (Liter pro Minute). Wie viele Liter enthält der Tank nach ${T} Minuten?`, answerType: 'number', correctAnswer: dec(B0 + change), hint: 'Bestand = Anfangsbestand + Integral der Rate', why: `Zufluss ${m(`\\int_{0}^{${T}} r(t)\\,dt = ${tex(change)}`)}, also ${B0} + ${dec(change)} = ${dec(B0 + change)} Liter.`, difficulty: 0.5 };
});

void frac;
