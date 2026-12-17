# WordPress Boilerplate

Starting point for a WordPress site: Lando, linting, tests, CI and a Kadence child theme. Only `public/wp-content/themes/` is tracked. Core, plugins and uploads are not, since clients often change plugins on the live site.

## New site

Requires [Lando](https://lando.dev), Node 24 and, for linting on the host, PHP 8.4 with Composer.

```bash
git clone git@github.com:nicolasgalvez/wordpress-boilerplate.git example.com
cd example.com
git remote rename origin upstream
git remote add origin git@github.com:OWNER/example.com.git
```

Then set these for the site:

| File | Change |
|-|-|
| `.lando.yml` | `name`, plus any setting that overrides the defaults in `.lando.upstream.yml`. Leave `.lando.upstream.yml` unchanged so upstream updates merge cleanly |
| `.env` | Copy from `.env-example` and fill in the domains |
| `wp-cli.local.yml` | `@live` and `@staging` aliases, inheriting `wp-cli.yml` (example in `wp-cli.yml`) |
| `public/wp-content/themes/kadence-child/style.css` | Theme name |
| `e2e/pages.js` | One page per theme template |

Start it, with a fresh WordPress or a copy of an existing site:

```bash
composer install
npm install
npx playwright install chromium
lando start
lando wp core download --skip-content
lando wp config create --dbname=wordpress --dbuser=wordpress --dbpass=wordpress --dbhost=database
```

Run `npm install` on the host, not through `lando npm`. Playwright runs on the host, and `qa-instructions` depends on sharp, which installs a binary for one platform.

## Pulling boilerplate updates into a site

```bash
git fetch upstream
git merge upstream/main
```

## Syncing and deploying

[`procyon-wp`](https://github.com/procyon-creative/procyon-wp) moves databases and files between environments. `npx procyon init` creates the site's config.

```bash
npx procyon db pull staging
npx procyon files pull staging uploads
npx procyon files push staging themes --dry-run
npx procyon files push staging themes
npx procyon files rollback staging themes --list
```

A push shows a diff and backs up the remote copy first. Nothing deploys from CI.

## Commands

| Command | Does |
|-|-|
| `composer test` | phpcs and PHPUnit |
| `composer phpcbf` | Fix PHP formatting |
| `npm run lint` | ESLint and stylelint |
| `npm run test:e2e` | Browser and accessibility tests |
| `npm run test:vrt` | Visual regression tests |
| `npm run compare:crawl` | Compare live and local content |
| `npm run compare:axe` | Compare live and local accessibility |
| `lando xdebug-on`, `lando xdebug-off` | Toggle Xdebug |

See [docs/testing.md](docs/testing.md) for the browser tests.

## Agent skills

The [WordPress agent skills](https://github.com/WordPress/agent-skills) are in `.agents/skills/`, pinned by `skills-lock.json`. Update them with `npx skills update --project`.

## Overriding defaults

Keep upstream files unchanged so `git merge upstream/main` stays clean. Override them from a site file instead:

| Default (upstream) | Site override |
|-|-|
| `.lando.upstream.yml` | `.lando.yml` |
| `phpcs.xml.dist` | `phpcs.xml`, starting with `<rule ref="./phpcs.xml.dist"/>` |
| `phpunit.xml.dist` | `phpunit.xml` |
| `wp-cli.yml` | `wp-cli.local.yml` with `_: inherit: wp-cli.yml` |
