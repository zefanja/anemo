import { db } from '$lib/server/db/index.js';
import { studentAtomStatus, attempts, gamificationState, badges, students } from '$lib/server/db/schema.js';
import { eq } from 'drizzle-orm';

/**
 * Löscht den kompletten Lernstand eines Schülers (Versuche, Atom-Status,
 * Abzeichen, XP/Streak) und setzt die Einstufung zurück, sodass der
 * Einstufungstest beim nächsten Login erneut startet.
 */
export async function resetStudentProgress(studentId: string): Promise<void> {
	await db.transaction(async (tx) => {
		await tx.delete(attempts).where(eq(attempts.studentId, studentId));
		await tx.delete(studentAtomStatus).where(eq(studentAtomStatus.studentId, studentId));
		await tx.delete(badges).where(eq(badges.studentId, studentId));
		await tx.delete(gamificationState).where(eq(gamificationState.studentId, studentId));
		await tx.update(students).set({ placementDone: false }).where(eq(students.id, studentId));
	});
}
