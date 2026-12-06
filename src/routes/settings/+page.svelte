<script lang="ts">
	import { onMount } from "svelte";
	import PageShell from "#lib/components/PageShell.svelte";
	import { authClient } from "#lib/auth-client.js";
	import { langStore } from "#lib/lang.svelte.js";

	const focus =
		"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]";

	const copy = {
		en: {
			title: "Settings",
			deleteTitle: "Delete my data",
			warning:
				"This deletes your account, your saved CVs and all your analyses. It cannot be undone.",
			backups: "Backup copies can take some time to expire.",
			typeLabel: "Type DELETE to confirm",
			button: "Delete my account",
			busy: "Deleting...",
			failed: "Could not delete. Please try again.",
			signIn: "Sign in to manage your data.",
			signInLink: "Sign in"
		},
		bn: {
			title: "সেটিংস",
			deleteTitle: "আমার ডেটা মুছুন",
			warning:
				"আপনার অ্যাকাউন্ট, সেভ করা CV ও সব বিশ্লেষণ মুছে যাবে। এটি ফেরানো যায় না।",
			backups: "ব্যাকআপ কপি মুছতে কিছু সময় লাগতে পারে।",
			typeLabel: "নিশ্চিত করতে DELETE লিখুন",
			button: "অ্যাকাউন্ট মুছুন",
			busy: "মোছা হচ্ছে...",
			failed: "মোছা যায়নি। আবার চেষ্টা করুন।",
			signIn: "আপনার ডেটা পরিচালনা করতে লগইন করুন।",
			signInLink: "লগইন"
		}
	} as const;

	const t = $derived(copy[langStore.value]);

	let ready = $state(false);
	let loggedIn = $state(false);
	let typed = $state("");
	let busy = $state(false);
	let failed = $state(false);

	onMount(async () => {
		try {
			const r = await authClient.getSession();
			loggedIn = !!r.data?.user;
		} catch {
			loggedIn = false;
		}
		ready = true;
	});

	async function remove() {
		if (typed !== "DELETE" || busy) return;
		busy = true;
		failed = false;
		try {
			const res = await fetch("/api/me", {
				method: "DELETE",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ confirm: "DELETE" })
			});
			if (res.status === 204) {
				try {
					sessionStorage.clear();
				} catch {
					// ignore
				}
				window.location.assign("/");
				return;
			}
			failed = true;
		} catch {
			failed = true;
		}
		busy = false;
	}
</script>

<svelte:head>
	<title>{t.title} | CareerLens</title>
</svelte:head>

<PageShell>
	<h1 class="mt-6 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">{t.title}</h1>

	{#if ready && !loggedIn}
		<p class="mt-4 text-sm text-slate-700">
			{t.signIn}
			<a href="/login" class="font-bold underline underline-offset-2">{t.signInLink}</a>
		</p>
	{/if}

	{#if ready && loggedIn}
		<section class="mt-5 rounded-2xl bg-white p-4 ring-1 ring-red-200">
			<h2 class="text-base font-bold text-slate-900">{t.deleteTitle}</h2>
			<p class="mt-2 text-sm text-slate-700">{t.warning}</p>
			<p class="mt-1 text-xs text-slate-500">{t.backups}</p>

			<label class="mt-4 block text-sm font-semibold text-slate-800">
				{t.typeLabel}
				<input
					type="text"
					bind:value={typed}
					autocomplete="off"
					class="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 {focus}"
				/>
			</label>

			<button
				type="button"
				disabled={typed !== "DELETE" || busy}
				onclick={remove}
				class="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-red-700 px-5 font-bold text-white hover:bg-red-800 disabled:bg-slate-300 disabled:text-slate-600 {focus}"
			>
				{busy ? t.busy : t.button}
			</button>
			{#if failed}<p role="alert" class="mt-2 text-sm text-red-800">{t.failed}</p>{/if}
		</section>
	{/if}
</PageShell>