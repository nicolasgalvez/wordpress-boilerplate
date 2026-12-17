// @ts-check
import { defineConfig, devices } from '@playwright/test';
import { vrtProject, vrtSetupProject } from '@procyon-creative/procyon-vrt';
import SiteEnvironment from './scripts/lib/SiteEnvironment';

const site = new SiteEnvironment();

const vrtConfigPath = './e2e/vrt.config.ts';
const vrtAuthDir = './e2e/.vrt-auth';
const vrtUse = {
	...devices['Desktop Chrome'],
	baseURL: site.vrt,
	trace: 'off',
};

export default defineConfig({
	testDir: './e2e',
	forbidOnly: !!process.env.CI,
	// Lando's PHP-FPM pool is small; more workers queue requests until pages
	// time out. Remote targets get one, to go easy on a live server.
	workers: SiteEnvironment.isLocal(site.vrt) ? 3 : 1,
	reporter: [
		['list'],
		['html', { open: 'never' }],
		[
			'@procyon-creative/qa-instructions/playwright',
			{ open: 'never', select: { tags: ['@qa'] } },
		],
	],
	expect: {
		toHaveScreenshot: { maxDiffPixelRatio: 0.01 },
	},
	use: {
		ignoreHTTPSErrors: true,
		// Gives qa-instructions a screenshot per step.
		trace: { mode: 'on', snapshots: { screen: true, dom: true } },
	},
	projects: [
		{
			name: 'e2e',
			testMatch: '*.spec.ts',
			use: { ...devices['Desktop Chrome'], baseURL: site.e2e },
		},
		vrtSetupProject({
			configPath: vrtConfigPath,
			authDir: vrtAuthDir,
			use: vrtUse,
		}),
		vrtProject({
			configPath: vrtConfigPath,
			authDir: vrtAuthDir,
			snapshotPathTemplate: './e2e/vrt-snapshots/{arg}{ext}',
			dependencies: ['vrt-setup'],
			use: {
				...vrtUse,
				// Only the site's own hosts resolve. Embeds and analytics
				// answer at a different moment every run and shift the page.
				launchOptions: {
					args: [
						'--no-sandbox',
						`--host-resolver-rules=MAP * ~NOTFOUND, ${site.vrtHosts
							.map((host) => `EXCLUDE ${host}`)
							.join(', ')}`,
					],
				},
			},
		}),
	],
});
