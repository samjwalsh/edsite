# edsite

Marketing site for a loss assessor business. Static [Astro](https://astro.build) site, served by nginx in Docker, with self-hosted [Umami](https://umami.is) analytics.

## Editing content

| What                                                        | Where                                                 |
| ----------------------------------------------------------- | ----------------------------------------------------- |
| Business details, fee schedule, analytics ID, `live` switch | `src/site.config.ts`                                  |
| Claim pages (`/services/*`)                                 | `src/content/services/*.md`                           |
| Who we help (`/who-we-help/*`)                              | `src/content/clients/*.md`                            |
| Area pages (`/areas/*`)                                     | `src/content/areas/*.md`                              |
| Guides (`/guides/*`)                                        | `src/content/guides/*.md` (set `draft: true` to hide) |
| Home, about, fees, contact and other pages                  | `src/pages/*.astro`                                   |
| Steps, claim stages, questions, client reviews              | `src/data/content.ts`                                 |
| Photos                                                      | `src/data/photos.ts`                                  |
| Brand colours                                               | `src/styles/global.css` (`@theme`)                    |

The file name becomes the URL slug, e.g. `src/content/services/fire.md` → `/services/fire`. Frontmatter is validated by `src/content.config.ts`, so a typo fails the build instead of breaking the page. Quote frontmatter strings that contain a `:`.

### Before going live

`live: false` in `src/site.config.ts` marks every page `noindex`. Set it to `true` once the content is signed off. The build fails if `fees` is empty.

### Content rules

The business is regulated by the Central Bank, so the site counts as advertising under [S.I. 81/2025](https://www.irishstatutebook.ie/eli/2025/si/81/made/en/print):

- The regulatory statement's wording is fixed; don't add to it (reg. 71).
- Publish a schedule of fees (reg. 68).
- Testimonials need the author's name, date and consent (reg. 85).
- Claims must be provable, and "free" must mean entirely free (reg. 77).
- Wherever benefits are listed, list the downsides in type at least as large (reg. 80).
- Spell out acronyms (reg. 88).
- Review the content regularly and update it where needed (reg. 75).

## Development

```sh
pnpm install
pnpm dev       # http://localhost:4321
pnpm build     # type-check + build to dist/
pnpm preview   # serve dist/
```

## Deployment

Every push to `main` builds a Docker image in GitHub Actions and publishes it as `ghcr.io/samjwalsh/edsite:latest` (amd64 and arm64). The server runs `deploy/compose.yaml`, which pulls that image, so the server never needs the source code.

The site runs on a VPS that already has Nginx Proxy Manager (NPM). Umami stays on Unraid at home, using the root `docker-compose.yml`.

```
visitor ─https─▶ VPS: NPM (TLS) ─Docker network─▶ edsite:8080
```

### Updating the site

1. Edit content on a branch, open a pull request, merge it.
2. GitHub Actions builds and publishes a new image (~2 min).
3. The server's `edsite-update.timer` pulls it within 15 minutes. To update immediately: `sudo systemctl start edsite-update`.

Rollback: every image is also tagged `sha-<commit>`. `git revert` and push, or pin that tag in `/opt/stacks/edsite/compose.yaml`.

### Server setup (one-time)

1. Copy `deploy/` to the server and run `sudo bash install.sh`. Run it again after changing anything in `deploy/`.
2. **DNS:** point an A record for the domain at the server.
3. **NPM:** add a proxy host for the domain, forwarding `http` to `edsite` port `8080`, with a Let's Encrypt certificate and Force SSL.

### Going live on claimmanagementservices.ie

1. At the DNS host, change only the website A records (`@` and `www`). Leave MX and TXT records alone: they run the email.
2. In NPM, add a proxy host for `claimmanagementservices.ie` (as above) and a redirection host from `www.` to it.
3. Set `live: true` in `src/site.config.ts` and merge.

### Backups

The site is fully rebuildable from git. Only Umami's Postgres data holds state:

```sh
docker exec edsite-umami-db pg_dump -U umami umami | gzip > umami-$(date +%F).sql.gz
```
