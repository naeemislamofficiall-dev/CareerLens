<script lang="ts">
	import PageShell from '#lib/components/PageShell.svelte';
	import { analyzeCopy } from '#lib/analyze/content.js';
	import { langStore } from '#lib/lang.svelte.js';
	import type { CvParseResult } from '#lib/schemas/cv.js';

	type Phase = 'idle' | 'selected' | 'uploading' | 'parsing' | 'parsed';
	type ApiResponse = { ok: true; data: CvParseResult } | { ok: false; error: { code: string } };

	const MAX_BYTES = 5 * 1024 * 1024;
	const DRAFT_KEY = 'careerlens:cv-draft';
	const sectionKeys = ['contact', 'summary', 'experience', 'education', 'skills'] as const;
	const retryable = ['UPLOAD_FAILED', 'INTERNAL'];
	const manualCodes = ['PARSE_FAILED', 'LEGACY_FONT', 'SCANNED_PDF', 'PDF_ENCRYPTED'];
	const focus =
		'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]';

	let phase = $state<Phase>('idle');
	let file = $state<File | null>(null);
	let consent = $state(false);
	let dragging = $state(false);
	let error = $state<string | null>(null);
	let progress = $state({ loaded: 0, total: 0 });
	let result = $state<CvParseResult | null>(null);
	let inputEl = $state<HTMLInputElement | null>(null);
	let activeXhr: XMLHttpRequest | null = null;

	const t = $derived(analyzeCopy[langStore.value]);
	const locale = $derived(langStore.value === 'bn' ? 'bn-BD' : 'en-US');
	const nfInt = $derived(new Intl.NumberFormat(locale));
	const nfSize = $derived(new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }));
	const blocking = $derived(phase === 'selected' && error !== null && !retryable.includes(error));
	const canContinue = $derived(file !== null && consent);
	const ratio = $derived(progress.total > 0 ? progress.loaded / progress.total : 0);

	function formatSize(bytes: number): string {
		const mb = bytes / (1024 * 1024);
		return mb >= 0.1 ? `${nfSize.format(mb)} MB` : `${nfSize.format(bytes / 1024)} KB`;
	}

	function errorText(code: string): string {
		return t.errors[code] ?? t.errors.INTERNAL ?? '';
	}

	function clearDraft() {
		try {
			sessionStorage.removeItem(DRAFT_KEY);
		} catch {
			// ignore
		}
	}

	function reset() {
		activeXhr?.abort();
		file = null;
		result = null;
		error = null;
		phase = 'idle';
		clearDraft();
	}

	function pick(f: File | undefined) {
		if (!f) return;
		clearDraft();
		result = null;
		error = null;
		const looksPdf = f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf');
		if (!looksPdf) {
			file = null;
			phase = 'idle';
			error = 'NOT_PDF';
			return;
		}
		if (f.size > MAX_BYTES) {
			file = null;
			phase = 'idle';
			error = 'FILE_TOO_LARGE';
			return;
		}
		file = f;
		phase = 'selected';
	}

	function onInput(e: Event & { currentTarget: EventTarget & HTMLInputElement }) {
		pick(e.currentTarget.files?.[0]);
		e.currentTarget.value = '';
	}

	function onDrop(e: DragEvent) {
		e.preventDefault();
		dragging = false;
		pick(e.dataTransfer?.files?.[0]);
	}

	function fail(code: string) {
		error = code;
		phase = file ? 'selected' : 'idle';
	}

	function chooseAnother() {
		reset();
		inputEl?.click();
	}

	function startUpload() {
		if (!file || !consent) return;
		error = null;
		phase = 'uploading';
		progress = { loaded: 0, total: file.size };

		const xhr = new XMLHttpRequest();
		activeXhr = xhr;
		xhr.open('POST', '/api/cv/parse');
		xhr.upload.onprogress = (e) => {
			if (e.lengthComputable) progress = { loaded: e.loaded, total: e.total };
		};
		xhr.upload.onload = () => {
			phase = 'parsing';
		};
		xhr.onerror = () => fail('UPLOAD_FAILED');
		xhr.onabort = () => {
			phase = file ? 'selected' : 'idle';
		};
		xhr.onload = () => {
			try {
				const body = JSON.parse(xhr.responseText) as ApiResponse;
				if (body.ok) {
					result = body.data;
					try {
						// Temporary hand-off to the review step until the database step exists.
						sessionStorage.setItem(DRAFT_KEY, JSON.stringify(body.data));
					} catch {
						// ignore
					}
					phase = 'parsed';
				} else {
					fail(body.error.code);
				}
			} catch {
				fail('INTERNAL');
			}
		};

		const form = new FormData();
		form.append('file', file);
		xhr.send(form);
	}

	function cancel() {
		activeXhr?.abort();
	}

	function detail(key: (typeof sectionKeys)[number], r: CvParseResult): string {
		const n =
			key === 'experience'
				? r.sections.experience.length
				: key === 'education'
					? r.sections.education.length
					: key === 'skills'
						? r.sections.skills.length
						: 0;
		return n > 0 ? t.found.replace('{n}', nfInt.format(n)) : '';
	}

	const levelClass = {
		high: 'border-green-300 bg-green-50 text-green-900',
		medium: 'border-amber-300 bg-amber-50 text-amber-900',
		low: 'border-slate-300 bg-slate-50 text-slate-800'
	};
	const levelMark = { high: '●', medium: '◐', low: '○' };
