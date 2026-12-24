# insights-migration-demo

A small storefront that looks like a typical containerized app before it moves
to Chainguard. It exists to test Guardener Insights and migration pull requests
for both container images and libraries in a self-serve Chainguard org.

| Part | Stack | Base image | Dependencies |
| ---- | ----- | ---------- | ------------ |
| `api/` | Python 3.12, FastAPI | `python:3.12-slim` | `requirements.txt` from PyPI |
| `web/` | Node 22, Express | `node:22`, `node:22-slim` | `package-lock.json` from npm |
| `docker-compose.yml` | Postgres, Redis | `postgres:16`, `redis:7` | |

The images and dependency pins are deliberately upstream, and some are a few
versions old, so a migration has something to do:

- Some pins are older versions with known CVEs, such as `starlette 0.37.2`,
  `pyjwt 2.9.0`, `jinja2 3.1.4`, `express 4.18.2` and `axios 1.4.0`.
- `uuid 8.3.1` is on a major version that upstream no longer supports.
- Everything else is a current upstream version.

Each Dockerfile has a build stage that installs dependencies and a runtime
stage that only copies files in. `.chainguard/images.yaml` turns on Guardener
image suggestions and image migration.

The migrations are expected to arrive as two pull requests: one for images,
one for libraries.

## Run it

```bash
docker compose up --build
open http://localhost:3000
```

## Test it

```bash
cd api && pip install -r requirements-dev.txt && pytest -q
cd web && npm ci && npm test
```
