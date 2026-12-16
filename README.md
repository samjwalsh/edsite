# edsite

Marketing site for a loss assessor business. Static [Astro](https://astro.build) site, served by nginx in Docker, with self-hosted [Umami](https://umami.is) analytics.

## Editing content

| What                                                         | Where                                                 |
| ------------------------------------------------------------ | ----------------------------------------------------- |
| Business details, fee schedule, analytics ID, `live` switch  | `src/site.config.ts`                                  |
| Claim pages (`/services/*`)                                  | `src/content/services/*.md`                           |
| Who we help (`/who-we-help/*`)                               | `src/content/clients/*.md`                            |
| Area pages (`/areas/*`)                                      | `src/content/areas/*.md`                              |
| Guides (`/guides/*`)                                         | `src/content/guides/*.md` (set `draft: true` to hide) |
| Home, about, fees, contact and other pages                   | `src/pages/*.astro`                                   |
| Link-preview picture (`/og.jpg`, drawn when the site builds) | `src/pages/og.jpg.ts`                                 |
| Steps, claim stages, questions, client reviews               | `src/data/content.ts`                                 |
| Photos (names and descriptions)                              | `src/data/photos.ts`                                  |
| Photo files                                                  | `src/assets/photos/<name>.jpg`                        |
| Brand colours                                                | `src/styles/global.css` (`@theme`)                    |
| Logo and cover pictures for Google, Apple and directories    | `brand/` (not part of the site)                       |

The file name becomes the URL slug, e.g. `src/content/services/fire.md` → `/services/fire`. Frontmatter is validated by `src/content.config.ts`, so a typo fails the build instead of breaking the page. Quote frontmatter strings that contain a `:`.

### Photos

The photos are Unsplash stock photos (free licence), saved in `src/assets/photos/` at 3000px wide so the build never depends on another website. The build turns each one into AVIF files, with WebP for the few browsers that can't show AVIF, in the widths each page needs. That takes about a minute and a half. To change a photo, replace its file (keep the name), or add a file and an entry in `src/data/photos.ts`, and write a description that says what the photo shows.

### The `live` switch

The site is live, so `live` is `true` in `src/site.config.ts`. Setting it to `false` marks every page `noindex`, for a copy that shouldn't appear in search. The build fails if it is `true` and `fees` is empty.

### Review mode

For getting sign-off: someone reads the site and leaves notes on it. It's off in normal builds and on the server.

```sh
pnpm review
```

That builds the site with review mode and serves it on port 4400. On a device on the same network, open `http://<your computer's IP>:4400/?review`.

- Tap anything to leave a note. **Browse the site** follows links.
- A list shows the pages not yet opened on that device.
- Notes are written to `docs/review-notes.md`.
- `?review=reset` starts a fresh round on that device, and `?review=off` leaves review mode.

### Terms of business

The terms are a PDF, not a page: [public/terms-of-business.pdf](public/terms-of-business.pdf), linked from the footer and the fees page. The text is in [terms/terms-of-business.md](terms/terms-of-business.md). After editing it, run `scripts/build-terms.sh` (needs `pandoc` and LibreOffice) and commit both files. The Central Bank's rules (S.I. 81/2025, regs 51 and 52) also require each client to be given a stand-alone copy before the first service, so Edmond sends or hands over this same PDF.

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

Every push to `main` builds a Docker image in GitHub Actions and publishes it as `ghcr.io/samjwalsh/edsite:latest` (amd64 and arm64). The contact form's service (`deploy/enquiry.py`) is built and published the same way, as `edsite-enquiry`. The server runs `deploy/compose.yaml`, which pulls both images, so the server never needs the source code. Both packages must be public on GitHub.

The site and Umami run on a VPS that already has Nginx Proxy Manager (NPM), from `deploy/compose.yaml`. The root `docker-compose.yml` is the older home-server stack.

```
visitor ─https─▶ VPS: NPM (TLS) ─Docker network─▶ edsite:8080 / edsite-umami:3000
```

### Updating the site

1. Edit content on a branch, open a pull request, merge it.
2. GitHub Actions builds and publishes a new image (~2 min).
3. The server's `edsite-update.timer` pulls it within 15 minutes. To update immediately: `sudo systemctl start edsite-update`.
4. Cloudflare keeps pages for a day. When the update finds a new site version, `update.sh` clears Cloudflare's copy, if `CF_ZONE_ID` and `CF_API_TOKEN` are in the server's `.env` (a token that can only purge this zone's cache). Without them, or if clearing fails, old pages stay for up to a day: clear the cache by hand.

Rollback: every image is also tagged `sha-<commit>`. `git revert` and push, or pin that tag in `/opt/stacks/edsite/compose.yaml`.

### Server setup (one-time)

1. Copy `deploy/` to the server as `~/edsite-deploy`. To bring Umami's data from another host, run `bash deploy/export-umami.sh root@OLD_HOST USER@SERVER` on your computer.
2. On the server, run `sudo bash install.sh` (`--fresh` starts Umami empty; then change its `admin` / `umami` login at once). Run it again after changing `compose.yaml` or the update timer. The `site` and `enquiry` images update by themselves.
3. **DNS:** point an A record for each domain at the server.
4. **NPM:** add a proxy host for each, with a Let's Encrypt certificate and Force SSL: the site to `http://edsite:8080`, Umami to `http://edsite-umami:3000`.

### Contact form

The form posts to `/api/enquiry`, which nginx passes to the form service (`deploy/enquiry.py`). That emails the answers through the business mailbox and keeps no copy, unless the email fails (see "Watching the form"). To switch it on:

1. Copy `deploy/` to the server and run `sudo bash install.sh`.
2. On the server, run `sudo nano /opt/stacks/edsite/.env` and add `SMTP_PASSWORD='the mailbox password'` (keep the single quotes). `SMTP_USER` and `ENQUIRY_TO` default to info@.
3. Run `cd /opt/stacks/edsite && sudo docker compose up -d`, then send a test enquiry from the site.

The service turns away automated posts: a honeypot field, a phone number that doesn't start with 0 or +, web links in the text fields, and anything sent in under two seconds (the page sends how long it was open). `sudo docker logs edsite-enquiry` shows each rejection's reason, never what was typed. If you change the form, keep `spam_reason()` in `deploy/enquiry.py` in step with it.

If it fails, `sudo docker logs edsite-enquiry` names the error. The mailbox was bought through Blacknight, so it is on Titan's EU server, `smtp0101.titan.email` (the default). The other Titan server rejects the password.

### Sending through Microsoft 365

Microsoft 365 blocks password sign-in over SMTP while the account's security defaults are on, so for an Exchange Online mailbox the service sends through Microsoft Graph instead. It does so when any `GRAPH_` setting is in `.env`; with none, it uses SMTP as above, so the form can go back to any other provider by removing them. In Graph mode the `SMTP_` settings are ignored, and `ENQUIRY_TO` (default: the sending mailbox) is where enquiries go.

The service signs in as an app of its own, not as a person: it gets a token with the app's secret (kept until shortly before it expires, about an hour) and sends with `POST /v1.0/users/{mailbox}/sendMail`, without saving a copy in Sent Items. The app may only send, and only as one mailbox.

1. **Register the app.** In the Entra admin center (entra.microsoft.com), Identity → Applications → App registrations → New registration. Name it `CMS website form`, "Accounts in this organizational directory only", no redirect URI. From its Overview page copy the **Application (client) ID** and **Directory (tenant) ID**. Under API permissions, remove the default `User.Read`; the app needs no Entra permission at all (step 3 gives it one).
2. **Make a secret.** Certificates & secrets → New client secret, description `website form`, expiry **24 months at most** (the longest Entra allows; shorter is fine). Copy its **Value** (not the Secret ID) at once: it is shown only once. Write the expiry date in `docs/todo.md`, with a reminder a month before: when it expires the form stops sending (Kuma's first monitor goes down).
3. **Let it send as one mailbox only**, with Exchange's RBAC for Applications. Do **not** grant `Mail.Send` under API permissions: that would let the app send as every mailbox in the account, whatever Exchange says. In Exchange Online PowerShell (`Install-Module ExchangeOnlineManagement`, then `Connect-ExchangeOnline` as the admin), with the client ID from step 1 and the **Object ID** from Entra → Enterprise applications → `CMS website form` (not the one on the app registration):

   ```powershell
   New-ServicePrincipal -AppId <client ID> -ObjectId <enterprise app object ID> -DisplayName "CMS website form"
   New-ManagementScope -Name "CMS website form mailbox" -RecipientRestrictionFilter "PrimarySmtpAddress -eq 'edmond@cmsla.ie'"
   New-ManagementRoleAssignment -App <client ID> -Role "Application Mail.Send" -CustomResourceScope "CMS website form mailbox"
   Test-ServicePrincipalAuthorization -Identity <client ID> -Resource edmond@cmsla.ie
   ```

   The last line should show `Application Mail.Send` with `InScope` True; run it with another mailbox (if there is one) to see False. Changes can take up to two hours to apply. (The older way, `Mail.Send` granted in Entra plus `New-ApplicationAccessPolicy` with a mail-enabled security group, also works but Microsoft is replacing it.)

4. **Add the settings.** Run `sudo nano /opt/stacks/edsite/.env` and add (keep the single quotes):

   ```sh
   GRAPH_TENANT_ID='the directory (tenant) ID'
   GRAPH_CLIENT_ID='the application (client) ID'
   GRAPH_CLIENT_SECRET='the secret value'
   GRAPH_SENDER='edmond@cmsla.ie'
   ENQUIRY_TO='info@cmsla.ie'
   ```

5. Run `sudo bash install.sh` (the compose file passes the new settings through), then send a test enquiry from the site. `sudo docker logs edsite-enquiry` says "sending through Microsoft Graph" when it starts.

Errors are handled as with SMTP: a failed send is kept and retried, and the log and Kuma show only the kind of error and any HTTP status, for example `GraphError (sign-in refused, HTTP 401)` (a wrong or expired secret) or `HTTPError 403` (the app may not send as that mailbox). The five-minute check gets a new token, which proves the tenant, app and secret are right, but sends nothing and reads nothing: `Mail.Send` allows no read-only call on the mailbox, and a read permission just for the check would let the app read the mail. A mailbox the app can't send as is caught by the first failed send instead.

When the secret is near its expiry, make a new one (step 2), put it in `.env`, run `cd /opt/stacks/edsite && sudo docker compose up -d`, check the form, then delete the old secret and update the date in `docs/todo.md`.

### Watching the form

If the mailbox refuses an enquiry, the service keeps it in a private folder on the server (the `enquiries` Docker volume, `/queue` in the container) instead of losing it. It retries every five minutes, emails it to `info@` with "(delayed)" in the subject once the mailbox works, and deletes it. It deletes anything still waiting after seven days. The visitor still sees "That didn't send. Please call us", because the email isn't delivered yet.

To read what is waiting, for example to ring someone back before the mailbox is fixed:

```sh
sudo docker exec edsite-enquiry sh -c 'cat /queue/*.txt'
```

The service can also report to two Uptime Kuma "push" monitors, so a problem reaches whoever Kuma alerts. Both are optional.

| Setting                 | Monitor goes down when                                                                             |
| ----------------------- | -------------------------------------------------------------------------------------------------- |
| `KUMA_PUSH_URL`         | the mailbox refuses a login (checked every five minutes, without sending anything) or a send fails |
| `KUMA_WAITING_PUSH_URL` | an enquiry is waiting to be sent, or could not be sent or kept                                     |

They are separate because Kuma only alerts when a monitor changes: with a broken mailbox the first one is already down when someone's message fails. If the service stops reporting, Kuma notices that too.

1. In Kuma, add a monitor of type Push for each, with a heartbeat interval of 600 seconds and no retries. Copy their push URLs.
2. On the server, add `KUMA_PUSH_URL='the first push URL'` and `KUMA_WAITING_PUSH_URL='the second push URL'` to `/opt/stacks/edsite/.env`.
3. Run `sudo bash install.sh` (the compose file passes the new settings through, and creates the `enquiries` volume), or `cd /opt/stacks/edsite && sudo docker compose up -d` if `compose.yaml` there is already current.

With both unset nothing is reported, but waiting enquiries are still kept and retried. The reports hold only the kind of error and a count, never what anyone typed. The second monitor also comes back up if a waiting enquiry is deleted after seven days unsent.

### Domain

`cmsla.ie` serves the site, `www.` redirects to it, and `stats.` is Umami (the site loads Umami's tracker through its own address, `/u/script.js`, so `stats.` is only for signing in to the dashboard). Each has an A record pointing at the server and its own entry and certificate in NPM. The old domain, `claimmanagementservices.ie`, is kept for good: Cloudflare redirects it to the same page on `cmsla.ie`, and it still receives email (as an alias on the same mailbox). Never let it lapse: old links, printed terms and account logins use it. The domain's MX and TXT records run the email: leave them alone.

The previous WordPress addresses (`/2015/?page_id=…`) are redirected in `nginx.conf`.

`/review` is a short address that redirects to the business's Google review page (in `nginx.conf`). If Google ever gives a new review link, change it there.

### Backups

The site is fully rebuildable from git. Only Umami's Postgres data holds state:

```sh
docker exec edsite-umami-db pg_dump -U umami umami | gzip > umami-$(date +%F).sql.gz
```
