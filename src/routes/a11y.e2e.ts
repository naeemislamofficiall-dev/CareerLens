import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = ["/", "/analyze", "/login", "/privacy", "/terms"];

test.use({ viewport: { width: 360, height: 740 } });

for (const path of PAGES) {
	test(`${path}: no serious accessibility issues, no sideways scroll at 360px`, async ({
		page,
	}) => {
		await page.goto(path);
		await page.waitForLoadState("networkidle");

		const results = await new AxeBuilder({ page })
			.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
			.analyze();
		const serious = results.violations.filter(
			(v) => v.impact === "serious" || v.impact === "critical",
		);
		expect(serious.map((v) => `${v.id} (${v.nodes.length})`)).toEqual([]);

		const overflow = await page.evaluate(
			() => document.documentElement.scrollWidth > window.innerWidth,
		);
		expect(overflow).toBe(false);
	});
}