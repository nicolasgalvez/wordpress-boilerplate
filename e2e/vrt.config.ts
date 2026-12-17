import type { Page } from '@playwright/test';
import type { VrtConfig } from '@procyon-creative/procyon-vrt';
import SiteEnvironment from '../scripts/lib/SiteEnvironment';
import sharedPages from './pages';
import { admin } from './vrt.login';

const isLocal = SiteEnvironment.isLocal(new SiteEnvironment().vrt);

/**
 * Full-page captures don't scroll, so lazy images below the fold load or don't
 * depending on a race with the capture. Walk the page to trigger them, wait for
 * every image to finish, then return to the top.
 *
 * @param page Playwright page, already navigated.
 */
async function settleLazyImages(page: Page): Promise<void> {
	await page.evaluate(async () => {
		const step = window.innerHeight;
		for (let y = 0; y < document.body.scrollHeight; y += step) {
			window.scrollTo(0, y);
			await new Promise((resolve) => setTimeout(resolve, 100));
		}
		window.scrollTo(0, 0);
	});
	// Best effort: a broken image shouldn't fail the capture.
	await page
		.waitForFunction(
			() => Array.from(document.images).every((img) => img.complete),
			undefined,
			{ timeout: 15_000 }
		)
		.catch(() => {});
}

const allPages: VrtConfig['pages'] = [
	...sharedPages,
	// Logged-in example:
	// { name: 'profile', path: '/wp-admin/profile.php', auth: 'admin' },
];

// The test admin only exists locally, so drop logged-in pages elsewhere.
const pages = allPages
	.filter((page) => isLocal || !page.auth)
	.map((page) => ({ before: settleLazyImages, ...page }));

// Register only logins a page uses, or setup would log in for nothing.
const logins = Object.fromEntries(
	Object.entries({ admin }).filter(([name]) =>
		pages.some((page) => page.auth === name)
	)
);

const config: VrtConfig = {
	// 'networkidle' may never arrive on a live site (analytics, chat widgets).
	defaultWaitUntil: isLocal ? 'networkidle' : 'load',
	logins,
	pages,
	viewports: [
		{ name: 'desktop', width: 1920, height: 1080 },
		{ name: 'tablet', width: 768, height: 1024 },
		{ name: 'mobile', width: 375, height: 667 },
	],
	mask: [
		'[data-dynamic]',
		// Animations that never settle keep toHaveScreenshot from getting two
		// identical captures, and the test runs until it times out.
		'img[src$=".gif"]',
		'video',
	],
	remove: ['#wpadminbar', '.cookie-notice', 'body > iframe:not([src])'],
};

export default config;
