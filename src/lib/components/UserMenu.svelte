<script lang="ts">
    import { authClient } from '#lib/auth-client.js';
    import { langStore } from '#lib/lang.svelte.js';

    const session = authClient.useSession();

    const copy = {
        en: { signIn: 'Sign in', history: 'History', signOut: 'Sign out', menu: 'Account menu' },
        bn: { signIn: 'লগইন', history: 'হিস্টরি', signOut: 'সাইন আউট', menu: 'অ্যাকাউন্ট মেনু' }
    } as const;
    const t = $derived(copy[langStore.value]);

    const focus =
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]';

    let open = $state(false);
    let imgFailed = $state(false);

    const user = $derived($session.data?.user ?? null);
    const initial = $derived((user?.name ?? user?.email ?? '?').trim().charAt(0).toUpperCase());

    async function signOut() {
        try {
            await authClient.signOut();
        } finally {
            window.location.assign('/');
        }
    }
</script>

{#if user}
    <div class="relative">
        <button
            type="button"
            aria-label={t.menu}
            aria-expanded={open}
            onclick={() => (open = !open)}
            class="flex min-h-11 items-center gap-2 rounded-full border border-slate-300 bg-white py-1 pr-1 pl-1 hover:bg-slate-50 sm:pr-3 {focus}"
        >
            {#if user.image && !imgFailed}
                <img
                    src={user.image}
                    alt=""
                    referrerpolicy="no-referrer"
                    onerror={() => (imgFailed = true)}
                    class="size-8 rounded-full object-cover"
                />
            {:else}
                <span class="flex size-8 items-center justify-center rounded-full bg-[#3730A3] text-sm font-bold text-white">{initial}</span>
            {/if}
            <span class="hidden max-w-32 truncate text-sm font-semibold text-slate-900 sm:inline">{user.name}</span>
        </button>
        {#if open}
            <div class="absolute right-0 z-40 mt-2 w-48 rounded-2xl bg-white p-2 shadow-lg ring-1 ring-slate-200">
                <p class="truncate px-3 py-2 text-xs text-slate-500">{user.email}</p>
                <a href="/history" class="flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 {focus}">{t.history}</a>
                <button type="button" onclick={signOut} class="flex min-h-11 w-full items-center rounded-xl px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 {focus}">{t.signOut}</button>
            </div>
        {/if}
    </div>
{:else if !$session.isPending}
    <a href="/login" class="inline-flex min-h-11 items-center rounded-xl bg-[#3730A3] px-4 text-sm font-bold text-white hover:bg-[#2e2889] {focus}">{t.signIn}</a>
{/if}