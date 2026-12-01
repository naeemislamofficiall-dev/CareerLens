<script lang="ts">
    import { onMount } from 'svelte';
    import { page } from '$app/state';
    import PageShell from '#lib/components/PageShell.svelte';
    import Stepper from '#lib/analyze/Stepper.svelte';
    import { analyzeCopy } from '#lib/analyze/content.js';
    import { reviewCopy } from '#lib/analyze/review-content.js';
    import { langStore } from '#lib/lang.svelte.js';

    type Level = 'high' | 'medium' | 'low';
    type Exp = {
        id: number;
        title: string;
        company: string;
        location: string;
        type: string;
        start: string;
        end: string;
        current: boolean;
        bullets: string;
    };
    type Edu = {
        id: number;
        degree: string;
        field: string;
        institution: string;
        start: string;
        end: string;
        grade: string;
    };
    type Proj = { id: number; name: string; link: string; tech: string; description: string };
    type Cert = { id: number; name: string; issuer: string; year: string };
    type Lang = { id: number; name: string; level: string };
    type Key =
        | 'contact'
        | 'summary'
        | 'experience'
        | 'education'
        | 'skills'
        | 'projects'
        | 'certs'
        | 'languages';

    const DRAFT_KEY = 'careerlens:cv-draft';
    const REVIEWED_KEY = 'careerlens:cv-reviewed';
    const focus =
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]';
    const input =
        'mt-1 block min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-base font-normal text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#3730A3]';
    const lbl = 'text-sm font-semibold text-slate-800';
    const card =
        'rounded-3xl bg-white p-5 shadow-[0_8px_30px_rgba(55,48,163,0.08)] ring-1 ring-slate-900/5 sm:p-6';
    const ghost =
        'min-h-11 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50';

    const t = $derived(reviewCopy[langStore.value]);
    const steps = $derived(analyzeCopy[langStore.value].steps);
    const nf = $derived(new Intl.NumberFormat(langStore.value === 'bn' ? 'bn-BD' : 'en-US'));
    const manual = $derived(page.url.searchParams.get('manual') === '1');

    let ready = $state(false);
    let hasDraft = $state(false);
    let nextId = 0;
    let confidence = $state<Partial<Record<string, Level>>>({});
    let contact = $state({
        name: '',
        headline: '',
        email: '',
        phone: '',
        location: '',
        linkedin: '',
        github: '',
        website: ''
    });
    let summary = $state('');
    let experience = $state<Exp[]>([]);
    let education = $state<Edu[]>([]);
    let projects = $state<Proj[]>([]);
    let certs = $state<Cert[]>([]);
    let languages = $state<Lang[]>([]);
    let skills = $state<string[]>([]);
    let skillDraft = $state('');
    let errors = $state<string[]>([]);
    let saved = $state(false);

    function str(v: unknown): string {
        if (typeof v === 'string') return v;
        if (typeof v === 'number') return String(v);
        return '';
    }
    function rec(v: unknown): Record<string, unknown> {
        return v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
    }
    function list(v: unknown): unknown[] {
        return Array.isArray(v) ? v : [];
    }
    const emptyExp = (): Exp => ({
        id: nextId++,
        title: '',
        company: '',
        location: '',
        type: '',
        start: '',
        end: '',
        current: false,
        bullets: ''
    });
    const emptyEdu = (): Edu => ({
        id: nextId++,
        degree: '',
        field: '',
        institution: '',
        start: '',
        end: '',
        grade: ''
    });
    const emptyProj = (): Proj => ({ id: nextId++, name: '', link: '', tech: '', description: '' });
    const emptyCert = (): Cert => ({ id: nextId++, name: '', issuer: '', year: '' });
    const emptyLang = (): Lang => ({ id: nextId++, name: '', level: '' });

    onMount(() => {
        try {
            const draftRaw = sessionStorage.getItem(DRAFT_KEY);
            const raw = sessionStorage.getItem(REVIEWED_KEY) ?? draftRaw;
            if (raw && !manual) {
                const data = rec(JSON.parse(raw));
                const s = rec(data.sections);
                const c = rec(s.contact);
                hasDraft = true;
                confidence = rec(
                    rec(draftRaw ? JSON.parse(draftRaw) : {}).confidence
                ) as Partial<Record<string, Level>>;
                contact = {
                    name: str(c.name),
                    headline: str(c.headline),
                    email: str(c.email),
                    phone: str(c.phone),
                    location: str(c.location),
                    linkedin: str(c.linkedin),
                    github: str(c.github),
                    website: str(c.website)
                };
                summary = str(s.summary);
                experience = list(s.experience).map((e) => {
                    const r = rec(e);
                    return {
                        id: nextId++,
                        title: str(r.title),
                        company: str(r.company),
                        location: str(r.location),
                        type: str(r.type),
                        start: str(r.start),
                        end: str(r.end),
                        current: r.current === true,
                        bullets: list(r.bullets).map(str).join('\n')
                    };
                });
                education = list(s.education).map((e) => {
                    const r = rec(e);
                    return {
                        id: nextId++,
                        degree: str(r.degree),
                        field: str(r.field),
                        institution: str(r.institution),
                        start: str(r.start),
                        end: str(r.end) || str(r.year),
                        grade: str(r.grade)
                    };
                });
                skills = list(s.skills).map(str).filter(Boolean);
                projects = list(s.projects).map((e) => {
                    const r = rec(e);
                    return {
                        id: nextId++,
                        name: str(r.name),
                        link: str(r.link),
                        tech: list(r.tech).map(str).join(', ') || str(r.tech),
                        description: str(r.description)
                    };
                });
                certs = list(s.certifications).map((e) => {
                    const r = rec(e);
                    return { id: nextId++, name: str(r.name), issuer: str(r.issuer), year: str(r.year) };
                });
                languages = list(s.languages).map((e) => {
                    const r = rec(e);
                    return { id: nextId++, name: str(r.name), level: str(r.level) };
                });
            }
        } catch {
            // a broken draft just shows the empty form
        }
        if (experience.length === 0) experience = [emptyExp()];
        if (education.length === 0) education = [emptyEdu()];
        if (projects.length === 0) projects = [emptyProj()];
        if (certs.length === 0) certs = [emptyCert()];
        if (languages.length === 0) languages = [emptyLang()];
        ready = true;
    });

    function addSkill() {
        const parts = skillDraft
            .split(',')
            .map((x) => x.trim().slice(0, 60))
            .filter(Boolean);
        for (const p of parts) {
            if (skills.length >= 200) break;
            if (!skills.some((x) => x.toLowerCase() === p.toLowerCase())) skills = [...skills, p];
        }
        skillDraft = '';
    }
    function onSkillKey(e: KeyboardEvent) {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            addSkill();
        }
    }

    const bulletsOf = (e: Exp): string[] =>
        e.bullets
            .split('\n')
            .map((x) => x.trim())
            .filter(Boolean);
    const url = (v: string): string => {
        const x = v.trim();
        if (!x) return '';
        return /^https?:\/\//i.test(x) ? x : `https://${x}`;
    };
    const has = (...v: string[]) => v.some((x) => x.trim().length > 0);

    const filled = $derived.by(() => {
        const f: Record<Key, boolean> = {
            contact: has(contact.name, contact.email, contact.phone),
            summary: has(summary),
            experience: experience.some((e) => has(e.title, e.company, e.bullets)),
            education: education.some((e) => has(e.degree, e.institution)),
            skills: skills.length > 0,
            projects: projects.some((p) => has(p.name, p.description)),
            certs: certs.some((c) => has(c.name)),
            languages: languages.some((l) => has(l.name))
        };
        return f;
    });
    const filledCount = $derived(Object.values(filled).filter(Boolean).length);

    function save() {
        saved = false;
        if (skillDraft.trim()) addSkill();
        const exp = experience.filter((e) => has(e.title, e.company, e.bullets));
        const found: string[] = [];
        if (exp.length === 0 && skills.length === 0) found.push('need');
        if (exp.some((e) => bulletsOf(e).some((b) => b.length > 200))) found.push('bulletLong');
        if (exp.some((e) => bulletsOf(e).length > 80)) found.push('bulletMany');
        if (contact.email.trim() && !/^\S+@\S+\.\S+$/.test(contact.email.trim())) found.push('email');
        errors = found;
        if (found.length > 0) return;

        const opt = (k: string, v: string) => (v.trim() ? { [k]: v.trim() } : {});
        const sections = {
            contact: {
                ...opt('name', contact.name),
                ...opt('headline', contact.headline),
                ...opt('email', contact.email),
                ...opt('phone', contact.phone),
                ...opt('location', contact.location),
                ...opt('linkedin', url(contact.linkedin)),
                ...opt('github', url(contact.github)),
                ...opt('website', url(contact.website))
            },
            summary: summary.trim(),
            experience: exp.map((e) => ({
                title: e.title.trim(),
                company: e.company.trim(),
                ...opt('location', e.location),
                ...opt('type', e.type),
                ...opt('start', e.start),
                ...(e.current ? { current: true } : opt('end', e.end)),
                bullets: bulletsOf(e)
            })),
            education: education
                .filter((e) => has(e.degree, e.institution))
                .map((e) => ({
                    degree: e.degree.trim(),
                    institution: e.institution.trim(),
                    ...opt('field', e.field),
                    ...opt('start', e.start),
                    ...opt('end', e.end),
                    ...opt('grade', e.grade)
                })),
            skills,
            projects: projects
                .filter((p) => has(p.name, p.description))
                .map((p) => ({
                    name: p.name.trim(),
                    ...opt('link', url(p.link)),
                    tech: p.tech
                        .split(',')
                        .map((x) => x.trim())
                        .filter(Boolean),
                    description: p.description.trim()
                })),
            certifications: certs
                .filter((c) => has(c.name))
                .map((c) => ({ name: c.name.trim(), ...opt('issuer', c.issuer), ...opt('year', c.year) })),
            languages: languages
                .filter((l) => has(l.name))
                .map((l) => ({ name: l.name.trim(), ...opt('level', l.level) }))
        };
        try {
            // Temporary until the database step exists.
            sessionStorage.setItem(REVIEWED_KEY, JSON.stringify({ sections, userCorrected: true }));
            window.location.assign('/analyze/job');
        } catch {
            errors = ['need'];
        }
    }

    function drop<T extends { id: number }>(arr: T[], id: number, make: () => T): T[] {
        const next = arr.filter((x) => x.id !== id);
        return next.length === 0 ? [make()] : next;
    }

    const badge = (k: string) => confidence[k] === 'medium' || confidence[k] === 'low';
    const errText = (c: string) =>
        c === 'need'
            ? t.errors.need
            : c === 'bulletLong'
                ? t.errors.bulletLong
                : c === 'bulletMany'
                    ? t.errors.bulletMany
                    : t.errors.email;
