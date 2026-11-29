<script lang="ts">
	import PageShell from '#lib/components/PageShell.svelte';
	import { langStore } from '#lib/lang.svelte.js';
	import { siteCopy } from '#lib/site/content.js';

	const t = $derived(siteCopy[langStore.value]);
</script>

<svelte:head>
	<title>{t.legal.privacyTitle} | CareerLens</title>
</svelte:head>

<PageShell>
	<h1 class="text-3xl font-bold tracking-tight">{t.legal.privacyTitle}</h1>
	<div class="mt-6 rounded-xl border border-slate-200 bg-white p-6">
		<p class="text-slate-800">{t.legal.pending}</p>
		<p class="mt-2 text-slate-700">{t.legal.note}</p>
	</div>
	<a
		href="/"
		class="mt-6 inline-flex min-h-11 items-center rounded-xl font-semibold text-[#3730A3] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
	>
		{t.legal.home}
	</a>
</PageShell>