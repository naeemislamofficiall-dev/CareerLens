const en = {
    title: 'Review your information',
    intro: 'Check each section and fix anything that is wrong. Only what you confirm here is used.',
    manualNote: 'Fill in your details below. You need at least one experience or one skill.',
    noDraft:
        'We could not find a CV from the previous step, so you can fill in your details here, or upload a PDF.',
    uploadLink: 'Upload a PDF',
    check: 'Please check',
    empty: 'Nothing found. You can add it.',
    optional: 'Optional',
    privacy:
        'We do not ask for date of birth, NID, religion, parents’ names or a photo. They are not used in the analysis.',
    progress: {
        label: 'Sections filled',
        of: (a: string, b: string) => `${a} of ${b}`,
        note: 'This only shows how many sections have content. It is not a score of your CV.'
    },
    sections: {
        contact: 'Contact',
        summary: 'Summary',
        experience: 'Experience',
        education: 'Education',
        skills: 'Skills',
        projects: 'Projects',
        certs: 'Certifications and training',
        languages: 'Languages'
    },
    hints: {
        contact: 'How employers can reach you and find your work online.',
        summary: '3 to 4 sentences about you. Only write what is true.',
        experience: 'Most recent first. Use real facts and numbers only if they are true.',
        education: 'Degrees, diplomas and schooling.',
        skills: 'Tools, technologies and abilities you really have.',
        projects: 'Personal, academic or freelance work you can talk about.',
        certs: 'Courses, certificates and training you completed.',
        languages: 'Languages you can use at work.'
    },
    f: {
        name: 'Full name',
        headline: 'Professional headline',
        headlineHelp: 'For example: Frontend Developer',
        email: 'Email',
        phone: 'Phone',
        location: 'Location',
        linkedin: 'LinkedIn link',
        github: 'GitHub link',
        website: 'Portfolio or website',
        summary: 'Short summary',
        jobTitle: 'Job title',
        company: 'Company',
        jobLocation: 'Location',
        empType: 'Employment type',
        start: 'Start (as written)',
        end: 'End (as written)',
        current: 'I currently work here',
        bullets: 'What you did (one point per line)',
        degree: 'Degree',
        field: 'Field of study',
        institution: 'Institution',
        startYear: 'Start year',
        endYear: 'End year',
        grade: 'Result or CGPA',
        skillInput: 'Add a skill',
        skillHelp: 'Press Enter or comma to add.',
        projName: 'Project name',
        projLink: 'Link',
        projTech: 'Tools used',
        projDesc: 'What it is and what you did',
        certName: 'Certificate or course',
        certIssuer: 'Issued by',
        certYear: 'Year',
        langName: 'Language',
        langLevel: 'Level'
    },
    empTypes: {
        '': 'Select',
        full_time: 'Full-time',
        part_time: 'Part-time',
        contract: 'Contract',
        internship: 'Internship',
        freelance: 'Freelance'
    },
    langLevels: {
        '': 'Select',
        basic: 'Basic',
        conversational: 'Conversational',
        fluent: 'Fluent',
        native: 'Native'
    },
    add: {
        exp: '+ Add experience',
        edu: '+ Add education',
        proj: '+ Add project',
        cert: '+ Add certification',
        lang: '+ Add language',
        skill: 'Add'
    },
    remove: 'Remove',
    entry: 'Entry',
    errors: {
        need: 'Add at least one experience or one skill to continue.',
        bulletLong: 'Each point must be 200 characters or fewer.',
        bulletMany: 'Use 80 points or fewer for one job.',
        email: 'This email does not look right. Please check it.'
    },
    save: 'Save and continue',
    back: 'Back to upload',
    saved: {
        title: 'Saved on this device',
        body: 'Your reviewed details are saved temporarily in this browser. The job description step is the next part we are building, so you cannot continue yet.'
    }
};

export type ReviewCopy = typeof en;

