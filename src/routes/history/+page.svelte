<script lang="ts">
    import PageShell from '#lib/components/PageShell.svelte';
    import { authClient } from '#lib/auth-client.js';
    import type { PageProps } from './$types';

    let { data }: PageProps = $props();
    let busyId = $state<string | null>(null);
    let failed = $state(false);

    async function remove(id: string) {
        if (!confirm('Delete this analysis? This cannot be undone.')) return;
        busyId = id;
        failed = false;
        try {
            const res = await fetch(`/api/analyses/${id}`, { method: 'DELETE' });
            if (res.status === 204) {
                window.location.reload();
                return;
            }
            failed = true;
        } catch {
            failed = true;
        }
        busyId = null;
    }

    async function signOut() {
        await authClient.signOut();
        window.location.assign('/');
    }
</script>

<svelte:head>
    <title>History | CareerLens</title>
</svelte:head>

<PageShell>
    <div class="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div class="min-w-0">
            <h1 class="text-2xl font-semibold">History</h1>
            <p class="text-sm text-slate-700 break-all">{data.email}</p>
        </div>
        <div class="flex gap-2">
            <a href="/analyze" class="inline-flex min-h-11 items-center rounded-xl bg-[#3730A3] px-4 text-sm font-semibold text-white">New analysis</a>
            <button type="button" onclick={signOut} class="min-h-11 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold">Sign out</button>
        </div>
    </div>

    {#if failed}
        <div role="alert" class="mt-6 rounded-xl border border-red-300 bg-red-50 p-4 text-sm font-medium text-red-900">
            Could not delete. Please try again.
        </div>
    {/if}

    {#if data.items.length === 0}
        <p class="mt-8 text-slate-700">No saved analyses yet.</p>
    {:else}
        <ul class="mt-6 flex flex-col gap-3">
            {#each data.items as item (item.id)}
                <li class="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
                    <div class="min-w-0">
                        <p class="font-semibold break-words">
                            <a href="/analysis/{item.id}" class="underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]">{item.title}</a>
                        </p>
                        <p class="text-sm text-slate-700">
                            {new Date(item.createdAt).toLocaleDateString('en-US')}
                            {item.score === null ? '' : ` · ${item.score}%`}
                        </p>
                    </div>
                    <button
                        type="button"
                        disabled={busyId === item.id}
                        onclick={() => remove(item.id)}
                        class="min-h-11 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold disabled:opacity-50"
                    >
                        Delete
                    </button>
                </li>
            {/each}
        </ul>
    {/if}
</PageShell>