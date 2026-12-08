import { json, error } from '@sveltejs/kit';
import { resetStudentProgress } from '$lib/server/learning/reset.js';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ locals }) => {
	if (!locals.session || locals.session.type !== 'student') {
		throw error(401, 'Nicht angemeldet');
	}

	await resetStudentProgress(locals.session.studentId);

	return json({ ok: true });
};
