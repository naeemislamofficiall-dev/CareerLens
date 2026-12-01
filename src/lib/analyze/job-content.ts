const en = {
    title: 'Add the job description',
    intro:
        'Paste the job post you want to compare your CV with. Include the responsibilities and requirements.',
    noCv: 'We could not find your reviewed CV details on this device.',
    noCvLink: 'Go back to review',
    jd: {
        label: 'Job description',
        placeholder: 'Paste the job post here…',
        help: 'Between {min} and {max} characters.',
        count: '{n} of {max} characters'
    },
    role: { label: 'Target role (optional)', help: 'For example: Frontend Developer' },
    seniority: {
        label: 'Seniority (optional)',
        options: { '': 'Not sure', entry: 'Entry level', mid: 'Mid level', senior: 'Senior', lead: 'Lead' }
    },
    consent: {
        label:
            'I have read the privacy notice and understand that this job description and my reviewed CV details are processed to create the analysis.',
        link: 'Read the privacy notice'
    },
    errors: {
        short: 'Add more detail from the job post (responsibilities and requirements).',
        long: 'This job description is too long. Please keep it to {max} characters or fewer.'
    },
    disabledHint: 'Tick the box above to continue.',
    analyze: 'Analyze',
    back: 'Back to review',
    caveat:
        'This score shows how well your CV matches this job post. It does not predict hiring.',
    notReady: {
        title: 'Job description saved on this device',
        body: 'The analysis engine is the next part we are building, so we cannot create a report yet.'
    }
};

export type JobCopy = typeof en;

const bn: JobCopy = {
    title: 'জব ডেসক্রিপশন দিন',
    intro:
        'যে জব পোস্টের সাথে আপনার CV মিলিয়ে দেখতে চান সেটি পেস্ট করুন। দায়িত্ব ও যোগ্যতার অংশ রাখুন।',
    noCv: 'এই ডিভাইসে আপনার যাচাই করা CV-র তথ্য পাওয়া যায়নি।',
    noCvLink: 'রিভিউতে ফিরুন',
    jd: {
        label: 'জব ডেসক্রিপশন',
        placeholder: 'জব পোস্টটি এখানে পেস্ট করুন…',
        help: '{min} থেকে {max} অক্ষরের মধ্যে।',
        count: '{max} অক্ষরের মধ্যে {n}'
    },
    role: { label: 'লক্ষ্য পদ (ঐচ্ছিক)', help: 'যেমন: Frontend Developer' },
    seniority: {
        label: 'অভিজ্ঞতার স্তর (ঐচ্ছিক)',
        options: { '': 'নিশ্চিত নই', entry: 'এন্ট্রি লেভেল', mid: 'মিড লেভেল', senior: 'সিনিয়র', lead: 'লিড' }
    },
    consent: {
        label:
            'আমি গোপনীয়তা নোটিশ পড়েছি এবং বুঝেছি যে বিশ্লেষণ তৈরির জন্য এই জব ডেসক্রিপশন ও আমার যাচাই করা CV-র তথ্য প্রক্রিয়া করা হবে।',
        link: 'গোপনীয়তা নোটিশ পড়ুন'
    },
    errors: {
        short: 'জব পোস্ট থেকে আরও তথ্য দিন (দায়িত্ব ও যোগ্যতা)।',
        long: 'এই জব ডেসক্রিপশন অনেক বড়। অনুগ্রহ করে {max} অক্ষরের মধ্যে রাখুন।'
    },
    disabledHint: 'এগোতে উপরের বক্সে টিক দিন।',
    analyze: 'বিশ্লেষণ করুন',
    back: 'রিভিউতে ফিরুন',
    caveat:
        'এই স্কোর দেখায় আপনার CV এই জব পোস্টের সাথে কতটা মেলে। এটি চাকরি পাওয়ার পূর্বাভাস নয়।',
    notReady: {
        title: 'জব ডেসক্রিপশন এই ডিভাইসে সেভ হয়েছে',
        body: 'বিশ্লেষণ ইঞ্জিন পরের কাজ, তাই এখনো রিপোর্ট তৈরি করা যাচ্ছে না।'
    }
};

export const jobCopy = { en, bn };