</script>

<svelte:head>
	<title>{t.title} | CareerLens</title>
</svelte:head>

<PageShell>
	<!-- Step indicator -->
	<ol class="hidden items-center gap-3 sm:flex" aria-label={t.progressLabel}>
		{#each t.steps as label, i (label)}
			<li class="flex items-center gap-2" aria-current={i === 0 ? 'step' : undefined}>
				<span
					class="flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold {i === 0
						? 'bg-[#3730A3] text-white'
						: 'border border-slate-300 bg-white text-slate-700'}"
				>
					{nfInt.format(i + 1)}
				</span>
				<span class="text-sm font-semibold {i === 0 ? 'text-slate-900' : 'text-slate-700'}">
					{label}
				</span>
				{#if i < t.steps.length - 1}
					<span class="ml-1 h-px w-8 bg-slate-300" aria-hidden="true"></span>
				{/if}
			</li>
		{/each}
	</ol>
	<div class="sm:hidden">
		<p class="text-sm font-semibold text-slate-800">
			{t.stepLabel.replace('{n}', nfInt.format(1)).replace('{total}', nfInt.format(3))} · {t.steps[0]}
		</p>
		<div class="mt-2 flex gap-1.5" aria-hidden="true">
			<span class="h-1.5 flex-1 rounded-full bg-[#3730A3]"></span>
			<span class="h-1.5 flex-1 rounded-full bg-slate-300"></span>
			<span class="h-1.5 flex-1 rounded-full bg-slate-300"></span>
		</div>
	</div>

	<h1 class="mt-8 text-3xl font-bold tracking-tight">{t.title}</h1>

	<!-- Error -->
	{#if error}
		<div
			role="alert"
			class="mt-6 rounded-xl border border-red-300 bg-red-50 p-4 text-sm font-medium text-red-900"
		>
			{errorText(error)}
		</div>
	{/if}

	<input
		id="cv-file"
		type="file"
		accept="application/pdf,.pdf"
		class="peer sr-only"
		bind:this={inputEl}
		onchange={onInput}
	/>

	<!-- Dropzone -->
	{#if phase === 'idle'}
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
		<label
			for="cv-file"
			ondragover={(e) => {
				e.preventDefault();
				dragging = true;
			}}
			ondragleave={() => (dragging = false)}
			ondrop={onDrop}
			class="mt-6 flex cursor-pointer flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-12 text-center peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#3730A3] {dragging
				? 'border-[#3730A3] bg-indigo-50'
				: 'border-slate-400 bg-white'}"
		>
			<svg viewBox="0 0 24 24" class="h-10 w-10 text-[#3730A3]" fill="none" aria-hidden="true">
				<path
					d="M12 16V5m0 0l-4 4m4-4l4 4M5 19h14"
					stroke="currentColor"
					stroke-width="1.8"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
			</svg>
			<span class="text-lg font-semibold">{t.dropTitle}</span>
			<span class="text-sm text-slate-700">{t.dropHint}</span>
			<span
				class="mt-1 inline-flex min-h-11 items-center rounded-xl bg-[#3730A3] px-5 font-semibold text-white"
			>
				{t.browse}
			</span>
		</label>
	{/if}

	<!-- Selected / uploading / parsing file card -->
	{#if file && phase !== 'idle' && phase !== 'parsed'}
		<div class="mt-6 rounded-xl border border-slate-200 bg-white p-4">
			<div class="flex flex-wrap items-center justify-between gap-3">
				<div class="min-w-0">
					<p class="font-semibold break-all">{file.name}</p>
					<p class="text-sm text-slate-700">{formatSize(file.size)}</p>
				</div>
				{#if phase === 'selected'}
					<div class="flex gap-2">
						<button
							type="button"
							onclick={() => inputEl?.click()}
							class="min-h-11 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold hover:bg-slate-50 {focus}"
						>
							{t.file.change}
						</button>
						<button
							type="button"
							onclick={reset}
							class="min-h-11 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold hover:bg-slate-50 {focus}"
						>
							{t.file.remove}
						</button>
					</div>
				{/if}
			</div>

			{#if phase === 'uploading'}
				<div class="mt-4">
					<p class="text-sm font-semibold">{t.uploading.title}</p>
					<div
						class="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200"
						role="progressbar"
						aria-valuemin={0}
						aria-valuemax={progress.total}
						aria-valuenow={progress.loaded}
						aria-label={t.uploading.title}
					>
						<div class="h-full bg-[#3730A3]" style="width: {ratio * 100}%"></div>
					</div>
					<p class="mt-2 text-sm text-slate-700">
						{t.uploading.progress
							.replace('{loaded}', formatSize(progress.loaded))
							.replace('{total}', formatSize(progress.total))}
					</p>
				</div>
			{/if}

			{#if phase === 'parsing'}
				<div class="mt-4 flex items-start gap-3" aria-live="polite">
					<svg class="mt-0.5 h-5 w-5 shrink-0 animate-spin text-[#3730A3]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
						<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity="0.25" stroke-width="3" />
						<path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
					</svg>
					<div>
						<p class="text-sm font-semibold">{t.parsing.title}</p>
						<p class="text-sm text-slate-700">{t.parsing.text}</p>
					</div>
				</div>
			{/if}

			{#if phase === 'uploading' || phase === 'parsing'}
				<button
					type="button"
					onclick={cancel}
					class="mt-4 min-h-11 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold hover:bg-slate-50 {focus}"
				>
					{t.actions.cancel}
				</button>
			{/if}
		</div>
	{/if}

	<!-- Parsed -->
	{#if phase === 'parsed' && result}
		<div class="mt-6 rounded-xl border border-slate-200 bg-white p-5">
			<h2 class="text-xl font-bold">{t.done.title}</h2>
			<p class="mt-1 text-slate-700">{t.done.text}</p>
			<p class="mt-3 text-sm font-semibold">{t.done[result.parseQuality]}</p>

			<p class="mt-5 text-sm font-semibold text-slate-800">{t.done.confidence}</p>
			<ul class="mt-2 divide-y divide-slate-200 rounded-xl border border-slate-200">
				{#each sectionKeys as key (key)}
					{@const level = result.confidence[key]}
					{@const extra = detail(key, result)}
					<li class="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
						<span class="font-medium">
							{t.sections[key]}
							{#if extra}<span class="text-sm font-normal text-slate-700"> · {extra}</span>{/if}
						</span>
						<span class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-semibold {levelClass[level]}">
							<span aria-hidden="true">{levelMark[level]}</span>
							{t.levels[level]}
						</span>
					</li>
				{/each}
			</ul>

			<div class="mt-6 flex flex-col gap-3 sm:flex-row">
				{#if result.parseQuality === 'manual'}
					<a
						href="/analyze/review?manual=1"
						class="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#3730A3] px-6 font-semibold text-white hover:bg-[#312e91] {focus}"
					>
						{t.actions.manual}
					</a>
				{:else}
					<a
						href="/analyze/review"
						class="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#3730A3] px-6 font-semibold text-white hover:bg-[#312e91] {focus}"
					>
						{t.actions.review}
					</a>
				{/if}
				<button
					type="button"
					onclick={chooseAnother}
					class="min-h-12 rounded-xl border border-slate-300 bg-white px-6 font-semibold hover:bg-slate-50 {focus}"
				>
					{t.actions.another}
				</button>
			</div>
		</div>
	{/if}

	<!-- Consent + actions -->
	{#if (phase === 'idle' || phase === 'selected') && !blocking}
		<div class="mt-6 rounded-xl border border-slate-200 bg-white p-4">
			<label class="flex min-h-11 items-start gap-3">
				<input
					type="checkbox"
					bind:checked={consent}
					class="mt-0.5 h-5 w-5 shrink-0 accent-[#3730A3] {focus}"
				/>
				<span class="text-sm font-medium text-slate-900">{t.consent.label}</span>
			</label>
			<p class="mt-2 text-sm text-slate-700">
				{t.consent.help}
				<a href="/privacy" class="font-semibold text-[#3730A3] underline underline-offset-2">
					{t.consent.link}
				</a>
			</p>
		</div>

		<div
			class="sticky bottom-0 -mx-4 mt-6 border-t border-slate-200 bg-[#F8F9FC]/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:backdrop-blur-none"
		>
			<button
				type="button"
				disabled={!canContinue}
				onclick={startUpload}
				class="min-h-12 w-full rounded-xl bg-[#3730A3] px-6 font-semibold text-white hover:bg-[#312e91] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600 sm:w-auto {focus}"
			>
				{error && retryable.includes(error) ? t.actions.tryAgain : t.actions.continue}
			</button>
			{#if !canContinue}
				<p class="mt-2 text-sm text-slate-700">{t.disabledHint}</p>
			{/if}
		</div>
	{/if}

	{#if blocking && error}
		<div class="mt-6 flex flex-col gap-3 sm:flex-row">
			<button
				type="button"
				onclick={chooseAnother}
				class="min-h-12 rounded-xl bg-[#3730A3] px-6 font-semibold text-white hover:bg-[#312e91] {focus}"
			>
				{t.actions.another}
			</button>
			{#if manualCodes.includes(error)}
				<a
					href="/analyze/review?manual=1"
					class="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-300 bg-white px-6 font-semibold hover:bg-slate-50 {focus}"
				>
					{t.actions.manual}
				</a>
			{/if}
		</div>
	{/if}
</PageShell>