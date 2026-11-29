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
			'This page is being prepared. The final text will be published after legal review.',
		note: 'Until then, please do not treat this page as a final policy.',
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
		pending: 'এই পেজটি তৈরি হচ্ছে। আইনি পর্যালোচনার পর চূড়ান্ত লেখা প্রকাশ করা হবে।',
		note: 'ততদিন এই পেজটিকে চূড়ান্ত নীতি হিসেবে ধরবেন না।',
		home: 'হোমে ফিরুন'
	}
};

export const siteCopy: Record<Lang, SiteCopy> = { en, bn };