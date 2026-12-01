<script lang="ts">
    import { onMount } from 'svelte';

    type Level = 'high' | 'medium' | 'low';
    type Key = 'contact' | 'summary' | 'experience' | 'education' | 'skills';
    type Quality = 'good' | 'partial' | 'manual';
    type Lang = 'en' | 'bn';

    let {
        confidence,
        parseQuality,
        lang,
        onreview,
        onupload
    }: {
        confidence: Record<Key, Level>;
        parseQuality: Quality;
        lang: Lang;
        onreview: () => void;
        onupload: () => void;
    } = $props();

    const focus =
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]';

    const text = {
        en: {
            title: {
                good: 'Your CV is ready to review',
                partial: 'We read part of your CV',
                manual: "We couldn't read enough of this PDF"
            },
            sub: 'In the next step you can check every section and fix anything that is wrong.',
            pdfOk: 'PDF uploaded',
            read: (a: string, b: string) => `${a} of ${b} sections found`,
            need: (n: string) => `${n} section(s) need a check or your input`,
            allGood: 'All sections found clearly',
            ringLabel: 'sections read',
            ringNote: 'This shows how much we could read, not how good your CV is.',
            alert: {
                partial: {
                    t: 'Some sections need your help',
                    b: "Sections we couldn't read can be added in the review step. Not found here does not mean it isn't in your CV, we just couldn't read it."
                },
                manual: {
                    t: "We couldn't read enough text",
                    b: 'You can enter your details yourself, or try another PDF.'
                }
            },
            sections: {
                contact: 'Contact',
                summary: 'Summary',
                experience: 'Experience',
                education: 'Education',
                skills: 'Skills'
            },
            level: { high: 'Looks good', medium: 'Please check', low: 'Needs your input' },
            hint: {
                high: 'Found clearly.',
                medium: 'Found, but please look it over.',
                low: "We couldn't read this clearly. You can add it in review."
            },
            review: 'Review and edit details',
            manual: 'Fill in your details',
            upload: 'Upload another PDF',
            cta: 'In the next step you can check each section and fix anything wrong.'
        },
        bn: {
            title: {
                good: 'আপনার CV রিভিউয়ের জন্য প্রস্তুত',
                partial: 'আমরা CV-র কিছু অংশ পড়তে পেরেছি',
                manual: 'এই PDF থেকে যথেষ্ট পড়া যায়নি'
            },
            sub: 'পরের ধাপে প্রতিটি অংশ দেখে ভুল ঠিক করতে পারবেন।',
            pdfOk: 'PDF আপলোড হয়েছে',
            read: (a: string, b: string) => `${b}টির মধ্যে ${a}টি অংশ পাওয়া গেছে`,
            need: (n: string) => `${n}টি অংশ আপনার দেখা বা পূরণ করা দরকার`,
            allGood: 'সব অংশ পরিষ্কারভাবে পাওয়া গেছে',
            ringLabel: 'অংশ পড়া হয়েছে',
            ringNote: 'এটি আপনার CV-র মান নয়, শুধু আমরা কতটা পড়তে পেরেছি তা দেখায়।',
            alert: {
                partial: {
                    t: 'কিছু অংশে আপনার সাহায্য লাগবে',
                    b: 'যে অংশ পড়া যায়নি, রিভিউ ধাপে সেটি যোগ করতে পারবেন। এখানে না পাওয়া মানে আপনার CV-তে নেই এমন নয়, আমরা শুধু পড়তে পারিনি।'
                },
                manual: {
                    t: 'যথেষ্ট লেখা পড়া যায়নি',
                    b: 'আপনি নিজে তথ্য লিখে এগোতে পারেন, অথবা অন্য PDF দিন।'
                }
            },
            sections: {
                contact: 'যোগাযোগ',
                summary: 'সারসংক্ষেপ',
                experience: 'অভিজ্ঞতা',
                education: 'শিক্ষা',
                skills: 'দক্ষতা'
            },
            level: { high: 'ঠিক আছে', medium: 'দেখে নিন', low: 'আপনার ইনপুট দরকার' },
            hint: {
                high: 'পরিষ্কারভাবে পাওয়া গেছে।',
                medium: 'পাওয়া গেছে, তবে একবার দেখে নিন।',
                low: 'এই অংশ পরিষ্কার পড়া যায়নি। রিভিউতে যোগ করতে পারবেন।'
            },
            review: 'তথ্য দেখুন ও সম্পাদনা করুন',
            manual: 'নিজে তথ্য লিখুন',
            upload: 'অন্য PDF দিন',
            cta: 'পরের ধাপে প্রতিটি অংশ দেখে ভুল ঠিক করতে পারবেন।'
        }
    } as const;

    const order: Key[] = ['contact', 'summary', 'experience', 'education', 'skills'];
    const t = $derived(text[lang]);
    const nf = $derived(new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-US'));

    const found = $derived(order.filter((k) => confidence[k] !== 'low').length);
    const need = $derived(order.length - order.filter((k) => confidence[k] === 'high').length);
    const percent = $derived(Math.round((found / order.length) * 100));

    const R = 52;
    const C = 2 * Math.PI * R;
    let shown = $state(false);
    const offset = $derived(shown ? C * (1 - percent / 100) : C);
    onMount(() => {
        requestAnimationFrame(() => (shown = true));
    });

    const segs: Record<Level, number> = { high: 3, medium: 2, low: 1 };
    const tone: Record<Level, { chip: string; bar: string; icon: string }> = {
        high: {
            chip: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
            bar: 'bg-emerald-500',
            icon: 'text-emerald-600'
        },
        medium: {
            chip: 'bg-amber-50 text-amber-800 ring-amber-200',
            bar: 'bg-amber-500',
            icon: 'text-amber-600'
        },
        low: {
            chip: 'bg-rose-50 text-rose-800 ring-rose-200',
            bar: 'bg-rose-500',
            icon: 'text-rose-600'
        }
    };
</script>

<section class="rounded-3xl bg-white p-5 shadow-[0_8px_30px_rgba(55,48,163,0.08)] ring-1 ring-slate-900/5 sm:p-8">
    <div class="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8">
        <figure class="flex shrink-0 flex-col items-center">
            <svg
                viewBox="0 0 120 120"
                class="size-36"
                role="img"
                aria-label={t.read(nf.format(found), nf.format(order.length))}
            >
                <circle cx="60" cy="60" r={R} fill="none" stroke="#E2E8F0" stroke-width="12" />
                {#if percent > 0}
                    <circle
                        cx="60"
                        cy="60"
                        r={R}
                        fill="none"
                        stroke="#3730A3"
                        stroke-width="12"
                        stroke-linecap="round"
                        stroke-dasharray={C}
                        stroke-dashoffset={offset}
                        transform="rotate(-90 60 60)"
                        class="motion-safe:transition-[stroke-dashoffset] motion-safe:duration-700 motion-safe:ease-out"
                    />
                {/if}
                <text x="60" y="62" text-anchor="middle" class="fill-slate-900 text-[26px] font-extrabold"
                    >{nf.format(percent)}%</text
                >
                <text x="60" y="80" text-anchor="middle" class="fill-slate-500 text-[9px] font-medium"
                    >{t.ringLabel}</text
                >
            </svg>
        </figure>

        <div class="min-w-0 flex-1 text-center sm:text-left">
            <h2 class="text-xl leading-snug font-extrabold text-slate-900 sm:text-2xl">
                {t.title[parseQuality]}
            </h2>
            <p class="mt-1 text-sm leading-relaxed text-slate-600">{t.sub}</p>
            <ul class="mt-4 space-y-2 text-left text-sm text-slate-800">
                <li class="flex items-center gap-2">
                    <svg viewBox="0 0 20 20" class="size-5 shrink-0 text-emerald-600" fill="currentColor" aria-hidden="true"
                        ><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.7-9.3a1 1 0 00-1.4-1.4L9 10.6 7.7 9.3a1 1 0 00-1.4 1.4l2 2a1 1 0 001.4 0l4-4z" clip-rule="evenodd" /></svg
                    >{t.pdfOk}
                </li>
                <li class="flex items-center gap-2">
                    <svg viewBox="0 0 20 20" class="size-5 shrink-0 text-emerald-600" fill="currentColor" aria-hidden="true"
                        ><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.7-9.3a1 1 0 00-1.4-1.4L9 10.6 7.7 9.3a1 1 0 00-1.4 1.4l2 2a1 1 0 001.4 0l4-4z" clip-rule="evenodd" /></svg
                    >{t.read(nf.format(found), nf.format(order.length))}
                </li>
                <li class="flex items-center gap-2">
                    {#if need === 0}
                        <svg viewBox="0 0 20 20" class="size-5 shrink-0 text-emerald-600" fill="currentColor" aria-hidden="true"
                            ><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.7-9.3a1 1 0 00-1.4-1.4L9 10.6 7.7 9.3a1 1 0 00-1.4 1.4l2 2a1 1 0 001.4 0l4-4z" clip-rule="evenodd" /></svg
                        >{t.allGood}
                    {:else}
                        <svg viewBox="0 0 20 20" class="size-5 shrink-0 text-amber-600" fill="currentColor" aria-hidden="true"
                            ><path fill-rule="evenodd" d="M8.5 3.5a1.7 1.7 0 013 0l6 11A1.7 1.7 0 0116 17H4a1.7 1.7 0 01-1.5-2.5l6-11zM10 7.5a1 1 0 00-1 1V11a1 1 0 002 0V8.5a1 1 0 00-1-1zm0 7a1.1 1.1 0 100-2.2 1.1 1.1 0 000 2.2z" clip-rule="evenodd" /></svg
                        >{t.need(nf.format(need))}
                    {/if}
                </li>
            </ul>
        </div>
    </div>
    <p class="mt-3 text-center text-xs text-slate-500 sm:text-left">{t.ringNote}</p>

    {#if parseQuality !== 'good'}
        {@const a = t.alert[parseQuality]}
        <div class="mt-5 flex gap-3 rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-200" role="status">
            <svg viewBox="0 0 20 20" class="mt-0.5 size-5 shrink-0 text-amber-600" fill="currentColor" aria-hidden="true"
                ><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-1 1v3a1 1 0 002 0V8a1 1 0 00-1-1zm0 7.2a1.1 1.1 0 100-2.2 1.1 1.1 0 000 2.2z" clip-rule="evenodd" /></svg
            >
            <div>
                <p class="text-sm font-bold text-amber-900">{a.t}</p>
                <p class="mt-0.5 text-sm leading-relaxed text-amber-900/90">{a.b}</p>
            </div>
        </div>
    {/if}

    <ul class="mt-5 divide-y divide-slate-100 overflow-hidden rounded-2xl ring-1 ring-slate-200">
        {#each order as key (key)}
            {@const level = confidence[key]}
            <li class="flex items-start gap-3 p-4">
                <span class="mt-1 flex gap-1" aria-hidden="true">
                    {#each [1, 2, 3] as s (s)}
                        <span class="h-5 w-1.5 rounded-full {s <= segs[level] ? tone[level].bar : 'bg-slate-200'}"></span>
                    {/each}
                </span>
                <div class="min-w-0 flex-1">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <span class="font-bold text-slate-900">{t.sections[key]}</span>
                        <span class="rounded-full px-2.5 py-1 text-xs font-bold ring-1 {tone[level].chip}"
                            >{t.level[level]}</span
                        >
                    </div>
                    <p class="mt-1 text-sm leading-relaxed text-slate-600">{t.hint[level]}</p>
                </div>
            </li>
        {/each}
    </ul>

    <div class="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
            type="button"
            onclick={onreview}
            class="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#3730A3] px-5 py-3 text-sm font-bold text-white hover:bg-[#2e2889] {focus}"
        >
            {parseQuality === 'manual' ? t.manual : t.review}
            <svg viewBox="0 0 20 20" class="size-4" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"
                ><path d="M7 4l6 6-6 6" stroke-linecap="round" stroke-linejoin="round" /></svg
            >
        </button>
        <button
            type="button"
            onclick={onupload}
            class="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 hover:bg-slate-50 {focus}"
        >
            {t.upload}
        </button>
    </div>
    <p class="mt-3 text-xs text-slate-500">{t.cta}</p>
</section>
