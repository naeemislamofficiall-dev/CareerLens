<script lang="ts">
	import { onMount } from "svelte";
	import {
		siDocker,
		siFigma,
		siGit,
		siGooglesearchconsole,
		siKubernetes,
		siNodedotjs,
		siPostgresql,
		siPython,
		siReact,
		siTypescript,
	} from "simple-icons";
	import { copy } from "#lib/landing/content.js";
	import { demoCopy } from "#lib/landing/demo-content.js";
	import { inview, reveal, tilt } from "#lib/landing/actions.js";
	import HeroScanner from "#lib/landing/HeroScanner.svelte";
	import LangMenu from "#lib/landing/LangMenu.svelte";
	import ScoreDemo from "#lib/landing/ScoreDemo.svelte";
	import UserMenu from "#lib/components/UserMenu.svelte";
	import { authClient } from "#lib/auth-client.js";
	import { langStore, loadLang, setLang } from "#lib/lang.svelte.js";

	const focus =
		"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]";
	const btnPrimary = `inline-flex min-h-12 items-center justify-center rounded-xl bg-[#3730A3] px-6 font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:-translate-y-0.5 hover:bg-[#312e91] ${focus}`;
	const btnSecondary = `inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-300 bg-white px-6 font-semibold text-slate-800 transition hover:-translate-y-0.5 hover:bg-slate-50 ${focus}`;
	const sectionY = "py-16";

	// brand = real logo (filled), line = stroke icon for skills with no simple-icons logo.
	type Chip = { name: string; kind: "brand" | "line"; path: string; color: string };

	const brand = (name: string, i: { path: string; hex: string }): Chip => ({
		name,
		kind: "brand",
		path: i.path,
		color: `#${i.hex}`,
	});

	// Names match the scorer taxonomy (src/lib/server/scoring/taxonomy.ts).
	const MARQUEE: Chip[] = [
		brand("React", siReact),
		brand("TypeScript", siTypescript),
		brand("Python", siPython),
		{ name: "SQL", kind: "line", color: "#336791", path: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" },
		brand("Docker", siDocker),
		{ name: "AWS", kind: "line", color: "#FF9900", path: "M4 8l2 8 2-6 2 6 2-8M5 19c4 2.5 10 2.5 14 0M17 17.5l2 1.5.5-2.5" },
		{ name: "Excel", kind: "line", color: "#217346", path: "M4 4h16v16H4zM8 8l8 8M16 8l-8 8" },
		{ name: "Power BI", kind: "line", color: "#F2C811", path: "M6 20V12M12 20V5M18 20V9" },
		brand("Node.js", siNodedotjs),
		brand("Figma", siFigma),
		brand("Git", siGit),
		brand("SEO", siGooglesearchconsole),
		brand("Kubernetes", siKubernetes),
		brand("PostgreSQL", siPostgresql),
		{ name: "Tableau", kind: "line", color: "#E97627", path: "M12 3v18M3 12h18M7.5 7.5v9M16.5 7.5v9M7.5 12h9" },
		{ name: "Agile", kind: "line", color: "#6D28D9", path: "M7 7h10l-3-3M17 17H7l3 3" },
	];
	const FEATURE_ICONS = [
		"M5 20V10M12 20V4M19 20v-7",
		"M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z",
		"M4 5h8M8 3v2M6 5c0 4 3 7 6 8M10 5c0 3-2 6-6 8M13 21l4-10 4 10M14.5 18h5",
		"M12 7v10M15 9.5c0-1.2-1.3-2-3-2s-3 .8-3 2 1.3 1.8 3 2 3 .8 3 2-1.3 2-3 2-3-.8-3-2",
	];
	const AUDIENCE_ICONS = [
		"M12 4l9 4-9 4-9-4zM7 10.5V15c0 1.2 2.2 2.5 5 2.5s5-1.3 5-2.5v-4.5",
		"M7 7h10l-3-3M17 17H7l3 3",
		"M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z",
	];
	const SECTION_IDS = ["how", "demo", "features", "privacy", "faq"];

	const session = authClient.useSession();
	const user = $derived($session.data?.user ?? null);
	const analyzeHref = $derived(user ? "/analyze" : "/login?next=%2Fanalyze");

	const lang = $derived(langStore.value);
	const t = $derived(copy[lang]);
	const d = $derived(demoCopy[lang]);
	const year = $derived(
		new Intl.NumberFormat(lang === "bn" ? "bn-BD" : "en-US", { useGrouping: false }).format(
			new Date().getFullYear(),
		),
	);
	const links = $derived([
		{ href: "#how", label: t.nav.how },
		{ href: "#demo", label: d.navDemo },
		{ href: "#features", label: t.nav.features },
		{ href: "#privacy", label: t.nav.privacy },
		{ href: "#faq", label: t.nav.faq },
	]);

	let menuOpen = $state(false);
	let scrolled = $state(false);
	let progress = $state(0);
	let active = $state("");
	let lineOn = $state(false);
	let ticking = false;

	function onScroll() {
		if (ticking) return;
		ticking = true;
		requestAnimationFrame(() => {
			const max = document.documentElement.scrollHeight - innerHeight;
			progress = max > 0 ? Math.min(scrollY / max, 1) : 0;
			scrolled = scrollY > 8;
			ticking = false;
		});
	}

	onMount(() => {
		loadLang();
		onScroll();
		const io = new IntersectionObserver(
			(entries) => {
				for (const e of entries) if (e.isIntersecting) active = e.target.id;
			},
			{ rootMargin: "-40% 0px -50% 0px" },
		);
		for (const id of SECTION_IDS) {
			const el = document.getElementById(id);
			if (el) io.observe(el);
		}
		return () => io.disconnect();
	});

	$effect(() => {
		document.documentElement.lang = lang;
	});
</script>

<svelte:window onscroll={onScroll} />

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
	aria-hidden="true"
	class="fixed top-0 left-0 z-50 h-0.5 w-full origin-left bg-linear-to-r from-[#4F46E5] to-[#6D28D9]"
	style="transform: scaleX({progress})"
></div>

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
	<header class="sticky top-0 z-40 px-3 pt-3 sm:px-6">
		<div
			class="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 rounded-full bg-white/80 py-2 pr-2 pl-4 ring-1 ring-slate-900/5 backdrop-blur-xl transition-shadow duration-300 sm:pl-5 {scrolled
				? 'shadow-[0_12px_40px_rgba(55,48,163,0.18)]'
				: 'shadow-[0_8px_30px_rgba(55,48,163,0.10)]'}"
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
						aria-current={active === link.href.slice(1) ? "true" : undefined}
						class="flex min-h-11 items-center rounded-full px-4 text-sm font-medium transition-colors {active === link.href.slice(1)
							? 'bg-indigo-50 text-[#3730A3]'
							: 'text-slate-800 hover:bg-slate-100'} {focus}"
					>
						{link.label}
					</a>
				{/each}
			</nav>

			<div class="flex items-center gap-2">
				<LangMenu bind:lang={() => langStore.value, (v) => setLang(v)} label={t.nav.language} />
				{#if user}
					<UserMenu />
				{:else}
					<a
						href="/login"
						class="hidden h-11 items-center gap-2 rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 lg:inline-flex {focus}"
					>
						<svg viewBox="0 0 24 24" class="h-4 w-4" aria-hidden="true">
							<path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
							<path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
							<path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" />
							<path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
						</svg>
						{t.nav.google}
					</a>
				{/if}
				<a
					href={analyzeHref}
					class="hidden h-11 items-center rounded-full bg-linear-to-r from-[#4338CA] to-[#3730A3] px-5 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(55,48,163,0.35)] transition hover:-translate-y-px hover:shadow-[0_10px_26px_rgba(55,48,163,0.45)] md:inline-flex {focus}"
				>
					{t.hero.primary}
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
						href={analyzeHref}
						class="mt-1 flex min-h-11 items-center justify-center rounded-full bg-linear-to-r from-[#4338CA] to-[#3730A3] px-4 font-semibold text-white {focus}"
					>
						{t.hero.primary}
					</a>
					{#if !user}
						<a
							href="/login"
							class="flex min-h-11 items-center justify-center rounded-full border border-slate-300 px-4 font-semibold text-slate-800 {focus}"
						>
							{t.nav.google}
						</a>
					{/if}
				</nav>
			</div>
		{/if}
	</header>

	<main id="main">
		<!-- Hero -->
		<div class="relative overflow-hidden">
			<div aria-hidden="true" class="drift pointer-events-none absolute top-24 -right-24 h-96 w-96 rounded-full bg-indigo-300/40 blur-3xl"></div>
			<div aria-hidden="true" class="drift pointer-events-none absolute bottom-20 -left-24 h-80 w-80 rounded-full bg-violet-300/30 blur-3xl" style="animation-delay: -4s"></div>

			<section class="relative mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-20">
				<div>
					<p class="rise mb-4 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3.5 py-1.5 text-sm font-semibold text-[#3730A3] ring-1 ring-indigo-200" style="--d: 0s">
						<span class="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true"></span>
						{d.badge}
					</p>
					<h1 class="rise text-4xl font-bold tracking-tight sm:text-5xl" style="--d: 0.05s">
						{t.hero.titleA}
						<span class="shimmer bg-linear-to-r from-[#3730A3] via-[#6D28D9] to-[#3730A3] bg-size-[200%_auto] bg-clip-text text-transparent">
							{t.hero.titleB}
						</span>
					</h1>
					<p class="rise mt-5 max-w-xl text-lg text-slate-700" style="--d: 0.2s">{t.hero.sub}</p>
					<div class="rise mt-7 flex flex-col gap-3 sm:flex-row" style="--d: 0.35s">
						<a href={analyzeHref} class={btnPrimary}>{t.hero.primary}</a>
						<a href="#demo" class={btnSecondary}>{d.demo.button}</a>
					</div>
					<ul class="rise mt-6 flex flex-wrap gap-2 text-sm font-medium text-slate-800" style="--d: 0.5s">
						<li class="rounded-full border border-slate-300 bg-white px-3.5 py-2">{t.hero.chipFree}</li>
						<li class="rounded-full border border-slate-300 bg-white px-3.5 py-2">{t.hero.chipPdf}</li>
					</ul>
				</div>

				<div class="rise-right">
					<div use:tilt={6}>
						<HeroScanner t={t.sample} />
					</div>
				</div>
			</section>
		</div>

		<!-- Skill ribbon -->
		<div class="overflow-hidden border-y border-slate-200 bg-white py-4">
			<div class="mb-5 flex items-center justify-center gap-3 px-4 sm:gap-5">
				<span aria-hidden="true" class="h-px w-10 bg-linear-to-r from-transparent to-slate-300 sm:w-24"></span>
				<p class="flex items-center gap-2 text-center text-sm font-semibold text-slate-700 sm:text-base">
					<span class="h-1.5 w-1.5 shrink-0 rounded-full bg-[#4F46E5]" aria-hidden="true"></span>
					{d.ribbon}
				</p>
				<span aria-hidden="true" class="h-px w-10 bg-linear-to-l from-transparent to-slate-300 sm:w-24"></span>
			</div>
			<div class="mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)">
			<div class="marquee flex w-max gap-4" aria-hidden="true">
				{#each [...MARQUEE, ...MARQUEE] as skill, i (i)}
					<span class="flex w-24 shrink-0 flex-col items-center gap-2">
						<span class="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
							{#if skill.kind === "brand"}
								<svg viewBox="0 0 24 24" class="h-6 w-6" fill={skill.color} aria-hidden="true">
									<path d={skill.path} />
								</svg>
							{:else}
								<svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke={skill.color} stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
									<path d={skill.path} />
								</svg>
							{/if}
						</span>
						<span class="text-[13px] font-medium whitespace-nowrap text-slate-600">{skill.name}</span>
					</span>
				{/each}
			</div>
			</div>
		</div>

		<!-- Steps -->
		<section id="how" class="scroll-mt-20 bg-white">
			<div class="mx-auto w-full max-w-6xl px-4 {sectionY} sm:px-6">
				<div use:reveal>
					<p class="text-center text-sm font-semibold tracking-wide text-[#3730A3] uppercase">{t.steps.eyebrow}</p>
					<h2 class="mt-2 text-center text-3xl font-bold tracking-tight">{t.steps.title}</h2>
				</div>
				<ol class="relative mt-10 grid gap-4 md:grid-cols-3" use:inview={() => (lineOn = true)}>
					<div aria-hidden="true" class="absolute top-2.375rem right-[16.6%] left-[16.6%] hidden h-0.5 bg-slate-200 md:block">
						<div class="h-full origin-left bg-[#3730A3] transition-transform duration-1400ms ease-out" style="transform: scaleX({lineOn ? 1 : 0})"></div>
					</div>
					{#each t.steps.items as step, i (step.title)}
						<li
							use:reveal={{ delay: i * 120 }}
							class="relative z-10 rounded-xl border border-slate-200 bg-[#F8F9FC] p-5 transition hover:-translate-y-1.5 hover:shadow-lg hover:shadow-indigo-500/10"
						>
							<span class="flex h-9 w-9 items-center justify-center rounded-full bg-[#3730A3] text-sm font-bold text-white">{i + 1}</span>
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

		<!-- Demo -->
		<section id="demo" class="mx-auto w-full max-w-6xl scroll-mt-20 px-4 {sectionY} sm:px-6">
			<div use:reveal>
				<p class="text-center text-sm font-semibold tracking-wide text-[#3730A3] uppercase">{d.demo.eyebrow}</p>
				<h2 class="mt-2 text-center text-3xl font-bold tracking-tight">{d.demo.title}</h2>
				<p class="mx-auto mt-3 max-w-2xl text-center text-slate-700">{d.demo.text}</p>
			</div>
			<div class="mt-8" use:reveal={{ delay: 100 }}>
				<ScoreDemo />
			</div>
		</section>

		<!-- Features -->
		<section id="features" class="scroll-mt-20 border-y border-slate-200 bg-white">
			<div class="mx-auto grid w-full max-w-6xl gap-10 px-4 {sectionY} sm:px-6 lg:grid-cols-2">
				<div use:reveal>
					<p class="text-sm font-semibold tracking-wide text-[#3730A3] uppercase">{t.features.eyebrow}</p>
					<h2 class="mt-2 text-3xl font-bold tracking-tight">{t.features.title}</h2>
					<p class="mt-4 max-w-md text-slate-700">{t.features.text}</p>
					<a href={analyzeHref} class="{btnPrimary} mt-6">{t.features.link}</a>
				</div>
				<div class="grid gap-4 sm:grid-cols-2">
					{#each t.features.items as item, i (item.title)}
						<div
							use:reveal={{ delay: i * 100 }}
							class="rounded-xl border p-5 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/10 {i === 0
								? 'border-indigo-200 bg-linear-to-br from-indigo-50 to-violet-50 sm:col-span-2'
								: 'border-slate-200 bg-[#F8F9FC]'}"
						>
							<span class="flex h-11 w-11 items-center justify-center rounded-xl bg-[#3730A3] text-white">
								<svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
									<path d={FEATURE_ICONS[i] ?? FEATURE_ICONS[0]} />
								</svg>
							</span>
							<h3 class="mt-4 font-semibold {i === 0 ? 'text-lg' : ''}">{item.title}</h3>
							<p class="mt-1 text-sm text-slate-700">{item.text}</p>
						</div>
					{/each}
				</div>
			</div>
		</section>

		<!-- Audience -->
		<section class="mx-auto w-full max-w-6xl px-4 {sectionY} sm:px-6">
			<div use:reveal>
				<p class="text-center text-sm font-semibold tracking-wide text-[#3730A3] uppercase">{d.audience.eyebrow}</p>
				<h2 class="mt-2 text-center text-3xl font-bold tracking-tight">{d.audience.title}</h2>
			</div>
			<div class="mt-8 grid gap-4 md:grid-cols-3">
				{#each d.audience.items as item, i (item.title)}
					<div
						use:reveal={{ delay: i * 120 }}
						class="rounded-xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1.5 hover:shadow-lg hover:shadow-indigo-500/10"
					>
						<svg viewBox="0 0 24 24" class="h-7 w-7 text-[#3730A3]" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
							<path d={AUDIENCE_ICONS[i] ?? AUDIENCE_ICONS[0]} />
						</svg>
						<h3 class="mt-4 text-lg font-semibold">{item.title}</h3>
						<p class="mt-1 text-slate-700">{item.text}</p>
					</div>
				{/each}
			</div>
		</section>

		<!-- Privacy -->
		<section id="privacy" class="scroll-mt-20 border-y border-slate-200 bg-white">
			<div class="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 {sectionY} sm:px-6 lg:grid-cols-2">
				<div use:reveal class="rounded-xl border border-slate-200 bg-[#F8F9FC] p-6">
					<h3 class="text-lg font-semibold">{d.privacyPoints.title}</h3>
					<ul class="mt-4 space-y-3">
						{#each d.privacyPoints.items as point (point)}
							<li class="flex gap-3 text-slate-800">
								<svg viewBox="0 0 24 24" class="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
									<path d="M5 12.5l4.5 4.5L19 7.5" />
								</svg>
								<span>{point}</span>
							</li>
						{/each}
					</ul>
					<p class="mt-4 text-sm text-slate-600">{d.privacyPoints.pending}</p>
				</div>
				<div use:reveal={{ delay: 100 }}>
					<p class="text-sm font-semibold tracking-wide text-[#3730A3] uppercase">{t.privacy.eyebrow}</p>
					<h2 class="mt-2 text-3xl font-bold tracking-tight">{t.privacy.title}</h2>
					<p class="mt-4 max-w-md text-slate-700">{t.privacy.text}</p>
					<a href="/privacy" class="{btnSecondary} mt-6">{t.privacy.link}</a>
				</div>
			</div>
		</section>

		<!-- FAQ -->
		<section id="faq" class="mx-auto w-full max-w-3xl scroll-mt-20 px-4 {sectionY} sm:px-6">
			<div use:reveal>
				<p class="text-center text-sm font-semibold tracking-wide text-[#3730A3] uppercase">{t.faq.eyebrow}</p>
				<h2 class="mt-2 text-center text-3xl font-bold tracking-tight">{t.faq.title}</h2>
			</div>
			<div class="mt-8 border-t border-slate-200" use:reveal={{ delay: 100 }}>
				{#each t.faq.items as item, i (item.q)}
					<details class="group border-b border-slate-200" open={i < 2}>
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
		<section class="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
			<div
				use:reveal
				class="flex flex-col items-start justify-between gap-6 rounded-xl bg-linear-to-br from-[#3730A3] to-[#5B21B6] p-8 text-white md:flex-row md:items-center"
			>
				<div>
					<h2 class="text-2xl font-bold tracking-tight sm:text-3xl">{t.cta.title}</h2>
					<p class="mt-2 text-indigo-100">{t.cta.text}</p>
				</div>
				<a
					href={analyzeHref}
					class="inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-6 font-semibold text-[#3730A3] transition hover:-translate-y-0.5 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
				>
					{t.cta.button}
				</a>
			</div>
		</section>
	</main>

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
				<a href="/privacy" class="flex min-h-11 items-center rounded-full px-4 text-sm font-medium text-slate-800 hover:bg-slate-100 {focus}">{t.footer.privacy}</a>
				<a href="/terms" class="flex min-h-11 items-center rounded-full px-4 text-sm font-medium text-slate-800 hover:bg-slate-100 {focus}">{t.footer.terms}</a>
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
	@keyframes marquee {
		to {
			transform: translateX(-50%);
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
	.marquee {
		animation: marquee 32s linear infinite;
	}
	.marquee:hover {
		animation-play-state: paused;
	}
	@media (prefers-reduced-motion: reduce) {
		.rise,
		.rise-right,
		.shimmer,
		.drift,
		.marquee {
			animation: none;
		}
	}
</style>