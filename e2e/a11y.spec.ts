import { test, expect } from '@playwright/test';
import AxeScanner from '../scripts/lib/AxeScanner';
import pages from './pages';

for (const { name, path } of pages) {
	test(`${name} has no WCAG A/AA violations`, async ({ page }) => {
		await page.goto(path);
		const violations = await AxeScanner.analyze(page);
		expect(violations, AxeScanner.format(violations)).toEqual([]);
	});
}
