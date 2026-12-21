<script lang="ts">
	let { class: className = '' }: { class?: string } = $props();
</script>

<svg
	viewBox="0 0 520 440"
	class={className}
	role="img"
	aria-label="Illustration: a CV being compared with a job post"
	xmlns="http://www.w3.org/2000/svg"
>
	<defs>
		<linearGradient id="cl-paper" x1="0" y1="0" x2="1" y2="1">
			<stop offset="0" stop-color="#ffffff" />
			<stop offset="1" stop-color="#eaf0ff" />
		</linearGradient>
		<linearGradient id="cl-slab-top" x1="0" y1="0" x2="1" y2="1">
			<stop offset="0" stop-color="#f6f8ff" />
			<stop offset="1" stop-color="#dbe3fb" />
		</linearGradient>
		<linearGradient id="cl-slab-side" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#cdd7f6" />
			<stop offset="1" stop-color="#aebbea" />
		</linearGradient>
		<linearGradient id="cl-chip" x1="0" y1="0" x2="1" y2="1">
			<stop offset="0" stop-color="#2b3556" />
			<stop offset="1" stop-color="#0d1330" />
		</linearGradient>
		<linearGradient id="cl-ink" x1="0" y1="0" x2="1" y2="1">
			<stop offset="0" stop-color="#2d385c" />
			<stop offset="1" stop-color="#121a38" />
		</linearGradient>
		<radialGradient id="cl-glass" cx="0.35" cy="0.3" r="0.9">
			<stop offset="0" stop-color="#ffffff" stop-opacity="0.75" />
			<stop offset="1" stop-color="#b9c8f5" stop-opacity="0.18" />
		</radialGradient>
		<filter id="cl-blur" x="-30%" y="-30%" width="160%" height="160%">
			<feGaussianBlur stdDeviation="9" />
		</filter>
		<filter id="cl-card-shadow" x="-20%" y="-20%" width="150%" height="150%">
			<feDropShadow dx="0" dy="10" stdDeviation="9" flood-color="#5b6fc9" flood-opacity="0.22" />
		</filter>
	</defs>

	<!-- ground shadow -->
	<ellipse cx="270" cy="408" rx="225" ry="26" fill="#5b6fc9" opacity="0.2" filter="url(#cl-blur)" />

	<!-- platform: side first, then top -->
	<path
		d="M40 330 L300 405 L490 335 L490 357 L300 428 L40 352 Z"
		fill="url(#cl-slab-side)"
		stroke="url(#cl-slab-side)"
		stroke-width="14"
		stroke-linejoin="round"
	/>
	<path
		d="M40 330 L300 405 L490 335 L230 260 Z"
		fill="url(#cl-slab-top)"
		stroke="url(#cl-slab-top)"
		stroke-width="14"
		stroke-linejoin="round"
	/>

	<!-- CV card -->
	<g transform="translate(150 70) rotate(-6)">
		<g class="sway">
			<rect
				width="210"
				height="250"
				rx="18"
				fill="url(#cl-paper)"
				stroke="#e1e8fb"
				filter="url(#cl-card-shadow)"
			/>
			<text
				x="28"
				y="58"
				font-family="inherit"
				font-size="40"
				font-weight="800"
				fill="#0f1630">CV</text
			>
			<circle cx="62" cy="122" r="32" fill="#e3e9fb" />
			<circle cx="62" cy="113" r="11" fill="#1f2a4d" />
			<path d="M41 146 a21 17 0 0 1 42 0 Z" fill="#1f2a4d" />
			<rect x="108" y="102" width="72" height="9" rx="4.5" fill="#d3dbf5" />
			<rect x="108" y="120" width="52" height="9" rx="4.5" fill="#d3dbf5" />
			<rect x="28" y="172" width="156" height="10" rx="5" fill="#cfd8f3" />
			<rect x="28" y="194" width="136" height="10" rx="5" fill="#cfd8f3" />
			<rect x="28" y="216" width="104" height="10" rx="5" fill="#d9e0f7" />
		</g>
	</g>

	<!-- Scan card -->
	<g transform="translate(285 40) rotate(6)">
		<g class="float-a">
			<rect
				width="132"
				height="138"
				rx="16"
				fill="#ffffff"
				stroke="#e1e8fb"
				filter="url(#cl-card-shadow)"
			/>
			<text
				x="66"
				y="31"
				text-anchor="middle"
				font-family="inherit"
				font-size="15"
				font-weight="700"
				fill="#0f1630">Scanning...</text
			>
			<circle cx="66" cy="72" r="22" fill="none" stroke="#dbe4fb" stroke-width="8" />
			<circle
				class="spin"
				cx="66"
				cy="72"
				r="22"
				fill="none"
				stroke="#2b5fd9"
				stroke-width="8"
				stroke-linecap="round"
				stroke-dasharray="52 86"
			/>
			<rect x="20" y="108" width="92" height="8" rx="4" fill="#dfe6f8" />
			<rect x="20" y="122" width="68" height="8" rx="4" fill="#dfe6f8" />
		</g>
	</g>

	<!-- JD chip -->
	<g transform="translate(320 232)">
		<g class="pulse-chip">
			<g stroke="#1f2a4d" stroke-width="4" stroke-linecap="round" fill="none">
				<path d="M96 30 h14 l9 -9" />
				<path d="M96 52 h24" />
				<path d="M96 74 h14 l9 9" />
				<path d="M30 96 v12" />
				<path d="M66 96 v12 l8 8" />
			</g>
			<g fill="#1f2a4d">
				<circle cx="121" cy="19" r="3.5" />
				<circle cx="122" cy="52" r="3.5" />
				<circle cx="121" cy="85" r="3.5" />
			</g>
			<rect x="0" y="9" width="96" height="96" rx="20" fill="#080d24" />
			<rect width="96" height="96" rx="20" fill="url(#cl-chip)" />
			<text
				x="48"
				y="64"
				text-anchor="middle"
				font-family="inherit"
				font-size="44"
				font-weight="800"
				fill="#ffffff">JD</text
			>
		</g>
	</g>

	<!-- sparks -->
	<g class="spark" stroke-linecap="round" stroke-width="5" fill="none">
		<path d="M432 206 l-5 -22" stroke="#2b5fd9" />
		<path d="M448 226 l22 -12" stroke="#2b5fd9" />
		<path d="M440 246 l24 4" stroke="#1f2a4d" />
	</g>

	<!-- magnifier -->
	<g transform="translate(20 0)">
		<g class="scan">
			<line x1="98" y1="304" x2="58" y2="348" stroke="url(#cl-ink)" stroke-width="20" stroke-linecap="round" />
			<circle cx="128" cy="268" r="52" fill="url(#cl-glass)" stroke="url(#cl-ink)" stroke-width="15" />
			<path
				d="M98 246 a34 34 0 0 1 24 -18"
				fill="none"
				stroke="#ffffff"
				stroke-width="6"
				stroke-linecap="round"
				opacity="0.9"
			/>
		</g>
	</g>
