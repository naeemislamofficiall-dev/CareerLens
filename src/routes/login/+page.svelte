<script lang="ts">
    import { onMount } from 'svelte';
    import { authClient } from '#lib/auth-client.js';
    import HeroIllustration from '#lib/login/HeroIllustration.svelte';
    import '@fontsource-variable/inter';

    type Provider = 'google' | 'github';
    type Mode = 'login' | 'signup';

    let mode = $state<Mode>('login');
    let busy = $state<Provider | null>(null);
    let failed = $state(false);

    const copy = {
        login: {
            title: 'Welcome Back!',
            sub: 'Sign in to continue to CareerLens',
            switchText: "Don't have an account?",
            switchLink: 'Create one'
        },
        signup: {
            title: 'Create Account',
            sub: 'Join CareerLens in one click',
            switchText: 'Already have an account?',
            switchLink: 'Sign in'
        }
    } as const;
    const t = $derived(copy[mode]);

    const features = [
        { title: 'Skill-Based Analysis', sub: 'See how your CV matches a job post', icon: 'zap' },
        { title: 'Explainable Score', sub: 'Every point backed by your CV text', icon: 'star' },
        { title: 'Actionable Tips', sub: 'Find gaps and improve your bullets', icon: 'bars' }
    ] as const;

    const icons = {
        user: ['M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2', 'M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0'],
        rocket: [
            'M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z',
            'M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z',
            'M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0',
            'M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5'
        ],
        zap: ['M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z'],
        star: ['M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z'],
        bars: ['M4 13h4v8H4z', 'M10 8h4v13h-4z', 'M16 3h4v18h-4z'],
        heart: ['M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z']
    } as const;

    const filledIcons = ['zap', 'star', 'bars', 'heart'];

    function nextUrl(): string {
        const n = new URLSearchParams(window.location.search).get('next') ?? '/';
        return n.startsWith('/') && !n.startsWith('//') ? n : '/';
    }

    onMount(async () => {
        if (new URLSearchParams(window.location.search).has('error')) failed = true;
        try {
            const r = await authClient.getSession();
            if (r.data?.user) window.location.replace(nextUrl());
        } catch {
            // not signed in, show the buttons
        }
    });

    async function signIn(provider: Provider) {
        busy = provider;
        failed = false;
        try {
            const next = nextUrl();
            const { error } = await authClient.signIn.social({
                provider,
                callbackURL: next,
                errorCallbackURL: `/login?error=1&next=${encodeURIComponent(next)}`
            });
            if (error) throw new Error('signin');
        } catch {
            failed = true;
            busy = null;
        }
    }

    const focus =
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8]';
</script>

