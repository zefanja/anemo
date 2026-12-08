/**
 * Generators for stochastik atoms of Sek I (Kl. 5–10) and the Oberstufe (Kl. 11/12).
 * Probabilities are given as decimals with German comma or as fractions; results that need rounding
 * ask for a fixed number of decimal places and accept one unit in the last place.
 */
import { reg, registry, rand, pick, shuffled, stageVariant, frac, fmtFrac, round, dec, svgOpen, svgLineSeg, svgLabel, type GeneratedTask } from '../core.js';
import { tex, m, texFrac, mc, fact, binom, binomPdf, binomCdf, dr } from './util.js';

function def(atomId: string, fn: (stage: number, atomId: string) => GeneratedTask): void {
	reg(atomId, (stage = 0) => fn(stage, atomId));
}

const URN_COLORS: [string, string][] = [['rote', 'blaue'], ['weiße', 'schwarze'], ['grüne', 'gelbe']];
/** p ∈ {0,1 … 0,9} */
const tenth = () => rand(1, 9) / 10;

// ── Kl. 5/6 ──────────────────────────────────────────────────────────────────

function svgLineChart(labels: string[], values: number[], unit: string): string {
	const lo = Math.min(0, ...values), hi = Math.max(...values) + 2;
	const W = 380, H = 230, left = 44, right = 14, top = 18, bottom = 34;
	const sx = (W - left - right) / (labels.length - 1);
	const sy = (H - top - bottom) / (hi - lo);
	const X = (i: number) => left + i * sx, Y = (v: number) => H - bottom - (v - lo) * sy;
	let s = svgOpen(W, H);
	const step = hi - lo > 20 ? 5 : 2;
	for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) {
		s += svgLineSeg([left, Y(v)], [W - right, Y(v)], { color: v === 0 ? '#374151' : '#e5e7eb', width: v === 0 ? 1.5 : 1 });
		s += svgLabel([left - 6, Y(v) + 4], String(v), { anchor: 'end', size: 11, bold: false });
	}
	s += svgLabel([left - 4, top - 4], unit, { anchor: 'start', size: 11 });
	labels.forEach((l, i) => { s += svgLabel([X(i), H - bottom + 18], l, { size: 11, bold: false }); });
	s += `<polyline points="${values.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')}" fill="none" stroke="#4f46e5" stroke-width="2.5"/>`;
	values.forEach((v, i) => { s += `<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="3.5" fill="#4f46e5"/>`; });
	return s + '</svg>';
}

def('stochastik__diagramme_lesen_erstellen', (stage, atomId) => {
	// Kreisdiagramm: Prozent ↔ Winkel → Liniendiagramm ablesen (Änderung) → Anteil aus Winkel.
	const v = stageVariant(stage, 3);
	if (v === 0) {
		const p = pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 75]);
		return { atomId, prompt: `In einem Kreisdiagramm soll ein Anteil von ${p} % dargestellt werden. Wie groß ist der Mittelpunktswinkel des Kreisausschnitts (in Grad)?`, answerType: 'integer', correctAnswer: String(p * 3.6), hint: '100 % entsprechen 360°, also 1 % entspricht 3,6°.', why: `100 % ≙ 360°, also 1 % ≙ 3,6°. ${p} % ≙ ${p} · 3,6° = ${dec(p * 3.6)}°.`, difficulty: 0.35 };
	}
	if (v === 1) {
		const months = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun'];
		const vals: number[] = [rand(-4, 4)];
		for (let i = 1; i < 6; i++) vals.push(vals[i - 1] + rand(1, 5));
		const i = rand(0, 4), j = rand(i + 1, 5);
		const d = vals[j] - vals[i];
		return { atomId, prompt: `Das Liniendiagramm zeigt die Durchschnittstemperatur. Um wie viel Grad ist sie von ${months[i]} bis ${months[j]} gestiegen?`, answerType: 'integer', correctAnswer: String(d), svg: svgLineChart(months, vals, '°C'), hint: 'Lies beide Werte an der senkrechten Achse ab und bilde die Differenz.', why: `${months[i]}: ${vals[i]} °C, ${months[j]}: ${vals[j]} °C. Anstieg: ${vals[j]} − ${vals[i] < 0 ? `(${vals[i]})` : vals[i]} = ${d} Grad.`, difficulty: 0.35 };
	}
	const deg = pick([18, 36, 54, 72, 90, 108, 126, 144, 180, 270]);
	const total = pick([20, 40, 60, 100, 200]);
	const count = (deg / 360) * total;
	if (!Number.isInteger(count)) {
		return { atomId, prompt: `Ein Kreisausschnitt in einem Kreisdiagramm hat den Mittelpunktswinkel ${deg}°. Wie viel Prozent stellt er dar?`, answerType: 'number', correctAnswer: dec(deg / 3.6), hint: '360° ≙ 100 %, also 3,6° ≙ 1 %.', why: `${deg}° : 3,6° = ${dec(deg / 3.6)}, also ${dec(deg / 3.6)} %.`, difficulty: 0.4 };
	}
	return { atomId, prompt: `${total} Personen wurden befragt. Im Kreisdiagramm hat der Ausschnitt „Fahrrad“ einen Mittelpunktswinkel von ${deg}°. Wie viele Personen fahren Fahrrad?`, answerType: 'integer', correctAnswer: String(count), hint: 'Welcher Anteil des Vollkreises (360°) ist der Winkel?', why: `${deg}° sind ${fmtFrac(deg, 360)} = ${texFracInline(deg, 360)} des Kreises. ${texFracInline(deg, 360)} von ${total} = ${count} Personen.`, difficulty: 0.45 };
});

function texFracInline(n: number, d: number): string {
	return m(texFrac(n, d));
}

def('stochastik__haeufigkeiten', (stage, atomId) => {
	// absolute → relative Häufigkeit als Bruch → als Prozent → absolute aus relativer.
	const v = stageVariant(stage, 3);
	const n = pick([20, 25, 40, 50]);
	const k = rand(1, n - 1);
	const ctx = pick([
		['Würfe', 'eine Sechs', 'mal eine Sechs gewürfelt'],
		['Schülerinnen und Schüler', 'Fußball als Lieblingssport', 'nennen Fußball als Lieblingssport'],
		['Münzwürfe', 'Zahl', 'mal Zahl geworfen']
	]);
	if (v === 0) {
		return { atomId, prompt: `Bei ${n} ${ctx[0]} wurde ${k}-mal ${ctx[1]} gezählt. Gib die relative Häufigkeit als Bruch an.`, answerType: 'fraction', correctAnswer: frac(k, n), hint: 'relative Häufigkeit = absolute Häufigkeit : Gesamtzahl', why: `Relative Häufigkeit = ${k} : ${n} = ${fmtFrac(k, n)}${frac(k, n) !== `${k}/${n}` ? ` = ${texFracInline(k, n)}` : ''}.`, difficulty: 0.3 };
	}
	if (v === 1) {
		const pc = (k / n) * 100;
		return { atomId, prompt: `Bei ${n} ${ctx[0]} wurde ${k}-mal ${ctx[1]} gezählt. Wie groß ist die relative Häufigkeit in Prozent?`, answerType: 'number', correctAnswer: dec(pc), hint: 'Erst als Bruch, dann auf Hundertstel erweitern bzw. · 100 %.', why: `${k} : ${n} = ${dec(k / n)} = ${dec(pc)} %.`, difficulty: 0.35 };
	}
	const pc = pick([10, 20, 25, 30, 40, 50, 60, 75, 80]);
	const N = pick([20, 40, 60, 80, 120, 200].filter((x) => (x * pc) % 100 === 0));
	return { atomId, prompt: `In einer Umfrage unter ${N} Personen beträgt die relative Häufigkeit der Antwort „Ja“ ${pc} %. Wie viele Personen haben mit „Ja“ geantwortet?`, answerType: 'integer', correctAnswer: String((N * pc) / 100), hint: 'absolute Häufigkeit = relative Häufigkeit · Gesamtzahl', why: `${pc} % von ${N} = ${dec(pc / 100)} · ${N} = ${(N * pc) / 100}.`, difficulty: 0.35 };
});

// ── Kl. 8: Wahrscheinlichkeit ────────────────────────────────────────────────

def('stochastik__ereignis_ergebnismenge', (stage, atomId) => {
	// Anzahl der Ergebnisse → Ereignis als Menge → Gegenereignis.
	const v = stageVariant(stage, 3);
	if (v === 0) {
		const items: [string, number, string][] = [
			['Ein Würfel wird einmal geworfen.', 6, 'Ω = {1, 2, 3, 4, 5, 6}'],
			['Eine Münze wird zweimal geworfen.', 4, 'Ω = {WW, WZ, ZW, ZZ}'],
			['Eine Münze wird dreimal geworfen.', 8, '2 · 2 · 2 = 8 Ergebnisse'],
			['Zwei unterscheidbare Würfel werden geworfen.', 36, '6 · 6 = 36 Paare'],
			['Ein Glücksrad mit den Feldern A, B, C, D wird einmal gedreht.', 4, 'Ω = {A, B, C, D}'],
			['Ein Glücksrad mit den Feldern 1, 2, 3 wird zweimal gedreht.', 9, '3 · 3 = 9 Paare'],
			['Eine Münze wird geworfen und danach ein Würfel.', 12, '2 · 6 = 12 Ergebnisse']
		];
		const [t, nRes, e] = pick(items);
		return { atomId, prompt: `${t} Wie viele Ergebnisse hat die Ergebnismenge Ω?`, answerType: 'integer', correctAnswer: String(nRes), hint: 'Bei mehrstufigen Versuchen: Anzahlen der einzelnen Stufen multiplizieren.', why: `${e}, also |Ω| = ${nRes}.`, difficulty: 0.3 };
	}
	if (v === 1) {
		const evs: [string, number[]][] = [
			['„gerade Augenzahl“', [2, 4, 6]], ['„ungerade Augenzahl“', [1, 3, 5]], ['„Primzahl“', [2, 3, 5]],
			['„mindestens 5“', [5, 6]], ['„höchstens 2“', [1, 2]], ['„größer als 3“', [4, 5, 6]], ['„durch 3 teilbar“', [3, 6]]
		];
		const [name, set] = pick(evs);
		const others = evs.filter(([n2, s2]) => n2 !== name && s2.join() !== set.join()).map(([, s2]) => `{${s2.join(', ')}}`);
		return { atomId, prompt: `Ein Würfel wird einmal geworfen. Welche Menge beschreibt das Ereignis ${name}?`, answerType: 'text', correctAnswer: `{${set.join(', ')}}`, choices: mc(`{${set.join(', ')}}`, shuffled(others)), hint: 'Ein Ereignis ist die Menge aller Ergebnisse, bei denen es eintritt.', why: `Genau bei den Augenzahlen ${set.join(', ')} tritt ${name} ein.`, difficulty: 0.3 };
	}
	const pairs: [string, string, string[]][] = [
		['mindestens eine Sechs (bei zwei Würfen)', 'keine Sechs', ['genau eine Sechs', 'zwei Sechsen', 'höchstens eine Sechs']],
		['höchstens 2 (Augenzahl)', 'mindestens 3', ['mindestens 2', 'höchstens 3', 'genau 2']],
		['beide Kugeln rot', 'mindestens eine Kugel nicht rot', ['beide Kugeln nicht rot', 'genau eine Kugel rot', 'keine Kugel rot']],
		['mehr als 4 (Augenzahl)', 'höchstens 4', ['weniger als 4', 'mindestens 4', 'genau 4']],
		['mindestens einmal Zahl (bei drei Würfen)', 'dreimal Wappen', ['genau einmal Zahl', 'dreimal Zahl', 'höchstens einmal Zahl']]
	];
	const [ev, comp, wrong] = pick(pairs);
	return { atomId, prompt: `Wie lautet das Gegenereignis zu „${ev}“?`, answerType: 'text', correctAnswer: comp, choices: mc(comp, wrong), hint: 'Das Gegenereignis enthält genau die Ergebnisse, bei denen das Ereignis nicht eintritt.', why: `Genau dann, wenn „${ev}“ nicht eintritt, gilt „${comp}“.`, difficulty: 0.4 };
});

