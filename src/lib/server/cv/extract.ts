import { extractText, getDocumentProxy } from "unpdf";
import { CvError } from "./errors.js";
import { MAX_BYTES, MAX_PAGES, PARSE_TIMEOUT_MS } from "./limits.js";

const PDF_SIGNATURE = [0x25, 0x50, 0x44, 0x46, 0x2d]; // "%PDF-"

/** Magic bytes, never the extension or MIME type. */
export function validatePdfBytes(bytes: Uint8Array): void {
	if (bytes.byteLength > MAX_BYTES) throw new CvError("FILE_TOO_LARGE");
	const looksPdf =
		bytes.byteLength >= PDF_SIGNATURE.length &&
		PDF_SIGNATURE.every((byte, index) => bytes[index] === byte);
	if (!looksPdf) throw new CvError("NOT_PDF");
}

function toCvError(error: unknown): CvError {
	if (error instanceof CvError) return error;
	const name = error instanceof Error ? error.name : "";
	const message = error instanceof Error ? error.message : "";
	if (name === "PasswordException" || /password/i.test(message)) {
		return new CvError("PDF_ENCRYPTED");
	}
	return new CvError("PARSE_FAILED");
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
	let timer: ReturnType<typeof setTimeout> | undefined;
	const timeout = new Promise<never>((_, reject) => {
		timer = setTimeout(() => reject(new CvError("PARSE_FAILED")), ms);
	});
	return Promise.race([promise, timeout]).finally(() => {
		if (timer) clearTimeout(timer);
	});
}

async function readPages(
	bytes: Uint8Array,
): Promise<{ pages: string[]; pageCount: number }> {
	const pdf = await getDocumentProxy(bytes.slice());
	try {
		if (pdf.numPages > MAX_PAGES) throw new CvError("TOO_MANY_PAGES");
		const { text } = await extractText(pdf, { mergePages: false });
		return {
			pages: Array.isArray(text) ? text : [text],
			pageCount: pdf.numPages,
		};
	} finally {
		await pdf.loadingTask.destroy();
	}
}

export async function extractPdfText(
	bytes: Uint8Array,
): Promise<{ pages: string[]; pageCount: number }> {
	validatePdfBytes(bytes);
	try {
		return await withTimeout(readPages(bytes), PARSE_TIMEOUT_MS);
	} catch (error) {
		throw toCvError(error);
	}
}
