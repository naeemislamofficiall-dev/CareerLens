import type { CvErrorCode } from "../../schemas/cv.js";

export class CvError extends Error {
	readonly code: CvErrorCode;

	constructor(code: CvErrorCode) {
		super(code);
		this.name = "CvError";
		this.code = code;
	}
}
