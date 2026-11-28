# Hostinger deploy: istorija obnove izvornog koda

Kod za novu verziju je vraćen u repozitorijum. Koristi [aktuelni Hostinger README](../deploy/hostinger/README.md) za tag `hostinger-20261128.2`. Lokalni MSSQL restore šeme od nule potvrdio je 25 EF migracija i runtime SQL login. Ispod je istorija problema sa prethodnim `:first` image-ima i redosled narednog ručnog deploy-a i prenosa podataka.

Runbook za agenta na računaru sa kog su napravljeni Hostinger image-i. Cilj je da sav kod i konfiguracija iz kojih je izgrađen `webshop-prod` na `srv2138321` budu u `main`, uz potpun README, tako da bilo koji agent kasnije može ponoviti isti deploy iz čistog klona. Prenos baze ([hostinger-db-migration.md](hostinger-db-migration.md)) čeka ovaj korak.

## 1. Zatečeno stanje (28.11.2026, oko 16:10 UTC)

- `main` (`a73a9bc`, PR #6) sadrži Noli/Nana teme, katalog i migracije `20261126192741_AddProductPersonalization` i `20261126221521_AddProductColors`. EF istorija u kodu ima 25 migracija.
- Na VPS-u rade `webshop-api:first` i `webshop-frontend:first` (build 28.11. 14:38 UTC) i tunel `shop.thesmartflow.net`. Baza `WebShop` je prazna (0 proizvoda, narudžbi i korisnika) i ima 23 migracije, do `20260607195802_FixOrderTrackingAndDecimalPrecision`. `webshop_app` ima samo `db_datareader` i `db_datawriter`.
- Izvor za prenos je `NoliLocal` na drugom laptopu (`.\SQLEXPRESS`, SQL Server 2017): 109 proizvoda, 14 narudžbi, 11 korisnika, 25 migracija. Backup `COPY_ONLY, CHECKSUM` sa uspešnim `VERIFYONLY`: `C:\Users\vidakovicn\webshop-migration\20261128_155426\source.bak`, 6,5 MB, SHA-256 `CF180857CC843B8BD09C116355F2E70B72F1F0B6C6C9A3F8A2E2C6D8A9F55AE7`. Backup ne ide u Git.
- Na serveru ništa nije menjano. Na tom laptopu je za migraciju privremeno dodat SSH ključ `claude-webshop-migration-20261128` u `/root/.ssh/authorized_keys`. Ukloniti ga po završetku prenosa.

## 2. Šta nedostaje

Image na serveru je izgrađen iz koda kog nema ni u jednoj grani na `origin`. Pronađeno pregledom `webshop-api:first` i `/srv/webshop`:

| Stavka | Na serveru / u image-u | U `main` |
|---|---|---|
| CLI opcija `--migrate-webshop` (servis `migrate`, korak `ws migrate`) | postoji u `API.dll` | nema |
| Konekcija `ConnectionStrings:Migration` (sa nalogom `sa`) i kreiranje/provera logina `webshop_app` sa `db_datareader`/`db_datawriter` | postoji | nema |
| `ReverseProxy:KnownProxy` (forwarded headers samo sa nginx IP-a) | postoji | nema |
| Endpoint `/health/ready` (koriste ga `ws app` i nginx) | postoji | nema |
| `dockerfile.api`: runtime .NET 10 (`DOTNET_VERSION=10.0.15`), folder `/app/data-protection` | postoji | .NET 9, `/app/keys` |
| `dockerfile.frontend` za image `webshop-frontend:first` | nepoznato da li se razlikuje | proveriti |
| `deploy/hostinger/compose.hostinger.yml`, `webshop-compose.sh`, `hostinger-deploy.md`, `compose.env.example`, `api.env.example`, `nginx/hostinger.conf.template` | na `/srv/webshop` | **dodato ovim commitom**, kopirano sa servera bez izmena |

Agent na prvom laptopu je zato stao. Build iz `main` bi pokvario `ws migrate`, proxy i health proveru.

## 3. Zadatak na drugom računaru

1. U repou sa koga je pravljen `webshop-api:first` pokreni `git status` i `git stash list`. Commituj sve izmene vezane za Hostinger (API kod, Dockerfile-ove, `deploy/hostinger`, nginx). Bez tajni: `compose.env`, `api.env`, `tunnel.token` i lozinke ostaju van Git-a.
2. Napravi granu od najnovijeg `origin/main` i prenesi taj kod. Fajlove iz `deploy/hostinger` i `nginx/hostinger.conf.template` uporedi sa svojom verzijom i zadrži tačnu. Rešavaj konflikte tako da ostanu i Noli/Nana izmene i deploy izmene. Ako je prelazak na .NET 10 namerni, uradi ga u celom rešenju (`TargetFramework`, paketi, testovi). Ako nije, vrati runtime na 9.0.
3. Proveri lokalno: `dotnet build`, testovi, `docker build` oba image-a za `linux/amd64` i `bash deploy/hostinger/webshop-compose.sh check` na kopiji primera. Pokreni migrator na praznoj bazi. Mora proći svih 25 migracija i provera `webshop_app`.
4. Napiši **`deploy/hostinger/README.md`**, potpun i dovoljan da drugi agent bez ovog razgovora ponovi isti deploy. Isti format kao ovaj runbook, a sadržaj mora obuhvatiti sve:
   - server (`srv2138321`, `/srv/webshop`, Compose projekat `webshop-prod`), šta se na deljenom VPS-u ne sme dirati (Supabase, `cloudflared-studio`, globalne Docker operacije) i pragove RAM-a i diska;
   - kako se pristupa serveru (korisnik, potvrda SSH otiska, privremeni ključ i njegovo uklanjanje), bez lozinki;
   - sve promenljive iz `compose.env` i `api.env` sa opisom, ali bez vrednosti, plus pravila za lozinke i dozvole fajlova;
   - build, tagovanje (verzionisani tagovi umesto `first`), `docker save`, prenos, `docker load` i proveru hasha;
   - faze `check / prepare / data / migrate / app / publish / unpublish / stop / status / logs` i šta svaka radi;
   - redovan redeploy nove verzije, uključujući EF migracije i povratak na prethodni image;
   - šta radi `--migrate-webshop` i kako se mapira `webshop_app` posle ručnog restore-a;
   - slike (volumen `images`, `/app/wwwroot/images`) i kako se prenose;
   - provere posle deploy-a (`/health/ready`, `/api/products`, javni HTTPS, prijava, Google login, PDF);
   - link na [hostinger-db-migration.md](../../docs/hostinger-db-migration.md) i na ovaj fajl.
5. Commit, PR na `main`, merge i push. U commit poruci navedi koji image tag odgovara commitu.

## 4. Nastavak posle merge-a

Agent na prvom laptopu sa novog `main` gradi image-e sa Noli kodom, objavljuje ih po README-u i pokreće `ws migrate`. Tako `WebShop` dobija 25 migracija. Zatim prati [hostinger-db-migration.md](hostinger-db-migration.md) sa postojećim backupom i ID-em `20261128_155426`. Na kraju uklanja privremeni SSH ključ.
