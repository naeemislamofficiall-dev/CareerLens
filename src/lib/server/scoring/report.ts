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
};

export function scoreReport(input: {
	cv: unknown;
	cvText: string;
	jdText: string;
	now?: Date;
}): FullScore {
	const skills = scoreMatch(input.cvText, input.jdText);
	const dimensions = scoreDimensions({
		cvText: input.cvText,
		jdText: input.jdText,
		cvExperienceText: experienceDatesText(input.cv),
		cvEducationText: educationText(input.cv),
		...(input.now ? { now: input.now } : {}),
	});
	// Years or a degree alone never make a score: skills must be checkable.
	const score = skills.score === null ? null : dimensions.score;
	return { ...skills, version: DIMENSIONS_VERSION, score, dimensions };
}
