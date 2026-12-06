<script lang="ts">
	import type { Lang } from '#lib/landing/content.js';
	import { langStore, setLang } from '#lib/lang.svelte.js';
	import { siteCopy } from '#lib/site/content.js';
	import UserMenu from './UserMenu.svelte';
	const langs: { code: Lang; label: string }[] = [
		{ code: 'en', label: 'EN' },
		{ code: 'bn', label: 'বাংলা' }
	];
	const t = $derived(siteCopy[langStore.value]);
</script>

<header class="border-b border-slate-200 bg-white">
	<div class="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
		<a
			href="/"
			aria-label={t.header.home}
			class="flex min-h-11 items-center gap-2 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
		>
			<span class="flex h-8 w-8 items-center justify-center rounded-lg bg-[#3730A3]">
				<svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
					<circle cx="11" cy="11" r="6" stroke="white" stroke-width="2" />
					<path d="M16 16l4 4" stroke="white" stroke-width="2" stroke-linecap="round" />
				</svg>
			</span>
			<span class="text-lg font-bold">CareerLens</span>
		</a>
		<div class="flex items-center gap-2 sm:gap-3">
			<div
				role="group"
				aria-label={t.header.language}
				class="inline-flex h-11 overflow-hidden rounded-xl bg-white ring-1 ring-slate-300 ring-inset"
			>
				{#each langs as l (l.code)}
					<button
						type="button"
						aria-pressed={langStore.value === l.code}
						onclick={() => setLang(l.code)}
						class="h-full min-w-11 px-3.5 font-semibold focus-visible:outline-2 focus-visible:-outline-offset-2 {l.code ===
						'bn'
							? 'text-base'
							: 'text-sm'} {langStore.value === l.code
							? 'bg-[#3730A3] text-white focus-visible:outline-white'
							: 'text-slate-900 hover:bg-slate-100 focus-visible:outline-[#3730A3]'}"
					>
						{l.label}
					</button>
				{/each}
			</div>
			<UserMenu />
		</div>
	</div>
</header>