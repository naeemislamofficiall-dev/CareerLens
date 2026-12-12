import type { CvBullet } from "../ai/prompts.js";
import { buildIndex, search } from "./bm25.js";

/** The CV bullets closest to the job post, so the AI sees fewer, more relevant lines. */
export function pickRelevantBullets(
	bullets: CvBullet[],
	jdText: string,
	k = 15,
): CvBullet[] {
	if (bullets.length <= k) return bullets;
	const index = buildIndex(bullets.map((b) => ({ id: b.ref, text: b.text })));
	const byRef = new Map(bullets.map((b) => [b.ref, b]));
	const picked: CvBullet[] = [];
	for (const hit of search(index, jdText, k)) {
		const bullet = byRef.get(hit.chunk.id);
		if (bullet) picked.push(bullet);
	}
	return picked.length > 0 ? picked : bullets.slice(0, k);
}
