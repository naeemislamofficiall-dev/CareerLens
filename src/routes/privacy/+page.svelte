<script lang="ts">
	import PageShell from '#lib/components/PageShell.svelte';
	import { langStore } from '#lib/lang.svelte.js';
	import { siteCopy } from '#lib/site/content.js';

	const t = $derived(siteCopy[langStore.value]);

	const points = {
		en: [
			'Your CV is sent to our server to read its text. The live site does not send it to any AI service.',
			'Your reviewed CV, the job post and the result are kept in your browser session while you use the site.',
			'If you press Save report, your full reviewed CV text, the full job post and the report are stored in our database.',
			'Sign-in uses Google or GitHub. A cookie and request counters are used to limit abuse.',
			'The site is hosted on Vercel, with a Neon database and Upstash for request limits.'
		],
		bn: [
			'আপনার সিভির লেখা পড়ার জন্য সেটি আমাদের সার্ভারে পাঠানো হয়। লাইভ সাইট এটি কোনো এআই সেবায় পাঠায় না।',
			'সাইট ব্যবহারের সময় আপনার যাচাই করা সিভি, চাকরির বিজ্ঞাপন ও ফলাফল ব্রাউজার সেশনে রাখা হয়।',
			'Save report চাপলে আপনার যাচাই করা পুরো সিভি, পুরো চাকরির বিজ্ঞাপন ও রিপোর্ট আমাদের ডেটাবেসে রাখা হয়।',
			'লগইন করতে Google বা GitHub ব্যবহার হয়। অপব্যবহার ঠেকাতে একটি কুকি ও অনুরোধের হিসাব রাখা হয়।',
			'সাইটটি Vercel-এ চলে, ডেটাবেস Neon-এ এবং অনুরোধ সীমার জন্য Upstash ব্যবহার হয়।'
		]
	};
</script>

<svelte:head>
	<title>{t.legal.privacyTitle} | CareerLens</title>
</svelte:head>

<PageShell>
	<h1 class="text-3xl font-bold tracking-tight">{t.legal.privacyTitle}</h1>
	<div class="mt-6 rounded-xl border border-slate-200 bg-white p-6">
		<ul class="list-disc space-y-3 pl-5 text-slate-800">
			{#each points[langStore.value] as point (point)}
				<li>{point}</li>
			{/each}
		</ul>
	</div>
	<a
		href="/"
		class="mt-6 inline-flex min-h-11 items-center rounded-xl font-semibold text-[#3730A3] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
	>
		{t.legal.home}
	</a>
</PageShell>