def('stochastik__laplace_formel', (stage, atomId) => {
	// Würfel/Urne → Urne mit mehreren Farben → Augensumme zweier Würfel → Laplace oder nicht?
	const v = stageVariant(stage, 4);
	if (v === 0) {
		const evs: [string, number][] = [['eine gerade Zahl', 3], ['eine Zahl größer als 4', 2], ['eine Primzahl', 3], ['eine Sechs', 1], ['höchstens eine 2', 2], ['mindestens eine 3', 4]];
		const [ev, g] = pick(evs);
		return { atomId, prompt: `Ein fairer Würfel wird einmal geworfen. Wie groß ist die Wahrscheinlichkeit für ${ev}?`, answerType: 'fraction', correctAnswer: frac(g, 6), hint: 'P = Anzahl günstiger Ergebnisse : Anzahl möglicher Ergebnisse', why: `${g} günstige von 6 möglichen Ergebnissen: P = ${fmtFrac(g, 6)}${g === 1 ? '' : ` = ${texFracInline(g, 6)}`}.`, difficulty: 0.3 };
	}
	if (v === 1) {
		const r = rand(1, 8), b = rand(1, 8), gr = rand(1, 8), n = r + b + gr;
		const [name, k] = pick([['rot', r], ['blau', b], ['grün', gr]] as [string, number][]);
		return { atomId, prompt: `In einer Urne liegen ${r} rote, ${b} blaue und ${gr} grüne Kugeln. Eine Kugel wird zufällig gezogen. Wie groß ist die Wahrscheinlichkeit, dass sie ${name} ist?`, answerType: 'fraction', correctAnswer: frac(k, n), hint: 'günstige : mögliche Ergebnisse', why: `${k} von insgesamt ${n} Kugeln sind ${name}: P = ${fmtFrac(k, n)}${frac(k, n) === `${k}/${n}` ? '' : ` = ${texFracInline(k, n)}`}.`, difficulty: 0.3 };
	}
	if (v === 2) {
		const s = rand(2, 12);
		const g = 6 - Math.abs(7 - s);
		return { atomId, prompt: `Zwei faire Würfel werden geworfen. Wie groß ist die Wahrscheinlichkeit, dass die Augensumme ${s} beträgt?`, answerType: 'fraction', correctAnswer: frac(g, 36), hint: 'Es gibt 36 gleich wahrscheinliche Paare (erster Würfel, zweiter Würfel).', why: `Zur Summe ${s} gehören ${g} der 36 Paare: P = ${fmtFrac(g, 36)}${g === 1 ? '' : ` = ${texFracInline(g, 36)}`}.`, difficulty: 0.5 };
	}
	const items: [string, boolean, string][] = [
		['Werfen eines fairen Würfels', true, 'Alle sechs Augenzahlen sind gleich wahrscheinlich.'],
		['Augensumme beim Werfen zweier Würfel (Ergebnisse 2 bis 12)', false, 'Die Summe 7 ist viel wahrscheinlicher als die Summe 2.'],
		['Werfen einer fairen Münze', true, 'Wappen und Zahl sind gleich wahrscheinlich.'],
		['Werfen einer Reißzwecke (Spitze oben/Spitze seitlich)', false, 'Die beiden Lagen sind nicht gleich wahrscheinlich.'],
		['Ziehen einer Karte aus einem gut gemischten Kartenspiel', true, 'Jede Karte wird mit gleicher Wahrscheinlichkeit gezogen.'],
		['Anzahl Wappen beim zweifachen Münzwurf (0, 1 oder 2)', false, '„1-mal Wappen“ hat die Wahrscheinlichkeit 1/2, „0-mal“ nur 1/4.']
	];
	const [t, ok, e] = pick(items);
	return { atomId, prompt: `Ist das ein Laplace-Versuch (alle Ergebnisse gleich wahrscheinlich)? ${t}`, answerType: 'boolean', correctAnswer: ok ? 'ja' : 'nein', hint: 'Laplace-Versuch: Jedes Ergebnis hat dieselbe Wahrscheinlichkeit.', why: e, difficulty: 0.4 };
});

def('stochastik__relative_haeufigkeit_schaetzwert', (stage, atomId) => {
	// relative Häufigkeit als Schätzwert → erwartete Anzahl → welche Schätzung ist verlässlicher?
	const v = stageVariant(stage, 3);
	if (v === 0) {
		const n = pick([200, 400, 500, 1000]);
		const k = rand(Math.round(n * 0.1), Math.round(n * 0.7));
		return { atomId, prompt: `Eine Reißzwecke wurde ${n}-mal geworfen und landete ${k}-mal auf dem Rücken. Schätze die Wahrscheinlichkeit für „Rücken“ (als Dezimalzahl).`, answerType: 'number', correctAnswer: dec(k / n), hint: 'Bei vielen Versuchen ist die relative Häufigkeit ein guter Schätzwert.', why: `Relative Häufigkeit: ${k} : ${n} = ${dec(k / n)}. Sie dient als Schätzwert für die Wahrscheinlichkeit.`, difficulty: 0.35 };
	}
	if (v === 1) {
		const p = pick([0.2, 0.25, 0.3, 0.4, 0.35, 0.6]);
		const N = pick([200, 400, 600, 1000]);
		return { atomId, prompt: `Die Wahrscheinlichkeit, dass ein Kronkorken mit der Öffnung nach oben landet, wird auf ${dec(p)} geschätzt. Wie oft ist das bei ${N} Würfen ungefähr zu erwarten?`, answerType: 'integer', correctAnswer: String(Math.round(p * N)), hint: 'erwartete Anzahl ≈ Wahrscheinlichkeit · Anzahl der Versuche', why: `Erwartete Anzahl ≈ p · n = ${dec(p)} · ${N} = ${Math.round(p * N)}.`, difficulty: 0.35 };
	}
	const a = pick([20, 30, 50]), b = pick([500, 1000, 2000]);
	const first = rand(0, 1) === 0;
	const choices = [`Serie A (${first ? a : b} Würfe)`, `Serie B (${first ? b : a} Würfe)`];
	return { atomId, prompt: `Zwei Versuchsserien mit derselben Münze: Serie A hat ${first ? a : b} Würfe, Serie B ${first ? b : a} Würfe. Welche relative Häufigkeit ist der bessere Schätzwert für die Wahrscheinlichkeit?`, answerType: 'text', correctAnswer: choices[first ? 1 : 0], choices, hint: 'Empirisches Gesetz der großen Zahlen', why: `Je mehr Versuche, desto weniger schwankt die relative Häufigkeit um die Wahrscheinlichkeit – die Serie mit ${b} Würfen ist verlässlicher.`, difficulty: 0.3 };
});

def('stochastik__gegenereignis', (stage, atomId) => {
	// 1 − P(A) → „mindestens einmal“ mit Würfel/Münze → mit beliebigem p.
	const v = stageVariant(stage, 3);
	if (v === 0) {
		const p = rand(1, 99) / 100;
		return { atomId, prompt: `Die Wahrscheinlichkeit, dass ein Bus pünktlich ist, beträgt ${dec(p)}. Wie groß ist die Wahrscheinlichkeit, dass er nicht pünktlich ist?`, answerType: 'number', correctAnswer: dec(round(1 - p, 2)), hint: 'P(nicht A) = 1 − P(A)', why: `Gegenwahrscheinlichkeit: 1 − ${dec(p)} = ${dec(round(1 - p, 2))}.`, difficulty: 0.2 };
	}
	if (v === 1) {
		const n = rand(2, 4);
		const coin = rand(0, 1) === 0;
		if (coin) return { atomId, prompt: `Eine Münze wird ${n}-mal geworfen. Wie groß ist die Wahrscheinlichkeit, mindestens einmal Zahl zu werfen?`, answerType: 'fraction', correctAnswer: frac(2 ** n - 1, 2 ** n), hint: 'Gegenereignis von „mindestens einmal Zahl“ ist „nie Zahl“.', why: `P(nie Zahl) = ${m(`\\left(\\frac{1}{2}\\right)^{${n}} = \\frac{1}{${2 ** n}}`)}, also P(mindestens einmal Zahl) = ${m(`1 - \\frac{1}{${2 ** n}} = \\frac{${2 ** n - 1}}{${2 ** n}}`)}.`, difficulty: 0.45 };
		const res = 1 - (5 / 6) ** n;
		return { atomId, prompt: `Ein Würfel wird ${n}-mal geworfen. Wie groß ist die Wahrscheinlichkeit, mindestens eine Sechs zu werfen? (Runde auf drei Nachkommastellen.)`, answerType: 'number', correctAnswer: dr(res), tolerance: 0.001, hint: 'P(mindestens eine Sechs) = 1 − P(keine Sechs)', why: `P(keine Sechs) = ${m(`\\left(\\frac{5}{6}\\right)^{${n}} \\approx ${tex(round((5 / 6) ** n, 3))}`)}, also 1 − ${dr((5 / 6) ** n)} ≈ ${dr(res)}.`, difficulty: 0.5 };
	}
	const p = pick([0.05, 0.1, 0.2, 0.3]);
	const n = rand(3, 8);
	const res = 1 - (1 - p) ** n;
	return { atomId, prompt: `Ein Bauteil ist mit der Wahrscheinlichkeit ${dec(p)} defekt. Wie groß ist die Wahrscheinlichkeit, dass unter ${n} Bauteilen mindestens eines defekt ist? (Runde auf drei Nachkommastellen.)`, answerType: 'number', correctAnswer: dr(res), tolerance: 0.001, hint: 'Gegenereignis: alle Bauteile in Ordnung.', why: `P(alle in Ordnung) = ${m(`${tex(1 - p)}^{${n}} \\approx ${tex(round((1 - p) ** n, 3))}`)}, also 1 − ${dr((1 - p) ** n)} ≈ ${dr(res)}.`, difficulty: 0.55 };
});

