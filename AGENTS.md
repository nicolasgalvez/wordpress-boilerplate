# Project guidance

WordPress site boilerplate. Only `public/wp-content/themes/` is tracked; core,
plugins, uploads and `wp-config.php` are not. Setup and commands are in
`README.md`.

- Site code goes in `public/wp-content/themes/kadence-child`. Never edit the
  parent theme, `kadence`.
- Use the WordPress skills in `.agents/skills/`, starting with
  `wordpress-router`. They are managed with `npx skills`; don't edit them.
- Before finishing, run `composer test` and `npm run lint`.
- This repo is public. Keep credentials, client names and hostnames out of it.
- Domain notes for agents are in `docs/agents/`.

<!-- Per site: add what an agent can't learn from the code. -->
