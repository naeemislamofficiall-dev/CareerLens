export type Lang = "en" | "bn";

const en = {
	skip: "Skip to main content",
	nav: {
		language: "Language",
		menu: "Menu",
		closeMenu: "Close menu",
		how: "How it works",
		features: "Features",
		privacy: "Privacy",
		faq: "FAQ",
		google: "Continue with Google",
	},
	hero: {
		titleA: "See how well your CV",
		titleB: "matches the role.",
		sub: "Get an explainable match score, uncover skill gaps, and get suggestions built only from what is in your CV.",
		primary: "Analyze Your CV",
		secondary: "See How It Works",
		chipFree: "Free first analysis",
		chipPdf: "PDF up to 4 MB",
	},
	sample: {
		label: "Example layout. Your real report uses your own CV.",
		score: "Explainable match score",
		matched: "Matched skills",
		gaps: "Skills to strengthen",
		evidence: "Evidence from your CV",
		cv: "Your CV",
		job: "Job post",
		alt: "Illustration of a CV being scanned line by line. Lines that match the job post are highlighted, and job requirements not found in the CV are marked with a dashed outline. No real data is shown.",
		caveat:
			"This score shows how well your CV matches this job post. It does not predict hiring.",
	},
	steps: {
		eyebrow: "Simple by design",
		title: "From CV to a clearer comparison",
		items: [
			{ title: "Upload your CV", text: "A PDF, up to 4 MB." },
			{
				title: "Check what we read",
				text: "Review what we read and fix anything that is wrong.",
			},
			{
				title: "Add the job post",
				text: "Paste the job description and see your match report.",
			},
		],
		fallback: "If we can't read your PDF, you can enter your details manually.",
		guest: "Your first analysis is free. Sign in with Google to save reports.",
	},
	features: {
		eyebrow: "One complete report",
		title: "Useful context for your application",
		text: "See what matched, what is missing, and why, with evidence taken from your own CV.",
		link: "Start your analysis",
		items: [
			{
				title: "Explainable match score",
				text: "See which skills matched, with the line from your CV that shows it.",
			},
			{
				title: "AI-assisted suggestions",
				text: "Clearer bullet wording built only from facts already in your CV.",
			},
			{
				title: "Bilingual summaries",
				text: "A professional summary in English and in Bengali.",
			},
			{
				title: "Salary context",
				text: "Salary range, shown where data is available.",
			},
		],
	},
	privacy: {
		eyebrow: "Privacy",
		title: "Understand how your CV is handled",
		text: "Your CV is personal data. We explain what happens to it before you upload.",
		link: "Read the privacy notice",
		cardTitle: "Your information, explained first",
		cardText: "Before you upload, we explain what happens to your CV and why.",
	},
	faq: {
		eyebrow: "Got questions?",
		title: "Clear answers before you begin",
		items: [
			{
				q: "Does this guarantee I get the job?",
				a: "No. It only shows how your CV matches one job post.",
			},
			{
				q: "What if my PDF can't be read?",
				a: "You can enter your details by hand.",
			},
			{
				q: "Does it make things up about my experience?",
				a: "No. Suggestions are built only from what is in your CV.",
			},
			{
				q: "Can I use it in Bengali?",
				a: "Yes. The interface and summaries support English and Bengali.",
			},
			{
				q: "What kinds of roles work best?",
				a: "Strongest for IT and data roles today. Other fields get basic support with limited accuracy.",
			},
			{ q: "How is my CV handled?", a: "[To be confirmed: retention details]" },
		],
	},
	cta: {
		title: "Ready to see your real match?",
		text: "Upload your CV and see your match report.",
		button: "Analyze Your CV",
	},
	footer: {
		tagline: "Built for job seekers in Bangladesh.",
		privacy: "Privacy Policy",
		terms: "Terms of Service",
	},
};

export type Copy = typeof en;