def('stochastik__baumdiagramm_pfadmultiplikation', (stage, atomId) => {
	// Pfad mit Brüchen (mit Zurücklegen) → Pfad mit Dezimalzahlen → dreistufig.
	const v = stageVariant(stage, 3);
	if (v === 0) {
		const [c1, c2] = pick(URN_COLORS);
		const a = rand(1, 6), b = rand(1, 6), n = a + b;
		const firstA = rand(0, 1) === 0, secondA = rand(0, 1) === 0;
		const p1 = firstA ? a : b, p2 = secondA ? a : b;
		const name = (x: boolean) => (x ? c1 : c2).replace(/e$/, '');
		return { atomId, prompt: `In einer Urne liegen ${a} ${c1} und ${b} ${c2} Kugeln. Es wird zweimal mit Zurücklegen gezogen. Wie groß ist die Wahrscheinlichkeit, erst ${name(firstA)} und dann ${name(secondA)} zu ziehen?`, answerType: 'fraction', correctAnswer: frac(p1 * p2, n * n), hint: 'Pfadmultiplikationsregel: Wahrscheinlichkeiten entlang des Pfades multiplizieren.', why: `${m(`\\frac{${p1}}{${n}} \\cdot \\frac{${p2}}{${n}} = \\frac{${p1 * p2}}{${n * n}}`)}${frac(p1 * p2, n * n) === `${p1 * p2}/${n * n}` ? '' : ` = ${texFracInline(p1 * p2, n * n)}`}.`, difficulty: 0.4 };
	}
	if (v === 1) {
		const p = tenth(), q = tenth();
		return { atomId, prompt: `Ein Basketballer trifft beim ersten Freiwurf mit Wahrscheinlichkeit ${dec(p)}. Nach einem Treffer trifft er den zweiten mit Wahrscheinlichkeit ${dec(q)}. Wie groß ist die Wahrscheinlichkeit, dass er beide trifft?`, answerType: 'number', correctAnswer: dec(round(p * q, 2)), hint: 'Multipliziere die Wahrscheinlichkeiten entlang des Pfades „Treffer – Treffer“.', why: `Pfad „Treffer – Treffer“: ${dec(p)} · ${dec(q)} = ${dec(round(p * q, 2))}.`, difficulty: 0.4 };
	}
	const n = rand(3, 4);
	const k = pick([1, 2]);
	return { atomId, prompt: `Ein fairer Würfel wird ${n}-mal geworfen. Wie groß ist die Wahrscheinlichkeit, jedes Mal eine Zahl kleiner als ${k + 1} zu werfen?`, answerType: 'fraction', correctAnswer: frac(k ** n, 6 ** n), hint: 'Jeder Wurf ist eine Stufe im Baum; entlang des Pfades multiplizieren.', why: `Pro Wurf P = ${texFracInline(k, 6)}, also ${m(`\\left(${texFrac(k, 6)}\\right)^{${n}} = ${texFrac(k ** n, 6 ** n)}`)}.`, difficulty: 0.5 };
});

def('stochastik__pfadadditionsregel', (stage, atomId) => {
	// gleiche Farbe (mit Zurücklegen) → genau eine rote → genau ein Treffer mit Dezimalzahlen.
	const v = stageVariant(stage, 3);
	const [c1, c2] = pick(URN_COLORS);
	const a = rand(1, 6), b = rand(1, 6), n = a + b;
	if (v === 0) {
		return { atomId, prompt: `In einer Urne liegen ${a} ${c1} und ${b} ${c2} Kugeln. Es wird zweimal mit Zurücklegen gezogen. Wie groß ist die Wahrscheinlichkeit, zwei Kugeln gleicher Farbe zu ziehen?`, answerType: 'fraction', correctAnswer: frac(a * a + b * b, n * n), hint: 'Zwei Pfade gehören zum Ereignis: Pfadwahrscheinlichkeiten addieren.', why: `${m(`\\frac{${a}}{${n}} \\cdot \\frac{${a}}{${n}} + \\frac{${b}}{${n}} \\cdot \\frac{${b}}{${n}} = \\frac{${a * a + b * b}}{${n * n}}`)}.`, difficulty: 0.45 };
	}
	if (v === 1) {
		return { atomId, prompt: `In einer Urne liegen ${a} ${c1} und ${b} ${c2} Kugeln. Es wird zweimal mit Zurücklegen gezogen. Wie groß ist die Wahrscheinlichkeit, genau eine ${c1} Kugel zu ziehen?`, answerType: 'fraction', correctAnswer: frac(2 * a * b, n * n), hint: 'Zwei Pfade: erst die eine, dann die andere Farbe – oder umgekehrt.', why: `${m(`\\frac{${a}}{${n}} \\cdot \\frac{${b}}{${n}} + \\frac{${b}}{${n}} \\cdot \\frac{${a}}{${n}} = \\frac{${2 * a * b}}{${n * n}}`)}.`, difficulty: 0.5 };
	}
	const p = tenth(), q = tenth();
	const res = round(p * (1 - q) + (1 - p) * q, 2);
	return { atomId, prompt: `Anna trifft mit Wahrscheinlichkeit ${dec(p)}, Ben unabhängig davon mit ${dec(q)}. Beide werfen einmal. Wie groß ist die Wahrscheinlichkeit, dass genau einer trifft?`, answerType: 'number', correctAnswer: dec(res), hint: 'Pfade „Treffer – kein Treffer“ und „kein Treffer – Treffer“ addieren.', why: `${dec(p)} · ${dec(round(1 - q, 1))} + ${dec(round(1 - p, 1))} · ${dec(q)} = ${dec(round(p * (1 - q), 2))} + ${dec(round((1 - p) * q, 2))} = ${dec(res)}.`, difficulty: 0.55 };
});

def('stochastik__ziehen_mit_ohne_zuruecklegen', (stage, atomId) => {
	// bedingte Wahrscheinlichkeit beim 2. Zug → zwei gleiche ohne Zurücklegen → mit vs. ohne.
	const v = stageVariant(stage, 3);
	const [c1, c2] = pick(URN_COLORS);
	const a = rand(2, 7), b = rand(2, 7), n = a + b;
	if (v === 0) {
		return { atomId, prompt: `In einer Urne liegen ${a} ${c1} und ${b} ${c2} Kugeln. Die erste gezogene Kugel ist ${c1.replace(/e$/, '')} und wird nicht zurückgelegt. Wie groß ist die Wahrscheinlichkeit, dass auch die zweite ${c1.replace(/e$/, '')} ist?`, answerType: 'fraction', correctAnswer: frac(a - 1, n - 1), hint: 'Ohne Zurücklegen ändert sich der Inhalt der Urne.', why: `Danach liegen noch ${a - 1} ${c1} von ${n - 1} Kugeln in der Urne: ${fmtFrac(a - 1, n - 1)}${frac(a - 1, n - 1) === `${a - 1}/${n - 1}` ? '' : ` = ${texFracInline(a - 1, n - 1)}`}.`, difficulty: 0.4 };
	}
	if (v === 1) {
		return { atomId, prompt: `In einer Urne liegen ${a} ${c1} und ${b} ${c2} Kugeln. Es werden zwei Kugeln ohne Zurücklegen gezogen. Wie groß ist die Wahrscheinlichkeit, dass beide ${c1.replace(/e$/, '')} sind?`, answerType: 'fraction', correctAnswer: frac(a * (a - 1), n * (n - 1)), hint: 'Beim zweiten Zug ist eine Kugel weniger in der Urne.', why: `${m(`\\frac{${a}}{${n}} \\cdot \\frac{${a - 1}}{${n - 1}} = \\frac{${a * (a - 1)}}{${n * (n - 1)}}`)}${frac(a * (a - 1), n * (n - 1)) === `${a * (a - 1)}/${n * (n - 1)}` ? '' : ` = ${texFracInline(a * (a - 1), n * (n - 1))}`}.`, difficulty: 0.5 };
	}
	const choices = ['mit Zurücklegen', 'ohne Zurücklegen'];
	const askSame = rand(0, 1) === 0;
	return { atomId, prompt: `In einer Urne liegen ${a} ${c1} und ${b} ${c2} Kugeln. Es werden zwei Kugeln gezogen. Bei welchem Verfahren ist die Wahrscheinlichkeit für ${askSame ? 'zwei gleichfarbige Kugeln' : 'zwei verschiedenfarbige Kugeln'} größer?`, answerType: 'text', correctAnswer: askSame ? choices[0] : choices[1], choices, hint: 'Ohne Zurücklegen fehlt beim zweiten Zug eine Kugel der zuerst gezogenen Farbe.', why: askSame ? 'Ohne Zurücklegen ist von der zuerst gezogenen Farbe eine Kugel weniger da – gleiche Farbe wird unwahrscheinlicher. Mit Zurücklegen ist sie also wahrscheinlicher.' : 'Ohne Zurücklegen fehlt eine Kugel der ersten Farbe, die andere Farbe wird beim zweiten Zug wahrscheinlicher – verschiedene Farben also eher ohne Zurücklegen.', difficulty: 0.55 };
});

// ── Kl. 9/10: Statistik und Zufallsgrößen ────────────────────────────────────

function dataList(n: number, lo: number, hi: number): number[] {
	return Array.from({ length: n }, () => rand(lo, hi));
}
const sorted = (a: number[]) => [...a].sort((x, y) => x - y);
function median(a: number[]): number {
	const s = sorted(a), k = s.length;
	return k % 2 ? s[(k - 1) / 2] : (s[k / 2 - 1] + s[k / 2]) / 2;
}

def('stochastik__median', (stage, atomId) => {
	// ungerade Anzahl, geordnet → ungeordnet → gerade Anzahl → Mittelwert vs. Median.
	const v = stageVariant(stage, 4);
	if (v <= 2) {
		const n = v === 2 ? pick([6, 8, 10]) : pick([5, 7, 9]);
		const data = dataList(n, 1, 30);
		const shown = v === 0 ? sorted(data) : data;
		const med = median(data);
		const s = sorted(data);
		return { atomId, prompt: `Bestimme den Median der Datenreihe: ${shown.join('; ')}`, answerType: v === 2 ? 'number' : 'integer', correctAnswer: dec(med), hint: n % 2 ? 'Ordne die Werte; der Median steht genau in der Mitte.' : 'Bei gerader Anzahl: Mittelwert der beiden mittleren Werte.', why: n % 2 ? `Geordnet: ${s.join('; ')}. Der mittlere (${(n + 1) / 2}.) Wert ist ${med}.` : `Geordnet: ${s.join('; ')}. Mittlere Werte ${s[n / 2 - 1]} und ${s[n / 2]}: (${s[n / 2 - 1]} + ${s[n / 2]}) : 2 = ${dec(med)}.`, difficulty: 0.3 + 0.1 * v };
	}
	const base = sorted(dataList(5, 10, 20));
	const out = rand(60, 120);
	const data = [...base.slice(0, 4), out];
	const mean = data.reduce((x, y) => x + y, 0) / 5;
	const choices = ['Median', 'arithmetisches Mittel'];
	return { atomId, prompt: `Taschengeld (in €) von fünf Kindern: ${shuffled(data).join('; ')}. Welcher Mittelwert beschreibt das „typische“ Taschengeld besser?`, answerType: 'text', correctAnswer: 'Median', choices, hint: 'Welcher Kennwert reagiert stark auf einen Ausreißer?', why: `Der Ausreißer ${out} € zieht das arithmetische Mittel auf ${dec(round(mean, 2))} €. Der Median ${median(data)} € bleibt davon unberührt.`, difficulty: 0.4 };
});

