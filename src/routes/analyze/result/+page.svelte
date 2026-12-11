<script lang="ts">
    import { onMount } from "svelte";
    import PageShell from "#lib/components/PageShell.svelte";
    import { resultCopy, type AnalysisView } from "#lib/analyze/result-content.js";
    import { aiCopy, PLACEHOLDER } from "#lib/analyze/ai-content.js";
    import { runAiClient, type AiOutcome } from "#lib/analyze/ai-client.js";
    import { authClient } from "#lib/auth-client.js";
    import { langStore } from "#lib/lang.svelte.js";
    import SalaryPanel from "#lib/analyze/SalaryPanel.svelte";

    const RESULT_KEY = "careerlens:analysis";
    const AI_KEY = "careerlens:ai";
    const CV_KEY = "careerlens:cv-reviewed";
    const JD_KEY = "careerlens:jd-draft";
    const focus =
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]";
    const btn =
        "inline-flex min-h-11 items-center justify-center rounded-xl px-5 font-bold " + focus;

    const t = $derived(resultCopy[langStore.value]);
    const a = $derived(aiCopy[langStore.value]);
    const nf = $derived(new Intl.NumberFormat(langStore.value === "bn" ? "bn-BD" : "en-US"));

    let ready = $state(false);
    let view = $state<AnalysisView | null>(null);
    let ai = $state<AiOutcome | null>(null);
    let aiBusy = $state(false);
    let aiError = $state<string | null>(null);
    let tab = $state<"en" | "bn">(langStore.value);
    let copiedKey = $state("");
    let loggedIn = $state(false);
    let saveState = $state<"idle" | "saving" | "saved" | "failed">("idle");

    onMount(async () => {
        try {
            const raw = sessionStorage.getItem(RESULT_KEY);
            if (raw) view = JSON.parse(raw) as AnalysisView;
        } catch {
            // show the empty state
        }
        ready = true;
        if (!view) return;
        try {
            const r = await authClient.getSession();
            loggedIn = !!r.data?.user;
        } catch {
            loggedIn = false;
        }
        try {
            const cached = sessionStorage.getItem(AI_KEY);
            if (cached) {
                ai = JSON.parse(cached) as AiOutcome;
                if (!refined) await refine(ai);
                return;
            }
        } catch {
            // run AI below
        }
        await loadAi();
    });

    function readInputs(): { cv: unknown; jdText: string; targetRole?: string } | null {
        try {
            const cv = sessionStorage.getItem(CV_KEY);
            const jd = sessionStorage.getItem(JD_KEY);
            if (!cv || !jd) return null;
            const d = JSON.parse(jd) as { text?: string; targetRole?: string };
            if (typeof d.text !== "string") return null;
            return {
                cv: JSON.parse(cv),
                jdText: d.text,
                targetRole: d.targetRole || undefined
            };
        } catch {
            return null;
        }
    }

    async function loadAi() {
        const inp = readInputs();
        if (!inp || aiBusy) return;
        aiBusy = true;
        aiError = null;
        const r = await runAiClient(inp.cv, inp.jdText, inp.targetRole);
        if (r.ok) {
            ai = r.outcome;
            try {
                sessionStorage.setItem(AI_KEY, JSON.stringify(r.outcome));
            } catch {
                // cache is optional
            }
            await refine(r.outcome);
        } else {
            aiError = r.code;
        }
        aiBusy = false;
    }

        const refined = $derived(view !== null && "aiParts" in view);
    const refinedNote = {
        en: "Updated using the AI reading of the job post: experience and tools are included.",
        bn: "জব পোস্টের AI বিশ্লেষণ ব্যবহার করে আপডেট করা হয়েছে: অভিজ্ঞতা ও টুল যুক্ত হয়েছে।"
    };

    // Experience and tools are scored on the server, from the AI reading of the job post.
    async function refine(outcome: unknown) {
        const inp = readInputs();
        const part = (
            outcome as { analyze?: { state?: string; data?: { requirements?: unknown } } } | null
        )?.analyze;
        const requirements = part?.state === "done" ? part.data?.requirements : undefined;
        if (!inp || !Array.isArray(requirements)) return;
        try {
            const res = await fetch("/api/analyze/refine", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ cv: inp.cv, jdText: inp.jdText, requirements })
            });
            if (!res.ok) return;
            const body = (await res.json()) as { ok: boolean; data?: AnalysisView };
            if (!body.ok || !body.data) return;
            view = body.data;
            sessionStorage.setItem(RESULT_KEY, JSON.stringify(body.data));
        } catch {
            // the first score stays
        }
    }

    async function save() {
        const inp = readInputs();
        if (!inp || saveState === "saving") return;
        saveState = "saving";
        try {
            const res = await fetch("/api/analyses", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                    cv: inp.cv,
                    jdText: inp.jdText,
                    targetRole: inp.targetRole,
                    locale: langStore.value,
                    ai: ai ?? undefined
                })
            });
            if (res.status === 401) {
                loggedIn = false;
                saveState = "idle";
                return;
            }
            saveState = res.status === 201 ? "saved" : "failed";
        } catch {
            saveState = "failed";
        }
    }

    async function copy(key: string, text: string) {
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

    function parts(s: string): string[] {
        return s.split(PLACEHOLDER);
    }

    const total = $derived(view ? view.matched.length + view.missing.length : 0);
    const aiMsg = $derived(
        aiError === "AI_DISABLED" ? a.off : aiError === "RATE_LIMITED" ? a.rate : a.failed
    );
</script>

<svelte:head>
    <title>{t.title} | CareerLens</title>
</svelte:head>

<PageShell>
    <h1 class="mt-6 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">{t.title}</h1>

    {#if ready && !view}
        <div class="mt-4 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200" role="status">
            {t.noResult}
            <a href="/analyze/job" class="font-bold underline underline-offset-2">{t.noResultLink}</a>
        </div>
    {/if}

    {#if view}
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
            {#if refined}
                <p class="mt-2 text-xs font-semibold text-[#3730A3]">{refinedNote[langStore.value]}</p>
            {/if}
        </section>

        {#if view.score !== null}
            <section class="mt-5">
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
                                {#if m.weight > 1}<span class="text-xs text-slate-500"> · {t.required}</span>{/if}
                            </li>
                        {/each}
                    </ul>
                </section>
            {/if}
        {/if}

        <section class="mt-8" aria-live="polite">
            <h2 class="text-lg font-bold text-slate-900">{a.aiTitle}</h2>
            <p class="mt-1 text-xs leading-relaxed text-slate-500">{a.aiNote}</p>

            {#if aiBusy}
                <p class="mt-3 text-sm font-medium text-slate-700" role="status">{a.loading}</p>
            {/if}

            {#if aiError && !aiBusy}
                <div class="mt-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
                    <p>{aiMsg}</p>
                    {#if aiError !== "AI_DISABLED"}
                        <button type="button" onclick={loadAi} class="{btn} mt-3 border border-amber-300 bg-white text-slate-800">{a.retry}</button>
                    {/if}
                </div>
            {/if}

            {#if ai && !aiBusy}
                <div class="mt-4">
                    <h3 class="text-base font-bold text-slate-900">{a.rewritesTitle}</h3>
                    {#if ai.rewrites.state === "failed"}
                        <p class="mt-2 text-sm text-slate-700">{a.failed}</p>
                        <button type="button" onclick={() => { sessionStorage.removeItem(AI_KEY); ai = null; loadAi(); }} class="{btn} mt-2 border border-slate-300 bg-white text-slate-800">{a.retry}</button>
                    {:else if ai.rewrites.data.rewrites.length === 0}
                        <p class="mt-2 text-sm text-slate-600">{a.rewritesEmpty}</p>
                    {:else}
                        <ul class="mt-3 space-y-4">
                            {#each ai.rewrites.data.rewrites as r, ri (ri)}
                                <li class="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
                                    <p class="text-xs font-semibold text-slate-500">{a.original}</p>
                                    <p class="text-sm text-slate-800">{r.original}</p>
                                    {#each r.alternatives as alt, ai2 (ai2)}
                                        <div class="mt-3 rounded-xl bg-indigo-50/60 p-3">
                                            <p class="text-xs font-semibold text-[#3730A3]">{a.option.replace("{n}", nf.format(ai2 + 1))}</p>
                                            <p class="mt-1 text-sm text-slate-900">
                                                {#each parts(alt) as p, pi (pi)}{p}{#if pi < parts(alt).length - 1}<mark class="rounded bg-yellow-200 px-1 font-semibold text-slate-900">{PLACEHOLDER}</mark>{/if}{/each}
                                            </p>
                                            <button type="button" onclick={() => copy(`${ri}-${ai2}`, alt)} class="{btn} mt-2 border border-slate-300 bg-white text-sm text-slate-800">
                                                {copiedKey === `${ri}-${ai2}` ? a.copied : a.copy}
                                            </button>
                                        </div>
                                    {/each}
                                    {#if r.changesExplained.length > 0}
                                        <p class="mt-3 text-xs font-semibold text-slate-500">{a.changes}</p>
                                        <ul class="list-disc pl-5 text-sm text-slate-700">
                                            {#each r.changesExplained as c, ci (ci)}<li>{c}</li>{/each}
                                        </ul>
                                    {/if}
                                </li>
                            {/each}
                        </ul>
                    {/if}
                </div>

                <div class="mt-6">
                    <h3 class="text-base font-bold text-slate-900">{a.summaryTitle}</h3>
                    {#if ai.summary.state === "failed"}
                        <p class="mt-2 text-sm text-slate-700">{a.failed}</p>
                        <button type="button" onclick={() => { sessionStorage.removeItem(AI_KEY); ai = null; loadAi(); }} class="{btn} mt-2 border border-slate-300 bg-white text-slate-800">{a.retry}</button>
                    {:else}
                        <div class="mt-2 flex gap-2" role="tablist">
                            {#each [["en", a.tabEn], ["bn", a.tabBn]] as [k, label] (k)}
                                <button type="button" role="tab" aria-selected={tab === k} onclick={() => (tab = k as "en" | "bn")}
                                    class="{btn} border {tab === k ? 'border-[#3730A3] bg-[#3730A3] text-white' : 'border-slate-300 bg-white text-slate-800'}">{label}</button>
                            {/each}
                        </div>
                        <div class="mt-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
                            <p class="text-sm leading-relaxed text-slate-900" lang={tab}>{ai.summary.data[tab]}</p>
                            <button type="button" onclick={() => ai?.summary.state === "done" && copy("sum", ai.summary.data[tab])} class="{btn} mt-3 border border-slate-300 bg-white text-sm text-slate-800">
                                {copiedKey === "sum" ? a.copied : a.copy}
                            </button>
                        </div>
                    {/if}
                </div>
            {/if}
        </section>
        <SalaryPanel />
        
        <section class="mt-8 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
            <h2 class="text-base font-bold text-slate-900">{a.saveTitle}</h2>
            {#if saveState === "saved"}
                <p class="mt-2 text-sm font-medium text-green-800" role="status">{a.saved}
                    <a href="/history" class="font-bold underline underline-offset-2">{a.history}</a>
                </p>
            {:else if loggedIn}
                <button type="button" disabled={saveState === "saving"} onclick={save} class="{btn} mt-3 bg-[#3730A3] text-white hover:bg-[#2e2889] disabled:bg-slate-300 disabled:text-slate-600">
                    {saveState === "saving" ? a.saving : a.save}
                </button>
                {#if saveState === "failed"}<p role="alert" class="mt-2 text-sm text-red-800">{a.saveFailed}</p>{/if}
            {:else}
                <p class="mt-2 text-sm text-slate-700">{a.saveSignIn}</p>
                <a href="/login" class="{btn} mt-3 bg-[#3730A3] text-white hover:bg-[#2e2889]">{a.signIn}</a>
            {/if}
        </section>

        <p class="mt-6 text-xs text-slate-500">{t.keywordNote.replace("{v}", view.version)}</p>

        <div class="mt-6 flex flex-col gap-3 sm:flex-row">
            <a href="/analyze/job" class="{btn} min-h-12 bg-[#3730A3] text-white hover:bg-[#2e2889]">{t.edit}</a>
            <a href="/analyze" class="{btn} min-h-12 border border-slate-300 bg-white text-slate-800 hover:bg-slate-50">{t.again}</a>
        </div>
    {/if}
</PageShell>