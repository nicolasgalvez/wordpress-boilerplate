const dotenv = require('dotenv');

dotenv.config({ quiet: true });

/**
 * Where the site under test lives, resolved from .env and the environment.
 */
class SiteEnvironment {
	/**
	 * @param {Object<string, string|undefined>} env Environment variables.
	 */
	constructor(env = process.env) {
		this.env = env;
	}

	get local() {
		return this.fromDomain('LOCAL_DOMAIN');
	}

	get live() {
		return this.fromDomain('LIVE_DOMAIN');
	}

	get e2e() {
		return this.env.E2E_BASE_URL || this.local;
	}

	get vrt() {
		return this.env.VRT_BASE_URL || this.local;
	}

	/**
	 * Hosts VRT captures may load from: the site itself plus VRT_ALLOWED_HOSTS.
	 *
	 * @return {string[]} Hostnames.
	 */
	get vrtHosts() {
		const extra = (this.env.VRT_ALLOWED_HOSTS || '')
			.split(',')
			.map((host) => host.trim())
			.filter(Boolean);

		return [new URL(this.vrt).hostname, ...extra];
	}

	/**
	 * @param {string} name Variable holding a bare domain.
	 * @return {string} Origin, without a trailing slash.
	 */
	fromDomain(name) {
		const domain = this.env[name];
		if (!domain) {
			throw new Error(`${name} is not set. See .env-example.`);
		}
		return `https://${domain}`;
	}

	/**
	 * @param {string} url Any URL.
	 * @return {boolean} Whether it points at this machine.
	 */
	static isLocal(url) {
		return /\.lndo\.site$|\.local$|^localhost$|^127\.0\.0\.1$/.test(
			new URL(url).hostname
		);
	}
}

module.exports = SiteEnvironment;
