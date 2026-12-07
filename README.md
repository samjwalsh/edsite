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

Every push to `main` builds a Docker image in GitHub Actions and publishes it as `ghcr.io/samjwalsh/edsite:latest`. The server runs `docker-compose.yml`, which pulls that image, so the server never needs the source code.

Hosted on Unraid at home, reached from the internet via Nginx Proxy Manager on the VPS over a WireGuard tunnel (no ports opened on the home router).

```
visitor ─https─▶ VPS (NPM, TLS) ─WireGuard─▶ Unraid :8090 (site) / :8091 (Umami)
```

### Updating the site

1. Edit content, `git push`.
2. GitHub Actions builds and publishes a new image (~1 min).
3. The Unraid user script pulls it within 15 minutes. To update immediately, run the script manually from **Settings → User Scripts**.

Rollback: every image is also tagged `sha-<commit>`. Pin `image: ghcr.io/samjwalsh/edsite:sha-abc1234` in the compose file, or `git revert` and push.

### Unraid setup (one-time)

1. **Compose:** install the _Docker Compose Manager_ plugin. Add a stack named `edsite`, paste in `docker-compose.yml`, and create its `.env` from `.env.example` (set `UMAMI_DB_DIR=/mnt/user/appdata/edsite/umami-db`). Compose Up.
2. **Auto-update:** install the _User Scripts_ plugin, add a script on a custom schedule `*/15 * * * *`:
   ```sh
   #!/bin/bash
   cd /boot/config/plugins/compose.manager/projects/edsite
   docker compose pull site --quiet && docker compose up -d site && docker image prune -f
   ```
   Only `site` auto-updates. Update Umami/Postgres deliberately (`docker compose pull && docker compose up -d`) after checking release notes and taking a backup.
3. **Tunnel:** connect Unraid to the VPS with WireGuard. The VPS listens (`wireguard-tools`, UDP port open in the firewall); Unraid dials out (_Settings → VPN Manager_, peer type _Server to server access_, endpoint = VPS IP, persistent keepalive 25s so the tunnel survives home NAT). Nothing is opened on the home router.
4. **Reverse proxy (VPS NPM),** with Let's Encrypt SSL:
   - `example.com` → `http://<unraid-wg-ip>:8090`
   - `stats.example.com` → `http://<unraid-wg-ip>:8091`
5. **Umami:** log in at `stats.example.com` (default `admin` / `umami`, **change it immediately**), add the website, put its ID in `site.analytics.websiteId` in `src/site.config.ts` and push.

### Backups

The site is fully rebuildable from git. Only Umami's Postgres data holds state:

```sh
docker exec edsite-umami-db pg_dump -U umami umami | gzip > umami-$(date +%F).sql.gz
```
