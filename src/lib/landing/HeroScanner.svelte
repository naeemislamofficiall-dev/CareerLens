<script lang="ts">
import type { Copy } from "./content.js";

let { t }: { t: Copy["sample"] } = $props();

// Illustration only: abstract skeleton bars, no real or invented data.
const TOP = 116;
const SPAN = 278;
const RUN_MS = 4200;
const HOLD_MS = 2400;

type CvLine = { y: number; w: number; job?: number };
const cvLines: CvLine[] = [
	{ y: 124, w: 220 },
	{ y: 150, w: 180, job: 0 },
	{ y: 176, w: 240 },
	{ y: 202, w: 150 },
	{ y: 228, w: 200, job: 2 },
	{ y: 254, w: 170 },
	{ y: 280, w: 230 },
	{ y: 306, w: 140, job: 3 },
	{ y: 332, w: 210 },
	{ y: 358, w: 190 },
	{ y: 384, w: 120 },
];

type JobBar = {
	y: number;
	w: number;
	kind: "match" | "gap" | "plain";
	at?: number;
};
const jobBars: JobBar[] = [
	{ y: 146, w: 100, kind: "match" },
	{ y: 176, w: 90, kind: "gap", at: 0.5 },
	{ y: 206, w: 108, kind: "match" },
	{ y: 236, w: 84, kind: "match" },
	{ y: 266, w: 96, kind: "gap", at: 0.9 },
	{ y: 296, w: 70, kind: "plain" },
];

let progress = $state(0);
let reduced = $state(false);
let px = $state(0.5);
let py = $state(0.5);

const reveal = (y: number) => (y - TOP) / SPAN;
const scanY = $derived(TOP + progress * SPAN);
const rotY = $derived(reduced ? -8 : -10 + (px - 0.5) * 10);
const rotX = $derived(reduced ? 3 : 4 - (py - 0.5) * 8);
const jx = $derived(reduced ? 0 : (px - 0.5) * 12);
const jy = $derived(reduced ? 0 : (py - 0.5) * 8);

const lineOn = (l: CvLine) => progress >= reveal(l.y);
const barOn = (b: JobBar, i: number) => {
	if (b.kind === "gap") return progress >= (b.at ?? 1);
	if (b.kind === "match") {
		const src = cvLines.find((l) => l.job === i);
		return src ? progress >= reveal(src.y) + 0.08 : false;
	}
	return false;
};

function onMove(e: PointerEvent) {
	if (reduced || e.pointerType === "touch") return;
	const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
	px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
	py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
}

function onLeave() {
	px = 0.5;
	py = 0.5;
}

$effect(() => {
	const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
	const sync = () => (reduced = mq.matches);
	sync();
	mq.addEventListener("change", sync);
	return () => mq.removeEventListener("change", sync);
});

$effect(() => {
	if (reduced) {
		progress = 1;
		return;
	}
	let raf = 0;
	const start = performance.now();
	const tick = (now: number) => {
		progress = Math.min(((now - start) % (RUN_MS + HOLD_MS)) / RUN_MS, 1);
		raf = requestAnimationFrame(tick);
	};
	raf = requestAnimationFrame(tick);
	return () => cancelAnimationFrame(raf);
});
</script>

