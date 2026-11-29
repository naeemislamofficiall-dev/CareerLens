<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { langStore, loadLang } from '#lib/lang.svelte.js';
	import { siteCopy } from '#lib/site/content.js';
	import SiteHeader from './SiteHeader.svelte';

	let { children, width = 'max-w-3xl' }: { children: Snippet; width?: string } = $props();

	const t = $derived(siteCopy[langStore.value]);

	onMount(loadLang);

	$effect(() => {
		document.documentElement.lang = langStore.value;
	});
</script>

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<div
	class="min-h-screen bg-[#F8F9FC] text-[#0F172A] {langStore.value === 'bn' ? 'leading-[1.7]' : ''}"
	style="font-family: 'Inter', 'Noto Sans Bengali', system-ui, sans-serif"
>
	<a
		href="#main"
		class="sr-only rounded-xl bg-white px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
	>
		{t.skip}
	</a>
	<SiteHeader />
	<main id="main" class="mx-auto w-full {width} px-4 py-10 sm:px-6">
		{@render children()}
	</main>
</div>