# Desk Check-in

Small web app that generates a QR code for desk check-in. Token unlock, no database.

## Stack

- **Next.js** (App Router) + TypeScript + Tailwind
- **Docker Compose** on your own webserver (build on the server, no registry)
- Reverse proxy: **Caddy** (see `docs/Caddyfile.example`)
- Auth: group tokens in `config/groups.yml` → signed HttpOnly session cookie

## QR payload

The form builds a string of the form:

```text
sp=EU_DCB_A.05.01.D01
```

| Part | Kind | Default |
|------|------|---------|
| `sp=` | fixed | — |
| `EU_DCB_` | text | `EU_DCB_` |
| `A` | dropdown `A` / `B` | `A` |
| `05` | two digits | `05` |
| `01` | two digits | `01` |
| `D` | fixed | — |
| `01` | two digits | `01` |

The QR code updates as soon as every field is valid.

## Local development

```bash
cp .env.example .env
# set AUTH_SECRET (openssl rand -hex 32)

cp config/groups.example.yml config/groups.yml
# set real tokens (≥ 24 characters)

npm install
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000).

## Production (manual)

**Step-by-step:** [docs/DEPLOY-manual.md](docs/DEPLOY-manual.md)

| | |
|--|--|
| Stack | `/srv/stacks/deskcheckin` |
| URL | `https://deskcheckin.mewes-im-netz.de` |

```bash
git clone git@github.com:grindsa/deskcheckin.git /srv/stacks/deskcheckin
cd /srv/stacks/deskcheckin
cp .env.example .env && $EDITOR .env
cp config/groups.example.yml config/groups.yml && $EDITOR config/groups.yml
# Caddy block from docs/Caddyfile.example + DNS
./deploy.sh
```

### CI deploy secrets

Set these on the GitHub `production` environment. The deploy workflow runs on every push to `main`.

| Secret | Purpose |
|--------|---------|
| `DEPLOY_HOST` | Webserver hostname or IP |
| `DEPLOY_USER` | SSH user |
| `DEPLOY_SSH_KEY` | Private key |
| `DEPLOY_HOST_FINGERPRINT` | Host key fingerprint (required) |
| `DEPLOY_PORT` | Optional SSH port (default `22`) |

## Environment

| Variable | Purpose |
|----------|---------|
| `AUTH_SECRET` | Signs the session cookie |
| `SESSION_EPOCH` | Optional; change to log out every device |
| `GROUPS_CONFIG_FILE` | Path to groups YAML (default `config/groups.yml`) |

Group tokens live only in `config/groups.yml` (gitignored).

## Usage

1. Unlock with a group token.
2. Adjust the identifier, side, and two-digit fields.
3. Scan the QR code. The encoded string is shown under the image.

UI language: German or English (switch in the top-right corner).
