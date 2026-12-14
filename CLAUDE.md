# Notes for agents

The website of Claim Management Services, a loss assessor in Ireland. Live at https://cmsla.ie (the older claimmanagementservices.ie redirects to it).
[README.md](README.md) explains the layout, content, deployment and contact form. Read it first.

## Private notes

The server, DNS, email and account details are in a private repository, [samjwalsh/edsite-notes](https://github.com/samjwalsh/edsite-notes). It lives in `docs/`, which this repository ignores. If `docs/` is missing, clone it:

```sh
gh repo clone samjwalsh/edsite-notes docs
```

- `docs/setup.md`: how the live site is put together.
- `docs/todo.md`: what's done and what's next. Keep it up to date: tick only what you've verified, and mark added tasks **(new)**.
- After changing anything in `docs/`, commit and push it from inside `docs/`.

This repository is public. Keep server addresses, account names and anything about the business or its clients that isn't already on the site in `docs/`.

## Working here

- Branch, open a pull request, and merge only when asked. Merging to `main` publishes to the live site.
- Run `pnpm build` and `pnpm exec prettier --check` on what you changed. The pull request check also builds and starts the Docker images.
- The site and contact form images update themselves on the server (every push to `main` builds both, and a timer pulls them). A change to the files in `deploy/` that run the server (compose, update timer) does nothing until `install.sh` is run there again.
- Anything needing a password (sudo, mailbox, DNS host) is typed by the owner, not by an agent.
- The text is regulated advertising: follow "Content rules" in the README. The business owner approves wording, so don't rewrite claims about the service unasked.

## Things that have caught us out

- The mailbox is on Titan's EU server (`smtp0101.titan.email`). The standard Titan server rejects a correct password.
- The domain's SPF record must include Titan's EU name, `spf0101.titan.email`. The standard `spf.titan.email` makes Titan refuse the contact form's mail (`SMTPSenderRefused`, 550 5.7.2).
- The server host blocks outgoing ports 25 and 465, so mail goes through 587.
- In the server's `.env`, the mailbox password needs single quotes.
- `astro build --outDir` fails if the folder is on another filesystem, such as `/tmp`.
