#!/usr/bin/env node
/**
 * Report accessibility violations that local has and live doesn't, and vice
 * versa. Live is only read. Exits 1 when local is worse.
 */
const { chromium } = require('@playwright/test');
const pages = require('../e2e/pages');
const AxeScanner = require('./lib/AxeScanner');
const SiteEnvironment = require('./lib/SiteEnvironment');

async function main() {
	const site = new SiteEnvironment();
	const paths = pages.map(({ path }) => path);
	const browser = await chromium.launch();

	try {
		const scanner = new AxeScanner(browser);
		const rows = AxeScanner.compare(
			await scanner.scan(site.live, paths),
			await scanner.scan(site.local, paths)
		);

		console.log(`live: ${site.live}  local: ${site.local}`);
		console.table(rows);
		process.exitCode = rows.some(({ delta }) => delta > 0) ? 1 : 0;
	} finally {
		await browser.close();
	}
}

main().catch((error) => {
	console.error(error);
	process.exitCode = 1;
});
