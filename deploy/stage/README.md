# deploy/stage — środowisko STAGE Panelu MR

Stage = środowisko testowe właściciela na jego VPS Ubuntu x86_64:
**`https://dev.panel.mlodzirazem.org`**, baza PostgreSQL 18.1, `panel-api`
(Spring Boot, Java 25, migracje Flyway przy starcie) i `panel-web` (Next.js
standalone). Dwa tory utrzymywania (decyzja właściciela, raport „Sekcja K”):

- **tor K (główny)** — microk8s (AD-9) z chartem `cloud/`: **na nim działa
  stage** (deploy z GitHub Actions); [microk8s/](microk8s/) (overlay +
  szablon sekretów) + `ci/deploy-helm-on-vps.sh`; RUNBOOK §11,
- **tor C (awaryjny/ręczny)** — docker compose (Caddy + ACME): ten katalog
  główny (`docker-compose.stage.yaml` itd.), utrzymywany jako alternatywa
  offline/awaryjna, niepodpięty do workflow; porty 3000/8080/9080 wyłącznie
  w sieci wewnętrznej.

**Runbook właściciela (kompletny, krok po kroku): [RUNBOOK.md](RUNBOOK.md).**

## Ścieżka release'u (tor K — z GitHub Actions)

```text
commit (właściciel, po review; GPG)
   │ push na branch main (albo tag v*)
   ▼
GitHub Actions (.github/workflows/stage.yml)
   ├─ panel-api: mvn verify (Testcontainers na runnerze) → artefakt panel-api-jar
   ├─ build obrazów linux/amd64 → GHCR (sha-<hash> + branch + „stage”);
   │    panel-api z tego jara (Dockerfile.prebuilt, bez Mavena; RUNBOOK §6.6)
   └─ ssh na VPS: rsync cloud/chart + deploy/stage/microk8s (bez sekretów)
        + ci/deploy-helm-on-vps.sh → /opt/panel-stage
        ├─ microk8s helm upgrade --install panel-stage cloud/chart -n stage --wait
        ├─ rollout status deploy/panel-api i deploy/panel-web (microk8s kubectl)
        ├─ health: publiczny https://dev.panel.mlodzirazem.org/ przez gateway
        │   + actuator UP w podzie panel-api
        └─ health OK → last-stable.txt (= rollback pointer) → releases.txt

rollback: job rollback-stage (workflow_dispatch): rollback_to puste
          → microk8s helm rollback panel-stage -n stage; rollback_to = sha-<hash>
          → redeploy obrazów z tym tagiem; ręcznie na VPS: RUNBOOK §11.9
```

Znane ograniczenie: publiczny healthcheck w `ci/deploy-helm-on-vps.sh` nie
przerywa deployu (brak odpowiedzi HTTPS przez gateway = tylko ostrzeżenie);
o sukcesie decydują `rollout status` w klastrze i actuator w podzie panel-api.

Ścieżka **ręczna/awaryjna** = tor C (compose): pierwszy deploy przed
skonfigurowaniem GitHuba, CI leży, offline — `ci/release-local.sh` z Maca:
buildx (amd64) → `docker save | ssh docker load` → ten sam `deploy-on-vps.sh`
(pull + `up -d --wait` + healthcheck + `last-stable`). Appendix bez GitHuba:
`ci/post-receive.example` (bare repo na VPS).

## Pliki

| plik | rola |
|---|---|
| `docker-compose.stage.yaml` | tor C: postgres / panel-api / panel-web / caddy; sieci apps (internal) + edge |
| `Caddyfile` | tor C: reverse proxy + TLS (STAGE_HOST, ACME via 80/443) |
| `.env.stage.example` | tor C: szablon env (publiczne domyślne; sekrety wkłada właściciel na VPS) |
| `Makefile` | tor C: up/down/logs/psql/health/backup/restore/rollback/config/release |
| `scripts/healthcheck.sh` | tor C: end-to-end healthcheck (TLS, /api/health, actuator, restarty) |
| `scripts/backup.sh` | tor C: pg_dump gz + retencja 7 dni (linia cron w RUNBOOK §5) |
| `scripts/restore.sh` | tor C: odtworzenie bazy z backupu (destrukcyjne, z potwierdzeniem) |
| `scripts/rollback.sh` | tor C: powrót do last-stable / jawnego tagu; `--list` |
| `microk8s/` | tor K (główny): overlay + szablon sekretów + README (RUNBOOK §11) |
| `RUNBOOK.md` | procedury właściciela: init VPS, env, start, cron, GitHub, SSO, GDPR, tor K |
| `ci/…` (repo root) | `deploy-helm-on-vps.sh` (tor K — używany przez workflow), `deploy-on-vps.sh` (tor C, ścieżka ręczna), `release-local.sh` (ścieżka ręczna, tor C), `post-receive.example` (appendix) |

