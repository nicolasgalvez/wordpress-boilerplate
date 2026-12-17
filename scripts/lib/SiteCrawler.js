const SITEMAPS = ['/sitemap_index.xml', '/wp-sitemap.xml'];

// Word counts drift with dynamic content, so allow a small band.
const WORD_COUNT_TOLERANCE = 0.05;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const first = (pattern, html) =>
	(html.match(pattern)?.[1] || '').trim().replace(/\s+/g, ' ');

const count = (pattern, html) => (html.match(pattern) || []).length;

/**
 * Fetches pages from one site and reduces each to facts worth comparing.
 */
class SiteCrawler {
	/**
	 * @param {string} origin              Site origin.
	 * @param {Object} options             Politeness settings.
	 * @param {number} options.concurrency Parallel requests.
	 * @param {number} options.delay       Pause after each request, in ms.
	 */
	constructor(origin, { concurrency = 2, delay = 200 } = {}) {
		this.origin = origin;
		this.concurrency = concurrency;
		this.delay = delay;
	}

	/**
	 * @return {Promise<string[]>} Every path in the sitemap (Yoast or core).
	 */
	async sitemapPaths() {
		for (const sitemap of SITEMAPS) {
			const response = await fetch(this.origin + sitemap);
			if (!response.ok) {
				continue;
			}

			const paths = new Set();
			for (const url of SiteCrawler.locations(await response.text())) {
				const xml = await (await fetch(url)).text();
				SiteCrawler.locations(xml).forEach((location) =>
					paths.add(new URL(location).pathname)
				);
				await sleep(this.delay);
			}
			return [...paths].sort();
		}

		throw new Error(`No sitemap found on ${this.origin}`);
	}

	/**
	 * @param {string[]} paths Paths to fetch.
	 * @return {Promise<Map<string, Object>>} Facts by path.
	 */
	async crawl(paths) {
		const results = new Map();
		const queue = [...paths];

		const worker = async () => {
			while (queue.length) {
				const path = queue.shift();
				results.set(path, await this.fetchFacts(path));
				await sleep(this.delay);
			}
		};

		await Promise.all(Array.from({ length: this.concurrency }, worker));
		return results;
	}

	async fetchFacts(path) {
		try {
			const response = await fetch(this.origin + path);
			return {
				status: response.status,
				...this.extract(await response.text()),
			};
		} catch (error) {
			return { status: 0, error: error.cause?.message || error.message };
		}
	}

	extract(html) {
		const body = html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '');
		const words = body.replace(/<[^>]+>/g, ' ').trim();

		return {
			title: first(/<title[^>]*>([\s\S]*?)<\/title>/i, html),
			description: first(
				/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i,
				html
			),
			canonical: first(
				/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)["']/i,
				html
			).replace(this.origin, ''),
			h1: first(/<h1[^>]*>([\s\S]*?)<\/h1>/i, body).replace(
				/<[^>]+>/g,
				''
			),
			h1Count: count(/<h1[\s>]/gi, body),
			articleCount: count(/<article[\s>]/gi, body),
			imgCount: count(/<img[\s>]/gi, body),
			imgNoAlt: count(/<img(?![^>]*\balt=)[^>]*>/gi, body),
			linkCount: count(/<a\s[^>]*href=/gi, body),
			formCount: count(/<form[\s>]/gi, body),
			wordCount: words ? words.split(/\s+/).length : 0,
		};
	}

	static locations(xml) {
		return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
			(match) => match[1]
		);
	}

	/**
	 * @param {Object} live  Facts from live.
	 * @param {Object} local Facts from local.
	 * @return {{field: string, live: *, local: *}[]} Fields that differ.
	 */
	static diff(live, local) {
		return [...new Set([...Object.keys(live), ...Object.keys(local)])]
			.filter((field) => {
				if (field === 'wordCount' && live[field] && local[field]) {
					const drift = Math.abs(live[field] - local[field]);
					return drift / live[field] > WORD_COUNT_TOLERANCE;
				}
				return live[field] !== local[field];
			})
			.map((field) => ({
				field,
				live: live[field],
				local: local[field],
			}));
	}
}

module.exports = SiteCrawler;
