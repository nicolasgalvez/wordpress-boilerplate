const wordpress = require('@wordpress/eslint-plugin');

module.exports = [
	...wordpress.configs.recommended,
	{
		rules: {
			'no-console': 'off',
			'jsdoc/require-package': 'off',
		},
	},
];
