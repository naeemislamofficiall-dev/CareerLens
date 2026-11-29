import type { Lang } from "./landing/content.js";

const STORAGE_KEY = "careerlens:lang";

export const langStore = $state<{ value: Lang }>({ value: "en" });

export function loadLang(): void {
	try {
		const saved = localStorage.getItem(STORAGE_KEY);
		if (saved === "en" || saved === "bn") langStore.value = saved;
	} catch {
		// storage can be blocked; keep the default
	}
}

export function setLang(lang: Lang): void {
	langStore.value = lang;
	try {
		localStorage.setItem(STORAGE_KEY, lang);
	} catch {
		// ignore
	}
}