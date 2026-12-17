<?php
/**
 * Kadence child theme functions.
 *
 * @package KadenceChild
 */

/**
 * Enqueue child styles.
 */
function child_enqueue_styles() {
	wp_enqueue_style( 'kadence-child', get_stylesheet_uri(), array(), wp_get_theme()->get( 'Version' ) );
}

// Uncomment to load the child theme's style.css on the front end.
// add_action( 'wp_enqueue_scripts', 'child_enqueue_styles' );.
