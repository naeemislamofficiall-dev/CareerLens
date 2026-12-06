<script lang="ts">
	import { demoCopy } from "#lib/landing/demo-content.js";
	import { langStore } from "#lib/lang.svelte.js";

	type Hit = { skillId: string; label: string; weight: number; cvEvidence?: string };
	type Result = { score: number | null; matched: Hit[]; missing: Hit[] };

	// Fictional sample data. The score is computed by the real /api/analyze scorer.
	const SAMPLE_CV = {
		summary: "Fresh graduate learning full-stack development.",
		experience: [
			{
				title: "Frontend Intern",
				company: "Example Studio (fictional)",
				bullets: [
					"Built dashboard screens with React and TypeScript.",
					"Deployed a small service with Docker.",
				],
			},
		],
		skills: ["React", "TypeScript", "Node.js", "Git", "Docker"],
	};
	const SAMPLE_JD = [
		"Junior Full-Stack Developer (sample job post)",
		"Required: React, TypeScript, Node.js",
		"Required: PostgreSQL",
		"Nice to have: Docker, Kubernetes, CI/CD",
		"We value clear communication and teamwork.",
	].join("\n");
	const CV_LINES = [
		SAMPLE_CV.summary,
		...SAMPLE_CV.experience.flatMap((e) => [`${e.title}, ${e.company}`, ...e.bullets]),
		`Skills: ${SAMPLE_CV.skills.join(", ")}`,
	];

	const RADIUS = 52;
	const CIRC = 2 * Math.PI * RADIUS;

	const t = $derived(demoCopy[langStore.value].demo);
	const nf = $derived(new Intl.NumberFormat(langStore.value === "bn" ? "bn-BD" : "en-US"));

	let status = $state<"idle" | "busy" | "done" | "error">("idle");
	let result = $state<Result | null>(null);
	let shown = $state(0);
	let raf = 0;

	const offset = $derived(CIRC * (1 - shown / 100));

	$effect(() => () => cancelAnimationFrame(raf));

	function count(target: number) {
		cancelAnimationFrame(raf);
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
			shown = target;
			return;
		}
		const start = performance.now();
		const tick = (now: number) => {
			const p = Math.min((now - start) / 1100, 1);
			shown = Math.round(target * (1 - (1 - p) ** 3));
			if (p < 1) raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
	}

	async function run() {
		if (status === "busy") return;
		status = "busy";
		result = null;
		shown = 0;
		try {
			const res = await fetch("/api/analyze", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ cv: SAMPLE_CV, jdText: SAMPLE_JD }),
			});
			const body = (await res.json()) as { ok: boolean; data?: Result };
			if (!res.ok || !body.ok || !body.data || body.data.score === null) {
				status = "error";
				return;
			}
			result = body.data;
			status = "done";
			count(body.data.score);
		} catch {
			status = "error";
		}
	}
</script>

<div class="grid gap-4 lg:grid-cols-2">
	<div class="rounded-2xl border border-slate-200 bg-white p-5">
		<p class="text-xs font-semibold tracking-wide text-slate-500 uppercase">{t.cvTitle}</p>
		<ul class="mt-3 space-y-1.5 text-sm text-slate-800">
			{#each CV_LINES as line (line)}<li>{line}</li>{/each}
		</ul>
		<p class="mt-5 text-xs font-semibold tracking-wide text-slate-500 uppercase">{t.jdTitle}</p>
		<pre class="mt-3 font-[inherit] text-sm whitespace-pre-wrap text-slate-800">{SAMPLE_JD}</pre>
	</div>

	<div class="flex flex-col rounded-2xl border border-slate-200 bg-white p-5">
		<div class="flex items-center gap-5">
			<div class="relative h-32 w-32 shrink-0">
				<svg viewBox="0 0 120 120" class="h-full w-full -rotate-90" aria-hidden="true">
					<circle cx="60" cy="60" r={RADIUS} fill="none" stroke="#E2E8F0" stroke-width="10" />
					<circle
						cx="60"
						cy="60"
						r={RADIUS}
						fill="none"
						stroke="#3730A3"
						stroke-width="10"
						stroke-linecap="round"
						stroke-dasharray={CIRC}
						stroke-dashoffset={offset}
					/>
				</svg>
				<p class="absolute inset-0 flex items-center justify-center text-3xl font-extrabold text-[#3730A3]" aria-live="polite">
					{status === "done" ? `${nf.format(shown)}%` : "–"}
				</p>
			</div>
			<div>
				<p class="text-sm font-semibold text-slate-700">{t.scoreLabel}</p>
				<button
					type="button"
					onclick={run}
					disabled={status === "busy"}
					class="mt-3 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#3730A3] px-6 font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#312e91] disabled:cursor-wait disabled:bg-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
				>
					{status === "busy" ? t.running : status === "done" ? t.again : t.button}
				</button>
			</div>
		</div>

		{#if status === "error"}
			<p role="alert" class="mt-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-900 ring-1 ring-red-200">{t.error}</p>
		{/if}

		{#if result}
			{#key result}
				<p class="mt-5 text-sm font-bold text-slate-900">{t.found}</p>
				<ul class="mt-2 space-y-2">
					{#each result.matched as m, i (m.skillId)}
						<li class="chip rounded-xl bg-emerald-50 px-3 py-2 text-sm ring-1 ring-emerald-200" style="animation-delay: {i * 140}ms">
							<span class="font-semibold text-emerald-900">{m.label}</span>
							{#if m.cvEvidence}<span class="mt-0.5 block text-xs text-emerald-800">{m.cvEvidence}</span>{/if}
						</li>
					{/each}
				</ul>
				<p class="mt-5 text-sm font-bold text-slate-900">{t.missing}</p>
				<ul class="mt-2 flex flex-wrap gap-2">
					{#each result.missing as m, i (m.skillId)}
						<li
							class="chip pulse rounded-full bg-amber-50 px-3 py-1 text-sm font-medium text-amber-900 ring-1 ring-amber-300"
							style="animation-delay: {(result.matched.length + i) * 140}ms"
						>
							{m.label}{#if m.weight > 1} · {t.required}{/if}
						</li>
					{/each}
				</ul>
			{/key}
		{/if}
		<p class="mt-auto pt-5 text-xs text-slate-500">{t.note}</p>
	</div>
</div>

<style>
	@keyframes chip-in {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes pulse-ring {
		0%,
		100% {
			box-shadow: 0 0 0 0 rgba(245, 158, 11, 0);
		}
		50% {
			box-shadow: 0 0 0 5px rgba(245, 158, 11, 0.28);
		}
	}
	.chip {
		animation: chip-in 0.4s ease-out both;
	}
	.pulse {
		animation:
			chip-in 0.4s ease-out both,
			pulse-ring 2s ease-in-out 1s 3;
	}
	@media (prefers-reduced-motion: reduce) {
		.chip,
		.pulse {
			animation: none;
		}
	}
</style>