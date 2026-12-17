import { test, expect } from '@playwright/test';

/**
 * Things a theme or plugin update is most likely to break quietly. Tagged @qa so
 * qa-instructions turns each one into steps a person can follow.
 */
test.describe('site health', { tag: '@qa' }, () => {
	test('home page has exactly one h1', async ({ page }) => {
		await page.goto('/');
		await expect(page.locator('h1')).toHaveCount(1);
	});

	test('every navigation link has a real target', async ({ page }) => {
		await page.goto('/');
		const hrefs = await page
			.locator('nav a')
			.evaluateAll((links) =>
				links.map((link) => link.getAttribute('href'))
			);

		expect(hrefs.length).toBeGreaterThan(0);
		// "#" is fine: themes use it for parents that only open a submenu.
		expect(
			hrefs.filter(
				(href) => !href?.trim() || href.startsWith('javascript:')
			)
		).toEqual([]);
	});

	test('search page renders', async ({ page }) => {
		const response = await page.goto('/?s=a');
		expect(response?.status()).toBe(200);
		await expect(page.locator('header').first()).toBeVisible();
	});

	test('404 uses the theme template', async ({ page }) => {
		const response = await page.goto('/this-page-does-not-exist/');
		expect(response?.status()).toBe(404);
		await expect(page.locator('header').first()).toBeVisible();
	});
});