function quartiles(data: number[]): [number, number, number] {
	// n = 4m + 3: lower half without the median has odd length – both common school conventions agree.
	const s = sorted(data), n = s.length, h = (n - 1) / 2;
	return [median(s.slice(0, h)), median(s), median(s.slice(h + 1))];
}

def('stochastik__quartile', (stage, atomId) => {
	// unteres Quartil → oberes Quartil → Quartilsabstand (7 oder 11 Werte, s. quartiles()).
	const v = stageVariant(stage, 3);
	const n = stage >= 2 ? pick([7, 11]) : 7;
	const data = dataList(n, 1, 40);
	const [q1, , q3] = quartiles(data);
	const s = sorted(data);
	const h = (n - 1) / 2;
	const shown = stage === 0 ? s : data;
	const lower = s.slice(0, h).join('; '), upper = s.slice(h + 1).join('; ');
	if (v === 0) return { atomId, prompt: `Bestimme das untere Quartil der Datenreihe: ${shown.join('; ')}`, answerType: 'integer', correctAnswer: String(q1), hint: 'Das untere Quartil ist der Median der unteren Hälfte (unterhalb des Medians).', why: `Geordnet: ${s.join('; ')}. Untere Hälfte: ${lower} → Median ${q1}.`, difficulty: 0.4 };
	if (v === 1) return { atomId, prompt: `Bestimme das obere Quartil der Datenreihe: ${shown.join('; ')}`, answerType: 'integer', correctAnswer: String(q3), hint: 'Das obere Quartil ist der Median der oberen Hälfte (oberhalb des Medians).', why: `Geordnet: ${s.join('; ')}. Obere Hälfte: ${upper} → Median ${q3}.`, difficulty: 0.4 };
	return { atomId, prompt: `Bestimme den Quartilsabstand der Datenreihe: ${shown.join('; ')}`, answerType: 'integer', correctAnswer: String(q3 - q1), hint: 'Quartilsabstand = oberes Quartil − unteres Quartil', why: `Geordnet: ${s.join('; ')}. Unteres Quartil ${q1}, oberes Quartil ${q3}: ${q3} − ${q1} = ${q3 - q1}.`, difficulty: 0.5 };
});

function svgBoxplot(min: number, q1: number, med: number, q3: number, max: number, lo: number, hi: number, step: number): string {
	const W = 380, H = 120, left = 20, right = 20;
	const X = (v: number) => left + ((v - lo) / (hi - lo)) * (W - left - right);
	let s = svgOpen(W, H);
	const axisY = 92;
	s += svgLineSeg([left, axisY], [W - right, axisY], { width: 1.5 });
	for (let v = lo; v <= hi; v += step) {
		s += svgLineSeg([X(v), axisY - 4], [X(v), axisY + 4], { width: 1 });
		s += svgLabel([X(v), axisY + 18], String(v), { size: 11, bold: false });
	}
	const y0 = 25, y1 = 65, ym = 45;
	s += svgLineSeg([X(min), ym], [X(q1), ym]);
	s += svgLineSeg([X(q3), ym], [X(max), ym]);
	s += svgLineSeg([X(min), y0 + 8], [X(min), y1 - 8]);
	s += svgLineSeg([X(max), y0 + 8], [X(max), y1 - 8]);
	s += `<rect x="${X(q1).toFixed(1)}" y="${y0}" width="${(X(q3) - X(q1)).toFixed(1)}" height="${y1 - y0}" fill="#eef2ff" stroke="#4f46e5" stroke-width="2"/>`;
	s += svgLineSeg([X(med), y0], [X(med), y1], { color: '#4f46e5', width: 3 });
	return s + '</svg>';
}

def('stochastik__boxplot', (stage, atomId) => {
	// Median ablesen → Quartile ablesen → Spannweite / Quartilsabstand → Anteil der Daten.
	const v = stageVariant(stage, 4);
	const step = pick([1, 2, 5]);
	const k = () => rand(0, 20);
	const vals = sorted([k(), k(), k(), k(), k()]);
	if (new Set(vals).size < 5) return registry.get(atomId)!(stage);
	const [mn, q1, md, q3, mx] = vals.map((x) => x * step);
	const lo = 0, hi = 21 * step;
	const tickStep = 2 * step;
	const svg = svgBoxplot(mn, q1, md, q3, mx, lo, hi, tickStep);
	const read = 'Lies die Werte an der Achse ab.';
	if (v === 0) return { atomId, prompt: 'Lies den Median aus dem Boxplot ab.', answerType: 'integer', correctAnswer: String(md), svg, hint: 'Der Median ist der Strich in der Box.', why: `Der Strich in der Box liegt bei ${md}.`, difficulty: 0.3 };
	if (v === 1) {
		const lower = rand(0, 1) === 0;
		return { atomId, prompt: `Lies das ${lower ? 'untere' : 'obere'} Quartil aus dem Boxplot ab.`, answerType: 'integer', correctAnswer: String(lower ? q1 : q3), svg, hint: `Die Box reicht vom unteren zum oberen Quartil. ${read}`, why: `Die Box ${lower ? 'beginnt' : 'endet'} bei ${lower ? q1 : q3}.`, difficulty: 0.35 };
	}
	if (v === 2) {
		const span = rand(0, 1) === 0;
		return { atomId, prompt: `Bestimme ${span ? 'die Spannweite' : 'den Quartilsabstand'} aus dem Boxplot.`, answerType: 'integer', correctAnswer: String(span ? mx - mn : q3 - q1), svg, hint: span ? 'Spannweite = Maximum − Minimum' : 'Quartilsabstand = oberes − unteres Quartil (Breite der Box)', why: span ? `Maximum ${mx}, Minimum ${mn}: ${mx} − ${mn} = ${mx - mn}.` : `Box von ${q1} bis ${q3}: ${q3} − ${q1} = ${q3 - q1}.`, difficulty: 0.4 };
	}
	const opts: [string, number, string][] = [
		[`kleiner oder gleich ${md}`, 50, 'Bis zum Median liegt die Hälfte der Daten.'],
		[`zwischen ${q1} und ${q3}`, 50, 'In der Box liegt die mittlere Hälfte der Daten.'],
		[`kleiner oder gleich ${q1}`, 25, 'Bis zum unteren Quartil liegt ein Viertel der Daten.'],
		[`größer oder gleich ${q1}`, 75, 'Ab dem unteren Quartil liegen drei Viertel der Daten.'],
		[`größer oder gleich ${q3}`, 25, 'Ab dem oberen Quartil liegt ein Viertel der Daten.']
	];
	const [t, pc, e] = pick(opts);
	return { atomId, prompt: `Etwa wie viel Prozent der Daten sind ${t}?`, answerType: 'text', correctAnswer: `${pc} %`, choices: ['25 %', '50 %', '75 %', '100 %'], svg, hint: 'Die fünf Kennwerte teilen die Daten in vier Viertel.', why: e, difficulty: 0.45 };
});

def('stochastik__streumasse', (stage, atomId) => {
	// Spannweite → arithmetisches Mittel → mittlere absolute Abweichung.
	const v = stageVariant(stage, 3);
	const n = 5;
	let data = dataList(n, 2, 20);
	const sum = data.reduce((x, y) => x + y, 0);
	const fix = (5 - (sum % 5)) % 5;
	data[0] += fix; // Mittelwert ganzzahlig
	data = shuffled(data);
	const mean = data.reduce((x, y) => x + y, 0) / n;
	if (v === 0) {
		const s = sorted(data);
		return { atomId, prompt: `Bestimme die Spannweite der Datenreihe: ${data.join('; ')}`, answerType: 'integer', correctAnswer: String(s[n - 1] - s[0]), hint: 'Spannweite = größter Wert − kleinster Wert', why: `Größter Wert ${s[n - 1]}, kleinster ${s[0]}: ${s[n - 1]} − ${s[0]} = ${s[n - 1] - s[0]}.`, difficulty: 0.25 };
	}
	if (v === 1) return { atomId, prompt: `Berechne das arithmetische Mittel der Datenreihe: ${data.join('; ')}`, answerType: 'integer', correctAnswer: String(mean), hint: 'Alle Werte addieren und durch die Anzahl teilen.', why: `(${data.join(' + ')}) : ${n} = ${mean * n} : ${n} = ${mean}.`, difficulty: 0.3 };
	const dev = data.map((x) => Math.abs(x - mean));
	const mad = dev.reduce((x, y) => x + y, 0) / n;
	return { atomId, prompt: `Die Datenreihe ${data.join('; ')} hat das arithmetische Mittel ${mean}. Berechne die mittlere (absolute) Abweichung vom Mittelwert.`, answerType: 'number', correctAnswer: dec(round(mad, 2)), tolerance: 0.01, hint: 'Abstände der Werte vom Mittelwert bestimmen und davon den Mittelwert bilden.', why: `Abstände: ${dev.join('; ')}. Summe ${dev.reduce((x, y) => x + y, 0)}, geteilt durch ${n}: ${dec(round(mad, 2))}.`, difficulty: 0.5 };
});

