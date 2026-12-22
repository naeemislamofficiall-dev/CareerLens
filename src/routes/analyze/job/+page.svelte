<script lang="ts">
    import { onMount } from 'svelte';
    import PageShell from '#lib/components/PageShell.svelte';
    import Stepper from '#lib/analyze/Stepper.svelte';
    import { analyzeCopy } from '#lib/analyze/content.js';
    import { jobCopy } from '#lib/analyze/job-content.js';
    import { ANALYSIS_ERRORS, ANALYZING } from '#lib/analyze/result-content.js';
    import { langStore } from '#lib/lang.svelte.js';

    const MIN = 100;
    const MAX = 20000;
    const REVIEWED_KEY = 'careerlens:cv-reviewed';
    const JD_KEY = 'careerlens:jd-draft';
    const RESULT_KEY = 'careerlens:analysis';
    const REQ_KEY = 'careerlens:requirements';
    const focus =
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]';
    const field =
        'mt-1 block min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-base font-normal text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#3730A3]';

    const t = $derived(jobCopy[langStore.value]);
    const steps = $derived(analyzeCopy[langStore.value].steps);
    const nf = $derived(new Intl.NumberFormat(langStore.value === 'bn' ? 'bn-BD' : 'en-US'));

    let ready = $state(false);
    let hasCv = $state(true);
    let text = $state('');
    let targetRole = $state('');
    let seniority = $state('');
    let consent = $state(false);
    let tried = $state(false);
    let busy = $state(false);
    let failed = $state(false);

    // Keeps ZWNJ (U+200C) and ZWJ (U+200D): Bangla conjuncts need them.
    function normalize(v: string): string {
        return v
            .normalize('NFC')
            .replace(/[\u200B\u2060\uFEFF]/g, '')
            // biome-ignore lint/suspicious/noControlCharactersInRegex: strip control characters on purpose
            .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
            .replace(/\r\n?/g, '\n')
            .trim();
    }

    const clean = $derived(normalize(text));
    const len = $derived(clean.length);
    const tooShort = $derived(len < MIN);
    const tooLong = $derived(len > MAX);
    const showShort = $derived(tried && tooShort);

    onMount(() => {
        try {
            hasCv = sessionStorage.getItem(REVIEWED_KEY) !== null;
            const raw = sessionStorage.getItem(JD_KEY);
            if (raw) {
                const d = JSON.parse(raw) as Record<string, unknown>;
                if (typeof d.text === 'string') text = d.text;
                if (typeof d.targetRole === 'string') targetRole = d.targetRole;
                if (typeof d.seniority === 'string') seniority = d.seniority;
            }
        } catch {
            // ignore, show an empty form
        }
        ready = true;
    });

    async function analyze() {
        tried = true;
        failed = false;
        if (!consent || tooShort || tooLong || busy) return;
        busy = true;
        try {
            const rawCv = sessionStorage.getItem(REVIEWED_KEY);
            if (!rawCv) {
                hasCv = false;
                return;
            }
            sessionStorage.setItem(
                JD_KEY,
                JSON.stringify({
                    text: clean,
                    targetRole: targetRole.trim().slice(0, 100),
                    seniority
                })
            );
            const res = await fetch('/api/analyze', {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ cv: JSON.parse(rawCv), jdText: clean })
            });
            const body = (await res.json()) as {
                ok: boolean;
                data?: unknown;
                requirements?: unknown;
            };
            if (!res.ok || !body.ok) {
                failed = true;
                return;
            }
            sessionStorage.setItem(RESULT_KEY, JSON.stringify(body.data));
            if (Array.isArray(body.requirements)) {
                sessionStorage.setItem(REQ_KEY, JSON.stringify(body.requirements));
            } else {
                sessionStorage.removeItem(REQ_KEY);
            }
            window.location.assign('/analyze/result');
        } catch {
            failed = true;
        } finally {
            busy = false;
        }
    }
</script>

<svelte:head>
    <title>{t.title} | CareerLens</title>
</svelte:head>

