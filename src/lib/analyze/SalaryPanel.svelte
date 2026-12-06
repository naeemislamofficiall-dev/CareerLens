<script lang="ts">
	import { salaryCopy } from "#lib/analyze/salary-content.js";
	import { langStore } from "#lib/lang.svelte.js";
	import { roleCodes, seniorities } from "#lib/schemas/salary.js";

	type Pos = { position: "below" | "within" | "above"; ratio: number } | null;
	type Benchmark = {
		roleTitle: string;
		location: string;
		min: number;
		median: number;
		max: number;
		sampleSize: number;
		sourceName: string;
		sourceUrl: string | null;
		collectedAt: string;
		isIllustrative: boolean;
	};
	type Data = { benchmark: Benchmark | null; lowSample: boolean; current: Pos; expected: Pos };

	const focus =
		"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]";
	const field = "mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 " + focus;

	const t = $derived(salaryCopy[langStore.value]);
	const nf = $derived(new Intl.NumberFormat(langStore.value === "bn" ? "bn-BD" : "en-US"));
	const money = (n: number) => `৳ ${nf.format(n)}`;

	let role = $state("");
	let seniority = $state("");
	let current = $state("");
	let expected = $state("");
	let busy = $state(false);
	let failed = $state(false);
	let data = $state<Data | null>(null);

	const canLoad = $derived(role !== "" && seniority !== "" && !busy);

	async function load() {
		if (!canLoad) return;
		busy = true;
		failed = false;
		const params = new URLSearchParams({ role, seniority });
		if (current.trim() !== "") params.set("current", current.trim());
		if (expected.trim() !== "") params.set("expected", expected.trim());
		try {
			const res = await fetch(`/api/salary/benchmark?${params}`);
			if (!res.ok) throw new Error("bad_status");
			const body = (await res.json()) as { ok: boolean; data?: Data };
			if (!body.ok || !body.data) throw new Error("bad_body");
			data = body.data;
		} catch {
			failed = true;
		}
		busy = false;
	}
</script>

<section class="mt-8 rounded-2xl bg-white p-4 ring-1 ring-slate-200" aria-live="polite">
	<h2 class="text-lg font-bold text-slate-900">{t.title}</h2>
	<p class="mt-1 text-xs text-slate-500">{t.separate}</p>

	<div class="mt-4 grid gap-3 sm:grid-cols-2">
		<label class="text-sm font-semibold text-slate-800">
			{t.roleLabel}
			<select bind:value={role} class={field}>
				<option value="">{t.choose}</option>
				{#each roleCodes as code (code)}
					<option value={code}>{t.roles[code]}</option>
				{/each}
			</select>
		</label>
		<label class="text-sm font-semibold text-slate-800">
			{t.seniorityLabel}
			<select bind:value={seniority} class={field}>
				<option value="">{t.choose}</option>
				{#each seniorities as level (level)}
					<option value={level}>{t.seniorities[level]}</option>
				{/each}
			</select>
		</label>
		<label class="text-sm font-semibold text-slate-800">
			{t.currentLabel}
			<input type="number" min="1" inputmode="numeric" bind:value={current} class={field} />
		</label>
		<label class="text-sm font-semibold text-slate-800">
			{t.expectedLabel}
			<input type="number" min="1" inputmode="numeric" bind:value={expected} class={field} />
		</label>
	</div>

	<button
		type="button"
		disabled={!canLoad}
		onclick={load}
		class="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#3730A3] px-5 font-bold text-white hover:bg-[#2e2889] disabled:bg-slate-300 disabled:text-slate-600 {focus}"
	>
		{busy ? t.loading : t.show}
	</button>

	{#if failed}
		<p role="alert" class="mt-3 text-sm text-red-800">{t.failed}</p>
	{/if}

	{#if data}
		{#if data.benchmark === null}
			<p class="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700 ring-1 ring-slate-200" role="status">
				{t.noData}
			</p>
		{:else}
			{@const b = data.benchmark}
			{@const marks = [
				{ key: "current", label: t.current, pos: data.current },
				{ key: "expected", label: t.expected, pos: data.expected }
			]}
			{#if b.isIllustrative}
				<p class="mt-4 rounded-xl bg-amber-100 p-3 text-sm font-bold text-amber-900 ring-1 ring-amber-300" role="status">
					{t.illustrative}
				</p>
			{/if}

			<p class="mt-4 text-sm font-semibold text-slate-900">{b.roleTitle}</p>
			<dl class="mt-2 grid grid-cols-3 gap-2 text-sm">
				<div><dt class="text-xs text-slate-500">{t.min}</dt><dd class="font-bold text-slate-900">{money(b.min)}</dd></div>
				<div><dt class="text-xs text-slate-500">{t.median}</dt><dd class="font-bold text-slate-900">{money(b.median)}</dd></div>
				<div><dt class="text-xs text-slate-500">{t.max}</dt><dd class="font-bold text-slate-900">{money(b.max)}</dd></div>
			</dl>

			<div class="relative mx-2 mt-5 h-2 rounded-full bg-slate-200" aria-hidden="true">
				{#each marks as m (m.key)}
					{#if m.pos}
						<span
							class="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white {m.key === 'current' ? 'bg-[#3730A3]' : 'bg-amber-500'}"
							style:left="{m.pos.ratio * 100}%"
						></span>
					{/if}
				{/each}
			</div>

			{#each marks as m (m.key)}
				{#if m.pos}
					<p class="mt-3 text-sm text-slate-800">
						<span class="font-semibold">{m.label}:</span>
						{t[m.pos.position]}
					</p>
				{/if}
			{/each}

			{#if data.lowSample}
				<p class="mt-3 text-sm font-medium text-amber-900">{t.lowSample}</p>
			{/if}

			<p class="mt-4 text-xs leading-relaxed text-slate-500">
				{t.source}: {b.sourceName} · {t.collected}: {b.collectedAt} · {t.sample}: {nf.format(b.sampleSize)} · {t.location}: {b.location}
			</p>
			<p class="mt-1 text-xs font-medium text-slate-600">{t.label}</p>
		{/if}
	{/if}
</section>