<script lang="ts">
	import { onMount } from 'svelte';
	import { copy, type Lang } from '#lib/landing/content.js';
	import HeroScanner from '#lib/landing/HeroScanner.svelte';
	import { langStore, loadLang, setLang } from '#lib/lang.svelte.js';
    import LangMenu from '#lib/landing/LangMenu.svelte';

	const focus =
		'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]';
	

	const lang = $derived(langStore.value);
	onMount(loadLang);
	let menuOpen = $state(false);
    
	const t = $derived(copy[lang]);
	const year = $derived(
		new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-US', { useGrouping: false }).format(
			new Date().getFullYear()
		)
	);
	const links = $derived([
		{ href: '#how', label: t.nav.how },
		{ href: '#features', label: t.nav.features },
		{ href: '#privacy', label: t.nav.privacy },
		{ href: '#faq', label: t.nav.faq }
	]);

	$effect(() => {
		document.documentElement.lang = lang;
	});
</script>

<svelte:head>
	<title>CareerLens</title>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>





<div
	class="min-h-screen bg-[#F8F9FC] text-[#0F172A] {lang === 'bn' ? 'leading-[1.7]' : ''}"
	style="font-family: 'Inter', 'Noto Sans Bengali', system-ui, sans-serif"
>
	<a
		href="#main"
		class="sr-only rounded-xl bg-white px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 {focus}"
	>
		{t.skip}
	</a>

	<!-- Navbar -->
		<!-- Navbar -->
	<header class="sticky top-0 z-40 px-3 pt-3 sm:px-6">
		<div
			class="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 rounded-full bg-white/80 py-2 pr-2 pl-4 shadow-[0_8px_30px_rgba(55,48,163,0.10)] ring-1 ring-slate-900/5 backdrop-blur-xl sm:pl-5"
		>
			<a href="/" class="flex min-h-11 items-center gap-2.5 rounded-full {focus}">
				<span class="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-[#4F46E5] to-[#3730A3] shadow-md shadow-indigo-500/30">
					<svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
						<circle cx="11" cy="11" r="6" stroke="white" stroke-width="2" />
						<path d="M16 16l4 4" stroke="white" stroke-width="2" stroke-linecap="round" />
					</svg>
				</span>
				<span class="text-lg font-bold">
					Career<span class="bg-linear-to-r from-[#3730A3] to-[#6D28D9] bg-clip-text text-transparent">Lens</span>
				</span>
			</a>

			<nav class="hidden items-center gap-1 md:flex" aria-label="Primary">
				{#each links as link (link.href)}
					<a
						href={link.href}
						class="flex min-h-11 items-center rounded-full px-4 text-sm font-medium text-slate-800 hover:bg-slate-100 {focus}"
					>
						{link.label}
					</a>
				{/each}
			</nav>

			<div class="flex items-center gap-2">
				<LangMenu bind:lang={() => langStore.value, (v) => setLang(v)} label={t.nav.language} />
				<a
					href="/login"
					class="hidden h-11 items-center gap-2.5 rounded-full bg-linear-to-r from-[#4338CA] to-[#3730A3] pr-5 pl-1.5 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(55,48,163,0.35)] transition hover:-translate-y-px hover:shadow-[0_10px_26px_rgba(55,48,163,0.45)] md:inline-flex {focus}"
				>
					<span class="flex h-8 w-8 items-center justify-center rounded-full bg-white">
						<svg viewBox="0 0 24 24" class="h-4.5 w-4.5" aria-hidden="true">
							<path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
							<path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
							<path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" />
							<path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
						</svg>
					</span>
					{t.nav.google}
				</a>
				<button
					type="button"
					class="flex h-11 w-11 items-center justify-center rounded-full border border-slate-300 bg-white md:hidden {focus}"
					aria-expanded={menuOpen}
					aria-controls="mobile-menu"
					aria-label={menuOpen ? t.nav.closeMenu : t.nav.menu}
					onclick={() => (menuOpen = !menuOpen)}
				>
					<svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
						{#if menuOpen}
							<path d="M6 6l12 12M18 6L6 18" stroke="#0F172A" stroke-width="2" stroke-linecap="round" />
						{:else}
							<path d="M4 7h16M4 12h16M4 17h16" stroke="#0F172A" stroke-width="2" stroke-linecap="round" />
						{/if}
					</svg>
				</button>
			</div>
		</div>

		{#if menuOpen}
			<div id="mobile-menu" class="mx-auto mt-2 max-w-6xl rounded-3xl bg-white p-2 shadow-lg ring-1 ring-slate-200 md:hidden">
				<nav class="flex flex-col gap-1" aria-label="Mobile">
					{#each links as link (link.href)}
						<a
							href={link.href}
							onclick={() => (menuOpen = false)}
							class="flex min-h-11 items-center rounded-2xl px-4 font-medium text-slate-800 hover:bg-slate-100 {focus}"
						>
							{link.label}
						</a>
					{/each}
					<a
						href="/login"
						class="mt-1 flex min-h-11 items-center justify-center rounded-full bg-linear-to-r from-[#4338CA] to-[#3730A3] px-4 font-semibold text-white {focus}"
					>
						{t.nav.google}
					</a>
				</nav>
			</div>
		{/if}
	</header>

	<main id="main">
		<!-- Hero -->
		<div class="relative overflow-hidden">
			<div
				aria-hidden="true"
				class="drift pointer-events-none absolute top-24 -right-24 h-96 w-96 rounded-full bg-indigo-300/40 blur-3xl"
			></div>
			<div
				aria-hidden="true"
				class="drift pointer-events-none absolute bottom-20 -left-24 h-80 w-80 rounded-full bg-violet-300/30 blur-3xl"
				style="animation-delay: -4s"
			></div>

			<section class="relative mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-20">
				<div>
					<h1 class="rise text-4xl font-bold tracking-tight sm:text-5xl" style="--d: 0.05s">
						{t.hero.titleA}
						<span class="shimmer bg-linear-to-r from-[#3730A3] via-[#6D28D9] to-[#3730A3] bg-size-200%_auto bg-clip-text text-transparent">
							{t.hero.titleB}
						</span>
					</h1>
					<p class="rise mt-5 max-w-xl text-lg text-slate-700" style="--d: 0.2s">{t.hero.sub}</p>
					<div class="rise mt-7 flex flex-col gap-3 sm:flex-row" style="--d: 0.35s">
						<a
							href="/analyze"
							class="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#3730A3] px-6 font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:-translate-y-0.5 hover:bg-[#312e91] {focus}"
						>
							{t.hero.primary}
						</a>
						<a
							href="#how"
							class="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-300 bg-white px-6 font-semibold text-slate-800 transition hover:-translate-y-0.5 hover:bg-slate-50 {focus}"
						>
							{t.hero.secondary}
						</a>
					</div>
					<ul class="rise mt-6 flex flex-wrap gap-2 text-sm font-medium text-slate-800" style="--d: 0.5s">
						<li class="rounded-full border border-slate-300 bg-white px-3.5 py-2">{t.hero.chipFree}</li>
						<li class="rounded-full border border-slate-300 bg-white px-3.5 py-2">{t.hero.chipPdf}</li>
					</ul>
				</div>

				<div class="rise-right">
					<HeroScanner t={t.sample} />
				</div>
			</section>
		</div>

		<!-- Steps -->
		<section id="how" class="scroll-mt-20 border-y border-slate-200 bg-white">
			<div class="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
				<p class="text-center text-sm font-semibold tracking-wide text-[#3730A3] uppercase">
					{t.steps.eyebrow}
				</p>
				<h2 class="mt-2 text-center text-3xl font-bold tracking-tight">{t.steps.title}</h2>
				<ol class="mt-10 grid gap-4 md:grid-cols-3">
					{#each t.steps.items as step, i (step.title)}
						<li class="rounded-xl border border-slate-200 bg-[#F8F9FC] p-5">
							<span class="flex h-9 w-9 items-center justify-center rounded-full bg-[#3730A3] text-sm font-bold text-white">
								{i + 1}
							</span>
							<h3 class="mt-4 text-lg font-semibold">{step.title}</h3>
							<p class="mt-1 text-slate-700">{step.text}</p>
						</li>
					{/each}
				</ol>
				<div class="mt-8 space-y-2 text-center text-sm text-slate-700">
					<p>{t.steps.fallback}</p>
					<p>{t.steps.guest}</p>
				</div>
			</div>
		</section>

		<!-- Features -->
		<section id="features" class="mx-auto grid w-full max-w-6xl scroll-mt-20 gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2">
			<div>
				<p class="text-sm font-semibold tracking-wide text-[#3730A3] uppercase">{t.features.eyebrow}</p>
				<h2 class="mt-2 text-3xl font-bold tracking-tight">{t.features.title}</h2>
				<p class="mt-4 max-w-md text-slate-700">{t.features.text}</p>
				<a
					href="/analyze"
					class="mt-6 inline-flex min-h-11 items-center rounded-xl font-semibold text-[#3730A3] underline underline-offset-4 {focus}"
				>
					{t.features.link}
				</a>
			</div>
			<div class="grid gap-4 sm:grid-cols-2">
				{#each t.features.items as item (item.title)}
					<div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
						<div class="h-1 w-8 rounded bg-[#3730A3]" aria-hidden="true"></div>
						<h3 class="mt-4 font-semibold">{item.title}</h3>
						<p class="mt-1 text-sm text-slate-700">{item.text}</p>
					</div>
				{/each}
			</div>
		</section>

		<!-- Privacy -->
		<section id="privacy" class="scroll-mt-20 border-y border-slate-200 bg-white">
			<div class="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2">
				<div class="rounded-xl border border-slate-200 bg-[#F8F9FC] p-6">
					<h3 class="text-lg font-semibold">{t.privacy.cardTitle}</h3>
					<p class="mt-2 text-slate-700">{t.privacy.cardText}</p>
				</div>
				<div>
					<p class="text-sm font-semibold tracking-wide text-[#3730A3] uppercase">{t.privacy.eyebrow}</p>
					<h2 class="mt-2 text-3xl font-bold tracking-tight">{t.privacy.title}</h2>
					<p class="mt-4 max-w-md text-slate-700">{t.privacy.text}</p>
					<a
						href="/privacy"
						class="mt-6 inline-flex min-h-11 items-center rounded-xl font-semibold text-[#3730A3] underline underline-offset-4 {focus}"
					>
						{t.privacy.link}
					</a>
				</div>
			</div>
		</section>

		<!-- FAQ -->
		<section id="faq" class="mx-auto w-full max-w-3xl scroll-mt-20 px-4 py-14 sm:px-6">
			<p class="text-center text-sm font-semibold tracking-wide text-[#3730A3] uppercase">{t.faq.eyebrow}</p>
			<h2 class="mt-2 text-center text-3xl font-bold tracking-tight">{t.faq.title}</h2>
			<div class="mt-8 border-t border-slate-200">
				{#each t.faq.items as item (item.q)}
					<details class="group border-b border-slate-200">
						<summary
							class="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold [&::-webkit-details-marker]:hidden {focus}"
						>
							<span>{item.q}</span>
							<span aria-hidden="true" class="text-2xl leading-none text-slate-600 transition-transform group-open:rotate-45">+</span>
						</summary>
						<p class="pb-4 text-slate-700">{item.a}</p>
					</details>
				{/each}
			</div>
		</section>

		<!-- Final CTA -->
		<section class="mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6">
			<div class="flex flex-col items-start justify-between gap-6 rounded-xl bg-[#3730A3] p-8 text-white md:flex-row md:items-center">
				<div>
					<h2 class="text-2xl font-bold tracking-tight sm:text-3xl">{t.cta.title}</h2>
					<p class="mt-2 text-indigo-100">{t.cta.text}</p>
				</div>
				<a
					href="/analyze"
					class="inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-6 font-semibold text-[#3730A3] hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
				>
					{t.cta.button}
				</a>
			</div>
		</section>
	</main>

	<!-- Footer -->
		<!-- Footer -->
	<footer class="px-3 pb-6 sm:px-6">
		<div
			class="mx-auto flex w-full max-w-6xl flex-col gap-6 rounded-3xl bg-white p-6 shadow-[0_8px_30px_rgba(55,48,163,0.08)] ring-1 ring-slate-900/5 md:flex-row md:items-center md:justify-between md:p-8"
		>
			<div>
				<a href="/" class="inline-flex min-h-11 items-center gap-2.5 rounded-full {focus}">
					<span class="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-[#4F46E5] to-[#3730A3] shadow-md shadow-indigo-500/30">
						<svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
							<circle cx="11" cy="11" r="6" stroke="white" stroke-width="2" />
							<path d="M16 16l4 4" stroke="white" stroke-width="2" stroke-linecap="round" />
						</svg>
					</span>
					<span class="text-lg font-bold">
						Career<span class="bg-linear-to-r from-[#3730A3] to-[#6D28D9] bg-clip-text text-transparent">Lens</span>
					</span>
				</a>
				<p class="mt-1 text-sm text-slate-700">{t.footer.tagline}</p>
				<p class="mt-1 text-sm text-slate-700">© {year} CareerLens</p>
			</div>
			<div class="flex flex-wrap items-center gap-2">
				<a
					href="/privacy"
					class="flex min-h-11 items-center rounded-full px-4 text-sm font-medium text-slate-800 hover:bg-slate-100 {focus}"
				>
					{t.footer.privacy}
				</a>
				<a
					href="/terms"
					class="flex min-h-11 items-center rounded-full px-4 text-sm font-medium text-slate-800 hover:bg-slate-100 {focus}"
				>
					{t.footer.terms}
				</a>
				<LangMenu bind:lang={() => langStore.value, (v) => setLang(v)} label={t.nav.language} up />
			</div>
		</div>
	</footer>

</div>
<style>
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(20px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes rise-right {
		from {
			opacity: 0;
			transform: translateX(36px) scale(0.96);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes shimmer {
		to {
			background-position: 200% center;
		}
	}
	@keyframes drift {
		0%,
		100% {
			transform: translate3d(0, 0, 0);
		}
		50% {
			transform: translate3d(0, 24px, 0) scale(1.06);
		}
	}
	.rise {
		animation: rise 0.7s cubic-bezier(0.2, 0.7, 0.2, 1) both;
		animation-delay: var(--d, 0s);
	}
	.rise-right {
		animation: rise-right 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) 0.25s both;
	}
	.shimmer {
		animation: shimmer 6s linear infinite;
	}
	.drift {
		animation: drift 9s ease-in-out infinite;
	}
	@media (prefers-reduced-motion: reduce) {
		.rise,
		.rise-right,
		.shimmer,
		.drift {
			animation: none;
		}
	}
</style>