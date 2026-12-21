import { type RelatedLine, relatedLines } from "../retrieval/related.js";
import { type PartItem, scoreAiParts } from "./ai-dimensions.js";
import { cvBullets } from "./cv-bullets.js";
import {
	DIMENSIONS_VERSION,
	type DimensionResult,
	scoreDimensions,
} from "./dimensions.js";
import { type ScoreResult, scoreMatch } from "./match.js";
import { educationText, experienceDatesText } from "./sections-text.js";

export type FullScore = Omit<ScoreResult, "score" | "version"> & {
	version: string;
	/** Weighted over the parts we could check. Null when skills could not be checked. */
	score: number | null;
	dimensions: DimensionResult;
	/** Evidence for the experience and tools parts. Only present when requirements are passed in. */
	aiParts?: { experience: PartItem[]; tools: PartItem[] };
	/** Closest CV lines for some job post lines. A hint, never scored. */
	related?: RelatedLine[];
};

export function scoreReport(input: {
	cv: unknown;
	cvText: string;
	jdText: string;
	/** Job post requirements. Untrusted: checked inside. Leave out when there are none. */
	requirements?: unknown;
	now?: Date;
}): FullScore {
	const skills = scoreMatch(input.cvText, input.jdText);
	const bullets = cvBullets(input.cv);
	const parts =
		input.requirements === undefined
			? null
			: scoreAiParts({
					cvText: input.cvText,
					jdText: input.jdText,
					bullets,
					requirements: input.requirements,
				});

	const dimensions = scoreDimensions({
		cvText: input.cvText,
		jdText: input.jdText,
		cvExperienceText: experienceDatesText(input.cv),
		cvEducationText: educationText(input.cv),
		...(parts
			? {
					verified: {
						...(parts.experience.score === null
							? {}
							: { experience: parts.experience.score }),
						...(parts.tools.score === null ? {} : { tools: parts.tools.score }),
					},
					notes: { experience: parts.experience.note, tools: parts.tools.note },
				}
			: {}),
		...(input.now ? { now: input.now } : {}),
	});

	const related = relatedLines(bullets, input.cvText, input.jdText);

	// Years or a degree alone never make a score: skills must be checkable.
	const score = skills.score === null ? null : dimensions.score;
	return {
		...skills,
		version: DIMENSIONS_VERSION,
		score,
		dimensions,
		...(parts
			? {
					aiParts: {
						experience: parts.experience.items,
						tools: parts.tools.items,
					},
				}
			: {}),
		...(related.length > 0 ? { related } : {}),
	};
}