</svg>

<style>
	svg :global(.sway),
	svg :global(.float-a),
	svg :global(.pulse-chip),
	svg :global(.scan),
	svg :global(.spin),
	svg :global(.spark) {
		transform-box: fill-box;
		transform-origin: center;
	}
	.sway {
		animation: sway 7s ease-in-out infinite;
	}
	.float-a {
		animation: float 4.5s ease-in-out infinite;
	}
	.pulse-chip {
		animation: chip 3s ease-in-out infinite;
	}
	.scan {
		animation: scan 6s ease-in-out infinite;
	}
	.spin {
		animation: spin 1.8s linear infinite;
	}
	.spark {
		animation: spark 1.6s ease-in-out infinite;
	}

	@keyframes float {
		0%,
		100% {
			transform: translateY(0);
		}
		50% {
			transform: translateY(-9px);
		}
	}
	@keyframes sway {
		0%,
		100% {
			transform: rotate(0deg);
		}
		50% {
			transform: rotate(-1.2deg);
		}
	}
	@keyframes chip {
		0%,
		100% {
			transform: translateY(0) scale(1);
		}
		50% {
			transform: translateY(-4px) scale(1.04);
		}
	}
	@keyframes scan {
		0%,
		100% {
			transform: translate(0, 0) rotate(0deg);
		}
		30% {
			transform: translate(70px, -48px) rotate(8deg);
		}
		60% {
			transform: translate(40px, -92px) rotate(-6deg);
		}
		80% {
			transform: translate(90px, -20px) rotate(4deg);
		}
	}
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
	@keyframes spark {
		0%,
		100% {
			opacity: 0.25;
		}
		50% {
			opacity: 1;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.sway,
		.float-a,
		.pulse-chip,
		.scan,
		.spin,
		.spark {
			animation: none;
		}
	}
</style>