<script lang="ts">
	import { page } from '$app/state';
	import PageShell from '#lib/components/PageShell.svelte';
	import { langStore } from '#lib/lang.svelte.js';
	import { siteCopy } from '#lib/site/content.js';

	const t = $derived(siteCopy[langStore.value]);
	const notFound = $derived(page.status === 404);
</script>

<svelte:head>
	<title>{notFound ? t.error.title404 : t.error.title500} | CareerLens</title>
</svelte:head>

<PageShell>
	<div class="py-10 text-center">
		<p class="text-sm font-semibold tracking-wide text-[#3730A3]">{page.status}</p>
		<h1 class="mt-2 text-3xl font-bold tracking-tight">
			{notFound ? t.error.title404 : t.error.title500}
		</h1>
		<p class="mx-auto mt-3 max-w-md text-slate-700">
			{notFound ? t.error.text404 : t.error.text500}
		</p>
		<a
			href="/"
			class="mt-8 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#3730A3] px-6 font-semibold text-white hover:bg-[#312e91] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
		>
			{t.error.home}
		</a>
	</div>
</PageShell>