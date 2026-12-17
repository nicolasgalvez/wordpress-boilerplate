#!/usr/bin/env node
/**
 * Compare live and local page by page, using the live sitemap. Live is only
 * read, and rate-limited. Exits 1 when any page differs.
 *
 *   npm run compare:crawl
 *   npm run compare:crawl -- --limit 40
 *   npm run compare:crawl -- --only /about
 */
const { parseArgs } = require('node:util');
const SiteCrawler = require('./lib/SiteCrawler');
const SiteEnvironment = require('./lib/SiteEnvironment');

async function main() {
	const { values } = parseArgs({
		options: { limit: { type: 'string' }, only: { type: 'string' } },
	});
	const site = new SiteEnvironment();
	const live = new SiteCrawler(site.live);
	// Lando's PHP-FPM pool is small; more than 3 workers queues requests.
	const local = new SiteCrawler(site.local, { concurrency: 3, delay: 0 });

	const paths = (await live.sitemapPaths())
		.filter((path) => path.includes(values.only || ''))
		.slice(0, values.limit ? Number(values.limit) : undefined);

	console.log(`Comparing ${paths.length} pages`);
	const [liveFacts, localFacts] = await Promise.all([
		live.crawl(paths),
		local.crawl(paths),
	]);

	let differing = 0;
	for (const path of paths) {
		const changes = SiteCrawler.diff(
			liveFacts.get(path),
			localFacts.get(path)
		);
		if (changes.length) {
			differing++;
			console.log(`\n${path}`);
			console.table(changes);
		}
	}

	console.log(`\n${differing} of ${paths.length} pages differ`);
	process.exitCode = differing ? 1 : 0;
}

main().catch((error) => {
	console.error(error);
	process.exitCode = 1;
});
