<script lang="ts">
	import type { Lang } from './content.js';

	let {
		lang = $bindable(),
		label,
		up = false
	}: { lang: Lang; label: string; up?: boolean } = $props();

	const langs: { code: Lang; label: string }[] = [
		{ code: 'en', label: 'EN' },
		{ code: 'bn', label: 'বাংলা' }
	];
	const focus =
		'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]';

	let open = $state(false);
	let box = $state<HTMLElement>();
</script>

<svelte:window
	onclick={(e) => {
		if (open && box && !box.contains(e.target as Node)) open = false;
	}}
	onkeydown={(e) => {
		if (e.key === 'Escape') open = false;
	}}
/>

<div class="relative" bind:this={box}>
	<button
		type="button"
		aria-haspopup="true"
		aria-expanded={open}
		aria-label={`${lang === 'bn' ? 'বাংলা' : 'EN'}, ${label}`}
		onclick={() => (open = !open)}
		class="inline-flex h-11 items-center gap-2 rounded-full bg-white/80 px-3.5 text-sm font-semibold text-slate-900 ring-1 ring-slate-300 ring-inset hover:bg-white {focus}"
	>
		<svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
			<circle cx="12" cy="12" r="9" />
			<path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9S14.5 18.3 12 21c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" />
		</svg>
		<span class={lang === 'bn' ? 'text-base' : ''}>{lang === 'bn' ? 'বাংলা' : 'EN'}</span>
		<svg
			viewBox="0 0 24 24"
			class="h-4 w-4 transition-transform {open ? 'rotate-180' : ''}"
			fill="none"
			stroke="currentColor"
			stroke-width="2.2"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path d="M6 9l6 6 6-6" />
		</svg>
	</button>

	{#if open}
		<ul
			class="absolute right-0 z-50 w-40 overflow-hidden rounded-2xl bg-white p-1 shadow-lg ring-1 ring-slate-200 {up
				? 'bottom-full mb-2'
				: 'top-full mt-2'}"
		>
			{#each langs as l (l.code)}
				<li>
					<button
						type="button"
						aria-pressed={lang === l.code}
						onclick={() => {
							lang = l.code;
							open = false;
						}}
						class="flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-left font-medium {lang === l.code
							? 'bg-indigo-50 text-[#3730A3]'
							: 'text-slate-800 hover:bg-slate-100'} {focus}"
					>
						{l.label}
						{#if lang === l.code}
							<svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
								<path d="M5 12l5 5 9-10" />
							</svg>
						{/if}
					</button>
				</li>
			{/each}
		</ul>
	{/if}
</div>