<script lang="ts">
    import { onMount } from "svelte";
    import PageShell from "#lib/components/PageShell.svelte";
    import { resultCopy, type AnalysisView } from "#lib/analyze/result-content.js";
    import { saveCopy } from "#lib/analyze/save-content.js";
    import { authClient } from "#lib/auth-client.js";
    import { langStore } from "#lib/lang.svelte.js";
    import SalaryPanel from "#lib/analyze/SalaryPanel.svelte";

    const RESULT_KEY = "careerlens:analysis";
    const CV_KEY = "careerlens:cv-reviewed";
    const REQ_KEY = "careerlens:requirements";
    const JD_KEY = "careerlens:jd-draft";
    const focus =
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]";
    const btn =
        "inline-flex min-h-11 items-center justify-center rounded-xl px-5 font-bold " + focus;

    const t = $derived(resultCopy[langStore.value]);
    const s = $derived(saveCopy[langStore.value]);
    const nf = $derived(new Intl.NumberFormat(langStore.value === "bn" ? "bn-BD" : "en-US"));

    let ready = $state(false);
    let view = $state<AnalysisView | null>(null);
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

    function readRequirements(): unknown[] | undefined {
        try {
            const raw = sessionStorage.getItem(REQ_KEY);
            const parsed = raw ? JSON.parse(raw) : null;
            return Array.isArray(parsed) ? parsed : undefined;
        } catch {
            return undefined;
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
                    requirements: readRequirements()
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

    const total = $derived(view ? view.matched.length + view.missing.length : 0);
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
                <p class="mt-1 text-sm text-slate-600">
                    {langStore.value === "bn"
                        ? `${nf.format(total)}টি দক্ষতার মধ্যে ${nf.format(view.matched.length)}টি পাওয়া গেছে`
                        : `${nf.format(view.matched.length)} of ${nf.format(total)} skills found`}
                </p>
            {/if}
            <p class="mt-3 text-xs leading-relaxed text-slate-500">
                {langStore.value === "bn"
                    ? "মোট স্কোরে দক্ষতার পাশাপাশি, যাচাই করা গেলে অভিজ্ঞতা, টুল ও শিক্ষাও ধরা হয়। এটি চাকরি পাওয়ার পূর্বাভাস নয়।"
                    : "The score covers skills and, when they can be checked, experience, tools and education. It is not a prediction of whether you will be hired."}
            </p>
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

        {#if view.score !== null && view.missing.length > 0}
            <section class="mt-6 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
                <h2 class="text-lg font-bold text-slate-900">
                    {langStore.value === "bn" ? "এরপর কী করবেন" : "What to do next"}
                </h2>
                <p class="mt-1 text-sm text-slate-600">
                    {langStore.value === "bn"
                        ? "যে দক্ষতা সত্যিই আপনার আছে, শুধু সেটাই যোগ করুন।"
                        : "Only add a skill if you really have it."}
                </p>
                <ul class="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-800">
                    {#each [...view.missing].sort((a, b) => b.weight - a.weight) as m (m.skillId)}
                        <li>
                            <strong>{m.label}</strong>{m.weight > 1 ? ` (${t.required})` : ""}:
                            {langStore.value === "bn"
                                ? "জানা থাকলে কোনো প্রজেক্ট বা কাজের উদাহরণসহ লিখুন। না জানলে শেখার তালিকায় রাখুন।"
                                : "If you know it, add it with a project or work example. If not, put it on your learning list."}
                        </li>
                    {/each}
                </ul>
            </section>
        {/if}
        <SalaryPanel />

        <section class="mt-8 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
            <h2 class="text-base font-bold text-slate-900">{s.saveTitle}</h2>
            {#if saveState === "saved"}
                <p class="mt-2 text-sm font-medium text-green-800" role="status">{s.saved}
                    <a href="/history" class="font-bold underline underline-offset-2">{s.history}</a>
                </p>
            {:else if loggedIn}
                <button type="button" disabled={saveState === "saving"} onclick={save} class="{btn} mt-3 bg-[#3730A3] text-white hover:bg-[#2e2889] disabled:bg-slate-300 disabled:text-slate-600">
                    {saveState === "saving" ? s.saving : s.save}
                </button>
                {#if saveState === "failed"}<p role="alert" class="mt-2 text-sm text-red-800">{s.saveFailed}</p>{/if}
            {:else}
                <p class="mt-2 text-sm text-slate-700">{s.saveSignIn}</p>
                <a href="/login" class="{btn} mt-3 bg-[#3730A3] text-white hover:bg-[#2e2889]">{s.signIn}</a>
            {/if}
        </section>

        <p class="mt-6 text-xs text-slate-500">{t.keywordNote.replace("{v}", view.version)}</p>

        <div class="mt-6 flex flex-col gap-3 sm:flex-row">
            <a href="/analyze/job" class="{btn} min-h-12 bg-[#3730A3] text-white hover:bg-[#2e2889]">{t.edit}</a>
            <a href="/analyze" class="{btn} min-h-12 border border-slate-300 bg-white text-slate-800 hover:bg-slate-50">{t.again}</a>
        </div>
    {/if}
</PageShell>