Dockerfilee obrazów: [services/panel-api/Dockerfile](../../services/panel-api/Dockerfile)
i [services/panel-web/Dockerfile](../../services/panel-web/Dockerfile)
(multi-stage; maven → JRE 25, node 24 LTS → node:24-alpine standalone).
CI buduje panel-api z jara po verify:
[services/panel-api/Dockerfile.prebuilt](../../services/panel-api/Dockerfile.prebuilt)
(ten sam etap runtime; RUNBOOK §6.6).

## Architektura / decyzje

- **Postgres = 18.1-alpine** (tor C; tor K: CNPG na obrazie `postgresql:18.1`):
  migracja `V0.0.1.03` używa kolumn VIRTUAL generated (wymagają PG18);
  migracji wykonuje sam `panel-api` (Flyway) — ręczne kroki bazodanowe
  nie istnieją.
- **Caddy (tor C)** publikuje wyłącznie 80/443 (+443/udp HTTP/3); CA =
  Let's Encrypt (produkcja; testowa: `ACME_CA` w env). W torze K TLS kończy
  Gateway API + cert-manager (letsencrypt; RUNBOOK §11.5).
- **Sieć**: tor C — `apps` jest `internal: true` (postgres/api/web nie mają
  internetu); `edge` — caddy + web. panel-web woła panel-api server-side
  (`http://panel-api:8080`), przeglądarka nigdy nie pada na API bezpośrednio.
  Tor K — NetworkPolicy w charcie `cloud/`.
- **Współistnienie torów**: stage działa W klastrze microk8s (AD-9), w
  namespace `stage` (tor K, chart `cloud/`); publiczna ekspozycja 80/443
  idzie przez Gateway API istio (socat na VPS przekierowuje 80/443 na VIP
  dataplane'u; RUNBOOK §11.3). Tor C (compose) publikuje wyłącznie 80/443
  (+443/udp), nie dotyka portów microk8s (16443, 19001, 10248, 10256,
  9100, 7472/7946) ani jego stanu — utrzymywany świadomie jako alternatywa
  awaryjna/ręczna.
- **Obrazy**: GHCR (private) — `ghcr.io/<owner>/panel-gw-{api,web}:sha-<hash>`;
  mutable `:stage` = podgląd ostatniego wydania; osobno `panel-gw-belenios`
  z `belenios-image.yml` (chart używa go z tagiem `:stage`). W ścieżce
  ręcznej te same serwisy jako obrazy lokalne `panel-{api,web}:stage`.
- **SSO/Entra: domyślnie WYŁĄCZONE** (puste `PANEL_ENTRA_*` — tor C); włączenie —
  RUNBOOK §9 (redirect URI w Entra + certyfikaty w `panel-config/`, nigdy
  przez czat). Tor K: tożsamość konfiguruje overlay/sekrety chartu
  (RUNBOOK §11.10).

## Dane (GDPR)

Stage **nie dostaje** dev-seedów osób (`dev/seed/test-members.sql` — wyłącznie
dev). Baza startuje z migracji (schemat + syntetyczne szkielety organizacyjne).
Zalecenie stałe: na stage wyłącznie dane syntetyczne; backupy (`backups/`,
retencja 7 dni) noszą dane członków tylko jeśli kiedyś włożysz tam dane
prawdziwe — i wtedy traktuj je jak RODO art. 9 (RUNBOOK §10).
