# Testing

PHPUnit tests in `tests/unit/` don't load WordPress; [Brain Monkey](https://giuseppe-mazzapica.gitbook.io/brain-monkey) stubs its functions.

The browser suites run on the host against a running site, by default `https://LOCAL_DOMAIN`. CI doesn't run them, because there is no site there to test. `e2e/pages.js` is the page list they share.

## End to end

`npm run test:e2e` runs `e2e/*.spec.ts`: site health checks, plus axe on every page in the list. Set `E2E_BASE_URL` to test another environment.

Tests tagged `@qa` also produce steps a person can follow, through [`qa-instructions`](https://github.com/procyon-creative/qa-instructions). `npm run qa:report` opens them; each test's `qa-steps.txt` can be pasted into a ticket.

The home page test expects one h1. It fails on a fresh install, where the home page is the blog index.

## Visual regression

[`procyon-vrt`](https://github.com/procyon-creative/procyon-vrt) compares screenshots with the baselines in `e2e/vrt-snapshots/`, which are committed. The boilerplate ships none, so create them first:

```bash
npm run test:vrt:update
npm run test:vrt
VRT_BASE_URL=https://example.com npm run test:vrt
```

- **Only the site's own hosts load.** Embeds and analytics shift the page between runs. Add a CDN to `VRT_ALLOWED_HOSTS` if its assets are missing.
- **GIFs and videos are masked.** Playwright waits for two identical captures, which a moving image never gives.
- **Logged-in pages** use `auth: 'admin'` and `TEST_ADMIN_EMAIL` / `TEST_ADMIN_PASSWORD`. They are skipped on remote targets.

Look at the diffs in `playwright-report/` before updating a baseline.

## Live against local

Useful before and after a theme or plugin upgrade. Both only read from live, and both exit 1 when they find a problem.

- `npm run compare:crawl` walks the live sitemap and reports pages whose titles, headings, or link, image and article counts differ. Narrow it with `-- --only /about` or `-- --limit 40`.
- `npm run compare:axe` reports accessibility violations by rule, with the difference between the two.
