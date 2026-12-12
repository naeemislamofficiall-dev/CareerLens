<script lang="ts">
    import { onMount } from "svelte";
    import { page } from "$app/state";
    import PageShell from "#lib/components/PageShell.svelte";
    import SalaryPanel from "#lib/analyze/SalaryPanel.svelte";
    import { aiCopy, PLACEHOLDER } from "#lib/analyze/ai-content.js";
    import { resultCopy, type AnalysisView } from "#lib/analyze/result-content.js";
    import { langStore } from "#lib/lang.svelte.js";

    type Dim = { key: string; weight: number; score: number | null; evaluated: boolean; note: string };
    type Dims = { coverage: number; items: Dim[] };
    type Evidence = { term: string; score: number; cvEvidence: string | null };
    type Rewrite = { original: string; alternatives: string[]; changes: string[] };
    type Report = {
        title: string;
        createdAt: string;
        view: AnalysisView;
        dims: Dims | null;
        evidence: Record<string, Evidence[]>;
        related: { jdLine: string; cvLine: string; shared: string[] }[];
        rewrites: Rewrite[];
        summary: { en: string; bn: string } | null;
        hasAi: boolean;
    };

    const DIM_KEYS = ["required_skills", "experience", "tools", "seniority", "education"];
    const focus =
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]";
    const btn =
        "inline-flex min-h-11 items-center justify-center rounded-xl px-5 font-bold " + focus;

    const copy = {
        en: {
            back: "Back to history",
            loading: "Loading report...",
            signIn: "Sign in to open your saved reports.",
            signInLink: "Sign in",
            notFound: "We could not find this report.",
            failed: "Could not load this report. Please try again.",
            retry: "Try again",
            noAi: "AI suggestions are not part of this saved report.",
            related: "Closest lines in your CV",
            relatedHelp:
                "For some job post lines, these CV lines share the most words. It is a hint to help you reword or add detail. It is not scored and it is not proof.",
            relatedJd: "Job post",
            relatedCv: "Your CV",
            relatedShared: "Shared words",
            breakdown: "Score breakdown",
            breakdownIntro:
                "A part is scored only when your CV and the job post give enough information. Parts we could not check are left out, never counted as zero.",
            coverage: "Share of the score formula we could check: {n}%",
            notChecked: "Not checked",
            weight: "weight",
            found: "{a} of {b} skills found",
            years: "CV: {a} years, job post: {b} years",
            duties: "{a} of {b} responsibilities found in your CV",
            toolsFound: "{a} of {b} tools found in your CV",
            hit: "Found",
            miss: "Not found in your CV text",
            labels: {
                required_skills: "Required skills",
                experience: "Experience and responsibilities",
                tools: "Tools and domain",
                seniority: "Seniority (years)",
                education: "Education"
            } as Record<string, string>,
            notes: {
                no_known_skills_in_jd: "No skills we know in the job post.",
                needs_verified_ai_extraction:
                    "Needs a checked AI reading of the job post. Not available here.",
                ai_not_available: "The AI reading of the job post was not available.",
                jd_has_no_responsibilities: "The job post lists no responsibilities we could check.",
                jd_has_no_tools: "The job post lists no tools or domains beyond the known skills.",
                no_cv_bullets: "No work bullets in the reviewed CV to compare.",
                jd_has_no_years: "The job post does not state years of experience.",
                no_experience_section: "No work entries in the reviewed CV.",
                no_dates_in_cv: "Your work entries have no dates we can read. We do not guess dates.",
                jd_has_no_degree: "The job post does not state a degree.",
                no_education_section: "No education entries in the reviewed CV.",
                no_degree_found_in_cv: "No degree level we recognise in your education entries."
            } as Record<string, string>
        },
        bn: {
            back: "হিস্টরিতে ফিরুন",
            loading: "রিপোর্ট লোড হচ্ছে...",
            signIn: "সেভ করা রিপোর্ট খুলতে লগইন করুন।",
            signInLink: "লগইন",
            notFound: "এই রিপোর্টটি পাওয়া যায়নি।",
            failed: "রিপোর্ট লোড করা যায়নি। আবার চেষ্টা করুন।",
            retry: "আবার চেষ্টা করুন",
            noAi: "এই সেভ করা রিপোর্টে AI পরামর্শ নেই।",
            related: "সিভিতে সবচেয়ে কাছাকাছি লাইন",
            relatedHelp:
                "জব পোস্টের কিছু লাইনের সাথে যে সিভি লাইনে সবচেয়ে বেশি শব্দ মেলে, সেগুলো এখানে। এটি শুধু ইঙ্গিত, যাতে আপনি বাক্য বদলাতে বা বিস্তারিত যোগ করতে পারেন। এর কোনো স্কোর নেই, আর এটি প্রমাণও নয়।",
            relatedJd: "জব পোস্ট",
            relatedCv: "আপনার সিভি",
            relatedShared: "মিলে যাওয়া শব্দ",
            breakdown: "স্কোরের বিশ্লেষণ",
            breakdownIntro:
                "আপনার সিভি ও জব পোস্ট যথেষ্ট তথ্য দিলেই কেবল একটি অংশের স্কোর হয়। যে অংশ যাচাই করা যায়নি তা বাদ থাকে, শূন্য ধরা হয় না।",
            coverage: "স্কোর সূত্রের যতটুকু আমরা যাচাই করতে পেরেছি: {n}%",
            notChecked: "যাচাই হয়নি",
            weight: "ওজন",
            found: "{b}টির মধ্যে {a}টি স্কিল পাওয়া গেছে",
            years: "সিভি: {a} বছর, জব পোস্ট: {b} বছর",
            duties: "{b}টি দায়িত্বের মধ্যে {a}টি আপনার সিভিতে পাওয়া গেছে",
            toolsFound: "{b}টি টুলের মধ্যে {a}টি আপনার সিভিতে পাওয়া গেছে",
            hit: "পাওয়া গেছে",
            miss: "আপনার সিভির লেখায় পাওয়া যায়নি",
            labels: {
                required_skills: "আবশ্যক স্কিল",
                experience: "অভিজ্ঞতা ও দায়িত্ব",
                tools: "টুল ও ডোমেইন",
                seniority: "সিনিয়রিটি (বছর)",
                education: "শিক্ষা"
            } as Record<string, string>,
            notes: {
                no_known_skills_in_jd: "জব পোস্টে আমাদের চেনা স্কিল পাওয়া যায়নি।",
                needs_verified_ai_extraction:
                    "জব পোস্টের যাচাইকৃত AI বিশ্লেষণ লাগবে। এখানে পাওয়া যায়নি।",
                ai_not_available: "জব পোস্টের AI বিশ্লেষণ পাওয়া যায়নি।",
                jd_has_no_responsibilities: "জব পোস্টে যাচাই করার মতো দায়িত্ব পাওয়া যায়নি।",
                jd_has_no_tools: "চেনা স্কিলের বাইরে জব পোস্টে কোনো টুল বা ডোমেইন পাওয়া যায়নি।",
                no_cv_bullets: "তুলনা করার মতো কাজের বুলেট রিভিউ করা সিভিতে নেই।",
                jd_has_no_years: "জব পোস্টে অভিজ্ঞতার বছর বলা নেই।",
                no_experience_section: "রিভিউ করা সিভিতে কাজের এন্ট্রি নেই।",
                no_dates_in_cv: "কাজের এন্ট্রিতে পড়ার মতো তারিখ নেই। আমরা তারিখ অনুমান করি না।",
                jd_has_no_degree: "জব পোস্টে ডিগ্রির কথা বলা নেই।",
                no_education_section: "রিভিউ করা সিভিতে শিক্ষার এন্ট্রি নেই।",
                no_degree_found_in_cv: "শিক্ষার এন্ট্রিতে আমাদের চেনা ডিগ্রির স্তর পাওয়া যায়নি।"
            } as Record<string, string>
        }
    };

    const t = $derived(resultCopy[langStore.value]);
    const a = $derived(aiCopy[langStore.value]);
    const p = $derived(copy[langStore.value]);
    const nf = $derived(new Intl.NumberFormat(langStore.value === "bn" ? "bn-BD" : "en-US"));

    let status = $state<"loading" | "ready" | "signin" | "notfound" | "failed">("loading");
    let report = $state<Report | null>(null);
    let tab = $state<"en" | "bn">(langStore.value);
    let copiedKey = $state("");

    // Stored JSON is untrusted: read every field defensively.
    const rec = (v: unknown): Record<string, unknown> =>
        v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
    const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
    const str = (v: unknown): string => (typeof v === "string" ? v : "");
    const strs = (v: unknown): string[] =>
        list(v).filter((x): x is string => typeof x === "string");
    const num = (v: unknown): number | null =>
        typeof v === "number" && Number.isFinite(v) ? v : null;

    function readView(raw: unknown): AnalysisView | null {
        const r = rec(raw);
        if (!Array.isArray(r.matched) || !Array.isArray(r.missing)) return null;
        return {
            version: str(r.version),
            score: num(r.score),
            matched: list(r.matched).map((m) => {
                const x = rec(m);
                return {
                    skillId: str(x.skillId),
                    label: str(x.label),
                    weight: num(x.weight) ?? 1,
                    cvEvidence: str(x.cvEvidence),
                    jdEvidence: str(x.jdEvidence)
                };
            }),
            missing: list(r.missing).map((m) => {
                const x = rec(m);
                return { skillId: str(x.skillId), label: str(x.label), weight: num(x.weight) ?? 1 };
            }),
            note: r.note === "no_known_skills_in_jd" ? "no_known_skills_in_jd" : "ok"
        };
    }

    function readDims(raw: unknown): Dims | null {
        const d = rec(raw);
        const items = list(d.dimensions)
            .map(rec)
            .map((x) => ({
                key: str(x.key),
                weight: num(x.weight) ?? 0,
                score: num(x.score),
                evaluated: x.evaluated === true,
                note: str(x.note)
            }))
            .filter((x) => DIM_KEYS.includes(x.key));
        return items.length > 0 ? { coverage: num(d.coverage) ?? 0, items } : null;
    }

    function readEvidence(raw: unknown): Record<string, Evidence[]> {
        const parts = rec(raw);
        const one = (v: unknown): Evidence[] =>
            list(v)
                .map(rec)
                .map((x) => ({
                    term: str(x.term),
                    score: num(x.score) ?? 0,
                    cvEvidence: typeof x.cvEvidence === "string" ? x.cvEvidence : null
                }))
                .filter((x) => x.term);
        return { experience: one(parts.experience), tools: one(parts.tools) };
    }

    function readRelated(raw: unknown): Report["related"] {
        return list(raw)
            .map(rec)
            .map((x) => ({ jdLine: str(x.jdLine), cvLine: str(x.cvLine), shared: strs(x.shared) }))
            .filter((x) => x.jdLine && x.cvLine);
    }

    function readRewrites(ai: unknown): Rewrite[] {
        const part = rec(rec(ai).rewrites);
        if (part.state !== "done") return [];
        return list(rec(part.data).rewrites)
            .map(rec)
            .map((r) => ({
                original: str(r.original),
                alternatives: strs(r.alternatives),
                changes: strs(r.changesExplained)
            }))
            .filter((r) => r.original && r.alternatives.length > 0);
    }

    function readSummary(ai: unknown): { en: string; bn: string } | null {
        const part = rec(rec(ai).summary);
        if (part.state !== "done") return null;
        const d = rec(part.data);
        const en = str(d.en);
        const bn = str(d.bn);
        return en || bn ? { en, bn } : null;
    }

    async function load() {
        status = "loading";
        try {
            const res = await fetch(`/api/analyses/${encodeURIComponent(page.params.id ?? "")}`);
            if (res.status === 401) {
                status = "signin";
                return;
            }
            if (res.status === 404) {
                status = "notfound";
                return;
            }
            if (!res.ok) throw new Error("bad_status");
            const data = rec(rec(await res.json()).data);
            const result = rec(data.result);
            const view = readView(result);
            if (!view) throw new Error("bad_result");
            report = {
                title: str(data.title),
                createdAt: str(data.createdAt),
                view,
                dims: readDims(result.dimensions),
                evidence: readEvidence(result.aiParts),
                related: readRelated(result.related),
                rewrites: readRewrites(data.ai),
                summary: readSummary(data.ai),
                hasAi: data.ai !== null && data.ai !== undefined
            };
            status = "ready";
        } catch {
            status = "failed";
        }
    }

    onMount(load);

    async function copyText(key: string, text: string) {
        try {
            await navigator.clipboard.writeText(text);
            copiedKey = key;
            setTimeout(() => {
                if (copiedKey === key) copiedKey = "";
            }, 1500);
        } catch {
            // clipboard blocked, ignore
        }
    }

    const parts = (s: string): string[] => s.split(PLACEHOLDER);
    const fill = (tpl: string, a: string, b: string) =>
        tpl.replace("{a}", nf.format(Number(a))).replace("{b}", nf.format(Number(b)));

    function noteText(d: Dim): string {
        if (!d.evaluated) return p.notes[d.note] ?? "";
        const skills = /^(\d+)_of_(\d+)_found$/.exec(d.note);
        if (skills) return fill(p.found, skills[1] ?? "0", skills[2] ?? "0");
        const years = /^cv_(\d+)y_vs_jd_(\d+)y$/.exec(d.note);
        if (years) return fill(p.years, years[1] ?? "0", years[2] ?? "0");
        const duties = /^exp_(\d+)_of_(\d+)$/.exec(d.note);
        if (duties) return fill(p.duties, duties[1] ?? "0", duties[2] ?? "0");
        const tools = /^tools_(\d+)_of_(\d+)$/.exec(d.note);
        if (tools) return fill(p.toolsFound, tools[1] ?? "0", tools[2] ?? "0");
        return "";
    }
