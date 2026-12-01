<script lang="ts">
    let { steps, current }: { steps: string[]; current: number } = $props();
</script>

<ol class="flex w-full items-start" aria-label="Progress">
    {#each steps as label, i (label)}
        {@const n = i + 1}
        {@const done = n < current}
        {@const active = n === current}
        <li
            class="relative flex flex-1 flex-col items-center gap-2 rounded-2xl px-1 py-2 text-center {active
                ? 'bg-indigo-50'
                : ''}"
            aria-current={active ? 'step' : undefined}
        >
            {#if i < steps.length - 1}
                <span
                    class="absolute top-6 left-[calc(50%+20px)] h-0.5 w-[calc(100%-40px)] {done
                        ? 'bg-[#3730A3]'
                        : 'bg-slate-200'}"
                    aria-hidden="true"
                ></span>
            {/if}
            <span
                class="relative z-10 grid size-8 place-items-center rounded-full border-2 text-sm font-bold {done
                    ? 'border-[#3730A3] bg-[#3730A3] text-white'
                    : active
                        ? 'border-[#3730A3] bg-white text-[#3730A3]'
                        : 'border-slate-300 bg-white text-slate-400'}"
            >
                {#if done}
                    <svg viewBox="0 0 20 20" class="size-4" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true">
                        <path d="M4 10.5l4 4 8-9" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    <span class="sr-only">Done</span>
                {:else}
                    {n}
                {/if}
            </span>
            <span
                class="text-xs leading-snug sm:text-sm {active
                    ? 'font-bold text-slate-900'
                    : done
                        ? 'font-semibold text-slate-700'
                        : 'font-medium text-slate-400'}">{label}</span
            >
        </li>
    {/each}
</ol>
