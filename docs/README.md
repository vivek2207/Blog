# Status website

A static status board for a very small audience (a handful of visitors a month). There is no database, login, or server process — GitHub Pages can host it for free.

## After this merges

1. In the GitHub repo: **Settings → Pages**.
2. Set **Source** to **GitHub Actions**.
3. The workflow `.github/workflows/pages.yml` publishes the `docs/` folder.
4. The live URL will be `https://vivek2207.github.io/Blog/`.

You do not need a paid host, Vercel plan, or always-on VM for this traffic.

## How to change status

Edit `docs/data/status.json` and push to `master` (or merge a PR). The page reloads that file on every visit and every 60 seconds.

### Service status values

`operational` · `degraded` · `partial_outage` · `major_outage` · `maintenance`

### 90-day uptime string

One character per day, oldest first, last character = today:

- `o` operational
- `d` degraded
- `x` outage
- `m` maintenance
- `n` no data

Keep the string 90 characters long per service id.

### Incidents

Add an object to `incidents` (newest first). Leave `resolvedAt` empty or omit it while an incident is open.

## Local preview

```bash
python3 -m http.server 8080 --directory docs
```

Open http://127.0.0.1:8080
