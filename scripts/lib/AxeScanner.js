const { AxeBuilder } = require('@axe-core/playwright');

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

/**
 * Runs axe-core against pages and compares two environments.
 */
class AxeScanner {
	/**
	 * @param {import('@playwright/test').Browser} browser Launched browser.
	 */
	constructor(browser) {
		this.browser = browser;
	}

	/**
	 * @param {import('@playwright/test').Page} page Page, already navigated.
	 * @return {Promise<import('axe-core').Result[]>} Violations.
	 */
	static async analyze(page) {
		const results = await new AxeBuilder({ page })
			.withTags(WCAG_TAGS)
			.analyze();
		return results.violations;
	}

	/**
	 * @param {import('axe-core').Result[]} violations Violations.
	 * @return {string} One block per rule, listing the elements at fault.
	 */
	static format(violations) {
		return violations
			.map(({ id, impact, help, nodes }) =>
				[
					`${id} (${impact}): ${help}`,
					...nodes.map((node) => `  - ${node.target.join(' ')}`),
				].join('\n')
			)
			.join('\n\n');
	}

	/**
	 * @param {string}   origin Site origin.
	 * @param {string[]} paths  Paths to scan.
	 * @return {Promise<Map<string, {impact: string, nodes: number}>>} Totals by rule.
	 */
	async scan(origin, paths) {
		const totals = new Map();
		const context = await this.browser.newContext({
			ignoreHTTPSErrors: true,
		});

		try {
			for (const path of paths) {
				const page = await context.newPage();
				await page.goto(origin + path, { waitUntil: 'load' });

				for (const violation of await AxeScanner.analyze(page)) {
					const total = totals.get(violation.id) || {
						impact: violation.impact,
						nodes: 0,
					};
					total.nodes += violation.nodes.length;
					totals.set(violation.id, total);
				}
				await page.close();
			}
		} finally {
			await context.close();
		}

		return totals;
	}

	/**
	 * @param {Map<string, {impact: string, nodes: number}>} live  Live totals.
	 * @param {Map<string, {impact: string, nodes: number}>} local Local totals.
	 * @return {{rule: string, impact: string, live: number, local: number, delta: number}[]} Rows.
	 */
	static compare(live, local) {
		return [...new Set([...live.keys(), ...local.keys()])]
			.sort()
			.map((rule) => {
				const liveNodes = live.get(rule)?.nodes || 0;
				const localNodes = local.get(rule)?.nodes || 0;
				return {
					rule,
					impact: (local.get(rule) || live.get(rule)).impact,
					live: liveNodes,
					local: localNodes,
					delta: localNodes - liveNodes,
				};
			});
	}
}

module.exports = AxeScanner;