{#snippet ico(name: keyof typeof icons, cls: string)}
    {@const filled = filledIcons.includes(name)}
    <svg
        viewBox="0 0 24 24"
        class={cls}
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
    >
        {#each icons[name] as d, i (i)}<path {d} />{/each}
    </svg>
{/snippet}

{#snippet logo(cls: string)}
    <span class="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#3730A3] {cls}" aria-hidden="true">
        <svg viewBox="0 0 24 24" class="h-[62%] w-[62%]" fill="none">
            <circle cx="11" cy="11" r="6" stroke="white" stroke-width="2" />
            <path d="M16 16l4 4" stroke="white" stroke-width="2" stroke-linecap="round" />
        </svg>
    </span>
{/snippet}

<svelte:head>
    <title>Sign in | CareerLens</title>
</svelte:head>

<div
    class="flex min-h-screen flex-col bg-gradient-to-b from-[#eef2ff] to-[#f6f8ff] p-3 sm:p-6"
    style="font-family: 'Inter Variable', ui-sans-serif, system-ui, sans-serif"
>
    <main
        class="relative mx-auto grid w-full max-w-[1344px] flex-1 overflow-hidden rounded-[28px] bg-white shadow-[0_20px_60px_-20px_rgba(70,90,190,0.25)] lg:max-h-[800px] lg:min-h-[720px] lg:grid-cols-[1.78fr_1fr]"
    >
        <!-- LEFT -->
        <section class="relative hidden overflow-hidden bg-gradient-to-br from-[#f3f6ff] via-[#e9eeff] to-[#dfe7ff] p-10 lg:flex lg:flex-col">
            <div class="pointer-events-none absolute -top-24 right-[-8%] h-80 w-80 rounded-full bg-[#dde4fb]/60"></div>
            <div class="pointer-events-none absolute bottom-[-12%] left-[42%] h-72 w-72 rounded-full bg-[#d6defa]/50"></div>

            <header class="relative z-10 flex items-center">
                <a href="/" class="inline-flex items-center gap-2 rounded-lg {focus}" aria-label="CareerLens home">
                    {@render logo('h-10 w-10')}
                    <span class="text-[26px] font-bold tracking-tight text-slate-900">Career<span class="text-[#3730A3]">Lens</span></span>
                </a>
            </header>

            <div class="relative z-10 mt-[88px]">
                <h2 class="text-[56px] leading-[1.08] font-extrabold tracking-tight whitespace-nowrap text-[#0b1230]">
                    Scan. Improve.<br />
                    <span class="bg-gradient-to-r from-[#1e3a8a] to-[#2b4fb8] bg-clip-text text-transparent">Match better.</span>
                </h2>
                <p class="mt-6 max-w-[380px] text-[19px] leading-[1.6] text-slate-600">
                    Upload your CV, paste a job post, and see how well they match, with evidence from your own CV.
                </p>

                <ul class="mt-9 flex flex-col gap-4">
                    {#each features as f (f.title)}
                        <li class="flex items-center gap-4">
                            <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e3eaff] text-[#1d4ed8]">
                                {@render ico(f.icon, 'h-5 w-5')}
                            </span>
                            <span>
                                <span class="block text-[17px] font-semibold text-slate-900">{f.title}</span>
                                <span class="block text-[14px] text-slate-600">{f.sub}</span>
                            </span>
                        </li>
                    {/each}
                </ul>
            </div>

            <HeroIllustration class="pointer-events-none absolute top-[24%] right-[-2%] z-0 hidden w-[60%] xl:block" />
        </section>

        <!-- RIGHT -->
        <section class="relative flex flex-col justify-center p-6 sm:p-10 lg:px-14">
            <a href="/" class="mb-6 inline-flex w-fit items-center gap-2 rounded-lg lg:hidden {focus}" aria-label="CareerLens home">
                {@render logo('h-9 w-9')}
                <span class="text-xl font-bold text-slate-900">Career<span class="text-[#1d4ed8]">Lens</span></span>
            </a>

            <h1 class="text-center text-[34px] leading-tight font-extrabold tracking-tight text-[#0b1230] sm:text-[40px]">{t.title}</h1>
            <p class="mt-2 text-center text-[17px] text-slate-700">{t.sub}</p>

            <div role="tablist" aria-label="Account" class="mt-9 grid grid-cols-2 border-b border-slate-200">
                {#each [{ id: 'login', label: 'Login', icon: 'user' }, { id: 'signup', label: 'Sign Up', icon: 'rocket' }] as tab (tab.id)}
                    <button
                        type="button"
                        role="tab"
                        aria-selected={mode === tab.id}
                        onclick={() => (mode = tab.id as Mode)}
                        class="-mb-px flex min-h-14 items-center justify-center gap-2.5 border-b-2 text-[17px] font-semibold {focus} {mode === tab.id
                            ? 'border-[#1d4ed8] text-[#1d4ed8]'
                            : 'border-transparent text-slate-900'}"
                    >
                        {@render ico(tab.icon as 'user' | 'rocket', 'h-5 w-5')}
                        {tab.label}
                    </button>
                {/each}
            </div>

            {#if failed}
                <div role="alert" class="mt-5 rounded-xl border border-red-300 bg-red-50 p-3 text-sm font-medium text-red-900">
                    Sign-in did not work. Please try again.
                </div>
            {/if}

            <div class="mt-8 flex flex-col gap-4">
                <button
                    type="button"
                    disabled={busy !== null}
                    onclick={() => signIn('google')}
                    class="flex h-14 w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white text-[16px] font-semibold text-slate-900 hover:bg-slate-50 disabled:opacity-50 {focus}"
                >
                    <svg aria-hidden="true" viewBox="0 0 24 24" class="h-6 w-6">
                        <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z" />
                        <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3c-1.08.72-2.45 1.16-4.05 1.16-3.13 0-5.78-2.11-6.73-4.96H1.27v3.09A12 12 0 0 0 12 24Z" />
                        <path fill="#FBBC05" d="M5.27 14.29A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.37-2.29V6.62H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.38l4-3.09Z" />
                        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.62l4 3.09C6.22 6.86 8.87 4.75 12 4.75Z" />
                    </svg>
                    Continue with Google
                </button>
                <button
                    type="button"
                    disabled={busy !== null}
                    onclick={() => signIn('github')}
                    class="flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-[#1b2236] text-[16px] font-semibold text-white hover:bg-[#252d45] disabled:opacity-50 {focus}"
                >
                    <svg aria-hidden="true" viewBox="0 0 24 24" class="h-6 w-6" fill="currentColor">
                        <path d="M12 .5C5.73.5.5 5.73.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z" />
                    </svg>
                    Continue with GitHub
                </button>
            </div>

            <p class="mt-7 text-center text-[16px] text-slate-900">
                {t.switchText}
                <button
                    type="button"
                    onclick={() => (mode = mode === 'login' ? 'signup' : 'login')}
                    class="font-semibold text-[#1d4ed8] {focus}"
                >
                    {t.switchLink}
                </button>
            </p>

            <p class="mt-3 text-center text-xs text-slate-600">
                By continuing you agree to the
                <a href="/terms" class="font-semibold text-[#1d4ed8] underline underline-offset-2">Terms</a>
                and
                <a href="/privacy" class="font-semibold text-[#1d4ed8] underline underline-offset-2">Privacy</a>.
            </p>
        </section>
    </main>

    <footer class="mx-auto flex w-full max-w-[1344px] flex-wrap items-center justify-between gap-2 px-4 py-5 text-sm text-slate-600">
        <span class="flex items-center gap-2">
            {@render logo('h-7 w-7')}
            <strong class="font-bold text-slate-900">CareerLens</strong>
            <span>&bull; CV and job post match checker</span>
        </span>
        <span class="flex items-center gap-2">
            Built for a better career journey
            <svg viewBox="0 0 24 24" class="h-4 w-4 text-red-500" fill="currentColor" aria-hidden="true">
                <path d={icons.heart[0]} />
            </svg>
        </span>
    </footer>
</div>