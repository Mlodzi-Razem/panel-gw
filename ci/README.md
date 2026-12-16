# ci/ — mechanizmy release'u STAGE

Poniżej rola plików; decyzje projektowe i diagram przepływu są w
[deploy/stage/README.md](../deploy/stage/README.md) i w raporcie
(`/tmp/stage-deploy/report.md` w sesji warsztatu).

| plik | ścieżka | status |
|---|---|---|
| `../.github/workflows/stage.yml` | GitHub Actions: verify panel-api → obrazy `panel-gw-{api,web}` → GHCR → job `deploy-stage-helm` (ssh + rsync na VPS) → `microk8s helm upgrade --wait` → rollout → health → `last-stable`; do tego job `rollback-stage` (workflow_dispatch) | **domyślna** — jedyny deploy w CI (tor K) |
| `../.github/workflows/belenios-image.yml` | build + smoke test obrazu `panel-gw-belenios` przy zmianach `services/belenios/**`; push na GHCR tylko poza PR | osobny pipeline obrazu Belenios |
| `deploy-helm-on-vps.sh` | tor K (microk8s): `microk8s helm upgrade --install panel-stage cloud/chart -n stage` + rollout + healthcheck + `last-stable`; rollback = `helm rollback` | tor K — tym wdraża workflow (rsyncuje go na VPS i odpala przez ssh); używany też przez `rollback-stage` przy jawnym tagu |
| `deploy-on-vps.sh` | tor C (compose): pull + `up -d --wait` + healthcheck + `last-stable` | utrzymywana ścieżka ręczna/awaryjna — **niepodpięta do workflow** |
| `release-local.sh` | ręcznie z Maca: buildx → `docker save \| ssh docker load` → deploy-on-vps (tor C) | awaryjna / pierwszy deploy przed GitHubem |
| `post-receive.example` | bare repo na VPS (`git init --bare`) + hook checkout → rsync (+ opcjonalnie build na VPS) | **appendix** — opcja „bez GitHuba" |

Workflow ma **na sztywno tor K** (helm/microk8s) — w `stage.yml` nie istnieje
żadna zmienna przełączająca wariant, a tor compose wypadł z CI (c8dfaad).
Tor C (compose) pozostaje w repo jako utrzymywana ścieżka ręczna/awaryjna
(`release-local.sh`, RUNBOOK §2–§5); workflow w jobie verify waliduje
jedynie jego plik compose (`docker compose config -q`).

## Konwencja branchy

- `main` — jedyna gałąź długotrwała: PR na `main` = verify panel-api, push na `main` = verify + obrazy + deploy na VPS (tor K).
- `v*` — wydania wersjonowane (ten sam pipeline; tag ląduje na GHCR i też deployuje).
- `workflow_dispatch` — rollback (job `rollback-stage`; `rollback_to`: pusty = `microk8s helm rollback` do poprzedniej rewizji, `sha-<hash>` = redeploy obrazów `panel-gw-{api,web}` z tym tagiem; verify przy okazji także się odpala, ale deploy nie).
- zmiany w `services/belenios/**` — dodatkowo odpalają `belenios-image.yml` (PR: build + smoke test bez pushu na GHCR).

## Secrets wymagane przez workflow (bez wartości tutaj!)

Ustawia właściciel w GitHubie (Settings → Secrets → Actions): `SSH_PRIVATE_KEY`
(klucz deploy-only), `VPS_HOST`, `VPS_USER`, `VPS_KNOWN_HOSTS`. Publikację na GHCR
załatwia `GITHUB_TOKEN` (packages:write); pull obrazów na VPS w torze K robi
`imagePullSecret` `ghcr-pull` (PAT właściciela read:packages; RUNBOOK §11.4),
w torze C — `docker login ghcr.io` na serwerze (§6.4). Kompletny opis:
[deploy/stage/RUNBOOK.md §6](../deploy/stage/RUNBOOK.md).

## Appendix: post-receive (bez GitHuba)

Instalacja i ograniczenia — w nagłówku `post-receive.example`. Appendix: bez
GitHuba tracisz (a) runner verify, (b) cache obrazów w rejestrze, (c) reruny
workflow; hook buduje obrazy NA VPS tylko jeśli masz wolne ~4 GB RAM (Maven).
Dlatego to appendix, a nie ścieżka domyślna.
