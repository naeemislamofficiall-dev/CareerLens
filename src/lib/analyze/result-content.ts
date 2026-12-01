export type AnalysisView = {
	version: string;
	score: number | null;
	matched: {
		skillId: string;
		label: string;
		weight: number;
		cvEvidence: string;
		jdEvidence: string;
	}[];
	missing: { skillId: string; label: string; weight: number }[];
	note: "ok" | "no_known_skills_in_jd";
};

const en = {
	title: "Your match report",
	scoreLabel: "Match with this job post",
	scoreNote:
		"This shows how many skills from this job post appear in your CV text. It is not a prediction of whether you will be hired.",
	noScore: "We could not find skills we know in this job post, so we cannot show a score.",
	noScoreHelp: "Try pasting the full requirements section of the job post.",
	matchedTitle: "Found in your CV",
	matchedEmpty: "No skills from this job post were found in your CV text.",
	cvQuote: "In your CV",
	jdQuote: "In the job post",
	required: "Marked as required",
	missingTitle: "Not found in your CV text",
	missingHelp:
		"This only means the words were not found in the CV text you reviewed. It does not mean you do not have the skill. If you do, add it with an example.",
	noResult: "No report yet.",
	noResultLink: "Start with your job post",
	edit: "Edit job post",
	again: "Start over",
	skillsCount: "{n} skills checked",
	keywordNote: "Version {v}. Keyword based, so depth of experience is not measured."
};

const bn: typeof en = {
	title: "আপনার ম্যাচ রিপোর্ট",
	scoreLabel: "এই জব পোস্টের সাথে ম্যাচ",
	scoreNote:
		"এই জব পোস্টের কতগুলো স্কিল আপনার সিভির লেখায় পাওয়া গেছে, এটি তা দেখায়। চাকরি পাবেন কি না, তার পূর্বাভাস নয়।",
	noScore: "এই জব পোস্টে আমাদের চেনা স্কিল পাওয়া যায়নি, তাই স্কোর দেখানো যাচ্ছে না।",
	noScoreHelp: "জব পোস্টের পুরো যোগ্যতার অংশটি পেস্ট করে দেখুন।",
	matchedTitle: "আপনার সিভিতে পাওয়া গেছে",
	matchedEmpty: "এই জব পোস্টের কোনো স্কিল আপনার সিভির লেখায় পাওয়া যায়নি।",
	cvQuote: "আপনার সিভিতে",
	jdQuote: "জব পোস্টে",
	required: "আবশ্যক হিসেবে চিহ্নিত",
	missingTitle: "আপনার সিভির লেখায় পাওয়া যায়নি",
	missingHelp:
		"এর অর্থ শুধু এই যে শব্দগুলো আপনার রিভিউ করা সিভির লেখায় নেই। এর মানে এই নয় যে আপনি স্কিলটি জানেন না। জানলে উদাহরণসহ যোগ করুন।",
	noResult: "এখনো কোনো রিপোর্ট নেই।",
	noResultLink: "জব পোস্ট দিয়ে শুরু করুন",
	edit: "জব পোস্ট এডিট করুন",
	again: "নতুন করে শুরু করুন",
	skillsCount: "{n}টি স্কিল যাচাই হয়েছে",
	keywordNote: "ভার্সন {v}। কীওয়ার্ড ভিত্তিক, তাই অভিজ্ঞতার গভীরতা মাপা হয় না।"
};

export const resultCopy = { en, bn };

export const ANALYSIS_ERRORS = {
	en: "We could not run the analysis. Please try again.",
	bn: "বিশ্লেষণ চালানো যায়নি। আবার চেষ্টা করুন।"
};
export const ANALYZING = { en: "Analyzing...", bn: "বিশ্লেষণ চলছে..." };