<div class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
	<p
		class="inline-block rounded-full border border-slate-300 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-800"
	>
		{t.label}
	</p>

	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="relative mt-4 overflow-hidden rounded-xl bg-[#F8F9FC] px-2 py-4"
		onpointermove={onMove}
		onpointerleave={onLeave}
	>
    <div
        aria-hidden="true"
        class="pointer-events-none absolute h-56 w-56 rounded-full bg-indigo-300/30 blur-3xl"
        style="left: {px * 100}%; top: {py * 100}%; transform: translate(-50%, -50%); transition: left 0.4s ease-out, top 0.4s ease-out;"
    ></div>
		<div
			style="transform: perspective(1100px) rotateY({rotY}deg) rotateX({rotX}deg); transition: transform 0.2s ease-out; will-change: transform;"
		>
			<svg viewBox="0 0 480 440" class="block h-auto w-full" role="img" aria-label={t.alt}>
				<defs>
					<linearGradient id="hs-glow" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stop-color="#3730A3" stop-opacity="0" />
						<stop offset="1" stop-color="#3730A3" stop-opacity="0.18" />
					</linearGradient>
					<clipPath id="hs-clip">
						<rect x="10" y="36" width="280" height="392" rx="12" />
					</clipPath>
				</defs>

				<!-- CV document -->
				<text x="10" y="24" font-size="18" font-weight="600" fill="#334155">{t.cv}</text>
				<rect
					x="10"
					y="36"
					width="280"
					height="392"
					rx="12"
					fill="#FFFFFF"
					stroke="#CBD5E1"
					style="filter: drop-shadow(0 6px 14px rgba(15, 23, 42, 0.1));"
				/>
				<circle cx="44" cy="74" r="16" fill="#E2E8F0" />
				<rect x="70" y="64" width="110" height="8" rx="4" fill="#CBD5E1" />
				<rect x="70" y="80" width="70" height="6" rx="3" fill="#E2E8F0" />
				<rect x="30" y="104" width="240" height="1.5" fill="#E2E8F0" />

				{#each cvLines as l (l.y)}
					{@const on = lineOn(l)}
					{#if l.job !== undefined}
						<rect
							x="22"
							y={l.y - 5}
							width={l.w + 16}
							height="18"
							rx="6"
							fill="#E0E7FF"
							stroke="#3730A3"
							stroke-opacity="0.35"
                            style="opacity: {on ? 1 : 0}; transition: opacity 0.3s; filter: drop-shadow(0 0 6px rgba(55, 48, 163, 0.45));"
						/>
					{/if}
					<rect
						x="30"
						y={l.y}
						width={l.w}
						height="8"
						rx="4"
						fill={on && l.job !== undefined ? '#3730A3' : '#E2E8F0'}
						style="transition: fill 0.3s;"
					/>
					{#if l.job !== undefined}
						<g style="opacity: {on ? 1 : 0}; transition: opacity 0.3s; filter: drop-shadow(0 0 6px rgba(22, 163, 74, 0.45));">
							<circle cx={l.w + 52} cy={l.y + 4} r="8" fill="#16A34A" />
							<path
								d="M{l.w + 48} {l.y + 4} l3 3 l5 -6"
								stroke="#FFFFFF"
								stroke-width="2"
								fill="none"
								stroke-linecap="round"
								stroke-linejoin="round"
							/>
						</g>
					{/if}
				{/each}

				<!-- Scan line -->
				<g clip-path="url(#hs-clip)" style="opacity: {progress < 1 ? 1 : 0}; transition: opacity 0.4s;">
					<rect x="10" y={scanY - 40} width="280" height="40" fill="url(#hs-glow)" />
					<rect
                        x="10"
                        y={scanY - 1}
                        width="280"
                        height="2.5"
                        fill="#3730A3"
                        style="filter: drop-shadow(0 0 5px #3730A3);"
                    />
				</g>

				<!-- Job post -->
				<g transform="translate({jx} {jy})">
					<text x="330" y="82" font-size="18" font-weight="600" fill="#334155">{t.job}</text>
					<rect
						x="330"
						y="96"
						width="140"
						height="250"
						rx="12"
						fill="#FFFFFF"
						stroke="#CBD5E1"
						style="filter: drop-shadow(0 6px 14px rgba(15, 23, 42, 0.1));"
					/>
					<rect x="346" y="116" width="80" height="8" rx="4" fill="#CBD5E1" />
					{#each jobBars as b, i (b.y)}
						{@const on = barOn(b, i)}
						<rect
							x="346"
							y={b.y}
							width={b.w}
							height="8"
							rx="4"
							fill={b.kind === 'match' && on ? '#3730A3' : b.kind === 'gap' && on ? '#FDE68A' : '#E2E8F0'}
							style="transition: fill 0.3s;"
						/>
						{#if b.kind === 'gap'}
							<rect
								x="340"
								y={b.y - 5}
								width={b.w + 12}
								height="18"
								rx="6"
								fill="none"
								stroke="#D97706"
								stroke-width="1.5"
								stroke-dasharray="4 3"
								class:hs-pulse={on}
								style="opacity: {on ? 1 : 0}; transition: opacity 0.3s;"
							/>
						{/if}
					{/each}
				</g>

				<!-- Connectors: matched CV line -> job requirement -->
				{#each cvLines as l (l.y)}
					{#if l.job !== undefined}
						{@const b = jobBars[l.job]}
						{@const x1 = l.w + 60}
						{@const y1 = l.y + 4}
						{@const x2 = 340 + jx}
						{@const y2 = b.y + 4 + jy}
						<path
							d="M{x1} {y1} C{x1 + 36} {y1}, {x2 - 36} {y2}, {x2} {y2}"
							pathLength="1"
							fill="none"
							stroke="#3730A3"
							stroke-width="1.75"
							stroke-linecap="round"
							stroke-dasharray="1 1"
							stroke-dashoffset={lineOn(l) ? 0 : 1}
							style="transition: stroke-dashoffset 0.7s ease-out;"
						/>
                        {#if lineOn(l) && !reduced}
							<circle r="3" fill="#3730A3">
								<animateMotion
									dur="2.2s"
									repeatCount="indefinite"
									path="M{x1} {y1} C{x1 + 36} {y1}, {x2 - 36} {y2}, {x2} {y2}"
								/>
							</circle>
						{/if}
					{/if}
				{/each}
			</svg>
		</div>
	</div>

	<ul class="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-slate-800">
		<li class="flex items-center gap-2">
			<span aria-hidden="true" class="inline-block h-4 w-7 rounded-md border border-indigo-300 bg-indigo-100"></span>
			{t.matched}
		</li>
		<li class="flex items-center gap-2">
			<span
				aria-hidden="true"
				class="inline-block h-4 w-7 rounded-md border-2 border-dashed border-amber-600 bg-amber-50"
			></span>
			{t.gaps}
		</li>
	</ul>

	<p class="mt-4 border-t border-slate-200 pt-4 text-sm text-slate-700">{t.caveat}</p>
</div>

<style>
	@keyframes hs-pulse {
		0%,
		100% {
			stroke-opacity: 1;
		}
		50% {
			stroke-opacity: 0.4;
		}
	}
	.hs-pulse {
		animation: hs-pulse 1.6s ease-in-out infinite;
	}
	@media (prefers-reduced-motion: reduce) {
		.hs-pulse {
			animation: none;
		}
	}
</style>