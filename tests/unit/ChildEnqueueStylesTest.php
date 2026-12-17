<?php
/**
 * Verifies child_enqueue_styles(): versions the stylesheet from the theme header.
 *
 * @package KadenceChild
 */

declare( strict_types=1 );

use Brain\Monkey;
use Brain\Monkey\Functions;
use PHPUnit\Framework\TestCase;

/**
 * Tests child_enqueue_styles().
 */
final class ChildEnqueueStylesTest extends TestCase {

	/**
	 * {@inheritDoc}
	 */
	protected function setUp(): void {
		parent::setUp();
		Monkey\setUp();
		require_once ABSPATH . 'wp-content/themes/kadence-child/functions.php';
	}

	/**
	 * {@inheritDoc}
	 */
	protected function tearDown(): void {
		Monkey\tearDown();
		parent::tearDown();
	}

	/**
	 * The version comes from style.css, so a version bump busts the cache.
	 */
	public function test_enqueues_stylesheet_with_theme_version(): void {
		$theme = new class() {
			/**
			 * Stand-in for WP_Theme::get().
			 *
			 * @param string $header Header name.
			 */
			public function get( string $header ): string {
				return 'Version' === $header ? '1.2.3' : '';
			}
		};

		Functions\when( 'get_stylesheet_uri' )->justReturn( 'https://example.com/style.css' );
		Functions\when( 'wp_get_theme' )->justReturn( $theme );

		$enqueued = null;
		Functions\when( 'wp_enqueue_style' )->alias(
			function ( ...$args ) use ( &$enqueued ) {
				$enqueued = $args;
			}
		);

		child_enqueue_styles();

		$this->assertSame( array( 'kadence-child', 'https://example.com/style.css', array(), '1.2.3' ), $enqueued );
	}
}
