import type { Lang } from "./content.js";

const en = {
	badge: "Also available in Bengali",
    ribbon: "Skills we can detect in your CV and job posts",
	navDemo: "Try it",
	demo: {
		eyebrow: "Try it now",
		title: "See a real report in seconds",
		text: "This uses a fictional CV and job post. The score comes from the same scoring code as the real tool.",
		button: "Try sample",
		running: "Analyzing...",
		again: "Run again",
		cvTitle: "Sample CV (fictional)",
		jdTitle: "Sample job post (fictional)",
		scoreLabel: "Match with this job post",
		found: "Found in the CV",
		missing: "Not found in the CV text",
		error: "Could not run the sample. Please try again.",
		note: "Keyword based. Not a hiring prediction.",
		required: "Required",
	},
	audience: {
		eyebrow: "Who it is for",
		title: "Built for people starting their next step",
		items: [
			{
				title: "Fresh graduates",
				text: "See which skills from a job post already show up in your CV.",
			},
			{
				title: "Career changers",
				text: "Find which of your past skills match a new field.",
			},
			{
				title: "Job seekers abroad",
				text: "Compare your CV with any job post you paste, from any country.",
			},
		],
	},
	privacyPoints: {
		title: "What our code does today",
		items: [
			"Your score comes from fixed code, not from AI.",
			"Only a redacted copy of your CV (contact details and links removed) can be sent to AI.",
			"We do not log your CV text.",
		],
		pending: "How long files are kept: to be confirmed before launch.",
	},
};

export type DemoCopy = typeof en;

const bn: DemoCopy = {
	badge: "বাংলায়ও পাবেন",
    ribbon: "আপনার CV ও জব পোস্টে আমরা যেসব দক্ষতা চিনতে পারি",
	navDemo: "চালিয়ে দেখুন",
	demo: {
		eyebrow: "এখনই দেখুন",
		title: "কয়েক সেকেন্ডে একটি আসল রিপোর্ট দেখুন",
		text: "এখানে একটি কাল্পনিক CV ও জব পোস্ট ব্যবহার হয়েছে। স্কোর আসল টুলের একই কোড থেকে আসে।",
		button: "স্যাম্পল চালান",
		running: "বিশ্লেষণ চলছে...",
		again: "আবার চালান",
		cvTitle: "স্যাম্পল CV (কাল্পনিক)",
		jdTitle: "স্যাম্পল জব পোস্ট (কাল্পনিক)",
		scoreLabel: "এই জব পোস্টের সাথে মিল",
		found: "CV-তে পাওয়া গেছে",
		missing: "CV-র লেখায় পাওয়া যায়নি",
		error: "স্যাম্পল চালানো যায়নি। আবার চেষ্টা করুন।",
		note: "কীওয়ার্ডভিত্তিক। চাকরি পাওয়ার পূর্বাভাস নয়।",
		required: "আবশ্যক",
	},
	audience: {
		eyebrow: "কাদের জন্য",
		title: "যারা পরের ধাপে যাচ্ছেন, তাঁদের জন্য",
		items: [
			{
				title: "নতুন গ্র্যাজুয়েট",
				text: "জব পোস্টের কোন দক্ষতাগুলো আপনার CV-তে আগে থেকেই আছে, দেখুন।",
			},
			{
				title: "ক্যারিয়ার পরিবর্তনকারী",
				text: "আপনার আগের কোন দক্ষতা নতুন ক্ষেত্রের সাথে মেলে, খুঁজে দেখুন।",
			},
			{
				title: "প্রবাসে চাকরিপ্রার্থী",
				text: "যেকোনো দেশের জব পোস্ট পেস্ট করে আপনার CV-র সাথে তুলনা করুন।",
			},
		],
	},
	privacyPoints: {
		title: "আমাদের কোড আজ যা করে",
		items: [
			"আপনার স্কোর নির্দিষ্ট কোড থেকে আসে, AI থেকে নয়।",
			"AI-র কাছে শুধু সম্পাদিত কপি যেতে পারে, যেখানে যোগাযোগের তথ্য ও লিঙ্ক মুছে ফেলা থাকে।",
			"আমরা আপনার CV-র লেখা লগ করি না।",
		],
		pending: "ফাইল কতদিন সংরক্ষিত থাকবে: চালুর আগে নিশ্চিত করা হবে।",
	},
};

export const demoCopy: Record<Lang, DemoCopy> = { en, bn };