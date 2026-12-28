# Desk Check-in — manual first deploy

Target layout:

| What | Where |
|------|-------|
| Stack (Compose, code, `.env`, `config/`) | `/srv/stacks/deskcheckin` |
| URL | `https://deskcheckin.mewes-im-netz.de` |
| Upstream | `deskcheckin:3000` on Docker network `proxy` |

Prerequisites: Docker + Compose on the server, external network `proxy`, Caddy (or nginx) on the same network, DNS A/AAAA for `deskcheckin.mewes-im-netz.de`.

---

## 1. Clone the repo

```bash
sudo mkdir -p /srv/stacks
sudo chown "$USER":"$USER" /srv/stacks

git clone git@github.com:grindsa/deskcheckin.git /srv/stacks/deskcheckin
cd /srv/stacks/deskcheckin
```

---

## 2. Environment

```bash
cp .env.example .env
openssl rand -hex 32   # paste the output as AUTH_SECRET in .env
$EDITOR .env
```

Minimum:

```bash
AUTH_SECRET=<32+ hex from openssl>
```

---

## 3. Groups + tokens

```bash
cp config/groups.example.yml config/groups.yml
$EDITOR config/groups.yml
```

Example:

```yaml
groups:
  - id: home
    name: Home
    token: "<at-least-24-characters>"
```

Generate tokens with e.g. `openssl rand -hex 16`. Do not commit `config/groups.yml`.

---

## 4. Caddy

Copy the contents of [`Caddyfile.example`](Caddyfile.example) into the Caddyfile of your proxy stack (the same stack attached to the `proxy` network).

Short version:

```caddy
deskcheckin.mewes-im-netz.de {
	encode zstd gzip
	handle {
		reverse_proxy deskcheckin:3000 {
			flush_interval -1
			header_up X-Real-IP {remote_host}
		}
	}
	header {
		Strict-Transport-Security "max-age=31536000; includeSubDomains"
		-Server
	}
}
```

Reload Caddy (depending on your setup), e.g.:

```bash
cd /srv/stacks/YOUR-PROXY
docker compose exec caddy caddy reload --config /etc/caddy/Caddyfile
# or: docker compose up -d
```

---

## 5. DNS

A/AAAA record `deskcheckin.mewes-im-netz.de` → server IP. Caddy obtains the certificate automatically (Let’s Encrypt) once the block is active and ports 80/443 are reachable.

---

## 6. Build and start the container

```bash
cd /srv/stacks/deskcheckin
chmod +x deploy.sh
./deploy.sh
```

Expected end of output: `DESKCHECKIN_DEPLOY_OK`.

Verify:

```bash
docker compose ps
curl -sI https://deskcheckin.mewes-im-netz.de | head
```

Browser: `https://deskcheckin.mewes-im-netz.de` → access token from `groups.yml`.

---

## Later updates (manual)

```bash
cd /srv/stacks/deskcheckin
./deploy.sh
```

`.env` and `config/groups.yml` are preserved (not in Git).

GitHub Actions can run the same `deploy.sh` on every push to `main` once the production environment secrets are set (`DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_SSH_KEY`, `DEPLOY_HOST_FINGERPRINT`, optional `DEPLOY_PORT`).
