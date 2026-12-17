import type { LoginDefinition } from '@procyon-creative/procyon-vrt';

function requireEnv(name: string): string {
	const value = process.env[name];
	if (!value) {
		throw new Error(
			`VRT login is missing required env var: ${name}. Set it in .env.`
		);
	}
	return value;
}

export const admin: LoginDefinition = {
	name: 'admin',
	login: async (page) => {
		await page.goto('/wp-login.php');
		await page.fill('#user_login', requireEnv('TEST_ADMIN_EMAIL'));
		await page.fill('#user_pass', requireEnv('TEST_ADMIN_PASSWORD'));
		await page.click('#wp-submit');

		// WordPress periodically asks to confirm the admin email after login.
		const emailCheck = page.locator(
			'text=administration email verification'
		);
		if (await emailCheck.isVisible({ timeout: 2000 }).catch(() => false)) {
			await page.click('text=The email is correct');
		}

		await page.waitForURL(/^(?!.*wp-login\.php).*/, { timeout: 15_000 });
	},
	// Probe a restored session, so server-side invalidation triggers a fresh
	// login instead of logged-out screenshots.
	isValid: async (page) => {
		const response = await page.goto('/wp-admin/profile.php', {
			waitUntil: 'domcontentloaded',
		});
		return !!response?.ok() && !page.url().includes('wp-login.php');
	},
};