</script>

<svelte:head>
    <title>{t.title} | CareerLens</title>
</svelte:head>

{#snippet head(key: Key, optional: boolean)}
    <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-lg font-bold text-slate-900">{t.sections[key]}</h2>
        <span class="flex items-center gap-2">
            {#if optional}
                <span class="text-xs font-semibold text-slate-500">{t.optional}</span>
            {/if}
            {#if hasDraft && badge(key)}
                <span class="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800 ring-1 ring-amber-200">{t.check}</span>
            {/if}
        </span>
    </div>
    <p class="mt-1 text-sm leading-relaxed text-slate-600">{t.hints[key]}</p>
    {#if hasDraft && confidence[key] === 'low'}
        <p class="mt-1 text-sm font-medium text-amber-800">{t.empty}</p>
    {/if}
{/snippet}

<PageShell>
    <Stepper {steps} current={2} />

    <h1 class="mt-6 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">{t.title}</h1>
    <p class="mt-1 text-sm leading-relaxed text-slate-600">{manual ? t.manualNote : t.intro}</p>

    {#if ready && !hasDraft && !manual}
        <div class="mt-4 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200" role="status">
            {t.noDraft}
            <a href="/analyze" class="font-bold underline underline-offset-2">{t.uploadLink}</a>
        </div>
    {/if}

    {#if ready}
        <div class="mt-5 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
            <div class="flex items-center justify-between gap-3 text-sm">
                <span class="font-bold text-slate-900">{t.progress.label}</span>
                <span class="font-semibold text-[#3730A3]">{t.progress.of(nf.format(filledCount), nf.format(8))}</span>
            </div>
            <div
                class="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200"
                role="progressbar"
                aria-label={t.progress.label}
                aria-valuemin={0}
                aria-valuemax={8}
                aria-valuenow={filledCount}
            >
                <div class="h-full rounded-full bg-[#3730A3] motion-safe:transition-[width] motion-safe:duration-300" style="width: {(filledCount / 8) * 100}%"></div>
            </div>
            <p class="mt-2 text-xs text-slate-500">{t.progress.note}</p>
        </div>

        <div class="mt-5 space-y-5">
            <section class={card}>
                {@render head('contact', false)}
                <div class="mt-4 grid gap-3 sm:grid-cols-2">
                    <label class={lbl}>{t.f.name}
                        <input class={input} bind:value={contact.name} autocomplete="name" /></label>
                    <label class={lbl}>{t.f.headline}
                        <input class={input} bind:value={contact.headline} maxlength="100" aria-describedby="hl-help" />
                        <span id="hl-help" class="mt-1 block text-xs font-normal text-slate-500">{t.f.headlineHelp}</span></label>
                    <label class={lbl}>{t.f.email}
                        <input class={input} type="email" bind:value={contact.email} autocomplete="email" /></label>
                    <label class={lbl}>{t.f.phone}
                        <input class={input} type="tel" bind:value={contact.phone} autocomplete="tel" /></label>
                    <label class={lbl}>{t.f.location}
                        <input class={input} bind:value={contact.location} /></label>
                    <label class={lbl}>{t.f.linkedin}
                        <input class={input} type="url" inputmode="url" bind:value={contact.linkedin} placeholder="linkedin.com/in/…" /></label>
                    <label class={lbl}>{t.f.github}
                        <input class={input} type="url" inputmode="url" bind:value={contact.github} placeholder="github.com/…" /></label>
                    <label class={lbl}>{t.f.website}
                        <input class={input} type="url" inputmode="url" bind:value={contact.website} /></label>
                </div>
                <p class="mt-4 text-xs leading-relaxed text-slate-500">{t.privacy}</p>
            </section>

            <section class={card}>
                {@render head('summary', false)}
                <label class="mt-3 block {lbl}">{t.f.summary}
                    <textarea class="{input} min-h-28 leading-relaxed" rows="4" maxlength="2000" bind:value={summary}></textarea>
                </label>
            </section>

            <section class={card}>
                {@render head('experience', false)}
                <div class="mt-4 space-y-4">
                    {#each experience as e, i (e.id)}
                        <fieldset class="rounded-2xl p-4 ring-1 ring-slate-200">
                            <legend class="px-1 text-xs font-bold text-slate-500">{t.entry} {nf.format(i + 1)}</legend>
                            <div class="grid gap-3 sm:grid-cols-2">
                                <label class={lbl}>{t.f.jobTitle}<input class={input} bind:value={e.title} /></label>
                                <label class={lbl}>{t.f.company}<input class={input} bind:value={e.company} /></label>
                                <label class={lbl}>{t.f.jobLocation}<input class={input} bind:value={e.location} /></label>
                                <label class={lbl}>{t.f.empType}
                                    <select class={input} bind:value={e.type}>
                                        {#each Object.entries(t.empTypes) as [v, label] (v)}
                                            <option value={v}>{label}</option>
                                        {/each}
                                    </select></label>
                                <label class={lbl}>{t.f.start}<input class={input} bind:value={e.start} /></label>
                                <label class={lbl}>{t.f.end}<input class={input} bind:value={e.end} disabled={e.current} /></label>
                            </div>
                            <label class="mt-3 flex min-h-11 items-center gap-3 text-sm font-semibold text-slate-800">
                                <input type="checkbox" class="size-5 accent-[#3730A3] {focus}" bind:checked={e.current} />
                                {t.f.current}
                            </label>
                            <label class="mt-2 block {lbl}">{t.f.bullets}
                                <textarea class="{input} leading-relaxed" rows="5" bind:value={e.bullets}></textarea>
                            </label>
                            <button type="button" class="mt-3 {ghost} {focus}" onclick={() => (experience = drop(experience, e.id, emptyExp))}>{t.remove}</button>
                        </fieldset>
                    {/each}
                </div>
                <button type="button" class="mt-4 {ghost} {focus}" onclick={() => (experience = [...experience, emptyExp()])}>{t.add.exp}</button>
            </section>

            <section class={card}>
                {@render head('education', false)}
                <div class="mt-4 space-y-4">
                    {#each education as e, i (e.id)}
                        <fieldset class="rounded-2xl p-4 ring-1 ring-slate-200">
                            <legend class="px-1 text-xs font-bold text-slate-500">{t.entry} {nf.format(i + 1)}</legend>
                            <div class="grid gap-3 sm:grid-cols-2">
                                <label class={lbl}>{t.f.degree}<input class={input} bind:value={e.degree} /></label>
                                <label class={lbl}>{t.f.field}<input class={input} bind:value={e.field} /></label>
                                <label class="{lbl} sm:col-span-2">{t.f.institution}<input class={input} bind:value={e.institution} /></label>
                                <label class={lbl}>{t.f.startYear}<input class={input} bind:value={e.start} inputmode="numeric" /></label>
                                <label class={lbl}>{t.f.endYear}<input class={input} bind:value={e.end} inputmode="numeric" /></label>
                                <label class={lbl}>{t.f.grade}<input class={input} bind:value={e.grade} /></label>
                            </div>
                            <button type="button" class="mt-3 {ghost} {focus}" onclick={() => (education = drop(education, e.id, emptyEdu))}>{t.remove}</button>
                        </fieldset>
                    {/each}
                </div>
                <button type="button" class="mt-4 {ghost} {focus}" onclick={() => (education = [...education, emptyEdu()])}>{t.add.edu}</button>
            </section>

            <section class={card}>
                {@render head('skills', false)}
                {#if skills.length > 0}
                    <ul class="mt-3 flex flex-wrap gap-2">
                        {#each skills as s (s)}
                            <li class="inline-flex items-center gap-1 rounded-full bg-indigo-50 py-1 pr-1 pl-3 text-sm font-semibold text-[#3730A3] ring-1 ring-indigo-200">
                                {s}
                                <button type="button" class="grid size-8 place-items-center rounded-full hover:bg-indigo-100 {focus}" aria-label="{t.remove}: {s}" onclick={() => (skills = skills.filter((x) => x !== s))}>
                                    <svg viewBox="0 0 20 20" class="size-4" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke-linecap="round" /></svg>
                                </button>
                            </li>
                        {/each}
                    </ul>
                {/if}
                <label class="mt-3 block {lbl}" for="skill-input">{t.f.skillInput}</label>
                <div class="mt-1 flex gap-2">
                    <input id="skill-input" class="{input} mt-0 flex-1" bind:value={skillDraft} onkeydown={onSkillKey} maxlength="60" aria-describedby="skill-help" />
                    <button type="button" class="{ghost} {focus}" onclick={addSkill}>{t.add.skill}</button>
                </div>
                <p id="skill-help" class="mt-1 text-xs text-slate-500">{t.f.skillHelp}</p>
            </section>

            <section class={card}>
                {@render head('projects', true)}
                <div class="mt-4 space-y-4">
                    {#each projects as p, i (p.id)}
                        <fieldset class="rounded-2xl p-4 ring-1 ring-slate-200">
                            <legend class="px-1 text-xs font-bold text-slate-500">{t.entry} {nf.format(i + 1)}</legend>
                            <div class="grid gap-3 sm:grid-cols-2">
                                <label class={lbl}>{t.f.projName}<input class={input} bind:value={p.name} /></label>
                                <label class={lbl}>{t.f.projLink}<input class={input} type="url" inputmode="url" bind:value={p.link} /></label>
                                <label class="{lbl} sm:col-span-2">{t.f.projTech}<input class={input} bind:value={p.tech} /></label>
                            </div>
                            <label class="mt-3 block {lbl}">{t.f.projDesc}
                                <textarea class="{input} leading-relaxed" rows="3" maxlength="600" bind:value={p.description}></textarea>
                            </label>
                            <button type="button" class="mt-3 {ghost} {focus}" onclick={() => (projects = drop(projects, p.id, emptyProj))}>{t.remove}</button>
                        </fieldset>
                    {/each}
                </div>
                <button type="button" class="mt-4 {ghost} {focus}" onclick={() => (projects = [...projects, emptyProj()])}>{t.add.proj}</button>
            </section>

            <section class={card}>
                {@render head('certs', true)}
                <div class="mt-4 space-y-4">
                    {#each certs as c, i (c.id)}
                        <fieldset class="rounded-2xl p-4 ring-1 ring-slate-200">
                            <legend class="px-1 text-xs font-bold text-slate-500">{t.entry} {nf.format(i + 1)}</legend>
                            <div class="grid gap-3 sm:grid-cols-2">
                                <label class="{lbl} sm:col-span-2">{t.f.certName}<input class={input} bind:value={c.name} /></label>
                                <label class={lbl}>{t.f.certIssuer}<input class={input} bind:value={c.issuer} /></label>
                                <label class={lbl}>{t.f.certYear}<input class={input} bind:value={c.year} inputmode="numeric" /></label>
                            </div>
                            <button type="button" class="mt-3 {ghost} {focus}" onclick={() => (certs = drop(certs, c.id, emptyCert))}>{t.remove}</button>
                        </fieldset>
                    {/each}
                </div>
                <button type="button" class="mt-4 {ghost} {focus}" onclick={() => (certs = [...certs, emptyCert()])}>{t.add.cert}</button>
            </section>

            <section class={card}>
                {@render head('languages', true)}
                <div class="mt-4 space-y-4">
                    {#each languages as l, i (l.id)}
                        <fieldset class="rounded-2xl p-4 ring-1 ring-slate-200">
                            <legend class="px-1 text-xs font-bold text-slate-500">{t.entry} {nf.format(i + 1)}</legend>
                            <div class="grid gap-3 sm:grid-cols-2">
                                <label class={lbl}>{t.f.langName}<input class={input} bind:value={l.name} /></label>
                                <label class={lbl}>{t.f.langLevel}
                                    <select class={input} bind:value={l.level}>
                                        {#each Object.entries(t.langLevels) as [v, label] (v)}
                                            <option value={v}>{label}</option>
                                        {/each}
                                    </select></label>
                            </div>
                            <button type="button" class="mt-3 {ghost} {focus}" onclick={() => (languages = drop(languages, l.id, emptyLang))}>{t.remove}</button>
                        </fieldset>
                    {/each}
                </div>
                <button type="button" class="mt-4 {ghost} {focus}" onclick={() => (languages = [...languages, emptyLang()])}>{t.add.lang}</button>
            </section>
        </div>

        {#if errors.length > 0}
            <div role="alert" class="mt-5 rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-900 ring-1 ring-red-200">
                {#each errors as code (code)}
                    <p>{errText(code)}</p>
                {/each}
            </div>
        {/if}

        {#if saved}
            <div role="status" class="mt-5 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900 ring-1 ring-emerald-200">
                <p class="font-bold">{t.saved.title}</p>
                <p class="mt-0.5 leading-relaxed">{t.saved.body}</p>
            </div>
        {/if}

        <div class="mt-6 flex flex-col gap-3 sm:flex-row">
            <button type="button" onclick={save} class="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#3730A3] px-6 font-bold text-white hover:bg-[#2e2889] {focus}">
                {t.save}
            </button>
            <a href="/analyze" class="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-300 bg-white px-6 font-bold text-slate-800 hover:bg-slate-50 {focus}">
                {t.back}
            </a>
        </div>
    {/if}
</PageShell>