<PageShell>
    <Stepper {steps} current={3} />

    <h1 class="mt-6 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">{t.title}</h1>
    <p class="mt-1 text-sm leading-relaxed text-slate-600">{t.intro}</p>

    {#if ready && !hasCv}
        <div class="mt-4 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200" role="status">
            {t.noCv}
            <a href="/analyze/review" class="font-bold underline underline-offset-2">{t.noCvLink}</a>
        </div>
    {/if}

    {#if ready}
        <section class="mt-5 rounded-3xl bg-white p-5 shadow-[0_8px_30px_rgba(55,48,163,0.08)] ring-1 ring-slate-900/5 sm:p-6">
            <label class="block text-sm font-semibold text-slate-800" for="jd">{t.jd.label}</label>
            <textarea
                id="jd"
                class="{field} min-h-64 leading-relaxed"
                rows="12"
                placeholder={t.jd.placeholder}
                bind:value={text}
                aria-describedby="jd-help jd-count"
                aria-invalid={showShort || tooLong}
            ></textarea>
            <div class="mt-1 flex flex-wrap items-center justify-between gap-2 text-xs">
                <p id="jd-help" class="text-slate-500">
                    {t.jd.help.replace('{min}', nf.format(MIN)).replace('{max}', nf.format(MAX))}
                </p>
                <p id="jd-count" class="font-semibold {tooLong ? 'text-red-700' : 'text-slate-600'}">
                    {t.jd.count.replace('{n}', nf.format(len)).replace('{max}', nf.format(MAX))}
                </p>
            </div>

            {#if showShort}
                <p role="alert" class="mt-3 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-900 ring-1 ring-red-200">
                    {t.errors.short}
                </p>
            {/if}
            {#if tooLong}
                <p role="alert" class="mt-3 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-900 ring-1 ring-red-200">
                    {t.errors.long.replace('{max}', nf.format(MAX))}
                </p>
            {/if}

            <div class="mt-5 grid gap-3 sm:grid-cols-2">
                <label class="text-sm font-semibold text-slate-800">{t.role.label}
                    <input class={field} bind:value={targetRole} maxlength="100" aria-describedby="role-help" />
                    <span id="role-help" class="mt-1 block text-xs font-normal text-slate-500">{t.role.help}</span>
                </label>
                <label class="text-sm font-semibold text-slate-800">{t.seniority.label}
                    <select class={field} bind:value={seniority}>
                        {#each Object.entries(t.seniority.options) as [v, label] (v)}
                            <option value={v}>{label}</option>
                        {/each}
                    </select>
                </label>
            </div>
        </section>

        <div class="mt-5 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
            <label class="flex min-h-11 items-start gap-3">
                <input type="checkbox" bind:checked={consent} class="mt-0.5 size-5 shrink-0 accent-[#3730A3] {focus}" />
                <span class="text-sm font-medium text-slate-900">{t.consent.label}</span>
            </label>
            <p class="mt-2 text-sm">
                <a href="/privacy" class="font-semibold text-[#3730A3] underline underline-offset-2">{t.consent.link}</a>
            </p>
        </div>

        <p class="mt-4 text-xs leading-relaxed text-slate-500">{t.caveat}</p>

        {#if failed}
            <p role="alert" class="mt-5 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-900 ring-1 ring-red-200">
                {ANALYSIS_ERRORS[langStore.value]}
            </p>
        {/if}

        <div
            class="sticky bottom-0 -mx-4 mt-6 border-t border-slate-200 bg-[#F8F9FC]/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:backdrop-blur-none"
        >
            <div class="flex flex-col gap-3 sm:flex-row">
                <button
                    type="button"
                    disabled={!consent || busy}
                    onclick={analyze}
                    class="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#3730A3] px-6 font-bold text-white hover:bg-[#2e2889] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600 {focus}"
                >
                    {busy ? ANALYZING[langStore.value] : t.analyze}
                </button>
                <a
                    href="/analyze/review"
                    class="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-300 bg-white px-6 font-bold text-slate-800 hover:bg-slate-50 {focus}"
                >
                    {t.back}
                </a>
            </div>
            {#if !consent}
                <p class="mt-2 text-sm text-slate-700">{t.disabledHint}</p>
            {/if}
        </div>
    {/if}
</PageShell>
