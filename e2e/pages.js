/**
 * Pages every suite covers: VRT, accessibility and the live/local axe
 * comparison. Aim for one page per theme template rather than every URL.
 *
 * VRT-only options (mask, before, auth, ...) belong in vrt.config.ts.
 */
module.exports = [
	{ name: 'home', path: '/' },
	{ name: 'search', path: '/?s=a' },
	{ name: 'not-found', path: '/this-page-does-not-exist/' },
];
