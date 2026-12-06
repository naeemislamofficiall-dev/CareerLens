import type { roleCodes, seniorities } from "#lib/schemas/salary.js";

type RoleCode = (typeof roleCodes)[number];
type Seniority = (typeof seniorities)[number];

type SalaryCopy = {
	title: string;
	separate: string;
	label: string;
	roleLabel: string;
	seniorityLabel: string;
	choose: string;
	currentLabel: string;
	expectedLabel: string;
	show: string;
	loading: string;
	failed: string;
	noData: string;
	illustrative: string;
	lowSample: string;
	min: string;
	median: string;
	max: string;
	source: string;
	collected: string;
	sample: string;
	location: string;
	current: string;
	expected: string;
	below: string;
	within: string;
	above: string;
	roles: Record<RoleCode, string>;
	seniorities: Record<Seniority, string>;
};

export const salaryCopy: Record<"en" | "bn", SalaryCopy> = {
	en: {
		title: "Salary range (BDT per month)",
		separate: "This is separate from your match score.",
		label: "Indicative range only. Not an offer or guarantee.",
		roleLabel: "Role category",
		seniorityLabel: "Seniority",
		choose: "Choose",
		currentLabel: "Your current monthly pay (optional)",
		expectedLabel: "Your expected monthly pay (optional)",
		show: "Show range",
		loading: "Loading...",
		failed: "Could not load the range. Please try again.",
		noData: "Not enough reliable local salary data for this role yet.",
		illustrative: "Illustrative data (beta)",
		lowSample: "Small sample: treat this range with care.",
		min: "Min",
		median: "Median",
		max: "Max",
		source: "Source",
		collected: "Collected",
		sample: "Sample size",
		location: "Location",
		current: "Current",
		expected: "Expected",
		below: "Below the range",
		within: "Inside the range",
		above: "Above the range",
		roles: {
			"software-engineering": "Software engineering",
			"data-ai": "Data, ML, AI",
			"qa-testing": "QA and testing",
			"design-ux": "UI/UX and graphic design",
			"product-project": "Product and project management",
			"marketing-digital": "Marketing and content",
			"sales-business-dev": "Sales and business development",
			"accounts-finance": "Accounts, finance, audit",
			"hr-admin": "HR and admin",
			"customer-support": "Customer support",
			"banking-financial-services": "Banking, insurance, fintech",
			"operations-supply-chain": "Operations and supply chain",
			"merchandising-garments": "Garments and textile merchandising",
			"education-training": "Teaching and training",
			other: "Other",
		},
		seniorities: { entry: "Entry", mid: "Mid", senior: "Senior", lead: "Lead" },
	},
	bn: {
		title: "বেতনের পরিসর (মাসিক, ৳)",
		separate: "এটি আপনার ম্যাচ স্কোরের সাথে সম্পর্কিত নয়।",
		label: "শুধু আনুমানিক পরিসর। এটি অফার বা নিশ্চয়তা নয়।",
		roleLabel: "পদের ধরন",
		seniorityLabel: "অভিজ্ঞতার স্তর",
		choose: "বাছুন",
		currentLabel: "আপনার বর্তমান মাসিক বেতন (ঐচ্ছিক)",
		expectedLabel: "আপনার প্রত্যাশিত মাসিক বেতন (ঐচ্ছিক)",
		show: "পরিসর দেখুন",
		loading: "লোড হচ্ছে...",
		failed: "পরিসর আনা যায়নি। আবার চেষ্টা করুন।",
		noData: "এই পদের জন্য এখনও যথেষ্ট নির্ভরযোগ্য স্থানীয় বেতনের তথ্য নেই।",
		illustrative: "আনুমানিক ডেটা (beta)",
		lowSample: "নমুনা কম, তাই পরিসরটি সতর্কভাবে দেখুন।",
		min: "সর্বনিম্ন",
		median: "মিডিয়ান",
		max: "সর্বোচ্চ",
		source: "উৎস",
		collected: "সংগ্রহের সময়",
		sample: "নমুনার সংখ্যা",
		location: "স্থান",
		current: "বর্তমান",
		expected: "প্রত্যাশিত",
		below: "পরিসরের নিচে",
		within: "পরিসরের ভেতরে",
		above: "পরিসরের উপরে",
		roles: {
			"software-engineering": "সফটওয়্যার ডেভেলপমেন্ট",
			"data-ai": "ডেটা, ML, AI",
			"qa-testing": "QA, টেস্টিং",
			"design-ux": "UI/UX, গ্রাফিক ডিজাইন",
			"product-project": "প্রোডাক্ট ও প্রজেক্ট ম্যানেজমেন্ট",
			"marketing-digital": "মার্কেটিং ও কনটেন্ট",
			"sales-business-dev": "সেলস ও বিজনেস ডেভেলপমেন্ট",
			"accounts-finance": "অ্যাকাউন্টস, ফাইন্যান্স, অডিট",
			"hr-admin": "এইচআর ও অ্যাডমিন",
			"customer-support": "কাস্টমার সাপোর্ট",
			"banking-financial-services": "ব্যাংক, বীমা, ফিনটেক",
			"operations-supply-chain": "অপারেশনস ও সাপ্লাই চেইন",
			"merchandising-garments": "পোশাক ও টেক্সটাইল মার্চেন্ডাইজিং",
			"education-training": "শিক্ষকতা ও ট্রেনিং",
			other: "অন্যান্য",
		},
		seniorities: { entry: "এন্ট্রি", mid: "মিড", senior: "সিনিয়র", lead: "লিড" },
	},
};