const bn: ReviewCopy = {
    title: 'আপনার তথ্য দেখুন',
    intro: 'প্রতিটি অংশ দেখে ভুল ঠিক করুন। এখানে আপনি যা নিশ্চিত করবেন শুধু সেটাই ব্যবহার হবে।',
    manualNote: 'নিচে আপনার তথ্য লিখুন। কমপক্ষে একটি অভিজ্ঞতা বা একটি দক্ষতা দিন।',
    noDraft:
        'আগের ধাপ থেকে কোনো CV পাওয়া যায়নি, তাই এখানে নিজে তথ্য লিখতে পারেন, অথবা PDF আপলোড করুন।',
    uploadLink: 'PDF আপলোড করুন',
    check: 'দেখে নিন',
    empty: 'কিছু পাওয়া যায়নি। আপনি যোগ করতে পারেন।',
    optional: 'ঐচ্ছিক',
    privacy:
        'আমরা জন্মতারিখ, NID, ধর্ম, পিতা-মাতার নাম বা ছবি চাই না। এগুলো বিশ্লেষণে ব্যবহার হয় না।',
    progress: {
        label: 'পূরণ করা অংশ',
        of: (a: string, b: string) => `${b}টির মধ্যে ${a}টি`,
        note: 'এটি শুধু দেখায় কয়টি অংশে লেখা আছে। এটি আপনার CV-র স্কোর নয়।'
    },
    sections: {
        contact: 'যোগাযোগ',
        summary: 'সারসংক্ষেপ',
        experience: 'অভিজ্ঞতা',
        education: 'শিক্ষা',
        skills: 'দক্ষতা',
        projects: 'প্রকল্প',
        certs: 'সনদ ও প্রশিক্ষণ',
        languages: 'ভাষা'
    },
    hints: {
        contact: 'নিয়োগকর্তা কীভাবে যোগাযোগ করবেন এবং অনলাইনে আপনার কাজ দেখবেন।',
        summary: 'নিজের সম্পর্কে ৩-৪টি বাক্য। শুধু সত্য কথা লিখুন।',
        experience: 'সাম্প্রতিকটি আগে। সত্য হলেই সংখ্যা ও তথ্য লিখুন।',
        education: 'ডিগ্রি, ডিপ্লোমা ও স্কুল-কলেজ।',
        skills: 'যে টুল, প্রযুক্তি ও দক্ষতা আপনার সত্যিই আছে।',
        projects: 'ব্যক্তিগত, একাডেমিক বা ফ্রিল্যান্স কাজ, যা নিয়ে আপনি কথা বলতে পারেন।',
        certs: 'যে কোর্স, সনদ ও প্রশিক্ষণ সম্পন্ন করেছেন।',
        languages: 'কাজে ব্যবহার করতে পারেন এমন ভাষা।'
    },
    f: {
        name: 'পূর্ণ নাম',
        headline: 'পেশাগত শিরোনাম',
        headlineHelp: 'যেমন: Frontend Developer',
        email: 'ইমেইল',
        phone: 'ফোন',
        location: 'অবস্থান',
        linkedin: 'LinkedIn লিংক',
        github: 'GitHub লিংক',
        website: 'পোর্টফোলিও বা ওয়েবসাইট',
        summary: 'সংক্ষিপ্ত সারসংক্ষেপ',
        jobTitle: 'পদবি',
        company: 'প্রতিষ্ঠান',
        jobLocation: 'অবস্থান',
        empType: 'চাকরির ধরন',
        start: 'শুরু (যেভাবে লেখা)',
        end: 'শেষ (যেভাবে লেখা)',
        current: 'আমি এখন এখানে কাজ করছি',
        bullets: 'আপনি কী করেছেন (প্রতি লাইনে একটি)',
        degree: 'ডিগ্রি',
        field: 'বিষয়',
        institution: 'শিক্ষাপ্রতিষ্ঠান',
        startYear: 'শুরুর সাল',
        endYear: 'শেষের সাল',
        grade: 'ফলাফল বা CGPA',
        skillInput: 'দক্ষতা যোগ করুন',
        skillHelp: 'Enter বা কমা চাপলে যোগ হবে।',
        projName: 'প্রকল্পের নাম',
        projLink: 'লিংক',
        projTech: 'ব্যবহৃত টুল',
        projDesc: 'এটি কী এবং আপনি কী করেছেন',
        certName: 'সনদ বা কোর্স',
        certIssuer: 'প্রদানকারী',
        certYear: 'সাল',
        langName: 'ভাষা',
        langLevel: 'দক্ষতার স্তর'
    },
    empTypes: {
        '': 'বাছুন',
        full_time: 'ফুল-টাইম',
        part_time: 'পার্ট-টাইম',
        contract: 'চুক্তিভিত্তিক',
        internship: 'ইন্টার্নশিপ',
        freelance: 'ফ্রিল্যান্স'
    },
    langLevels: {
        '': 'বাছুন',
        basic: 'প্রাথমিক',
        conversational: 'কথোপকথন',
        fluent: 'সাবলীল',
        native: 'মাতৃভাষা'
    },
    add: {
        exp: '+ অভিজ্ঞতা যোগ করুন',
        edu: '+ শিক্ষা যোগ করুন',
        proj: '+ প্রকল্প যোগ করুন',
        cert: '+ সনদ যোগ করুন',
        lang: '+ ভাষা যোগ করুন',
        skill: 'যোগ করুন'
    },
    remove: 'মুছুন',
    entry: 'এন্ট্রি',
    errors: {
        need: 'এগোতে কমপক্ষে একটি অভিজ্ঞতা বা একটি দক্ষতা দিন।',
        bulletLong: 'প্রতিটি পয়েন্ট ২০০ অক্ষরের মধ্যে হতে হবে।',
        bulletMany: 'একটি চাকরিতে ৮০টির বেশি পয়েন্ট দেওয়া যাবে না।',
        email: 'ইমেইলটি ঠিক মনে হচ্ছে না। অনুগ্রহ করে দেখে নিন।'
    },
    save: 'সেভ করে এগিয়ে যান',
    back: 'আপলোডে ফিরুন',
    saved: {
        title: 'এই ডিভাইসে সেভ হয়েছে',
        body: 'আপনার যাচাই করা তথ্য এই ব্রাউজারে সাময়িকভাবে সেভ হয়েছে। জব ডেসক্রিপশন ধাপটি পরের কাজ, তাই এখনো এগোনো যাচ্ছে না।'
    }
};

export const reviewCopy = { en, bn };