const bn: Copy = {
	skip: "মূল অংশে যান",
	nav: {
		language: "ভাষা",
		menu: "মেনু",
		closeMenu: "মেনু বন্ধ করুন",
		how: "কীভাবে কাজ করে",
		features: "ফিচার",
		privacy: "গোপনীয়তা",
		faq: "প্রশ্নোত্তর",
		google: "Google দিয়ে চলুন",
	},
	hero: {
		titleA: "আপনার CV পদটির সাথে",
		titleB: "কতটা মেলে, দেখে নিন।",
		sub: "স্পষ্ট মিল-স্কোর পান, দক্ষতার ফাঁক খুঁজে বের করুন, আর আপনার CV-র তথ্যের ওপর ভিত্তি করে পরামর্শ পান।",
		primary: "CV বিশ্লেষণ করুন",
		secondary: "কীভাবে কাজ করে দেখুন",
		chipFree: "প্রথম বিশ্লেষণ বিনামূল্যে",
		chipPdf: "PDF সর্বোচ্চ ৪ MB",
	},
	sample: {
		label: "উদাহরণ লেআউট। আপনার আসল রিপোর্ট আপনার নিজের CV দিয়ে তৈরি হবে।",
		score: "ব্যাখ্যাসহ মিল-স্কোর",
		matched: "মিলে যাওয়া দক্ষতা",
		gaps: "আরও জোরদার করার দক্ষতা",
		evidence: "আপনার CV থেকে প্রমাণ",
		cv: "আপনার CV",
		job: "জব পোস্ট",
		alt: "চিত্র: একটি CV লাইন ধরে ধরে স্ক্যান করা হচ্ছে। জব পোস্টের সাথে যে লাইনগুলো মিলেছে সেগুলো চিহ্নিত হয়, আর CV-তে যে চাহিদাগুলো পাওয়া যায়নি সেগুলো ড্যাশ দেওয়া বর্ডারে দেখানো হয়। এখানে কোনো আসল তথ্য নেই।",
		caveat:
			"এই স্কোর দেখায় আপনার CV এই জব পোস্টের সাথে কতটা মেলে। এটি চাকরি পাওয়ার পূর্বাভাস নয়।",
	},
	steps: {
		eyebrow: "সহজ নকশা",
		title: "CV থেকে স্পষ্ট তুলনা",
		items: [
			{ title: "CV আপলোড করুন", text: "PDF, সর্বোচ্চ ৪ MB।" },
			{ title: "আমরা কী পড়লাম দেখুন", text: "আমরা যা পড়েছি দেখুন, ভুল থাকলে ঠিক করুন।" },
			{
				title: "জব পোস্ট দিন",
				text: "জব ডেসক্রিপশন পেস্ট করুন এবং মিল রিপোর্ট দেখুন।",
			},
		],
		fallback: "PDF পড়া না গেলে আপনি নিজে তথ্য লিখে দিতে পারবেন।",
		guest:
			"আপনার প্রথম বিশ্লেষণ বিনামূল্যে। রিপোর্ট সংরক্ষণ করতে Google দিয়ে লগইন করুন।",
	},
	features: {
		eyebrow: "একটি সম্পূর্ণ রিপোর্ট",
		title: "আবেদনের জন্য কাজের তথ্য",
		text: "কী মিলেছে, কী নেই, আর কেন, তা দেখুন, প্রমাণসহ, আপনার নিজের CV থেকে।",
		link: "বিশ্লেষণ শুরু করুন",
		items: [
			{
				title: "ব্যাখ্যাসহ মিল-স্কোর",
				text: "কোন দক্ষতা মিলেছে দেখুন, সাথে আপনার CV-র যে লাইনে তার প্রমাণ আছে।",
			},
			{
				title: "AI-সহায়ক পরামর্শ",
				text: "শুধু আপনার CV-তে থাকা তথ্য ব্যবহার করে বুলেট পয়েন্ট আরও স্পষ্ট করার পরামর্শ।",
			},
			{
				title: "দ্বিভাষিক সারসংক্ষেপ",
				text: "ইংরেজি ও বাংলা দুই ভাষায় পেশাদার সারসংক্ষেপ।",
			},
			{
				title: "বেতনের ধারণা",
				text: "যেখানে তথ্য আছে, সেখানে বেতনের পরিসর দেখানো হয়।",
			},
		],
	},
	privacy: {
		eyebrow: "গোপনীয়তা",
		title: "আপনার CV কীভাবে ব্যবহার হয়, জেনে নিন",
		text: "আপনার CV ব্যক্তিগত তথ্য। আপলোডের আগে আমরা জানাব এর সাথে কী করা হয়।",
		link: "গোপনীয়তা নোটিশ পড়ুন",
		cardTitle: "আগে আপনাকে জানানো হবে",
		cardText: "আপলোডের আগে আমরা জানাব আপনার CV-র সাথে কী করা হয় এবং কেন।",
	},
	faq: {
		eyebrow: "কিছু জানার আছে?",
		title: "শুরুর আগে স্পষ্ট উত্তর",
		items: [
			{
				q: "এতে কি চাকরি পাওয়া নিশ্চিত?",
				a: "না। এটি শুধু একটি জব পোস্টের সাথে আপনার CV-র মিল দেখায়।",
			},
			{ q: "PDF পড়া না গেলে কী হবে?", a: "আপনি নিজে তথ্য লিখে দিতে পারবেন।" },
			{
				q: "আমার অভিজ্ঞতা নিয়ে কি কিছু বানানো হয়?",
				a: "না। পরামর্শ শুধু আপনার CV-তে থাকা তথ্যের ওপর ভিত্তি করে।",
			},
			{
				q: "বাংলায় ব্যবহার করা যাবে?",
				a: "হ্যাঁ। ইন্টারফেস ও সারসংক্ষেপ ইংরেজি ও বাংলা দুই ভাষাতেই আছে।",
			},
			{
				q: "কোন ধরনের পদে সবচেয়ে ভালো কাজ করে?",
				a: "বর্তমানে IT ও ডেটা পদে সবচেয়ে ভালো। অন্য ক্ষেত্রে সাধারণ সহায়তা মেলে, নির্ভুলতা সীমিত।",
			},
			{ q: "আমার CV কীভাবে ব্যবহার হয়?", a: "[নিশ্চিত করা হবে: সংরক্ষণের বিবরণ]" },
		],
	},
	cta: {
		title: "আপনার আসল মিল দেখতে প্রস্তুত?",
		text: "CV আপলোড করুন এবং আপনার মিল রিপোর্ট দেখুন।",
		button: "CV বিশ্লেষণ করুন",
	},
	footer: {
		tagline: "বাংলাদেশের চাকরিপ্রার্থীদের জন্য তৈরি।",
		privacy: "গোপনীয়তা নীতি",
		terms: "সেবার শর্তাবলি",
	},
};

export const copy: Record<Lang, Copy> = { en, bn };
