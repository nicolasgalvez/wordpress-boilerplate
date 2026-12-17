<?php
/**
 * PHPUnit bootstrap: no WordPress load. WordPress functions are stubbed per
 * test with Brain\Monkey; the code under test is required here so its
 * top-level add_action/add_filter calls run against those stubs.
 */

declare( strict_types=1 );

require_once __DIR__ . '/../vendor/autoload.php';

if ( ! defined( 'ABSPATH' ) ) {
	define( 'ABSPATH', dirname( __DIR__ ) . '/public/' );
}
if ( ! defined( 'WP_CONTENT_DIR' ) ) {
	define( 'WP_CONTENT_DIR', ABSPATH . 'wp-content' );
}
