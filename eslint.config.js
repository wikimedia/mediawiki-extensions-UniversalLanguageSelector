'use strict';

const { defineConfig, globalIgnores } = require( 'eslint/config' );
const wikimedia = require( 'eslint-config-wikimedia/flat' );

// Directories with their own config, which other configs don't apply to.
// These were directories with `"root": true` in .eslintrc.json.
const rootDirs = {
	rewrite: [ 'resources/ext.uls.rewrite/**' ],
	resources: [ 'resources/js/**' ],
	jest: [ 'tests/jest/**' ],
	qunit: [ 'tests/qunit/**' ]
};

// Shared by resources/js and tests/qunit (was resources/js/.eslintrc.json)
const resourcesRules = {
	'no-jquery/no-global-selector': 'off'
};

module.exports = defineConfig( [
	globalIgnores( [
		// Upstream code
		'lib/',
		'resources/ext.uls.rewrite/lib/',

		// Build
		'resources/ext.uls.rewrite/dist/',
		'vendor/',

		// Generated
		'**/ext.uls.webfonts.repository.js',

		// Language files written automatically by TranslateWiki
		'**/i18n/**/*.json',
		'!**/i18n/**/en.json',
		'!**/i18n/**/qqq.json'
	] ),

	// Gruntfile.js, etc.
	{
		ignores: Object.values( rootDirs ).flat(),
		extends: [ wikimedia( 'server' ) ]
	},

	// Code which runs in MediaWiki
	{
		files: rootDirs.rewrite,
		extends: [ wikimedia( 'client', 'mediawiki' ) ],
		languageOptions: {
			globals: {
				navigator: 'readonly',
				$: 'readonly'
			}
		},
		rules: {
			'n/no-missing-require': 'off',
			'n/no-unsupported-features/node-builtins': 'off'
		}
	},
	{
		files: rootDirs.resources,
		extends: [ wikimedia( 'client', 'jquery', 'mediawiki' ) ],
		rules: resourcesRules
	},

	// Tests
	{
		files: rootDirs.jest,
		extends: [ wikimedia( 'client/common', 'language/es2022', 'mediawiki', 'jest' ) ],
		languageOptions: {
			sourceType: 'module'
		},
		rules: {
			'max-len': 'off',
			'no-underscore-dangle': 'off'
		}
	},
	{
		files: rootDirs.qunit,
		extends: [ wikimedia( 'client', 'jquery', 'mediawiki', 'qunit' ) ],
		rules: resourcesRules
	}
] );
