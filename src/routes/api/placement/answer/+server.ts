import { json, error } from '@sveltejs/kit';
import {
	loadPlacementGraph,
	applyPass,
	applyFail,
	getNextPlacementAtom,
	type PlacementState
} from '$lib/server/learning/placement.js';
import { getTaskForAtom, checkAnswer } from '$lib/server/tasks/index.js';
import { db } from '$lib/server/db/index.js';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.session || locals.session.type !== 'student') {
		throw error(401, 'Nicht angemeldet');
	}

	const { classId } = locals.session;

	const body = await request.json().catch(() => null);
	if (!body?.atomId || typeof body.answer !== 'string' || !body.state) {
		throw error(400, 'Ungültige Anfrage');
	}

	const { atomId, taskId, answer, state } = body as {
		atomId: string;
		taskId: string;
		answer: string;
		state: PlacementState;
	};

	// Resolve the task the student was shown
	let correctAnswer = '';
	let answerType: 'number' | 'integer' | 'fraction' | 'text' | 'boolean' | 'comparison' = 'number';
	let hint: string | null = null;
	let tolerance = 0;

	if (taskId) {
		const dbTask = await db.query.tasks.findFirst({
			where: (t, { eq }) => eq(t.id, taskId),
			columns: { correctAnswer: true, answerType: true, hint: true, tolerance: true }
		});
		if (dbTask?.correctAnswer) {
			correctAnswer = dbTask.correctAnswer;
			answerType = dbTask.answerType as typeof answerType;
			hint = dbTask.hint ?? null;
			tolerance = dbTask.tolerance ?? 0;
		}
	}
	if (!correctAnswer) {
		const fallback = await getTaskForAtom(atomId);
		if (!fallback) throw error(404, 'Aufgabe nicht gefunden');
		correctAnswer = fallback.correctAnswer;
		answerType = fallback.answerType;
		hint = fallback.hint ?? null;
		tolerance = fallback.tolerance ?? 0;
	}

	const correct = checkAnswer(answer, correctAnswer, answerType, tolerance);

	// Only domains enabled for the whole class; per-student extras are ignored.
	const classRecord = await db.query.classes.findFirst({
		where: (c, { eq }) => eq(c.id, classId),
		columns: { enabledDomains: true }
	});
	const graph = await loadPlacementGraph(classRecord?.enabledDomains ?? null);
	const newState = correct ? applyPass(atomId, state, graph) : applyFail(atomId, state, graph);

	const nextAtomId = getNextPlacementAtom(newState, graph);

	if (!nextAtomId) {
		return json({ correct, complete: true, state: newState, hint: !correct ? hint : null });
	}

	const [nextAtom, nextTask] = await Promise.all([
		db.query.atoms.findFirst({
			where: (a, { eq }) => eq(a.id, nextAtomId),
			columns: { id: true, label: true }
		}),
		getTaskForAtom(nextAtomId)
	]);

	if (!nextTask) throw error(500, 'Keine Aufgabe verfügbar');

	const baseInputData = nextTask.inputData ?? null;
	const inputData = nextTask.answerType === 'fraction' && nextTask.correctAnswer.includes('/')
		? { ...baseInputData, numDigits: nextTask.correctAnswer.split('/')[0].length }
		: baseInputData;

	return json({
		correct,
		complete: false,
		hint: !correct ? hint : null,
		atomId: nextAtomId,
		atomLabel: nextAtom?.label ?? nextAtomId,
		taskId: nextTask.id,
		prompt: nextTask.prompt,
		answerType: nextTask.answerType,
		choices: nextTask.choices ?? null,
		svg: nextTask.svg ?? null,
		inputData,
		nextHint: nextTask.hint ?? null,
		state: newState
	});
};
