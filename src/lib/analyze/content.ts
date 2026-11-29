import type { Lang } from '#lib/landing/content.js';

const en = {
	title: 'Upload your resume',
	steps: ['Upload CV', 'Review Information', 'Add Job Description'],
	stepLabel: 'Step {n} of {total}',
	progressLabel: 'Progress',
	dropTitle: 'Upload your resume (PDF, maximum 5 MB)',
	dropHint: 'Drag and drop your PDF here, or choose a file.',
	browse: 'Browse Files',
	file: { change: 'Change', remove: 'Remove' },
	consent: {
		label: 'I have read the privacy notice and understand how my CV is processed.',
		link: 'Read the privacy notice',
		help: 'Your CV is personal data. We explain what happens to it before you continue.'
	},
	disabledHint: 'Choose a PDF and tick the box above to continue.',
	actions: {
		continue: 'Continue',
		tryAgain: 'Try again',
		cancel: 'Cancel',
		another: 'Upload another PDF',
		manual: 'Enter details manually',
		review: 'Review information'
	},
	uploading: { title: 'Uploading your CV', progress: '{loaded} of {total}' },
	parsing: { title: 'Reading your CV…', text: 'Please keep this page open.' },
	done: {
		title: 'We read your CV',
		text: 'On the next step you can check every section and fix anything that is wrong.',
		confidence: 'Confidence',
		good: 'Most sections were read clearly.',
		partial: 'Some sections need your help.',
		manual: 'We could not read enough from this PDF. You can enter your details manually.'
	},
	levels: { high: 'High', medium: 'Medium', low: 'Low' },
	sections: {
		contact: 'Contact',
		summary: 'Summary',
		experience: 'Experience',
		education: 'Education',
		skills: 'Skills'
	},
	found: '{n} found',
	errors: {
		FILE_TOO_LARGE: 'This file is larger than 5 MB. Please upload a smaller PDF.',
		NOT_PDF: 'Only PDF files are supported.',
		PARSE_FAILED: "We couldn't read this PDF. You can enter your details manually.",
		LEGACY_FONT:
			"This PDF uses an old font we can't read. Export it again from Word or Google Docs, or enter your details manually.",
		PDF_ENCRYPTED: 'This PDF is password-protected. Remove the password and upload it again.',
		SCANNED_PDF:
			"This PDF looks like a scan or an image, so we can't read its text. Upload a text-based PDF or enter your details manually.",
		TOO_MANY_PAGES: 'This PDF has more than 10 pages. Please upload a shorter CV.',
		UPLOAD_FAILED: "The upload didn't finish. Please try again.",
		VALIDATION_ERROR: 'We could not use this file. Please choose a PDF and try again.',
		INTERNAL: 'Something went wrong on our side. Please try again.'
	} as Record<string, string>
};

export type AnalyzeCopy = typeof en;

const bn: AnalyzeCopy = {
	title: 'আপনার রেজিউমে আপলোড করুন',
	steps: ['CV আপলোড', 'তথ্য যাচাই', 'জব ডেসক্রিপশন'],
	stepLabel: 'ধাপ {n} / {total}',
	progressLabel: 'অগ্রগতি',
	dropTitle: 'আপনার রেজিউমে আপলোড করুন (PDF, সর্বোচ্চ ৫ MB)',
	dropHint: 'PDF এখানে টেনে এনে ছাড়ুন, অথবা ফাইল বেছে নিন।',
	browse: 'ফাইল বাছুন',
	file: { change: 'বদলান', remove: 'মুছুন' },
	consent: {
		label: 'আমি গোপনীয়তা নোটিশ পড়েছি এবং বুঝেছি আমার CV কীভাবে ব্যবহার হবে।',
		link: 'গোপনীয়তা নোটিশ পড়ুন',
		help: 'আপনার CV ব্যক্তিগত তথ্য। চালিয়ে যাওয়ার আগে আমরা জানাই এর সাথে কী করা হয়।'
	},
	disabledHint: 'চালিয়ে যেতে একটি PDF বাছুন এবং উপরের বক্সে টিক দিন।',
	actions: {
		continue: 'চালিয়ে যান',
		tryAgain: 'আবার চেষ্টা করুন',
		cancel: 'বাতিল',
		another: 'অন্য PDF দিন',
		manual: 'নিজে তথ্য লিখুন',
		review: 'তথ্য যাচাই করুন'
	},
	uploading: { title: 'আপনার CV আপলোড হচ্ছে', progress: '{total}-এর মধ্যে {loaded}' },
	parsing: { title: 'আপনার CV পড়া হচ্ছে…', text: 'অনুগ্রহ করে এই পেজটি খোলা রাখুন।' },
	done: {
		title: 'আমরা আপনার CV পড়েছি',
		text: 'পরের ধাপে প্রতিটি অংশ দেখে নিতে পারবেন এবং ভুল থাকলে ঠিক করতে পারবেন।',
		confidence: 'নিশ্চয়তা',
		good: 'বেশিরভাগ অংশ স্পষ্টভাবে পড়া গেছে।',
		partial: 'কিছু অংশে আপনার সাহায্য দরকার।',
		manual: 'এই PDF থেকে যথেষ্ট পড়া যায়নি। আপনি নিজে তথ্য লিখে দিতে পারেন।'
	},
	levels: { high: 'উচ্চ', medium: 'মাঝারি', low: 'কম' },
	sections: {
		contact: 'যোগাযোগ',
		summary: 'সারসংক্ষেপ',
		experience: 'অভিজ্ঞতা',
		education: 'শিক্ষা',
		skills: 'দক্ষতা'
	},
	found: '{n}টি পাওয়া গেছে',
	errors: {
		FILE_TOO_LARGE: 'ফাইলটি ৫ MB-এর বেশি। অনুগ্রহ করে ছোট PDF দিন।',
		NOT_PDF: 'শুধু PDF ফাইল দেওয়া যাবে।',
		PARSE_FAILED: 'এই PDF পড়া যায়নি। আপনি নিজে তথ্য লিখে দিতে পারেন।',
		LEGACY_FONT:
			'এই PDF-এ পুরোনো ফন্ট আছে, যা আমরা পড়তে পারছি না। Word বা Google Docs থেকে আবার PDF করুন, অথবা নিজে তথ্য লিখে দিন।',
		PDF_ENCRYPTED: 'এই PDF পাসওয়ার্ড দিয়ে সুরক্ষিত। পাসওয়ার্ড সরিয়ে আবার আপলোড করুন।',
		SCANNED_PDF:
			'এই PDF দেখে স্ক্যান বা ছবির মতো মনে হচ্ছে, তাই লেখা পড়া যাচ্ছে না। টেক্সট-ভিত্তিক PDF দিন, অথবা নিজে তথ্য লিখে দিন।',
		TOO_MANY_PAGES: 'এই PDF-এ ১০ পৃষ্ঠার বেশি আছে। অনুগ্রহ করে ছোট CV দিন।',
		UPLOAD_FAILED: 'আপলোড সম্পন্ন হয়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
		VALIDATION_ERROR: 'এই ফাইলটি ব্যবহার করা যায়নি। অনুগ্রহ করে একটি PDF বেছে আবার চেষ্টা করুন।',
		INTERNAL: 'আমাদের দিকে একটি সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
	}
};

export const analyzeCopy: Record<Lang, AnalyzeCopy> = { en, bn };