/** Small random distribution: values and probabilities in tenths (sum 1). */
function randomDist(k: number): { xs: number[]; ps: number[] } {
	const xs = shuffled([-5, -2, -1, 0, 1, 2, 3, 4, 5, 10]).slice(0, k).sort((a, b) => a - b);
	const cuts = shuffled([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, k - 1).sort((a, b) => a - b);
	const pts = [0, ...cuts, 10];
	return { xs, ps: xs.map((_, i) => (pts[i + 1] - pts[i]) / 10) };
}
const distTable = (xs: (number | string)[], ps: string[], name = 'x_i') =>
	`\\[\\begin{array}{c|${xs.map(() => 'c').join('|')}} ${name} & ${xs.join(' & ')} \\\\ \\hline P(X = ${name}) & ${ps.join(' & ')} \\end{array}\\]`;

def('stochastik__zufallsgroesse_verteilung', (stage, atomId) => {
	// fehlende Wahrscheinlichkeit → P(X = k) bei Münzwürfen → Augensumme.
	const v = stageVariant(stage, 3);
	if (v === 0) {
		const { xs, ps } = randomDist(rand(3, 4));
		const i = rand(0, xs.length - 1);
		const shown = ps.map((p, j) => (j === i ? '?' : tex(p)));
		return { atomId, prompt: `Bestimme die fehlende Wahrscheinlichkeit in der Verteilung von X: ${distTable(xs, shown)}`, answerType: 'number', correctAnswer: dec(ps[i]), hint: 'Alle Wahrscheinlichkeiten einer Verteilung ergeben zusammen 1.', why: `1 − (${ps.filter((_, j) => j !== i).map(dec).join(' + ')}) = ${dec(ps[i])}.`, difficulty: 0.3 };
	}
	if (v === 1) {
		const n = rand(2, 3), k = rand(0, n);
		return { atomId, prompt: `Eine Münze wird ${n}-mal geworfen, X ist die Anzahl der Würfe mit Zahl. Bestimme P(X = ${k}).`, answerType: 'fraction', correctAnswer: frac(binom(n, k), 2 ** n), hint: `Es gibt ${2 ** n} gleich wahrscheinliche Ergebnisse. Zähle, bei wie vielen genau ${k}-mal Zahl fällt.`, why: `${binom(n, k)} der ${2 ** n} Ergebnisse haben genau ${k}-mal Zahl: P(X = ${k}) = ${fmtFrac(binom(n, k), 2 ** n)}${frac(binom(n, k), 2 ** n) === `${binom(n, k)}/${2 ** n}` ? '' : ` = ${texFracInline(binom(n, k), 2 ** n)}`}.`, difficulty: 0.4 };
	}
	const s = rand(2, 12), g = 6 - Math.abs(7 - s);
	return { atomId, prompt: `Zwei Würfel werden geworfen, X ist die Augensumme. Bestimme P(X = ${s}).`, answerType: 'fraction', correctAnswer: frac(g, 36), hint: 'Zähle die Paare mit dieser Summe unter den 36 möglichen.', why: `${g} von 36 Paaren haben die Summe ${s}: ${fmtFrac(g, 36)}${g === 1 ? '' : ` = ${texFracInline(g, 36)}`}.`, difficulty: 0.45 };
});

def('stochastik__erwartungswert', (stage, atomId) => {
	// E(X) aus Tabelle → Spiel fair? (Gewinn pro Spiel) → Einsatz für faires Spiel.
	const v = stageVariant(stage, 3);
	if (v === 0) {
		const { xs, ps } = randomDist(3);
		const e = round(xs.reduce((s, x, i) => s + x * ps[i], 0), 2);
		return { atomId, prompt: `Berechne den Erwartungswert E(X): ${distTable(xs, ps.map(tex))}`, answerType: 'number', correctAnswer: dec(e), hint: 'E(X) = Summe aus Wert · Wahrscheinlichkeit', why: `E(X) = ${xs.map((x, i) => `${x < 0 ? `(${x})` : x} · ${dec(ps[i])}`).join(' + ')} = ${dec(e)}.`, difficulty: 0.4 };
	}
	const win = pick([2, 3, 4, 5, 6, 10]);
	const k = rand(1, 2);
	if (v === 1) {
		const stake = rand(1, 3);
		const e = round((k / 6) * win - stake, 2);
		const ans = e === 0 ? 'fair' : e > 0 ? 'günstig für die Spielerin' : 'ungünstig für die Spielerin';
		return { atomId, prompt: `Ein Spiel kostet ${stake} € Einsatz. Würfelt die Spielerin ${k === 1 ? 'eine Sechs' : 'eine Fünf oder Sechs'}, erhält sie ${win} € ausgezahlt, sonst nichts. Wie ist das Spiel?`, answerType: 'text', correctAnswer: ans, choices: ['fair', 'günstig für die Spielerin', 'ungünstig für die Spielerin'], hint: 'Vergleiche die erwartete Auszahlung mit dem Einsatz.', why: `Erwartete Auszahlung: ${texFracInline(k, 6)} · ${win} € = ${dec(round((k / 6) * win, 2))} €, Einsatz ${stake} €. ${e === 0 ? 'Beides gleich → fair.' : e > 0 ? 'Auszahlung höher → günstig.' : 'Einsatz höher → ungünstig.'}`, difficulty: 0.45 };
	}
	const pay = pick([6, 12, 18, 24, 30]);
	return { atomId, prompt: `Bei einem Würfelspiel bekommt man für ${k === 1 ? 'eine Sechs' : 'eine Fünf oder Sechs'} ${pay} € ausgezahlt, sonst nichts. Wie hoch muss der Einsatz (in €) sein, damit das Spiel fair ist?`, answerType: 'integer', correctAnswer: String((pay * k) / 6), hint: 'Fair: Einsatz = erwartete Auszahlung', why: `Erwartete Auszahlung: ${texFracInline(k, 6)} · ${pay} € = ${(pay * k) / 6} €. So hoch muss der Einsatz sein.`, difficulty: 0.5 };
});

def('stochastik__varianz_standardabweichung', (stage, atomId) => {
	// Varianz bei bekanntem E(X) → Varianz komplett → Standardabweichung.
	const v = stageVariant(stage, 3);
	let d = randomDist(3);
	let e = d.xs.reduce((s, x, i) => s + x * d.ps[i], 0);
	for (let t = 0; t < 50 && (v === 0 && !Number.isInteger(round(e, 6))); t++) { d = randomDist(3); e = d.xs.reduce((s, x, i) => s + x * d.ps[i], 0); }
	e = round(e, 4);
	const varX = round(d.xs.reduce((s, x, i) => s + (x - e) ** 2 * d.ps[i], 0), 4);
	const table = distTable(d.xs, d.ps.map(tex));
	if (v <= 1) {
		return { atomId, prompt: `${v === 0 ? `Die Zufallsgröße X hat den Erwartungswert ${dec(e)}. ` : ''}Berechne die Varianz V(X)${v === 0 ? '' : ' (erst E(X) bestimmen)'}. Runde auf zwei Nachkommastellen. ${table}`, answerType: 'number', correctAnswer: dr(varX, 2), tolerance: 0.01, hint: 'V(X) = Summe aus (Wert − E(X))² · Wahrscheinlichkeit', why: `${v === 1 ? `E(X) = ${dec(e)}. ` : ''}V(X) = ${d.xs.map((x, i) => `(${x} − ${dec(e)})² · ${dec(d.ps[i])}`).join(' + ')} ≈ ${dr(varX, 2)}.`.replace(/− -/g, '+ ').slice(0, 330), difficulty: 0.55 };
	}
	const sd = Math.sqrt(varX);
	return { atomId, prompt: `Die Zufallsgröße X hat die Varianz V(X) = ${dec(varX)}. Wie groß ist die Standardabweichung? Runde auf zwei Nachkommastellen.`, answerType: 'number', correctAnswer: dr(sd, 2), tolerance: 0.01, hint: 'σ = √V(X)', why: `Die Standardabweichung ist die Wurzel der Varianz: σ = √${dec(varX)} ≈ ${dr(sd, 2)}.`, difficulty: 0.35 };
});

// ── Kl. 12: Kombinatorik, Bernoulli, Binomialverteilung ──────────────────────

def('stochastik__zaehlprinzip_permutationen', (stage, atomId) => {
	// Produktregel → Permutationen n! → geordnete Auswahl n·(n−1)·… → Zahlenschloss.
	const v = stageVariant(stage, 4);
	if (v === 0) {
		const a = rand(2, 5), b = rand(2, 5), c = rand(2, 4);
		return { atomId, prompt: `Ein Menü besteht aus Vorspeise, Hauptgericht und Nachtisch. Zur Auswahl stehen ${a} Vorspeisen, ${b} Hauptgerichte und ${c} Nachtische. Wie viele verschiedene Menüs gibt es?`, answerType: 'integer', correctAnswer: String(a * b * c), hint: 'Allgemeines Zählprinzip: Anzahlen der Stufen multiplizieren.', why: `Zu jeder Vorspeise passt jedes Hauptgericht und jeder Nachtisch: ${a} · ${b} · ${c} = ${a * b * c}.`, difficulty: 0.3 };
	}
	if (v === 1) {
		const n = rand(3, 7);
		return { atomId, prompt: `Auf wie viele Arten können sich ${n} Personen in einer Reihe aufstellen?`, answerType: 'integer', correctAnswer: String(fact(n)), hint: `n! = n · (n − 1) · … · 1`, why: `Für Platz 1 gibt es ${n} Möglichkeiten, für Platz 2 noch ${n - 1} usw.: ${n}! = ${Array.from({ length: n }, (_, i) => n - i).join(' · ')} = ${fact(n)}.`, difficulty: 0.4 };
	}
	if (v === 2) {
		const n = rand(5, 12), k = rand(2, 3);
		const r = fact(n) / fact(n - k);
		return { atomId, prompt: `Bei einem Lauf mit ${n} Teilnehmenden werden ${k === 3 ? 'Gold, Silber und Bronze' : 'Gold und Silber'} vergeben. Wie viele verschiedene Siegerlisten sind möglich?`, answerType: 'integer', correctAnswer: String(r), hint: 'Reihenfolge wichtig, ohne Wiederholung.', why: `Reihenfolge zählt, niemand doppelt: ${Array.from({ length: k }, (_, i) => n - i).join(' · ')} = ${r}.`, difficulty: 0.45 };
	}
	const k = rand(3, 5), base = pick([10, 6, 2]);
	const what = base === 10 ? 'Ziffern 0 bis 9' : base === 6 ? 'Symbole 1 bis 6' : 'Stellungen (an/aus)';
	return { atomId, prompt: `Ein Zahlenschloss hat ${k} Ringe mit jeweils ${base} ${what}. Wie viele verschiedene Einstellungen gibt es?`, answerType: 'integer', correctAnswer: String(base ** k), hint: 'Jeder Ring ist unabhängig: Möglichkeiten multiplizieren.', why: `${Array(k).fill(base).join(' · ')} = ${base}^${k} = ${base ** k}.`.replace(`${base}^${k}`, `${base}${['', '', '²', '³', '⁴', '⁵'][k]}`), difficulty: 0.35 };
});

def('stochastik__binomialkoeffizient', (stage, atomId) => {
	// n über k berechnen → Auswahlproblem → Symmetrie.
	const v = stageVariant(stage, 3);
	const n = rand(4, 10), k = rand(1, n - 1);
	if (v === 0) return { atomId, prompt: `Berechne ${m(`\\binom{${n}}{${k}}`)}.`, answerType: 'integer', correctAnswer: String(binom(n, k)), hint: `${m('\\binom{n}{k} = \\frac{n!}{k! \\cdot (n-k)!}')}`, why: `${m(`\\binom{${n}}{${k}} = \\frac{${n}!}{${k}! \\cdot ${n - k}!} = ${binom(n, k)}`)}.`, difficulty: 0.4 };
	if (v === 1) {
		const ctx = pick([
			[`Aus ${n} Schülerinnen und Schülern sollen ${k} für einen Ausflug ausgelost werden.`, 'Gruppen'],
			[`Aus ${n} verschiedenen Büchern darf man sich ${k} aussuchen.`, 'Auswahlen'],
			[`In einer Runde mit ${n} Personen sollen ${k} ein Team bilden.`, 'Teams']
		]);
		return { atomId, prompt: `${ctx[0]} Wie viele verschiedene ${ctx[1]} gibt es?`, answerType: 'integer', correctAnswer: String(binom(n, k)), hint: 'Auswahl ohne Reihenfolge und ohne Wiederholung → Binomialkoeffizient.', why: `Ohne Reihenfolge: ${m(`\\binom{${n}}{${k}} = ${binom(n, k)}`)}.`, difficulty: 0.45 };
	}
	const correct = m(`\\binom{${n}}{${n - k}}`);
	const opts = [m(`\\binom{${n}}{${k + 1}}`), m(`\\binom{${n - k}}{${k}}`), m(`\\binom{${n - 1}}{${k}}`), m(`\\binom{${n + 1}}{${n - k}}`)];
	if (k === n - k) return { atomId, prompt: `Berechne ${m(`\\binom{${n}}{${k}}`)}.`, answerType: 'integer', correctAnswer: String(binom(n, k)), hint: 'n! : (k! · (n − k)!)', why: `${m(`\\binom{${n}}{${k}} = ${binom(n, k)}`)}.`, difficulty: 0.4 };
	return { atomId, prompt: `Welcher Binomialkoeffizient hat denselben Wert wie ${m(`\\binom{${n}}{${k}}`)}?`, answerType: 'text', correctAnswer: correct, choices: mc(correct, opts.filter((o, i) => !(i === 0 && k + 1 === n - k))), hint: 'k auswählen ist dasselbe wie n − k weglassen.', why: `${k} von ${n} auszuwählen heißt, die übrigen ${n - k} wegzulassen: ${m(`\\binom{${n}}{${k}} = \\binom{${n}}{${n - k}} = ${binom(n, k)}`)}.`, difficulty: 0.45 };
});

def('stochastik__bernoulli_kette', (stage, atomId) => {
	// Bernoulli-Versuch erkennen → n und p angeben → nur Treffer → kein Treffer.
	const v = stageVariant(stage, 4);
	if (v === 0) {
		const items: [string, boolean, string][] = [
			['Ein Würfel wird geworfen; man achtet nur darauf, ob eine Sechs fällt.', true, 'Zwei Ausgänge: Sechs (Treffer) oder keine Sechs.'],
			['Ein Würfel wird geworfen; man notiert die Augenzahl.', false, 'Sechs mögliche Ausgänge, nicht nur Treffer/Niete.'],
			['Eine Münze wird geworfen: Wappen oder Zahl.', true, 'Genau zwei Ausgänge.'],
			['Ein Glücksrad mit Rot, Blau und Grün; man notiert die Farbe.', false, 'Drei Ausgänge – kein Bernoulli-Versuch.'],
			['Ein Bauteil wird geprüft: defekt oder in Ordnung.', true, 'Zwei Ausgänge: defekt / in Ordnung.'],
			['Ein Glücksrad mit Rot, Blau und Grün; man achtet nur darauf, ob Rot kommt.', true, 'Durch die Frage „Rot oder nicht“ gibt es nur zwei Ausgänge.'],
			['Man misst die Körpergröße einer zufällig gewählten Person.', false, 'Viele mögliche Werte, nicht nur zwei.']
		];
		const [t, ok, e] = pick(items);
		return { atomId, prompt: `Ist das ein Bernoulli-Versuch? ${t}`, answerType: 'boolean', correctAnswer: ok ? 'ja' : 'nein', hint: 'Ein Bernoulli-Versuch hat genau zwei Ausgänge: Treffer oder Niete.', why: e, difficulty: 0.3 };
	}
	if (v === 1) {
		const n = rand(5, 20);
		const [desc, pTex] = pick([['eine Sechs', '\\frac{1}{6}'], ['Wappen', '\\frac{1}{2}'], ['eine Zahl kleiner als 3', '\\frac{1}{3}']] as [string, string][]);
		const correct = `n = ${n}, ${m(`p = ${pTex}`)}`;
		const opts = [`n = ${n}, ${m(`p = ${pTex === '\\frac{1}{2}' ? '\\frac{1}{3}' : '\\frac{1}{2}'}`)}`, `n = ${n + 1}, ${m(`p = ${pTex}`)}`, `n = 6, ${m(`p = \\frac{1}{${n}}`)}`];
		return { atomId, prompt: `Ein Würfel bzw. eine Münze wird ${n}-mal geworfen; Treffer ist ${desc}. Welche Parameter hat die Bernoulli-Kette?`, answerType: 'text', correctAnswer: correct, choices: mc(correct, opts), hint: 'n = Anzahl der Durchführungen, p = Trefferwahrscheinlichkeit pro Durchführung', why: `Es gibt ${n} Durchführungen, jedes Mal ist ${desc} mit ${m(`p = ${pTex}`)} ein Treffer.`, difficulty: 0.35 };
	}
	if (v === 2) {
		const n = rand(2, 5);
		return { atomId, prompt: `Eine Münze wird ${n}-mal geworfen. Wie groß ist die Wahrscheinlichkeit, nur Wappen zu werfen?`, answerType: 'fraction', correctAnswer: frac(1, 2 ** n), hint: 'Nur ein Pfad: Treffer, Treffer, …', why: `${m(`\\left(\\frac{1}{2}\\right)^{${n}} = \\frac{1}{${2 ** n}}`)}.`, difficulty: 0.4 };
	}
	const p = pick([0.1, 0.2, 0.3, 0.05]), n = rand(3, 10);
	return { atomId, prompt: `Ein Bauteil ist mit Wahrscheinlichkeit ${dec(p)} defekt. Wie groß ist die Wahrscheinlichkeit, dass von ${n} Bauteilen keines defekt ist? (Runde auf drei Nachkommastellen.)`, answerType: 'number', correctAnswer: dr((1 - p) ** n), tolerance: 0.001, hint: 'Kein Treffer bei allen n Stufen: (1 − p)ⁿ', why: `${m(`(1 - ${tex(p)})^{${n}} = ${tex(1 - p)}^{${n}} \\approx ${tex(round((1 - p) ** n, 3))}`)}.`, difficulty: 0.45 };
});

const P_SET: [number, string][] = [[0.1, '0{,}1'], [0.2, '0{,}2'], [0.25, '0{,}25'], [0.3, '0{,}3'], [0.4, '0{,}4'], [0.5, '0{,}5'], [0.6, '0{,}6'], [0.7, '0{,}7'], [0.8, '0{,}8']];

def('stochastik__binomialverteilung_formel', (stage, atomId) => {
	// Anzahl der Pfade → p = 0,5 exakt → allgemeine Bernoulli-Formel.
	const v = stageVariant(stage, 3);
	const n = rand(4, 10), k = rand(1, n - 1);
	if (v === 0) return { atomId, prompt: `Bei einer Bernoulli-Kette der Länge ${n}: Wie viele Pfade im Baumdiagramm führen zu genau ${k} Treffern?`, answerType: 'integer', correctAnswer: String(binom(n, k)), hint: 'Die Treffer können auf beliebige k der n Stufen verteilt sein.', why: `Man wählt die ${k} Trefferstufen aus ${n} Stufen: ${m(`\\binom{${n}}{${k}} = ${binom(n, k)}`)} Pfade.`, difficulty: 0.4 };
	if (v === 1) return { atomId, prompt: `Eine faire Münze wird ${n}-mal geworfen. Wie groß ist die Wahrscheinlichkeit für genau ${k}-mal Wappen?`, answerType: 'fraction', correctAnswer: frac(binom(n, k), 2 ** n), hint: 'P(X = k) = (n über k) · pᵏ · (1 − p)ⁿ⁻ᵏ mit p = 1/2', why: `${m(`\\binom{${n}}{${k}} \\cdot \\left(\\frac{1}{2}\\right)^{${n}} = \\frac{${binom(n, k)}}{${2 ** n}}`)}${frac(binom(n, k), 2 ** n) === `${binom(n, k)}/${2 ** n}` ? '' : ` = ${texFracInline(binom(n, k), 2 ** n)}`}.`, difficulty: 0.5 };
	const [p, pt] = pick(P_SET);
	const r = binomPdf(n, p, k);
	return { atomId, prompt: `X ist binomialverteilt mit n = ${n} und ${m(`p = ${pt}`)}. Berechne P(X = ${k}) auf drei Nachkommastellen.`, answerType: 'number', correctAnswer: dr(r), tolerance: 0.001, hint: 'P(X = k) = (n über k) · pᵏ · (1 − p)ⁿ⁻ᵏ', why: `${m(`\\binom{${n}}{${k}} \\cdot ${pt}^{${k}} \\cdot ${tex(round(1 - p, 2))}^{${n - k}} = ${binom(n, k)} \\cdot ${pt}^{${k}} \\cdot ${tex(round(1 - p, 2))}^{${n - k}} \\approx ${tex(round(r, 3))}`)}.`, difficulty: 0.55 };
});

def('stochastik__kumulierte_binomialverteilung', (stage, atomId) => {
	// sprachliche Übersetzung → P(X ≥ 1) → P(X ≤ k) per Hand.
	const v = stageVariant(stage, 3);
	if (v === 0) {
		const k = rand(2, 8);
		const items: [string, string, string[]][] = [
			[`höchstens ${k}`, `P(X ≤ ${k})`, [`P(X ≤ ${k - 1})`, `1 − P(X ≤ ${k})`, `1 − P(X ≤ ${k - 1})`]],
			[`mindestens ${k}`, `1 − P(X ≤ ${k - 1})`, [`1 − P(X ≤ ${k})`, `P(X ≤ ${k})`, `P(X ≤ ${k - 1})`]],
			[`weniger als ${k}`, `P(X ≤ ${k - 1})`, [`P(X ≤ ${k})`, `1 − P(X ≤ ${k})`, `1 − P(X ≤ ${k - 1})`]],
			[`mehr als ${k}`, `1 − P(X ≤ ${k})`, [`1 − P(X ≤ ${k - 1})`, `P(X ≤ ${k})`, `P(X ≤ ${k - 1})`]]
		];
		const [phrase, correct, wrong] = pick(items);
		return { atomId, prompt: `Mit welchem Term berechnet man die Wahrscheinlichkeit für „${phrase} Treffer“?`, answerType: 'text', correctAnswer: correct, choices: mc(correct, wrong), hint: 'Tabellen der kumulierten Binomialverteilung geben P(X ≤ k) an. „Mindestens“ geht über das Gegenereignis.', why: { [`höchstens ${k}`]: `„Höchstens ${k}“ heißt 0 bis ${k} Treffer: P(X ≤ ${k}).`, [`mindestens ${k}`]: `„Mindestens ${k}“ ist das Gegenereignis von „höchstens ${k - 1}“: 1 − P(X ≤ ${k - 1}).`, [`weniger als ${k}`]: `„Weniger als ${k}“ heißt höchstens ${k - 1}: P(X ≤ ${k - 1}).`, [`mehr als ${k}`]: `„Mehr als ${k}“ ist das Gegenereignis von „höchstens ${k}“: 1 − P(X ≤ ${k}).` }[phrase]!, difficulty: 0.4 };
	}
	const [p, pt] = pick(P_SET.slice(0, 6));
	const n = rand(4, 10);
	if (v === 1) {
		const r = 1 - (1 - p) ** n;
		return { atomId, prompt: `X ist binomialverteilt mit n = ${n} und ${m(`p = ${pt}`)}. Berechne P(X ≥ 1) auf drei Nachkommastellen.`, answerType: 'number', correctAnswer: dr(r), tolerance: 0.001, hint: 'P(X ≥ 1) = 1 − P(X = 0)', why: `${m(`1 - ${tex(round(1 - p, 2))}^{${n}} \\approx 1 - ${tex(round((1 - p) ** n, 3))} = ${tex(round(r, 3))}`)}.`, difficulty: 0.45 };
	}
	const r = binomCdf(n, p, 1);
	return { atomId, prompt: `X ist binomialverteilt mit n = ${n} und ${m(`p = ${pt}`)}. Berechne P(X ≤ 1) auf drei Nachkommastellen.`, answerType: 'number', correctAnswer: dr(r), tolerance: 0.001, hint: 'P(X ≤ 1) = P(X = 0) + P(X = 1)', why: `P(X = 0) ≈ ${dr(binomPdf(n, p, 0))}, P(X = 1) ≈ ${dr(binomPdf(n, p, 1))}. Summe ≈ ${dr(r)}.`, difficulty: 0.55 };
});

def('stochastik__binomial_erwartungswert_sigma', (stage, atomId) => {
	// μ = n·p → σ = √(n·p·(1−p)) → p aus μ und n.
	const v = stageVariant(stage, 3);
	const [p, pt] = pick(P_SET);
	const n = pick([10, 20, 40, 50, 100, 200]);
	const mu = round(n * p, 2);
	if (v === 0) return { atomId, prompt: `X ist binomialverteilt mit n = ${n} und ${m(`p = ${pt}`)}. Berechne den Erwartungswert μ.`, answerType: 'number', correctAnswer: dec(mu), hint: 'μ = n · p', why: `μ = ${n} · ${dec(p)} = ${dec(mu)}.`, difficulty: 0.3 };
	if (v === 1) {
		const sd = Math.sqrt(n * p * (1 - p));
		return { atomId, prompt: `X ist binomialverteilt mit n = ${n} und ${m(`p = ${pt}`)}. Berechne die Standardabweichung σ auf zwei Nachkommastellen.`, answerType: 'number', correctAnswer: dr(sd, 2), tolerance: 0.01, hint: 'σ = √(n · p · (1 − p))', why: `σ = √(${n} · ${dec(p)} · ${dec(round(1 - p, 2))}) = √${dec(round(n * p * (1 - p), 4))} ≈ ${dr(sd, 2)}.`, difficulty: 0.4 };
	}
	return { atomId, prompt: `Eine binomialverteilte Zufallsgröße hat n = ${n} und den Erwartungswert μ = ${dec(mu)}. Wie groß ist die Trefferwahrscheinlichkeit p?`, answerType: 'number', correctAnswer: dec(p), hint: 'μ = n · p nach p umstellen.', why: `p = μ : n = ${dec(mu)} : ${n} = ${dec(p)}.`, difficulty: 0.4 };
});

def('stochastik__sigma_regeln', (stage, atomId) => {
	// Sigma-Regel-Prozente → Grenzen des Intervalls μ ± kσ.
	const v = stageVariant(stage, 2);
	if (v === 0) {
		const [k, pc] = pick([[1, '68,3 %'], [2, '95,4 %'], [3, '99,7 %']] as [number, string][]);
		return { atomId, prompt: `Etwa wie viel Prozent der Werte einer binomialverteilten Zufallsgröße (mit σ > 3) liegen im Intervall [μ − ${k === 1 ? '' : k}σ; μ + ${k === 1 ? '' : k}σ]?`, answerType: 'text', correctAnswer: pc, choices: ['68,3 %', '95,4 %', '99,7 %', '50 %'], hint: 'Sigma-Regeln: 1σ, 2σ, 3σ', why: `Nach den Sigma-Regeln liegen etwa ${pc} der Werte im ${k}σ-Intervall.`, difficulty: 0.3 };
	}
	const n = pick([100, 200, 400, 500, 1000]);
	const [p] = pick(P_SET.filter(([q]) => n * q * (1 - q) > 9));
	const mu = n * p, sd = Math.sqrt(n * p * (1 - p));
	const k = pick([1, 2]);
	const lower = rand(0, 1) === 0;
	const val = lower ? mu - k * sd : mu + k * sd;
	return { atomId, prompt: `X ist binomialverteilt mit n = ${n} und p = ${dec(p)}. Gib die ${lower ? 'untere' : 'obere'} Grenze des ${k}σ-Intervalls um μ an (auf eine Nachkommastelle).`, answerType: 'number', correctAnswer: dr(val, 1), tolerance: 0.1, hint: 'μ = n · p, σ = √(n · p · (1 − p)), Grenze μ ± kσ', why: `μ = ${dec(round(mu, 2))}, σ ≈ ${dr(sd, 2)}. ${lower ? 'μ − ' : 'μ + '}${k === 1 ? '' : `${k} · `}σ ≈ ${dr(val, 1)}.`, difficulty: 0.5 };
});

def('stochastik__hypothesentest', (stage, atomId) => {
	// Fehlerarten → Entscheidung nach Regel → Irrtumswahrscheinlichkeit α berechnen.
	const v = stageVariant(stage, 3);
	if (v === 0) {
		const items: [string, string, string][] = [
			['H₀ wird abgelehnt, obwohl H₀ wahr ist.', 'Fehler 1. Art', 'Eine wahre Nullhypothese zu verwerfen ist der Fehler 1. Art.'],
			['H₀ wird nicht abgelehnt, obwohl H₀ falsch ist.', 'Fehler 2. Art', 'Eine falsche Nullhypothese beizubehalten ist der Fehler 2. Art.'],
			['H₀ wird abgelehnt, und H₀ ist tatsächlich falsch.', 'kein Fehler', 'Die Entscheidung ist richtig.'],
			['H₀ wird nicht abgelehnt, und H₀ ist tatsächlich wahr.', 'kein Fehler', 'Die Entscheidung ist richtig.']
		];
		const [t, c, e] = pick(items);
		return { atomId, prompt: `Welche Situation liegt vor? ${t}`, answerType: 'text', correctAnswer: c, choices: ['Fehler 1. Art', 'Fehler 2. Art', 'kein Fehler'], hint: 'Fehler 1. Art: wahre H₀ abgelehnt. Fehler 2. Art: falsche H₀ beibehalten.', why: e, difficulty: 0.35 };
	}
	if (v === 1) {
		const n = pick([20, 50, 100]), k = Math.round(n * pick([0.6, 0.65, 0.7]));
		const obs = rand(Math.round(n * 0.4), Math.round(n * 0.8));
		const reject = obs >= k;
		return { atomId, prompt: `Getestet wird H₀: p ≤ 0,5 mit n = ${n}. Entscheidungsregel: H₀ wird abgelehnt, wenn X ≥ ${k}. In der Stichprobe ist X = ${obs}. Wie entscheidet man?`, answerType: 'text', correctAnswer: reject ? 'H₀ ablehnen' : 'H₀ nicht ablehnen', choices: ['H₀ ablehnen', 'H₀ nicht ablehnen'], hint: 'Liegt X im Ablehnungsbereich?', why: reject ? `${obs} ≥ ${k}: X liegt im Ablehnungsbereich, H₀ wird abgelehnt.` : `${obs} < ${k}: X liegt nicht im Ablehnungsbereich, H₀ wird nicht abgelehnt.`, difficulty: 0.35 };
	}
	const n = 10, k = rand(7, 9);
	const alpha = 1 - binomCdf(n, 0.5, k - 1);
	return { atomId, prompt: `H₀: p = 0,5 (Münze ist fair) wird mit n = ${n} Würfen getestet und abgelehnt, wenn mindestens ${k}-mal Wappen fällt. Berechne die Irrtumswahrscheinlichkeit (Fehler 1. Art) auf drei Nachkommastellen.`, answerType: 'number', correctAnswer: dr(alpha), tolerance: 0.001, hint: 'α = P(X ≥ k) unter der Annahme p = 0,5', why: `α = P(X ≥ ${k}) = ${m(`\\frac{${Array.from({ length: n - k + 1 }, (_, i) => binom(n, k + i)).join(' + ')}}{1024}`)} ≈ ${dr(alpha)}.`, difficulty: 0.6 };
});

def('stochastik__schaetzen_konfidenzintervall', (stage, atomId) => {
	// Punktschätzung → Einfluss von n → Intervallgrenze (95 %, Näherung).
	const v = stageVariant(stage, 3);
	const n = pick([100, 200, 400, 500, 1000]);
	const k = rand(Math.round(n * 0.2), Math.round(n * 0.8));
	const h = k / n;
	if (v === 0) return { atomId, prompt: `In einer Umfrage unter ${n} Personen antworteten ${k} mit „Ja“. Welchen Schätzwert erhält man für den Anteil p in der Gesamtbevölkerung?`, answerType: 'number', correctAnswer: dec(h), hint: 'Punktschätzung: relative Häufigkeit h = k : n', why: `h = ${k} : ${n} = ${dec(h)}.`, difficulty: 0.3 };
	if (v === 1) {
		const items: [string, string, string[], string][] = [
			['Der Stichprobenumfang wird vervierfacht. Wie ändert sich die Breite des Konfidenzintervalls (etwa)?', 'sie halbiert sich', ['sie verdoppelt sich', 'sie viertelt sich', 'sie bleibt gleich'], 'Die Breite ist proportional zu 1/√n. Vierfaches n → halbe Breite.'],
			['Das Vertrauensniveau wird von 95 % auf 99 % erhöht (gleiches n). Wie ändert sich das Intervall?', 'es wird breiter', ['es wird schmaler', 'es bleibt gleich', 'es verschiebt sich nach rechts'], 'Für mehr Sicherheit muss das Intervall mehr Werte umfassen.'],
			['Der Stichprobenumfang wird verkleinert. Wie ändert sich das Konfidenzintervall?', 'es wird breiter', ['es wird schmaler', 'es bleibt gleich', 'es halbiert sich'], 'Weniger Daten bedeuten größere Unsicherheit.']
		];
		const [t, c, w, e] = pick(items);
		return { atomId, prompt: t, answerType: 'text', correctAnswer: c, choices: mc(c, w), hint: 'Breite ≈ 2 · 1,96 · √(h(1 − h) : n)', why: e, difficulty: 0.4 };
	}
	const r = 1.96 * Math.sqrt((h * (1 - h)) / n);
	const lower = rand(0, 1) === 0;
	const val = lower ? h - r : h + r;
	return { atomId, prompt: `In einer Stichprobe vom Umfang ${n} ist die relative Häufigkeit h = ${dec(h)}. Berechne die ${lower ? 'untere' : 'obere'} Grenze des 95-%-Konfidenzintervalls mit der Näherung ${m('h \\pm 1{,}96 \\cdot \\sqrt{\\frac{h(1-h)}{n}}')} (drei Nachkommastellen).`, answerType: 'number', correctAnswer: dr(val), tolerance: 0.001, hint: 'Erst den Radius 1,96 · √(h(1 − h) : n) berechnen.', why: `Radius = 1,96 · √(${dec(h)} · ${dec(round(1 - h, 3))} : ${n}) ≈ ${dr(r)}. ${dec(h)} ${lower ? '−' : '+'} ${dr(r)} ≈ ${dr(val)}.`, difficulty: 0.6 };
});

// ── Kl. 12: Bedingte Wahrscheinlichkeiten ────────────────────────────────────

const fourTable = (a: string, b: string, cells: (number | string)[][]) =>
	`\\[\\begin{array}{c|c|c|c} & B & \\overline{B} & \\Sigma \\\\ \\hline A & ${cells[0].join(' & ')} \\\\ \\hline \\overline{A} & ${cells[1].join(' & ')} \\\\ \\hline \\Sigma & ${cells[2].join(' & ')} \\end{array}\\]`.replace('{A}', `{${a}}`).replace('{B}', `{${b}}`);

def('stochastik__vierfeldertafel', (stage, atomId) => {
	// fehlende Zelle (absolut) → fehlende Randsumme → relative Werte.
	const v = stageVariant(stage, 3);
	const ab = rand(5, 40), anb = rand(5, 40), nab = rand(5, 40), nanb = rand(5, 40);
	const full = [[ab, anb, ab + anb], [nab, nanb, nab + nanb], [ab + nab, anb + nanb, ab + anb + nab + nanb]];
	if (v <= 1) {
		const pos: [number, number] = v === 0 ? pick([[0, 0], [0, 1], [1, 0], [1, 1]] as [number, number][]) : pick([[0, 2], [1, 2], [2, 0], [2, 1]] as [number, number][]);
		const hidden = full.map((r, i) => r.map((c, j) => (i === pos[0] && j === pos[1] ? '?' : c)));
		// hide one more inner cell at stage ≥ 2 is avoided to keep the table uniquely solvable in one step
		const ans = full[pos[0]][pos[1]];
		const rowSum = pos[1] < 2 ? full[pos[0]][2] : null;
		return { atomId, prompt: `Ergänze den fehlenden Wert in der Vierfeldertafel (A: Brillenträger, B: Mädchen). ${fourTable('A', 'B', hidden)}`, answerType: 'integer', correctAnswer: String(ans), hint: 'Zeilen und Spalten addieren sich zur Randsumme.', why: rowSum !== null ? `Zeilensumme ${rowSum} minus Nachbarzelle ${full[pos[0]][1 - pos[1]]} = ${ans}.` : `Summe der Zeile: ${full[pos[0]][0]} + ${full[pos[0]][1]} = ${ans}.`, difficulty: 0.3 };
	}
	const pa = rand(2, 8) / 10, pab = round(pa * rand(2, 8) / 10, 2);
	return { atomId, prompt: `In einer Vierfeldertafel gilt P(A) = ${dec(pa)} und P(A ∩ B) = ${dec(pab)}. Bestimme ${m('P(A \\cap \\overline{B})')}.`, answerType: 'number', correctAnswer: dec(round(pa - pab, 2)), hint: 'Die Zeile A setzt sich aus A ∩ B und A ∩ B̄ zusammen.', why: `${m('P(A \\cap \\overline{B})')} = P(A) − P(A ∩ B) = ${dec(pa)} − ${dec(pab)} = ${dec(round(pa - pab, 2))}.`, difficulty: 0.4 };
});

def('stochastik__bedingte_wahrscheinlichkeit_begriff', (stage, atomId) => {
	// aus Vierfeldertafel (absolut) → Pfad P(A)·P_A(B) → P_B(A) = P(A ∩ B) : P(B).
	const v = stageVariant(stage, 3);
	if (v === 0) {
		const ab = rand(3, 30), anb = rand(3, 30), nab = rand(3, 30), nanb = rand(3, 30);
		const full = [[ab, anb, ab + anb], [nab, nanb, nab + nanb], [ab + nab, anb + nanb, ab + anb + nab + nanb]];
		const askB = rand(0, 1) === 0;
		const [num, den] = askB ? [ab, ab + nab] : [ab, ab + anb];
		return { atomId, prompt: `A: Person treibt Sport, B: Person ist jünger als 30. Bestimme ${askB ? m('P_B(A)') : m('P_A(B)')} als Bruch. ${fourTable('A', 'B', full)}`, answerType: 'fraction', correctAnswer: frac(num, den), hint: askB ? 'Unter den Personen aus B: Anteil derer aus A.' : 'Unter den Personen aus A: Anteil derer aus B.', why: `${askB ? m('P_B(A)') : m('P_A(B)')} = |A ∩ B| : |${askB ? 'B' : 'A'}| = ${num} : ${den}${frac(num, den) === `${num}/${den}` ? '' : ` = ${texFracInline(num, den)}`}.`, difficulty: 0.45 };
	}
	if (v === 1) {
		const pa = tenth(), pba = tenth();
		return { atomId, prompt: `Es gilt P(A) = ${dec(pa)} und ${m('P_A(B)')} = ${dec(pba)}. Berechne P(A ∩ B).`, answerType: 'number', correctAnswer: dec(round(pa * pba, 2)), hint: 'Pfadmultiplikation: P(A ∩ B) = P(A) · P_A(B)', why: `P(A ∩ B) = P(A) · P_A(B) = ${dec(pa)} · ${dec(pba)} = ${dec(round(pa * pba, 2))}.`, difficulty: 0.4 };
	}
	const pb = rand(3, 8) / 10, pab = round(pb * rand(1, 9) / 10, 2);
	const r = pab / pb;
	return { atomId, prompt: `Es gilt P(B) = ${dec(pb)} und P(A ∩ B) = ${dec(pab)}. Berechne ${m('P_B(A)')} auf drei Nachkommastellen.`, answerType: 'number', correctAnswer: dr(r), tolerance: 0.001, hint: 'P_B(A) = P(A ∩ B) : P(B)', why: `${m('P_B(A)')} = ${dec(pab)} : ${dec(pb)} ≈ ${dr(r)}.`, difficulty: 0.5 };
});

def('stochastik__satz_von_bayes', (stage, atomId) => {
	// absolute Häufigkeiten (positiv Getestete) → P(positiv) → P(krank | positiv).
	const v = stageVariant(stage, 3);
	const prev = pick([1, 2, 5, 10]);
	const sens = pick([90, 95, 98]);
	const fp = pick([2, 5, 10]);
	if (v === 0) {
		const N = 10000;
		const sick = (N * prev) / 100, tp = (sick * sens) / 100, fpos = ((N - sick) * fp) / 100;
		const askSick = rand(0, 1) === 0;
		return { atomId, prompt: `Von ${N} Personen sind ${prev} % krank. Ein Test erkennt ${sens} % der Kranken (positiv), meldet aber auch bei ${fp} % der Gesunden fälschlich „positiv“. Wie viele der ${N} Personen ${askSick ? 'sind krank und werden positiv getestet' : 'werden insgesamt positiv getestet'}?`, answerType: 'integer', correctAnswer: String(askSick ? tp : tp + fpos), hint: 'Erst Kranke und Gesunde zählen, dann die positiv Getesteten in beiden Gruppen.', why: `Kranke: ${sick}, davon positiv ${sens} % = ${tp}. Gesunde: ${N - sick}, davon positiv ${fp} % = ${fpos}.${askSick ? '' : ` Zusammen ${tp + fpos}.`}`, difficulty: 0.45 };
	}
	const p = prev / 100, s = sens / 100, f = fp / 100;
	const ppos = p * s + (1 - p) * f;
	if (v === 1) return { atomId, prompt: `${prev} % einer Bevölkerung sind krank. Ein Test ist bei Kranken mit Wahrscheinlichkeit ${dec(s)} positiv, bei Gesunden mit ${dec(f)}. Wie groß ist die Wahrscheinlichkeit, dass eine zufällige Person positiv getestet wird? (vier Nachkommastellen)`, answerType: 'number', correctAnswer: dr(ppos, 4), tolerance: 0.0001, hint: 'Beide Pfade zu „positiv“ addieren.', why: `${dec(p)} · ${dec(s)} + ${dec(round(1 - p, 2))} · ${dec(f)} = ${dr(p * s, 4)} + ${dr((1 - p) * f, 4)} = ${dr(ppos, 4)}.`, difficulty: 0.5 };
	const r = (p * s) / ppos;
	return { atomId, prompt: `${prev} % einer Bevölkerung sind krank. Ein Test ist bei Kranken mit Wahrscheinlichkeit ${dec(s)} positiv, bei Gesunden mit ${dec(f)}. Eine Person wird positiv getestet. Wie groß ist die Wahrscheinlichkeit, dass sie wirklich krank ist? (drei Nachkommastellen)`, answerType: 'number', correctAnswer: dr(r), tolerance: 0.001, hint: 'P(krank | positiv) = P(krank und positiv) : P(positiv)', why: `P(krank ∩ positiv) = ${dr(p * s, 4)}, P(positiv) = ${dr(ppos, 4)}. Quotient ≈ ${dr(r)}.`, difficulty: 0.65 };
});

def('stochastik__stochastische_unabhaengigkeit', (stage, atomId) => {
	// Unabhängigkeit prüfen → P(A ∩ B) bei Unabhängigkeit → unabhängig vs. unvereinbar.
	const v = stageVariant(stage, 3);
	const pa = tenth(), pb = tenth();
	if (v === 0) {
		const indep = rand(0, 1) === 0;
		let pab = round(pa * pb, 2);
		if (!indep) pab = round(pab + pick([-0.01, 0.01, 0.02, -0.02, 0.05]), 2);
		if (pab <= 0 || pab > Math.min(pa, pb)) pab = round(pa * pb, 2);
		const ok = Math.abs(pab - pa * pb) < 1e-9;
		return { atomId, prompt: `Es gilt P(A) = ${dec(pa)}, P(B) = ${dec(pb)} und P(A ∩ B) = ${dec(pab)}. Sind A und B stochastisch unabhängig?`, answerType: 'boolean', correctAnswer: ok ? 'ja' : 'nein', hint: 'Unabhängig genau dann, wenn P(A ∩ B) = P(A) · P(B).', why: `P(A) · P(B) = ${dec(round(pa * pb, 2))}${ok ? ' = P(A ∩ B) → unabhängig.' : ` ≠ ${dec(pab)} → abhängig.`}`, difficulty: 0.4 };
	}
	if (v === 1) return { atomId, prompt: `A und B sind stochastisch unabhängig mit P(A) = ${dec(pa)} und P(B) = ${dec(pb)}. Berechne P(A ∩ B).`, answerType: 'number', correctAnswer: dec(round(pa * pb, 2)), hint: 'Bei Unabhängigkeit gilt der Produktsatz.', why: `P(A ∩ B) = ${dec(pa)} · ${dec(pb)} = ${dec(round(pa * pb, 2))}.`, difficulty: 0.35 };
	const items: [string, boolean, string][] = [
		['Zwei unvereinbare Ereignisse mit positiven Wahrscheinlichkeiten sind nie unabhängig.', true, 'P(A ∩ B) = 0, aber P(A) · P(B) > 0.'],
		['Unvereinbare Ereignisse sind immer unabhängig.', false, 'Gegenteil: Tritt A ein, ist B ausgeschlossen – das ist eine starke Abhängigkeit.'],
		['Sind A und B unabhängig, dann gilt P_A(B) = P(B).', true, 'Das Eintreten von A ändert die Wahrscheinlichkeit von B nicht.'],
		['Sind A und B unabhängig, dann gilt P(A ∩ B) = P(A) + P(B).', false, 'Bei Unabhängigkeit wird multipliziert, nicht addiert.'],
		['Sind A und B unabhängig, dann sind auch A und das Gegenereignis von B unabhängig.', true, 'Das folgt aus P(A ∩ B̄) = P(A) − P(A)P(B) = P(A) · P(B̄).']
	];
	const [t, ok, e] = pick(items);
	return { atomId, prompt: `Stimmt die Aussage? ${t}`, answerType: 'boolean', correctAnswer: ok ? 'ja' : 'nein', hint: 'Unabhängig: P(A ∩ B) = P(A) · P(B). Unvereinbar: P(A ∩ B) = 0.', why: e, difficulty: 0.5 };
});
