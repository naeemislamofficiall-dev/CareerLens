import type { Lang } from '#lib/landing/content.js';

const en = {
	skip: 'Skip to main content',
	header: { home: 'CareerLens home', language: 'Language' },
	error: {
		title404: 'Page not found',
		text404: 'The page you are looking for does not exist or may have moved.',
		title500: 'Something went wrong',
		text500: 'We hit an unexpected problem. Please try again.',
		home: 'Back to home'
	},
	legal: {
		privacyTitle: 'Privacy notice',
		termsTitle: 'Terms of Service',
		pending:
			'We read the PDF you upload to extract text, and the PDF itself is not stored. Contact details are removed before text goes to an AI provider. If you sign in and save a report, it keeps quotes from your CV and the job post until you delete it. Guest results stay in your browser. Retention periods are still being confirmed.',
		note: 'This is a draft summary, not the final policy. The final text will be published after legal review.',
		home: 'Back to home'
	}
};

export type SiteCopy = typeof en;

const bn: SiteCopy = {
	skip: 'মূল অংশে যান',
	header: { home: 'CareerLens হোম', language: 'ভাষা' },
	error: {
		title404: 'পেজটি পাওয়া যায়নি',
		text404: 'আপনি যে পেজটি খুঁজছেন সেটি নেই, অথবা সরানো হয়েছে।',
		title500: 'কিছু একটা ভুল হয়েছে',
		text500: 'অপ্রত্যাশিত সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
		home: 'হোমে ফিরুন'
	},
	legal: {
		privacyTitle: 'গোপনীয়তা নোটিশ',
		termsTitle: 'সেবার শর্তাবলি',
		pending: 'আপনার দেওয়া PDF থেকে আমরা লেখা পড়ি, PDF নিজে সংরক্ষণ করি না। AI-তে পাঠানোর আগে যোগাযোগের তথ্য সরিয়ে ফেলা হয়। লগইন করে রিপোর্ট সেভ করলে তাতে আপনার CV ও জব পোস্টের উদ্ধৃতি থাকে, আপনি মুছে না ফেলা পর্যন্ত। গেস্ট ফলাফল শুধু আপনার ব্রাউজারে থাকে। কতদিন রাখা হবে তা এখনও নিশ্চিত করা হচ্ছে।',
		note: 'এটি খসড়া সারসংক্ষেপ, চূড়ান্ত নীতি নয়। আইনি পর্যালোচনার পর চূড়ান্ত লেখা প্রকাশ করা হবে।',
		home: 'হোমে ফিরুন'
	}
};

export const siteCopy: Record<Lang, SiteCopy> = { en, bn };