</script>

<svelte:head>
    <title>{report?.title || t.title} | CareerLens</title>
</svelte:head>

<PageShell>
    <a href="/history" class="{btn} mt-6 border border-slate-300 bg-white text-sm text-slate-800">{p.back}</a>

    {#if status === "loading"}
        <p class="mt-6 text-sm font-medium text-slate-700" role="status">{p.loading}</p>
    {:else if status === "signin"}
        <p class="mt-6 text-sm text-slate-700" role="status">
            {p.signIn}
            <a href="/login" class="font-bold underline underline-offset-2">{p.signInLink}</a>
        </p>
    {:else if status === "notfound"}
        <p class="mt-6 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200" role="status">{p.notFound}</p>
    {:else if status === "failed"}
        <div class="mt-6 rounded-2xl bg-red-50 p-4 text-sm text-red-900 ring-1 ring-red-200" role="alert">
            <p>{p.failed}</p>
            <button type="button" onclick={load} class="{btn} mt-3 border border-red-300 bg-white text-slate-800">{p.retry}</button>
        </div>
    {:else if report}
        {@const view = report.view}
        {@const total = view.matched.length + view.missing.length}

        <h1 class="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">{report.title}</h1>
        <p class="mt-1 text-sm text-slate-600">
            {new Date(report.createdAt).toLocaleDateString(langStore.value === "bn" ? "bn-BD" : "en-US")}
        </p>

        <section class="mt-5 rounded-3xl bg-white p-5 shadow-[0_8px_30px_rgba(55,48,163,0.08)] ring-1 ring-slate-900/5 sm:p-6">
            <p class="text-sm font-semibold text-slate-700">{t.scoreLabel}</p>
            {#if view.score === null}
                <p class="mt-2 text-base font-bold text-slate-900">{t.noScore}</p>
                <p class="mt-1 text-sm text-slate-600">{t.noScoreHelp}</p>
            {:else}
                <p class="mt-1 text-5xl font-extrabold text-[#3730A3]">{nf.format(view.score)}%</p>
                <p class="mt-1 text-sm text-slate-600">{t.skillsCount.replace("{n}", nf.format(total))}</p>
            {/if}
            <p class="mt-3 text-xs leading-relaxed text-slate-500">{t.scoreNote}</p>
        </section>

        {#if report.dims}
            <section class="mt-5 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
                <h2 class="text-lg font-bold text-slate-900">{p.breakdown}</h2>
                <p class="mt-1 text-xs leading-relaxed text-slate-500">{p.breakdownIntro}</p>
                <p class="mt-2 text-sm font-semibold text-slate-800">
                    {p.coverage.replace("{n}", nf.format(Math.round(report.dims.coverage * 100)))}
                </p>
                <ul class="mt-3 space-y-4">
                    {#each report.dims.items as d (d.key)}
                        <li>
                            <div class="flex items-baseline justify-between gap-3">
                                <p class="text-sm font-bold text-slate-900">
                                    {p.labels[d.key]}
                                    <span class="text-xs font-normal text-slate-500">· {p.weight} {nf.format(Math.round(d.weight * 100))}%</span>
                                </p>
                                <p class="text-sm font-bold text-slate-900">
                                    {d.evaluated && d.score !== null ? `${nf.format(d.score)}%` : p.notChecked}
                                </p>
                            </div>
                            {#if d.evaluated && d.score !== null}
                                <div class="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
                                    <div class="h-full rounded-full bg-[#3730A3]" style="width: {d.score}%"></div>
                                </div>
                            {/if}
                            {#if noteText(d)}
                                <p class="mt-1 text-xs text-slate-600">{noteText(d)}</p>
                            {/if}
                            {#if d.evaluated && report.evidence[d.key]?.length}
                                <ul class="mt-2 space-y-1 text-xs text-slate-700">
                                    {#each report.evidence[d.key] ?? [] as e, ei (ei)}
                                        <li>
                                            <span class="font-semibold">{e.term}:</span>
                                            {#if e.cvEvidence}
                                                {p.hit}. “{e.cvEvidence}”
                                            {:else}
                                                {p.miss}
                                            {/if}
                                        </li>
                                    {/each}
                                </ul>
                            {/if}
                        </li>
                    {/each}
                </ul>
            </section>
        {/if}

        {#if view.score !== null}
            <section class="mt-6">
                <h2 class="text-lg font-bold text-slate-900">{t.matchedTitle}</h2>
                {#if view.matched.length === 0}
                    <p class="mt-2 text-sm text-slate-600">{t.matchedEmpty}</p>
                {:else}
                    <ul class="mt-3 space-y-3">
                        {#each view.matched as m (m.skillId)}
                            <li class="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
                                <p class="font-bold text-slate-900">
                                    {m.label}
                                    {#if m.weight > 1}
                                        <span class="ml-2 rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-[#3730A3]">{t.required}</span>
                                    {/if}
                                </p>
                                <p class="mt-2 text-xs font-semibold text-slate-500">{t.cvQuote}</p>
                                <p class="text-sm text-slate-800">{m.cvEvidence}</p>
                                <p class="mt-2 text-xs font-semibold text-slate-500">{t.jdQuote}</p>
                                <p class="text-sm text-slate-800">{m.jdEvidence}</p>
                            </li>
                        {/each}
                    </ul>
                {/if}
            </section>

            {#if view.missing.length > 0}
                <section class="mt-6">
                    <h2 class="text-lg font-bold text-slate-900">{t.missingTitle}</h2>
                    <p class="mt-1 text-sm text-slate-600">{t.missingHelp}</p>
                    <ul class="mt-3 flex flex-wrap gap-2">
                        {#each view.missing as m (m.skillId)}
                            <li class="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-800 ring-1 ring-slate-200">
                                {m.label}
                                {#if m.weight > 1}<span class="text-xs text-slate-600"> · {t.required}</span>{/if}
                            </li>
                        {/each}
                    </ul>
                </section>
            {/if}
        {/if}

        {#if report.related.length > 0}
            <section class="mt-6">
                <h2 class="text-lg font-bold text-slate-900">{p.related}</h2>
                <p class="mt-1 text-sm text-slate-600">{p.relatedHelp}</p>
                <ul class="mt-3 space-y-3">
                    {#each report.related as r, ri (ri)}
                        <li class="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
                            <p class="text-xs font-semibold text-slate-500">{p.relatedJd}</p>
                            <p class="text-sm text-slate-800">{r.jdLine}</p>
                            <p class="mt-2 text-xs font-semibold text-slate-500">{p.relatedCv}</p>
                            <p class="text-sm text-slate-800">{r.cvLine}</p>
                            <p class="mt-2 text-xs text-slate-600">{p.relatedShared}: {r.shared.join(", ")}</p>
                        </li>
                    {/each}
                </ul>
            </section>
        {/if}

        <section class="mt-8">
            <h2 class="text-lg font-bold text-slate-900">{a.aiTitle}</h2>
            <p class="mt-1 text-xs leading-relaxed text-slate-500">{a.aiNote}</p>

            {#if !report.hasAi || (report.rewrites.length === 0 && !report.summary)}
                <p class="mt-3 text-sm text-slate-600">{p.noAi}</p>
            {/if}

            {#if report.rewrites.length > 0}
                <h3 class="mt-4 text-base font-bold text-slate-900">{a.rewritesTitle}</h3>
                <ul class="mt-3 space-y-4">
                    {#each report.rewrites as r, ri (ri)}
                        <li class="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
                            <p class="text-xs font-semibold text-slate-500">{a.original}</p>
                            <p class="text-sm text-slate-800">{r.original}</p>
                            {#each r.alternatives as alt, ai2 (ai2)}
                                <div class="mt-3 rounded-xl bg-indigo-50/60 p-3">
                                    <p class="text-xs font-semibold text-[#3730A3]">{a.option.replace("{n}", nf.format(ai2 + 1))}</p>
                                    <p class="mt-1 text-sm text-slate-900">
                                        {#each parts(alt) as part, pi (pi)}{part}{#if pi < parts(alt).length - 1}<mark class="rounded bg-yellow-200 px-1 font-semibold text-slate-900">{PLACEHOLDER}</mark>{/if}{/each}
                                    </p>
                                    <button type="button" onclick={() => copyText(`${ri}-${ai2}`, alt)} class="{btn} mt-2 border border-slate-300 bg-white text-sm text-slate-800">
                                        {copiedKey === `${ri}-${ai2}` ? a.copied : a.copy}
                                    </button>
                                </div>
                            {/each}
                            {#if r.changes.length > 0}
                                <p class="mt-3 text-xs font-semibold text-slate-500">{a.changes}</p>
                                <ul class="list-disc pl-5 text-sm text-slate-700">
                                    {#each r.changes as c, ci (ci)}<li>{c}</li>{/each}
                                </ul>
                            {/if}
                        </li>
                    {/each}
                </ul>
            {/if}

            {#if report.summary}
                {@const sum = report.summary}
                <h3 class="mt-6 text-base font-bold text-slate-900">{a.summaryTitle}</h3>
                <div class="mt-2 flex gap-2" role="tablist">
                    {#each [["en", a.tabEn], ["bn", a.tabBn]] as [k, label] (k)}
                        <button type="button" role="tab" aria-selected={tab === k} onclick={() => (tab = k as "en" | "bn")}
                            class="{btn} border {tab === k ? 'border-[#3730A3] bg-[#3730A3] text-white' : 'border-slate-300 bg-white text-slate-800'}">{label}</button>
                    {/each}
                </div>
                <div class="mt-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
                    <p class="text-sm leading-relaxed text-slate-900" lang={tab}>{sum[tab]}</p>
                    <button type="button" onclick={() => copyText("sum", sum[tab])} class="{btn} mt-3 border border-slate-300 bg-white text-sm text-slate-800">
                        {copiedKey === "sum" ? a.copied : a.copy}
                    </button>
                </div>
            {/if}
        </section>

        <SalaryPanel />

        <p class="mt-6 text-xs text-slate-600">{t.keywordNote.replace("{v}", view.version)}</p>

        <div class="mt-6 flex flex-col gap-3 sm:flex-row">
            <a href="/analyze" class="{btn} min-h-12 bg-[#3730A3] text-white hover:bg-[#2e2889]">{t.again}</a>
        </div>
    {/if}
</PageShell>