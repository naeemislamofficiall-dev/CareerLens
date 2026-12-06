export type Rewrite = {
    original: string;
    alternatives: string[];
    changesExplained: string[];
    needsUserMetric: boolean;
};
export type Panel<T> = { state: "done"; data: T } | { state: "failed"; code?: string };
export type AiOutcome = {
    rewrites: Panel<{ rewrites: Rewrite[] }>;
    summary: Panel<{ en: string; bn: string }>;
};
export type AiRun = { ok: true; outcome: AiOutcome } | { ok: false; code: string };

export async function runAiClient(
    cv: unknown,
    jdText: string,
    targetRole?: string,
): Promise<AiRun> {
    try {
        const res = await fetch("/api/analyze/ai", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ cv, jdText, targetRole }),
        });
        if (!res.ok || !res.body) {
            let code = "INTERNAL";
            try {
                const b = (await res.json()) as { error?: { code?: string } };
                code = b.error?.code ?? code;
            } catch {
                // keep INTERNAL
            }
            return { ok: false, code };
        }
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let buf = "";
        let outcome: AiOutcome | null = null;
        let errCode: string | null = null;
        for (;;) {
            const { done, value } = await reader.read();
            if (done) break;
            buf += dec.decode(value, { stream: true });
            let i = buf.indexOf("\n\n");
            while (i !== -1) {
                const block = buf.slice(0, i);
                buf = buf.slice(i + 2);
                let name = "";
                let data = "";
                for (const line of block.split("\n")) {
                    if (line.startsWith("event: ")) name = line.slice(7);
                    else if (line.startsWith("data: ")) data += line.slice(6);
                }
                try {
                    const p = JSON.parse(data);
                    if (name === "result") outcome = p as AiOutcome;
                    else if (name === "error") errCode = (p as { code?: string }).code ?? "INTERNAL";
                } catch {
                    // ignore a broken block
                }
                i = buf.indexOf("\n\n");
            }
        }
        if (outcome) return { ok: true, outcome };
        return { ok: false, code: errCode ?? "INTERNAL" };
    } catch {
        return { ok: false, code: "NETWORK" };
    }
}